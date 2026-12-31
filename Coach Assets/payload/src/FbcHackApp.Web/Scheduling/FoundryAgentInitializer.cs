using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Azure.Core;

namespace FbcHackApp.Web.Scheduling;

internal sealed class FoundryAgentInitializer(HttpClient http, TokenCredential credential)
{
    internal async Task<object> InitializeAsync(IConfiguration config, CancellationToken ct, bool createVersion = false)
    {
        var project = FoundryAgentBinding.ProjectUri(config["AZURE_AI_PROJECT_ENDPOINT"]);
        var name = FoundryAgentBinding.AgentName(config["AZURE_AI_AGENT_NAME"] ?? FoundryAgentDefinition.Name);
        if (config["AZURE_MODEL_DEPLOYMENT_NAME"] != FoundryAgentDefinition.Model)
            throw new WorkflowException("AZURE_MODEL_DEPLOYMENT_NAME must be the actual reviewed gpt-5-mini deployment output.", 503);
        var pinned = config["AZURE_AI_AGENT_VERSION"];
        if (pinned is not null) pinned = FoundryAgentBinding.AgentVersion(pinned);
        if (createVersion && pinned is null)
            throw new WorkflowException("Version creation requires the reviewed predecessor's exact AZURE_AI_AGENT_VERSION. No version was created.", 503);
        var agent = await ReadAgentAsync(project, name, ct);
        JsonElement selected;
        var disposition = "reused";
        if (createVersion)
        {
            if (agent is null)
                throw new WorkflowException("The reviewed predecessor agent is absent. No replacement agent or version was created.", 503);
            (selected, disposition) = await PrepareVersionAsync(project, name, pinned!, ct);
        }
        else if (agent is not null)
        {
            selected = pinned is null ? Latest(agent.Value, name)
                : await GetAsync(project, $"/agents/{name}/versions/{Uri.EscapeDataString(pinned)}", false, ct)
                    ?? throw new WorkflowException("The pinned agent version was not found; no replacement was created.", 503);
            VerifyVersion(selected, name, pinned);
        }
        else
        {
            if (pinned is not null)
                throw new WorkflowException("The pinned agent was not found; no replacement was created.", 503);
            // A successful collection read distinguishes an agent 404 from an unreadable project.
            await ConfirmAbsentAsync(project, name, ct);
            JsonElement? created = null;
            var ambiguous = false;
            try
            {
                using var deadline = CancellationTokenSource.CreateLinkedTokenSource(ct);
                deadline.CancelAfter(TimeSpan.FromSeconds(60));
                using var request = await RequestAsync(HttpMethod.Post, project, "/agents", deadline.Token);
                request.Content = JsonContent.Create(new { name, definition = FoundryAgentDefinition.Definition });
                using var response = await http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, deadline.Token);
                if (response.IsSuccessStatusCode)
                {
                    await using var stream = await response.Content.ReadAsStreamAsync(deadline.Token);
                    using var document = await JsonDocument.ParseAsync(stream, cancellationToken: deadline.Token);
                    created = document.RootElement.Clone();
                }
                else if (response.StatusCode is HttpStatusCode.Conflict or HttpStatusCode.RequestTimeout
                    or HttpStatusCode.TooManyRequests || (int)response.StatusCode >= 500)
                    ambiguous = true;
                else
                    throw new WorkflowException($"Agent creation was denied or failed (HTTP {(int)response.StatusCode}); no retry was sent.", 503);
            }
            catch (Exception ex) when (ex is HttpRequestException or OperationCanceledException or JsonException)
            {
                ambiguous = true;
            }
            if (ambiguous)
            {
                // Never replay POST: inspect the named agent and every bounded page of versions first.
                selected = await ReconcileAsync(project, name, ct);
                disposition = "reconciled-without-retry";
            }
            else
            {
                selected = Latest(created!.Value, name);
                VerifyVersion(selected, name);
                disposition = "created";
            }
        }

