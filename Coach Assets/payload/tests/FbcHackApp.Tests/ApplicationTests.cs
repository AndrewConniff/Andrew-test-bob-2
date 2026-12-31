using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using FbcHackApp.Web.Security;
using FbcHackApp.Web.Scheduling;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;
using static FbcHackApp.Tests.ScenarioFactory;

namespace FbcHackApp.Tests;

/// <summary>Retains the reusable authentication checks and tests the actual schedule API.</summary>
public sealed class ApplicationTests
{
    [Fact]
    public async Task Initialization_keeps_separate_credentials_in_memory_unless_guides_are_explicit_and_never_resets()
    {
        var guideMode = Environment.GetEnvironmentVariable("FBC_TEST_WRITE_ACCESS_GUIDES") == "1"
            ? AccessGuideMode.PrivateFiles : AccessGuideMode.None;
        using var factory = new ScenarioFactory(guideMode: guideMode);
        var stored = await factory.Store.ReadAsync();
        Assert.NotEqual(factory.Password("participant"), factory.Password("coach"));
        Assert.All(stored, account =>
        {
            Assert.NotEqual(factory.Password(account.Username), account.PasswordHash);
            Assert.Matches("^[A-Za-z2-9]{8}$", factory.Password(account.Username));
            Assert.NotEqual(PasswordVerificationResult.Failed, new PasswordHasher<AppAccount>()
                .VerifyHashedPassword(account, account.PasswordHash, factory.Password(account.Username)));
            if (factory.GuideMode == AccessGuideMode.PrivateFiles)
            {
                var instructions = File.ReadAllText(Path.Combine(factory.PrivateDirectory, $"{account.Username}-access.md"));
                Assert.Contains($"Username: `{account.Username}`", instructions);
                Assert.Contains($"Password: `{factory.Password(account.Username)}`", instructions);
                Assert.Contains("https://example.invalid/app", instructions);
                Assert.DoesNotContain(factory.Password(account.Role == "Coach" ? "participant" : "coach"), instructions);
                using var json = JsonDocument.Parse(File.ReadAllText(
                    Path.Combine(factory.PrivateDirectory, $"{account.Username}-access.json")));
                Assert.Equal(account.Username, json.RootElement.GetProperty("username").GetString());
                Assert.Equal(factory.Password(account.Username), json.RootElement.GetProperty("password").GetString());
                Assert.Equal(account.Role, json.RootElement.GetProperty("role").GetString());
            }
        });
        if (factory.GuideMode == AccessGuideMode.None)
        {
            Assert.False(Directory.Exists(factory.PrivateDirectory));
            Assert.Empty(Directory.GetFiles(factory.RootDirectory, "*-access.*", SearchOption.AllDirectories));
        }
        var original = await File.ReadAllTextAsync(Path.Combine(factory.StateDirectory, "accounts.json"));
        Assert.All(stored, account => Assert.DoesNotContain(factory.Password(account.Username), original));
        await Assert.ThrowsAsync<IOException>(() => AccountInitializer.InitializeAsync(factory.Store, factory.PrivateDirectory,
            guideMode: factory.GuideMode));
        Assert.Equal(original, await File.ReadAllTextAsync(Path.Combine(factory.StateDirectory, "accounts.json")));
    }

