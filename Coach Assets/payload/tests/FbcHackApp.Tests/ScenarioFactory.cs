using System.Net;
using System.Collections.Concurrent;
using System.Diagnostics;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.RegularExpressions;
using Azure.Core;
using FbcHackApp.Web.Scheduling;
using FbcHackApp.Web.Security;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;

namespace FbcHackApp.Tests;

internal sealed class ScenarioFactory : WebApplicationFactory<Program>
{
    internal string RootDirectory { get; } = Path.Combine(Path.GetTempPath(), $"hotel-schedule-test-{Guid.NewGuid():N}");
    internal string StateDirectory => Path.Combine(RootDirectory, "state");
    internal string PrivateDirectory => Path.Combine(RootDirectory, ".private");
    internal string InputDirectory => Path.Combine(RootDirectory, "input");
    internal AccountStore Store => new(StateDirectory);
    internal ScheduleRepository Repository => Services.GetRequiredService<ScheduleRepository>();
    internal int Requests { get; set; }
    internal List<string> Bodies { get; } = [];
    internal string? TokenScope { get; set; }
    internal bool DeterministicCommitObserved { get; set; }
    internal ConcurrentBag<(string Message, ActivityTraceId TraceId)> WorkflowLogs { get; } = [];
    internal AccessGuideMode GuideMode { get; }
    private readonly IReadOnlyDictionary<string, string> passwords;
    private readonly string mode;
    internal static string AppRoot => Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "../../../../../src/FbcHackApp.Web"));

    internal ScenarioFactory(string mode = "ok", AccessGuideMode guideMode = AccessGuideMode.None)
    {
        this.mode = mode;
        GuideMode = guideMode;
        passwords = AccountInitializer.InitializeAsync(Store, PrivateDirectory,
            new Uri("https://example.invalid/app"), GuideMode).GetAwaiter().GetResult();
        Directory.CreateDirectory(InputDirectory);
        foreach (var file in Directory.GetFiles(Path.Combine(AppRoot, "SampleData")))
            File.Copy(file, Path.Combine(InputDirectory, Path.GetFileName(file)));
    }

    internal string Password(string user) => passwords[user];

    internal HttpClient Client() => CreateClient(new WebApplicationFactoryClientOptions
    {
        BaseAddress = new Uri("https://localhost"), AllowAutoRedirect = false
    });

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseContentRoot(AppRoot).UseEnvironment("Testing").UseSetting("APP_STATE_DIRECTORY", StateDirectory);
        builder.UseSetting("AZURE_AI_PROJECT_ENDPOINT", mode == "unconfigured" ? "" : mode == "invalid-endpoint"
            ? "https://example.invalid/" : "https://example.services.ai.azure.com/api/projects/hotel");
        builder.UseSetting("AZURE_MODEL_DEPLOYMENT_NAME", mode == "unconfigured" ? "" : "gpt-5-mini");
        builder.ConfigureServices(services =>
        {
            services.Replace(ServiceDescriptor.Singleton(new ScheduleRepository(InputDirectory, StateDirectory, "test-delivery")));
            services.Replace(ServiceDescriptor.Singleton<TokenCredential>(new FixtureCredential(this)));
            services.Replace(ServiceDescriptor.Singleton<ILogger<ScheduleWorkflow>>(new WorkflowLogger(this)));
            services.AddHttpClient("Foundry").ConfigurePrimaryHttpMessageHandler(() => new FixtureHandler(this));
        });
    }

    private sealed class WorkflowLogger(ScenarioFactory factory) : ILogger<ScheduleWorkflow>
    {
        public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel logLevel) => true;
        public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception,
            Func<TState, Exception?, string> formatter) =>
            factory.WorkflowLogs.Add((formatter(state, exception), Activity.Current?.TraceId ?? default));
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing && Directory.Exists(RootDirectory)) Directory.Delete(RootDirectory, true);
    }

    internal static FormUrlEncodedContent Form(params (string Name, string Value)[] pairs) =>
        new(pairs.Select(p => new KeyValuePair<string, string>(p.Name, p.Value)));
    internal static string Token(string html) => WebUtility.HtmlDecode(
        Regex.Match(html, "name=\"__RequestVerificationToken\"[^>]*value=\"([^\"]+)\"").Groups[1].Value);
    internal static async Task<HttpResponseMessage> Login(HttpClient client, ScenarioFactory factory,
        string user = "participant", string? password = null)
    {
        var page = await client.GetStringAsync("/Account/Login");
        return await client.PostAsync("/Account/Login", Form(("Username", user),
            ("Password", password ?? factory.Password(user)), ("__RequestVerificationToken", Token(page))));
    }
    internal static async Task<HttpResponseMessage> Post(HttpClient client, string path, object payload)
    {
        var csrf = await client.GetFromJsonAsync<JsonElement>("/api/csrf");
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/" + path) { Content = JsonContent.Create(payload) };
        request.Headers.Add("X-CSRF-TOKEN", csrf.GetProperty("token").GetString());
        return await client.SendAsync(request);
    }
    internal static async Task<RunRecord> Run(HttpClient client, string? request = null)
    {
        var response = await Post(client, "runs", new RunInput("sample-week", request ?? Guid.NewGuid().ToString()));
        Assert.True(response.IsSuccessStatusCode, await response.Content.ReadAsStringAsync());
        return (await response.Content.ReadFromJsonAsync<RunRecord>(ScheduleRepository.Json))!;
    }

    private sealed class FixtureCredential(ScenarioFactory factory) : TokenCredential
    {
        public override AccessToken GetToken(TokenRequestContext requestContext, CancellationToken cancellationToken)
        {
            factory.TokenScope = Assert.Single(requestContext.Scopes);
            return new("fixture-only-token", DateTimeOffset.UtcNow.AddMinutes(10));
        }
        public override ValueTask<AccessToken> GetTokenAsync(TokenRequestContext requestContext, CancellationToken cancellationToken) =>
            ValueTask.FromResult(GetToken(requestContext, cancellationToken));
    }

    private sealed class FixtureHandler(ScenarioFactory factory) : HttpMessageHandler
    {
        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
        {
            factory.Requests++;
            Assert.EndsWith("/api/projects/hotel/openai/v1/responses", request.RequestUri!.AbsoluteUri);
            Assert.Equal("Bearer", request.Headers.Authorization!.Scheme);
            var body = await request.Content!.ReadAsStringAsync(ct);
            factory.Bodies.Add(body);
            factory.DeterministicCommitObserved = (await factory.Repository.LoadAsync(ct)).State.Runs.Count > 0;
            if (factory.mode == "timeout") throw new TaskCanceledException("local timeout fixture");
            if (factory.mode == "fail") return new(HttpStatusCode.Forbidden) { Content = new StringContent("private upstream detail") };
            if (factory.mode == "always-retry" || factory.mode == "retry" && factory.Requests == 1)
            {
                var retry = new HttpResponseMessage(HttpStatusCode.TooManyRequests) { Content = new StringContent("") };
                retry.Headers.RetryAfter = new System.Net.Http.Headers.RetryConditionHeaderValue(TimeSpan.Zero);
                return retry;
            }
            using var json = JsonDocument.Parse(body);
            using var input = JsonDocument.Parse(json.RootElement.GetProperty("input").GetString()!);
            var findings = input.RootElement.GetProperty("findings").EnumerateArray().ToArray();
            var evidence = input.RootElement.GetProperty("evidence").EnumerateArray().ToArray();
            var answer = new Interpretation(factory.mode == "numeric" ? "There are 500 extra hours."
                    : "<script>literal qualitative text</script>",
                findings.Select(f => new EvidenceLink(f.GetProperty("findingId").GetString()!,
                    factory.mode == "bad-citation" ? ["protected-answer-key"] :
                    evidence.Where(e => e.GetProperty("property").GetString() == f.GetProperty("property").GetString()
                        && e.GetProperty("date").GetString() == f.GetProperty("date").GetString())
                        .Select(e => e.GetProperty("id").GetString()!).ToArray())).ToArray(),
                ["Which released note could clarify this difference?"]);
            return new(HttpStatusCode.OK)
            {
                Content = JsonContent.Create(new
                {
                    status = factory.mode == "incomplete" ? "incomplete" : "completed",
                    output = new[] { new { type = "message", role = "assistant",
                        content = new[] { new { type = factory.mode == "refusal" ? "refusal" : "output_text",
                            text = factory.mode == "invalid-json" ? "not-json" : JsonSerializer.Serialize(answer, ScheduleRepository.Json) } } } }
                })
            };
        }
    }
}
