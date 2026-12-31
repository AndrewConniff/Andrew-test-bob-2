using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using Azure;
using Azure.Core;
using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Azure.Storage.Blobs.Specialized;

namespace FbcHackApp.Web.Scheduling;

internal sealed record Snapshot(DeliveryState State, string? Version);

internal sealed class ScheduleRepository
{
    internal static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    private readonly string? inputDirectory;
    private readonly string? stateFile;
    private readonly BlobContainerClient? inputs;
    private readonly string inputPrefix = string.Empty;
    private readonly BlobClient? stateBlob;
    private readonly BlobClient? lockBlob;
    private readonly SemaphoreSlim gate = new(1, 1);
    internal string DeliveryId { get; }

    internal ScheduleRepository(string inputDirectory, string stateDirectory, string delivery)
    {
        DeliveryId = SafeId(delivery);
        this.inputDirectory = inputDirectory;
        stateFile = Path.Combine(stateDirectory, "deliveries", delivery, "state.json");
    }

    internal ScheduleRepository(Uri inputContainer, Uri resultsContainer, TokenCredential credential, string delivery)
    {
        var inputStage = Environment.GetEnvironmentVariable("APP_INPUT_STAGE") ?? "start";
        if (inputStage is not ("start" or "history" or "validation" or "unexpected-versions"
            or "unexpected-offset" or "unexpected-drop" or "unexpected-role" or "unexpected-missing"))
            throw new WorkflowException("Choose a documented input checkpoint.", 503);
        // Package-only checkpoint adapter; retained Program and deterministic engine remain unchanged.
        inputPrefix = $"stages/{inputStage}/";
        DeliveryId = SafeId(delivery);
        inputs = new BlobContainerClient(inputContainer, credential);
        var results = new BlobContainerClient(resultsContainer, credential);
        stateBlob = results.GetBlobClient($"deliveries/{delivery}/state.json");
        lockBlob = results.GetBlobClient($"deliveries/{delivery}/run.lock");
    }

    internal async Task<Release> ReadReleaseAsync(CancellationToken ct)
    {
        var release = ReadJson<Release>(await ReadInputAsync("release.json", ct));
        if (release.Batches is not { Length: > 0 } || release.Batches.Any(b => b is null)
            || release.Properties is not { Count: > 0 } || release.Roles is not { Count: > 0 }
            || release.History is null || string.IsNullOrWhiteSpace(release.Notice)
            || release.Properties.Any(p => string.IsNullOrWhiteSpace(p.Key) || string.IsNullOrWhiteSpace(p.Value))
            || release.Roles.Any(p => string.IsNullOrWhiteSpace(p.Key) || string.IsNullOrWhiteSpace(p.Value))
            || release.Batches.Select(b => b.Id).Distinct().Count() != release.Batches.Length
            || release.History.Any(id => !release.Batches.Any(b => b.Id == id)))
            throw new WorkflowException("The released-input manifest has missing mappings or duplicate batch IDs.");
        foreach (var batch in release.Batches)
        {
            SafeId(batch.Id);
            if (batch.Plan is null || batch.Published is not { Length: > 0 } || batch.Published.Any(s => s is null))
                throw new WorkflowException("A batch must declare its published files.");
            foreach (var file in batch.Published.Append(batch.Plan))
            {
                SafeFile(file.Name);
                if (file.DateFormat is not ("yyyy-MM-dd" or "dd/MM/yyyy" or "d/M/yyyy" or "MM/dd/yyyy" or "M/d/yyyy" or "dd MMM yyyy"))
                    throw new WorkflowException("A source must declare a supported, unambiguous date format.");
            }
            if (batch.Evidence is not null) SafeFile(batch.Evidence);
            if (batch.Normalization is not null) SafeFile(batch.Normalization);
        }
        if (release.ReviewContacts is { } contacts
            && (contacts.Length != release.Properties.Count * 3
                || contacts.Any(c => c is null || !release.Properties.ContainsKey(c.Property)
                    || c.RouteTarget is not ("area operations" or "labor relations" or "forecasting lead")
                    || string.IsNullOrWhiteSpace(c.ContactName) || c.ContactName.Length > 100
                    || string.IsNullOrWhiteSpace(c.ContactRole) || c.ContactRole.Length > 100 || c.Channel != "in-app")
                || contacts.Select(c => (c.Property, c.RouteTarget)).Distinct().Count() != contacts.Length))
            throw new WorkflowException("Released review contacts must map each property and simulated target exactly once.");
        return release;
    }

    internal async Task<string> ReadInputAsync(string name, CancellationToken ct)
    {
        SafeFile(name);
        if (inputs is null)
        {
            var path = Path.Combine(inputDirectory!, name);
            if (!File.Exists(path)) throw new FileNotFoundException("A required released input is missing.", name);
            if (new FileInfo(path).Length > 1_000_000)
                throw new WorkflowException("Released inputs must be at most 1 MB per file.");
            return await File.ReadAllTextAsync(path, ct);
        }
        try
        {
            var blob = inputs.GetBlobClient(inputPrefix + name);
            var properties = await blob.GetPropertiesAsync(cancellationToken: ct);
            if (properties.Value.ContentLength > 1_000_000)
                throw new WorkflowException("Released inputs must be at most 1 MB per file.");
            var content = await blob.DownloadContentAsync(new BlobDownloadOptions
            {
                Conditions = new BlobRequestConditions { IfMatch = properties.Value.ETag }
            }, ct);
            return content.Value.Content.ToString();
        }
        catch (RequestFailedException ex) when (ex.Status == 404)
        {
            throw new FileNotFoundException("A required released input is missing.", name);
        }
    }