    [Fact]
    public async Task Login_roles_csrf_session_logout_and_private_paths_are_enforced()
    {
        using var factory = new ScenarioFactory();
        using var client = factory.Client();
        Assert.Equal(HttpStatusCode.Redirect, (await client.GetAsync("/")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/state")).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PostAsync("/Account/Login",
            Form(("Username", "participant"), ("Password", factory.Password("participant"))))).StatusCode);
        var page = await client.GetStringAsync("/Account/Login");
        var login = await client.PostAsync("/Account/Login", Form(
            ("Username", "participant"), ("Password", factory.Password("participant")), ("Role", "Coach"),
            ("ReturnUrl", "https://example.invalid"), ("__RequestVerificationToken", Token(page))));
        Assert.Equal("/", login.Headers.Location!.OriginalString);
        var cookies = string.Join(";", login.Headers.GetValues("Set-Cookie"));
        Assert.Contains("HttpOnly", cookies, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("secure", cookies, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("samesite=lax", cookies, StringComparison.OrdinalIgnoreCase);
        var options = factory.Services.GetRequiredService<IOptionsMonitor<CookieAuthenticationOptions>>()
            .Get(CookieAuthenticationDefaults.AuthenticationScheme);
        Assert.Equal(TimeSpan.FromHours(2), options.ExpireTimeSpan);
        Assert.False(options.SlidingExpiration);
        Assert.Contains("Weekly variance review", await client.GetStringAsync("/"));
        Assert.Equal(HttpStatusCode.Forbidden, (await client.GetAsync("/Coach")).StatusCode);
        foreach (var path in new[] { "/.private/coach-access.md", "/App_Data/accounts.json", "/SampleData/release.json" })
            Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync(path)).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PostAsJsonAsync("/api/runs",
            new RunInput("sample-week", Guid.NewGuid().ToString()))).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await Post(client, "reset", new ResetInput("test-delivery"))).StatusCode);
        Assert.Equal(HttpStatusCode.MethodNotAllowed, (await client.GetAsync("/Account/Logout")).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PostAsync("/Account/Logout", Form())).StatusCode);
        var html = await client.GetStringAsync("/");
        Assert.Equal(HttpStatusCode.Redirect, (await client.PostAsync("/Account/Logout",
            Form(("__RequestVerificationToken", Token(html))))).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/state")).StatusCode);
        await Login(client, factory, "coach");
        Assert.Contains("Coach delivery controls", await client.GetStringAsync("/Coach"));
    }

    [Fact]
    public async Task Lockout_persists_expires_and_bad_login_never_echoes_password()
    {
        using var factory = new ScenarioFactory();
        var service = new AccountService(factory.Store, new PasswordHasher<AppAccount>(), TimeProvider.System);
        for (var n = 0; n < 5; n++) Assert.Null(await service.AuthenticateAsync("participant", "incorrect"));
        var recreated = new AccountService(factory.Store, new PasswordHasher<AppAccount>(), TimeProvider.System);
        Assert.Null(await recreated.AuthenticateAsync("participant", factory.Password("participant")));
        var later = new AccountService(factory.Store, new PasswordHasher<AppAccount>(), new LaterClock());
        Assert.NotNull(await later.AuthenticateAsync("participant", factory.Password("participant")));
        using var client = factory.Client();
        var response = await Login(client, factory, "participant", "never-echo-password-marker");
        var html = await response.Content.ReadAsStringAsync();
        Assert.Contains("Sign-in failed", html);
        Assert.DoesNotContain("never-echo-password-marker", html);
    }

    [Fact]
    public async Task Security_stamp_revokes_cookie_and_broken_auth_fails_closed()
    {
        using var factory = new ScenarioFactory();
        using var client = factory.Client();
        await Login(client, factory);
        await factory.Store.UpdateAsync(accounts =>
        {
            accounts[0] = accounts[0] with { SecurityStamp = "changed" };
            return true;
        });
        Assert.Equal(HttpStatusCode.Redirect, (await client.GetAsync("/")).StatusCode);
        await Login(client, factory);
        await File.WriteAllTextAsync(Path.Combine(factory.StateDirectory, "accounts.json"), "invalid-json");
        var failed = await client.GetAsync("/");
        Assert.Equal(HttpStatusCode.InternalServerError, failed.StatusCode);
        Assert.DoesNotContain(factory.RootDirectory, await failed.Content.ReadAsStringAsync());
    }

    [Fact]
    public async Task Fixture_comparison_is_exact_repeatable_and_durable_before_real_adapter()
    {
        using var factory = new ScenarioFactory();
        using var client = factory.Client();
        await Login(client, factory);
        var releaseResponse = await client.GetAsync("/api/release");
        Assert.True(releaseResponse.Headers.CacheControl!.NoStore);
        var release = await releaseResponse.Content.ReadFromJsonAsync<Release>(ScheduleRepository.Json);
        Assert.Contains("protected key", release!.Notice);
        Assert.Equal(3, release.Properties.Count);
        var run = await Run(client);
        Assert.Equal("Ready for review", run.Stage);
        Assert.Equal(4, run.Result.Sources.Length);
        Assert.Equal(7, run.Result.Sources[0].Rows);
        Assert.Empty(run.Result.Issues);
        // Eight changed blocks plus zero-net coverage findings for Downtown and the moved porter block.
        Assert.Equal(10, run.Result.Findings.Length);
        Assert.Contains(run.Result.Findings, f => f.Kind == "Headcount up" && f.HoursDelta == 12);
        Assert.Contains(run.Result.Findings, f => f.Kind == "Headcount down" && f.HoursDelta == -8);
        Assert.Contains(run.Result.Findings, f => f.Kind == "Extended" && f.Property == "AP" && f.HoursDelta == 1);
        Assert.Contains(run.Result.Findings, f => f.Kind == "Shortened" && f.HoursDelta == -6);
        Assert.Contains(run.Result.Findings, f => f.Kind == "Moved" && f.HoursDelta == 0);
        Assert.Contains(run.Result.Findings, f => f.Kind == "Removed" && f.HoursDelta == -6);
        Assert.Contains(run.Result.Findings, f => f.Kind == "Added" && f.HoursDelta == 3);
        Assert.Contains(run.Result.Findings, f => f.Kind == "Coverage change" && f.Property == "DT");
        var downtown = Assert.Single(run.Result.Totals, t => t.Property == "DT");
        Assert.Equal(48, downtown.PlanHours);
        Assert.Equal(0, downtown.Delta);
        Assert.Equal(-3, Assert.Single(run.Result.Coverage, c => c.Property == "DT" && c.Hour == new DateTime(2027, 1, 12, 7, 0, 0)).Delta);
        Assert.Equal(3, Assert.Single(run.Result.Coverage, c => c.Property == "DT" && c.Hour == new DateTime(2027, 1, 13, 0, 0, 0)).Delta);
        var repeated = await Run(client);
        Assert.NotEqual(run.Id, repeated.Id);
        Assert.Equal(JsonSerializer.Serialize(run.Result), JsonSerializer.Serialize(repeated.Result));
        Assert.Equal(2, factory.Requests);
        Assert.True(factory.DeterministicCommitObserved);
        using var request = JsonDocument.Parse(factory.Bodies[0]);
        Assert.Equal("gpt-5-mini", request.RootElement.GetProperty("model").GetString());
        Assert.Equal(1000, request.RootElement.GetProperty("max_output_tokens").GetInt32());
        Assert.False(request.RootElement.GetProperty("store").GetBoolean());
        var prompt = request.RootElement.GetProperty("input").GetString()!;
        Assert.DoesNotContain("Unrelated sample event", prompt);
        Assert.DoesNotContain("password", prompt, StringComparison.OrdinalIgnoreCase);
        Assert.Equal("https://ai.azure.com/.default", factory.TokenScope);
        var recurrence = run.Recurrence;
        Assert.Equal(48, recurrence[0].CumulativeHours);
        Assert.True(recurrence[0].ProvisionalRecurring);
        Assert.Equal(4, recurrence[0].Weeks);
        Assert.False(Assert.Single(recurrence, r => r.Role == "Porter").ProvisionalRecurring);
    }

    [Fact]
    public async Task Reviewer_history_is_attributable_idempotent_conflict_checked_and_survives_rerun_restart()
    {
        using var factory = new ScenarioFactory();
        using var client = factory.Client();
        await Login(client, factory);
        var requestId = Guid.NewGuid().ToString();
        var run = await Run(client, requestId);
        Assert.Equal(run.Id, (await Run(client, requestId)).Id);
        Assert.Equal(1, factory.Requests);
        var finding = run.Result.Findings[0];
        var input = new ReviewInput(run.Id, finding.Id, Guid.NewGuid().ToString(), "Dismiss", "Confirmed sample exception", "", 0);
        var decision = await (await Post(client, "reviews", input)).Content.ReadFromJsonAsync<ReviewEvent>(ScheduleRepository.Json);
        Assert.Equal("participant", decision!.Reviewer);
        Assert.True(decision.At <= DateTimeOffset.UtcNow);
        Assert.Equal(1, decision.Revision);
        Assert.Equal(HttpStatusCode.OK, (await Post(client, "reviews", input)).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await Post(client, "reviews", input with { Reason = "Different" })).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await Post(client, "reviews", input with { RequestId = Guid.NewGuid().ToString() })).StatusCode);
        var again = await Run(client);
        Assert.Equal(finding.Id, again.Result.Findings[0].Id);
        var fromNewRepository = new ScheduleRepository(factory.InputDirectory, factory.StateDirectory, "test-delivery");
        var snapshot = await fromNewRepository.LoadAsync(default);
        Assert.Single(snapshot.State.Reviews);
        Assert.Equal(2, snapshot.State.Runs.Count);
        Assert.Equal(finding.Id, snapshot.State.Reviews[0].FindingId);
        await File.AppendAllTextAsync(Path.Combine(factory.InputDirectory, "cc.csv"), "\nCC,2027-01-16,porter,09:00,12:00,2");
        var changed = await Run(client);
        var newFinding = Assert.Single(changed.Result.Findings, f => f.Date == new DateOnly(2027, 1, 16));
        Assert.DoesNotContain(snapshot.State.Reviews, d => d.FindingId == newFinding.Id);
        Assert.Equal(Assert.Single(run.Result.Findings, f => f.Role == "Porter" && f.Kind == "Coverage change").Id,
            Assert.Single(changed.Result.Findings, f => f.Role == "Porter" && f.Kind == "Coverage change").Id);
    }

    [Theory]
    [InlineData("Accept", "", "")]
    [InlineData("More analysis", "", "")]
    [InlineData("Escalate", "Check original export", "Forecasting lead")]
    public async Task Required_decisions_and_simulated_escalation_work(string decision, string reason, string target)
    {
        using var factory = new ScenarioFactory();
        using var client = factory.Client();
        await Login(client, factory);
        var run = await Run(client);
        var result = await Post(client, "reviews", new ReviewInput(run.Id, run.Result.Findings[0].Id,
            Guid.NewGuid().ToString(), decision, reason, target, 0));
        Assert.Equal(HttpStatusCode.OK, result.StatusCode);
        Assert.Equal(1, factory.Requests); // Only inference; no outbound escalation call.
    }

    [Fact]
    public async Task Bad_decisions_wrong_finding_and_invalid_batches_are_rejected()
    {
        using var factory = new ScenarioFactory();
        using var client = factory.Client();
        await Login(client, factory);
        var run = await Run(client);
        var input = new ReviewInput(run.Id, run.Result.Findings[0].Id, Guid.NewGuid().ToString(), "Dismiss", "", "", 0);
        Assert.Equal(HttpStatusCode.BadRequest, (await Post(client, "reviews", input)).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await Post(client, "reviews", input with { Decision = "Escalate", Target = "email@example.invalid" })).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await Post(client, "reviews", input with { Decision = "Accept", FindingId = "unrelated" })).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await Post(client, "runs", new RunInput("../protected", Guid.NewGuid().ToString()))).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await Post(client, "runs", new RunInput("sample-week", "bad-id"))).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync("/api/protected")).StatusCode);
    }

    [Theory]
    [InlineData("release.json", true)]
    [InlineData("release.json", false)]
    [InlineData("plan.csv", true)]
    [InlineData("plan.csv", false)]
    public async Task Required_data_missing_or_malformed_never_becomes_empty_success(string filename, bool missing)
    {
        using var factory = new ScenarioFactory();
        using var client = factory.Client();
        await Login(client, factory);
        var path = Path.Combine(factory.InputDirectory, filename);
        if (missing) File.Delete(path); else await File.WriteAllTextAsync(path, "invalid-schema");
        var result = await Post(client, "runs", new RunInput("sample-week", Guid.NewGuid().ToString()));
        Assert.Contains(result.StatusCode, new[] { HttpStatusCode.UnprocessableEntity, HttpStatusCode.BadRequest });
        Assert.Equal(0, factory.Requests);
        Assert.Empty((await factory.Repository.LoadAsync(default)).State.Runs);
    }

    [Theory]
    [InlineData("fail")]
    [InlineData("bad-citation")]
    [InlineData("incomplete")]
    [InlineData("numeric")]
    [InlineData("refusal")]
    [InlineData("invalid-json")]
    [InlineData("unconfigured")]
    [InlineData("invalid-endpoint")]
    [InlineData("timeout")]
    public async Task Foundry_failures_keep_computed_results_without_inventing_an_answer(string mode)
    {
        using var factory = new ScenarioFactory(mode);
        using var client = factory.Client();
        await Login(client, factory);
        var run = await Run(client);
        Assert.Equal("Review without AI", run.Stage);
        Assert.Null(run.Interpretation);
        Assert.NotEmpty(run.Error!);
        Assert.Contains(run.Result.Findings, f => f.HoursDelta == 12);
        Assert.DoesNotContain("private upstream detail", run.Error);
        Assert.NotNull((await factory.Repository.LoadAsync(default)).State.Runs[0].Result);
    }

    [Fact]
    public async Task Chat_has_real_adapter_csrf_bounds_evidence_validation_and_persisted_budget()
    {
        using var factory = new ScenarioFactory();
        using var client = factory.Client();
        await Login(client, factory);
        var run = await Run(client);
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PostAsJsonAsync("/api/chat",
            new ChatInput(run.Id, "Question"))).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await Post(client, "chat", new ChatInput(run.Id, " "))).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await Post(client, "chat", new ChatInput(run.Id, new string('x', 501)))).StatusCode);
        for (var i = 0; i < 4; i++)
        {
            var response = await Post(client, "chat", new ChatInput(run.Id, "What should operations ask workforce management?"));
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var answer = await response.Content.ReadFromJsonAsync<ChatAnswer>(ScheduleRepository.Json);
            Assert.Equal(3 - i, answer!.RemainingRequests);
        }
        Assert.Equal(HttpStatusCode.TooManyRequests, (await Post(client, "chat", new ChatInput(run.Id, "Again"))).StatusCode);
        Assert.Equal(5, factory.Requests);
        Assert.Equal(4, (await factory.Repository.LoadAsync(default)).State.Runs[0].ChatRequests);
    }

    [Fact]
    public async Task Transient_model_error_is_retried_only_once()
    {
        using var factory = new ScenarioFactory("retry");
        using var client = factory.Client();
        await Login(client, factory);
        Assert.Equal("Ready for review", (await Run(client)).Stage);
        Assert.Equal(2, factory.Requests);
    }

    [Fact]
    public async Task Exhausted_transient_retries_preserve_results_and_never_loop()
    {
        using var factory = new ScenarioFactory("always-retry");
        using var client = factory.Client();
        await Login(client, factory);
        var run = await Run(client);
        Assert.Equal("Review without AI", run.Stage);
        Assert.Null(run.Interpretation);
        Assert.Equal(2, factory.Requests);
    }

    [Fact]
    public async Task Delivery_lock_conflict_is_visible_and_coach_reset_is_namespace_scoped()
    {
        using var factory = new ScenarioFactory();
        using var client = factory.Client();
        await Login(client, factory);
        _ = await Run(client);
        await using (var held = await factory.Repository.LockAsync(default))
            Assert.Equal(HttpStatusCode.Conflict, (await Post(client, "runs",
                new RunInput("sample-week", Guid.NewGuid().ToString()))).StatusCode);
        var other = new ScheduleRepository(factory.InputDirectory, factory.StateDirectory, "another-delivery");
        await using (var held = await other.LockAsync(default))
        {
            var state = await other.LoadAsync(default);
            state.State.Runs.Add((await factory.Repository.LoadAsync(default)).State.Runs[0]);
            await other.SaveAsync(state, held, default);
        }
        await Login(client, factory, "coach");
        Assert.Equal(HttpStatusCode.BadRequest, (await Post(client, "reset", new ResetInput("wrong"))).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await Post(client, "reset", new ResetInput("test-delivery"))).StatusCode);
        Assert.Empty((await factory.Repository.LoadAsync(default)).State.Runs);
        Assert.Single((await other.LoadAsync(default)).State.Runs);
        Assert.True(File.Exists(Path.Combine(factory.InputDirectory, "plan.csv")));
        Assert.Equal(2, (await factory.Store.ReadAsync()).Count);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("http://example.invalid/container/accounts.json")]
    [InlineData("https://example.invalid/container/accounts.json?sig=private-test-marker")]
    [InlineData("https://user:password@example.invalid/container/accounts.json")]
    public void Hosted_storage_rejects_missing_insecure_or_secret_urls(string? value)
    {
        var config = new Microsoft.Extensions.Configuration.ConfigurationBuilder().AddInMemoryCollection(
            new Dictionary<string, string?> { ["APP_ACCOUNTS_BLOB_URI"] = value }).Build();
        Assert.Throws<InvalidOperationException>(() => HostedSettings.BlobUri(config, "APP_ACCOUNTS_BLOB_URI"));
    }

    private sealed class LaterClock : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => DateTimeOffset.UtcNow.AddMinutes(6);
    }
}
