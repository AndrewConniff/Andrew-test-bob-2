using System.Collections.Concurrent;
using System.Diagnostics;
using System.Xml.Linq;
using Azure.Monitor.OpenTelemetry.AspNetCore;
using FbcHackApp.Web.Scheduling;
using FbcHackApp.Web.Security;
using static FbcHackApp.Tests.ScenarioFactory;

namespace FbcHackApp.Tests;

/// <summary>Checks local telemetry wiring and redaction without contacting an ingestion service.</summary>
public sealed class TelemetryTests
{
    [Fact]
    public void Official_package_and_hosted_keyless_registration_have_no_embedded_instrumentation_key()
    {
        var project = XDocument.Load(Path.Combine(AppRoot, "FbcHackApp.Web.csproj"));
        var package = Assert.Single(project.Descendants("PackageReference"),
            item => (string?)item.Attribute("Include") == "Azure.Monitor.OpenTelemetry.AspNetCore");
        Assert.Equal("1.6.0", (string?)package.Attribute("Version"));
        Assert.Equal("Azure.Monitor.OpenTelemetry.AspNetCore", typeof(AzureMonitorOptions).Assembly.GetName().Name);

        var program = File.ReadAllText(Path.Combine(AppRoot, "Program.cs"));
        Assert.Contains("if (!local)\n{", program.ReplaceLineEndings("\n"));
        Assert.Contains("builder.Configuration[\"APPLICATIONINSIGHTS_CONNECTION_STRING\"]", program);
        Assert.Contains("string.IsNullOrWhiteSpace(monitoringConnection)", program);
        Assert.Contains(".UseAzureMonitor(options =>", program);
        Assert.Contains("options.ConnectionString = monitoringConnection;", program);
        Assert.Contains("options.Credential = credential!;", program);
        Assert.Contains("ManagedIdentityClientId = builder.Configuration[\"AZURE_CLIENT_ID\"]", program);
        Assert.Contains("options.DisableOfflineStorage = true;", program);
        Assert.Contains("options.EnableLiveMetrics = false;", program);
        Assert.Contains("Configure<AspNetCoreTraceInstrumentationOptions>(options => options.RecordException = false)", program);
        Assert.Contains("Configure<HttpClientTraceInstrumentationOptions>(options => options.RecordException = false)", program);
        Assert.Contains("tracing.AddSource(ScheduleWorkflow.ActivitySourceName)", program);
        Assert.Contains("AddFilter<OpenTelemetryLoggerProvider>", program);
        Assert.Contains("category == typeof(ScheduleWorkflow).FullName", program);
        foreach (var file in Directory.EnumerateFiles(AppRoot, "*", SearchOption.AllDirectories)
            .Where(file => !Path.GetRelativePath(AppRoot, file).Split(Path.DirectorySeparatorChar)
                .Any(part => part is "bin" or "obj" or ".private" or ".local" or "App_Data"))
            .Where(file => Path.GetExtension(file) is ".cs" or ".json" or ".config"))
            Assert.DoesNotMatch(@"(?i)InstrumentationKey\s*=", File.ReadAllText(file));
    }

    [Theory]
    [InlineData("ok", "Ready for review")]
    [InlineData("fail", "Review without AI")]
    public async Task Real_workflow_emits_correlated_stage_counts_durations_without_sensitive_content(
        string mode, string expectedStage)
    {
        var stopped = new ConcurrentBag<Activity>();
        using var listener = new ActivityListener
        {
            ShouldListenTo = source => source.Name == ScheduleWorkflow.ActivitySourceName,
            Sample = (ref ActivityCreationOptions<ActivityContext> _) => ActivitySamplingResult.AllDataAndRecorded,
            ActivityStopped = stopped.Add
        };
        ActivitySource.AddActivityListener(listener);
        using var factory = new ScenarioFactory(mode, AccessGuideMode.None);
        using var client = factory.Client();
        await Login(client, factory);
        var run = await Run(client);
        Assert.Equal(expectedStage, run.Stage);
        var operation = Assert.Single(stopped, activity => activity.OperationName == "schedule.run"
            && (string?)activity.GetTagItem("schedule.run_id") == run.Id);
        var stages = stopped.Where(activity => activity.TraceId == operation.TraceId).ToArray();
        Assert.Equal(3, stages.Length);
        Assert.Equal(expectedStage, operation.GetTagItem("schedule.stage"));
        var comparison = Assert.Single(stages, activity => activity.OperationName == "schedule.compare");
        Assert.Equal(run.Result.Findings.Length, comparison.GetTagItem("schedule.findings"));
        Assert.Equal(run.Result.Issues.Length, comparison.GetTagItem("schedule.issues"));
        var interpretation = Assert.Single(stages, activity => activity.OperationName == "schedule.interpret");
        Assert.Equal(operation.SpanId, comparison.ParentSpanId);
        Assert.Equal(operation.SpanId, interpretation.ParentSpanId);
        Assert.All(stages, activity => Assert.True(activity.Duration > TimeSpan.Zero));
        Assert.NotEmpty(factory.WorkflowLogs);
        Assert.All(factory.WorkflowLogs, log => Assert.Equal(operation.TraceId, log.TraceId));
        Assert.Contains(factory.WorkflowLogs, log => log.Message.Contains($"Run {run.Id}: deterministic stage committed"));
        var telemetry = string.Join("\n", stages.SelectMany(activity => activity.TagObjects)
            .Select(tag => $"{tag.Key}={tag.Value}").Concat(factory.WorkflowLogs.Select(log => log.Message)));
        foreach (var excluded in new[] { factory.Password("participant"), factory.Password("coach"),
            factory.RootDirectory, "Summarize the selected weekly differences.", "private upstream detail",
            "<script>", "password", "Authorization", "Bearer", "protected-answer-key" })
            Assert.DoesNotContain(excluded, telemetry, StringComparison.OrdinalIgnoreCase);
        Assert.Empty(Directory.GetFiles(factory.RootDirectory, "*-access.*", SearchOption.AllDirectories));
    }

    [Fact]
    public async Task Guide_free_initializer_writes_only_hashed_accounts_and_rejects_replacement()
    {
        var root = Path.Combine(Path.GetTempPath(), $"hotel-guide-free-test-{Guid.NewGuid():N}");
        var privateDirectory = Path.Combine(root, ".private");
        var store = new AccountStore(Path.Combine(root, "state"));
        try
        {
            var passwords = await AccountInitializer.InitializeAsync(store, privateDirectory);
            Assert.False(Directory.Exists(privateDirectory));
            Assert.Equal(2, passwords.Count);
            Assert.Empty(Directory.GetFiles(root, "*-access.*", SearchOption.AllDirectories));
            var original = await File.ReadAllTextAsync(Path.Combine(root, "state", "accounts.json"));
            Assert.All(passwords.Values, password => Assert.DoesNotContain(password, original));
            await Assert.ThrowsAsync<IOException>(() => AccountInitializer.InitializeAsync(store, privateDirectory));
            Assert.Equal(original, await File.ReadAllTextAsync(Path.Combine(root, "state", "accounts.json")));
            if (Environment.GetEnvironmentVariable("FBC_TEST_GUIDE_FREE") == "1")
            {
                await Assert.ThrowsAsync<InvalidOperationException>(() => AccountInitializer.InitializeAsync(
                    store, privateDirectory, guideMode: AccessGuideMode.PrivateFiles));
                Assert.False(Directory.Exists(privateDirectory));
            }
        }
        finally
        {
            if (Directory.Exists(root)) Directory.Delete(root, true);
        }
    }
}