    internal async Task<Snapshot> LoadAsync(CancellationToken ct)
    {
        if (stateBlob is null)
        {
            return File.Exists(stateFile)
                ? new(Decode(await File.ReadAllTextAsync(stateFile, ct)), null)
                : new(new(), null);
        }
        try
        {
            var response = await stateBlob.DownloadContentAsync(ct);
            return new(Decode(response.Value.Content.ToString()), response.Value.Details.ETag.ToString());
        }
        catch (RequestFailedException ex) when (ex.Status == 404) { return new(new(), null); }
    }

    internal async Task<Snapshot> SaveAsync(Snapshot snapshot, DeliveryLock held, CancellationToken ct)
    {
        await held.EnsureOwnedAsync(ct);
        var bytes = JsonSerializer.SerializeToUtf8Bytes(snapshot.State, Json);
        if (stateBlob is not null)
        {
            var response = await stateBlob.UploadAsync(BinaryData.FromBytes(bytes), new BlobUploadOptions
            {
                Conditions = snapshot.Version is null
                    ? new BlobRequestConditions { IfNoneMatch = ETag.All }
                    : new BlobRequestConditions { IfMatch = new ETag(snapshot.Version) }
            }, ct);
            return snapshot with { Version = response.Value.ETag.ToString() };
        }
        Directory.CreateDirectory(Path.GetDirectoryName(stateFile!)!);
        var temporary = stateFile + "." + Guid.NewGuid().ToString("N") + ".tmp";
        try
        {
            await File.WriteAllBytesAsync(temporary, bytes, ct);
            File.Move(temporary, stateFile!, true);
        }
        finally { File.Delete(temporary); }
        return snapshot;
    }

    internal async Task<DeliveryLock> LockAsync(CancellationToken ct)
    {
        if (!await gate.WaitAsync(0, ct))
            throw new WorkflowException("Another action is running. Refresh and try again.", 409);
        try
        {
            if (lockBlob is null) return new(gate, null);
            try
            {
                await lockBlob.UploadAsync(BinaryData.FromString("delivery lock"), new BlobUploadOptions
                {
                    Conditions = new BlobRequestConditions { IfNoneMatch = ETag.All }
                }, ct);
            }
            catch (RequestFailedException ex) when (ex.Status is 409 or 412) { }
            var lease = lockBlob.GetBlobLeaseClient();
            try { await lease.AcquireAsync(TimeSpan.FromSeconds(60), cancellationToken: ct); }
            catch (RequestFailedException ex) when (ex.Status == 409)
            {
                throw new WorkflowException("Another action holds this delivery. Retry after it completes.", 409);
            }
            return new(gate, lease);
        }
        catch { gate.Release(); throw; }
    }

    internal static Uri ContainerUri(IConfiguration config, string key)
    {
        if (!Uri.TryCreate(config[key], UriKind.Absolute, out var uri)
            || uri.Scheme != "https" || !uri.Host.EndsWith(".blob.core.windows.net", StringComparison.OrdinalIgnoreCase)
            || uri.Query.Length != 0 || uri.Fragment.Length != 0 || uri.UserInfo.Length != 0
            || !uri.IsDefaultPort || !Regex.IsMatch(uri.AbsolutePath, "^/[a-z0-9][a-z0-9-]{1,61}[a-z0-9]/?$"))
            throw new InvalidOperationException($"{key} must name a credential-free HTTPS Azure Blob container.");
        return uri;
    }

    private static DeliveryState Decode(string json) => JsonSerializer.Deserialize<DeliveryState>(json, Json)
        ?? throw new InvalidDataException("The delivery state is empty or invalid.");
    internal static T ReadJson<T>(string text)
    {
        try { return JsonSerializer.Deserialize<T>(text, Json) ?? throw new JsonException(); }
        catch (JsonException) { throw new WorkflowException("A required released JSON file is malformed.", 422); }
    }
    private static string SafeId(string value) => value is not null && Regex.IsMatch(value, "^[a-z0-9][a-z0-9-]{0,63}$")
        ? value : throw new WorkflowException("Use a known delivery or batch ID.");
    private static void SafeFile(string value)
    {
        if (value is null || !Regex.IsMatch(value, "^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,99}\\.(csv|json)$"))
            throw new WorkflowException("The released manifest contains an invalid input name.");
    }
}

internal sealed class DeliveryLock : IAsyncDisposable
{
    private readonly SemaphoreSlim gate;
    private readonly BlobLeaseClient? lease;
    private readonly CancellationTokenSource stop = new();
    private readonly Task heartbeat;
    private Exception? lost;

    internal DeliveryLock(SemaphoreSlim gate, BlobLeaseClient? lease)
    {
        this.gate = gate;
        this.lease = lease;
        heartbeat = RenewAsync();
    }

    internal async Task EnsureOwnedAsync(CancellationToken ct)
    {
        if (lost is not null) throw new WorkflowException("The delivery lock was lost. Refresh before retrying.", 409);
        if (lease is not null) await lease.RenewAsync(cancellationToken: ct);
    }

    private async Task RenewAsync()
    {
        if (lease is null) return;
        try
        {
            using var timer = new PeriodicTimer(TimeSpan.FromSeconds(20));
            while (await timer.WaitForNextTickAsync(stop.Token))
                await lease.RenewAsync(cancellationToken: stop.Token);
        }
        catch (OperationCanceledException) when (stop.IsCancellationRequested) { }
        catch (Exception ex) { lost = ex; }
    }

    /// <summary>Releases only this action's delivery lease and local gate.</summary>
    public async ValueTask DisposeAsync()
    {
        stop.Cancel();
        await heartbeat;
        try
        {
            if (lease is not null && lost is null) await lease.ReleaseAsync();
        }
        finally { stop.Dispose(); gate.Release(); }
    }
}