        var version = FoundryAgentBinding.AgentVersion(selected.GetProperty("version").GetString());
        var readback = await GetAsync(project, $"/agents/{name}/versions/{Uri.EscapeDataString(version)}", false, ct)
            ?? throw new WorkflowException("Agent version readback failed.", 503);
        VerifyVersion(readback, name, version);
        if (readback.GetProperty("version").GetString() != version
            || readback.GetProperty("id").GetString() != selected.GetProperty("id").GetString())
            throw new WorkflowException("Agent version identity changed during readback. Binding was not produced.", 503);
        // Check operational state again, without using latest as an implicit app binding.
        _ = await ReadAgentAsync(project, name, ct)
            ?? throw new WorkflowException("Agent disappeared during readback. Binding was not produced.", 503);
        return new
        {
            projectEndpoint = project.AbsoluteUri, name, version,
            id = readback.GetProperty("id").GetString(), disposition
        };
    }

    private async Task<(JsonElement Version, string Disposition)> PrepareVersionAsync(
        Uri project, string name, string pinned, CancellationToken ct)
    {
        var predecessor = await GetAsync(project, $"/agents/{name}/versions/{Uri.EscapeDataString(pinned)}", false, ct)
            ?? throw new WorkflowException("The reviewed predecessor version was not found. No version was created.", 503);
        VerifyIdentity(predecessor, name, pinned);
        if (FoundryAgentDefinition.Matches(predecessor.GetProperty("definition")))
            return (predecessor, "reused");
        if (!FoundryAgentDefinition.MatchesReasoningPredecessor(predecessor.GetProperty("definition")))
            throw new WorkflowException("The predecessor differs beyond the reviewed reasoning-location correction. No version was created.", 503);

        // A complete listing makes retries idempotent; never rely on mutable latest or replay an ambiguous POST.
        var matches = await MatchingVersionsAsync(project, name, ct);
        if (matches.Count > 1)
            throw new WorkflowException("Multiple versions match the reviewed definition. Pin one after operator review; no version was created.", 503);
        if (matches.Count == 1)
        {
            VerifyVersion(matches[0], name);
            return (matches[0], "reused-version");
        }
        JsonElement? created = null;
        var ambiguous = false;
        try
        {
            using var deadline = CancellationTokenSource.CreateLinkedTokenSource(ct);
            deadline.CancelAfter(TimeSpan.FromSeconds(60));
            using var request = await RequestAsync(HttpMethod.Post, project, $"/agents/{name}/versions", deadline.Token);
            request.Content = JsonContent.Create(new { definition = FoundryAgentDefinition.Definition });
            using var response = await http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, deadline.Token);
            if (response.IsSuccessStatusCode)
            {
                await using var stream = await response.Content.ReadAsStreamAsync(deadline.Token);
                using var document = await JsonDocument.ParseAsync(stream, cancellationToken: deadline.Token);
                created = document.RootElement.Clone();
            }
            else if (response.StatusCode is HttpStatusCode.Conflict or HttpStatusCode.RequestTimeout
                or HttpStatusCode.TooManyRequests || (int)response.StatusCode >= 500)
                ambiguous = true;
            else
                throw new WorkflowException($"Agent version creation failed (HTTP {(int)response.StatusCode}); no retry was sent.", 503);
        }
        catch (Exception ex) when (ex is HttpRequestException or OperationCanceledException or JsonException)
        {
            ambiguous = true;
        }
        var selected = ambiguous ? await ReconcileAsync(project, name, ct) : created!.Value;
        VerifyVersion(selected, name);
        if (selected.GetProperty("version").GetString() == pinned)
            throw new WorkflowException("Version creation returned the predecessor identity. No new binding was produced.", 503);
        var retained = await GetAsync(project, $"/agents/{name}/versions/{Uri.EscapeDataString(pinned)}", false, ct)
            ?? throw new WorkflowException("The predecessor could not be verified after version creation.", 503);
        VerifyIdentity(retained, name, pinned);
        if (retained.GetProperty("id").GetString() != predecessor.GetProperty("id").GetString()
            || !FoundryAgentDefinition.MatchesReasoningPredecessor(retained.GetProperty("definition")))
            throw new WorkflowException("The predecessor identity/definition changed. No new binding was produced.", 503);
        return (selected, ambiguous ? "reconciled-version-without-retry" : "created-version");
    }

    private async Task ConfirmAbsentAsync(Uri project, string name, CancellationToken ct)
    {
        string? after = null;
        var cursors = new HashSet<string>();
        for (var page = 0; page < 10; page++)
        {
            var result = (await GetAsync(project, "/agents?limit=100"
                + (after is null ? "" : $"&after={Uri.EscapeDataString(after)}"), false, ct))!.Value;
            if (result.GetProperty("data").EnumerateArray().Any(a => a.GetProperty("name").GetString() == name))
                throw new WorkflowException("The named agent appeared in the collection after its 404. No POST was sent; inspect the settled agent before another execution.", 503);
            if (!result.GetProperty("has_more").GetBoolean()) return;
            after = result.GetProperty("last_id").GetString();
            if (string.IsNullOrWhiteSpace(after) || !cursors.Add(after)) break;
        }
        throw new WorkflowException("Agent absence could not be established within the collection page/cursor bound. No POST was sent.", 503);
    }

    private async Task<JsonElement> ReconcileAsync(Uri project, string name, CancellationToken ct)
    {
        var agent = await ReadAgentAsync(project, name, ct);
        if (agent is null)
            throw new WorkflowException("Agent creation outcome is unresolved. No POST was retried. Inspect the existing operation and named agent before any new execution.", 503);
        var matches = await MatchingVersionsAsync(project, name, ct);
        if (matches.Count != 1)
            throw new WorkflowException("Agent creation reconciliation did not find exactly one matching version. No POST was retried; operator review is required.", 503);
        VerifyVersion(matches[0], name);
        return matches[0];
    }

    private async Task<List<JsonElement>> MatchingVersionsAsync(Uri project, string name, CancellationToken ct)
    {
        var matches = new List<JsonElement>();
        string? after = null;
        var cursors = new HashSet<string>();
        for (var page = 0; page < 10; page++)
        {
            var result = (await GetAsync(project, $"/agents/{name}/versions?limit=100"
                + (after is null ? "" : $"&after={Uri.EscapeDataString(after)}"), false, ct))!.Value;
            foreach (var item in result.GetProperty("data").EnumerateArray())
                if (item.GetProperty("name").GetString() == name
                    && FoundryAgentDefinition.Matches(item.GetProperty("definition")))
                    matches.Add(item.Clone());
            if (!result.GetProperty("has_more").GetBoolean())
                return matches;
            after = result.GetProperty("last_id").GetString();
            if (string.IsNullOrWhiteSpace(after) || !cursors.Add(after)) break;
        }
        throw new WorkflowException("Agent version reconciliation exceeded its page/cursor bound. No POST was retried.", 503);
    }

    private async Task<JsonElement?> ReadAgentAsync(Uri project, string name, CancellationToken ct)
    {
        var agent = await GetAsync(project, $"/agents/{name}", true, ct);
        if (agent is not null && (agent.Value.GetProperty("object").GetString() != "agent"
            || string.IsNullOrWhiteSpace(agent.Value.GetProperty("id").GetString())
            || agent.Value.GetProperty("name").GetString() != name
            || agent.Value.GetProperty("state").GetString() != "enabled"
            || agent.Value.GetProperty("configuration_state").GetString() != "enabled"))
            throw new WorkflowException("The named agent is disabled or has an unexpected identity/configuration state.", 503);
        return agent;
    }

    private static JsonElement Latest(JsonElement agent, string name)
    {
        if (agent.GetProperty("name").GetString() != name)
            throw new WorkflowException("Foundry returned an unexpected agent name.", 503);
        return agent.GetProperty("versions").GetProperty("latest");
    }

    private static void VerifyVersion(JsonElement version, string name, string? expectedVersion = null)
    {
        VerifyIdentity(version, name, expectedVersion);
        if (!FoundryAgentDefinition.Matches(version.GetProperty("definition")))
            throw new WorkflowException("The agent version definition does not exactly match the reviewed source. No binding was produced; inspect the existing version/write outcome before another execution.", 503);
    }

    private static void VerifyIdentity(JsonElement version, string name, string? expectedVersion)
    {
        if (version.GetProperty("object").GetString() != "agent.version"
            || version.GetProperty("name").GetString() != name
            || string.IsNullOrWhiteSpace(version.GetProperty("id").GetString())
            || expectedVersion is not null && version.GetProperty("version").GetString() != expectedVersion
            || version.TryGetProperty("draft", out var draft) && draft.GetBoolean()
            || version.TryGetProperty("status", out var status) && status.GetString() != "active")
            throw new WorkflowException("The agent version identity, release or provisioning state is not ready. No binding was produced.", 503);
        _ = FoundryAgentBinding.AgentVersion(version.GetProperty("version").GetString());
    }

    private async Task<JsonElement?> GetAsync(Uri project, string path, bool allowNotFound, CancellationToken ct)
    {
        using var deadline = CancellationTokenSource.CreateLinkedTokenSource(ct);
        deadline.CancelAfter(TimeSpan.FromSeconds(60));
        using var request = await RequestAsync(HttpMethod.Get, project, path, deadline.Token);
        using var response = await http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, deadline.Token);
        if (response.StatusCode == HttpStatusCode.NotFound && allowNotFound) return null;
        if (!response.IsSuccessStatusCode)
            throw new WorkflowException($"Agent read failed (HTTP {(int)response.StatusCode}); failure is not absence and no write was attempted for this read.", 503);
        await using var stream = await response.Content.ReadAsStreamAsync(deadline.Token);
        using var document = await JsonDocument.ParseAsync(stream, cancellationToken: deadline.Token);
        return document.RootElement.Clone();
    }

    private async Task<HttpRequestMessage> RequestAsync(HttpMethod method, Uri project, string path, CancellationToken ct)
    {
        var token = await credential.GetTokenAsync(new TokenRequestContext(["https://ai.azure.com/.default"]), ct);
        var request = new HttpRequestMessage(method,
            $"{project.AbsoluteUri.TrimEnd('/')}{path}{(path.Contains('?') ? "&" : "?")}api-version=v1");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token.Token);
        return request;
    }
}
