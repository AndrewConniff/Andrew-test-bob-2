using System.Security.Claims;
using Azure.Core;
using Azure.Identity;
using Azure.Monitor.OpenTelemetry.AspNetCore;
using Azure.Storage.Blobs;
using FbcHackApp.Web.Security;
using FbcHackApp.Web.Scheduling;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using OpenTelemetry.Instrumentation.AspNetCore;
using OpenTelemetry.Instrumentation.Http;
using OpenTelemetry.Logs;
using OpenTelemetry.Trace;

var initialize = args.Contains("--initialize-accounts", StringComparer.Ordinal);
if (args.Contains("--initialize-foundry-agent", StringComparer.Ordinal)
    || args.Contains("--create-foundry-agent-version", StringComparer.Ordinal))
    throw new InvalidOperationException("This learner support package never creates an agent or version. Configure your own produced agent with Configure-Agent.ps1.");
if (args.Contains("--plan", StringComparer.Ordinal) || args.Contains("--dry-run", StringComparer.Ordinal))
{
    Console.WriteLine("""
        Plan only: no configuration files, credentials, tools, network, accounts or guides are accessed.
        Future authorized account execution: --initialize-accounts; requires published app, private
        account Blob URI, human credential, restrictive private output directory and application URL.
        Agent integration not configured is a supported state. Learners create their own project/model/agent.
        Configure-Agent.ps1 consumes the actual project endpoint, agent name and immutable returned version
        only after those producers and the scoped app-identity grant exist. No model or canned fallback.
        Account initialization returns before the web host, account/session loading and telemetry startup.
        Cloud build, artifact retrieval, uploads and all initialization need separate execution authority.
        """);
    return;
}
var hostArgs = args.Where(arg => arg != "--initialize-accounts").ToArray();
var builder = WebApplication.CreateBuilder(hostArgs);
var local = builder.Environment.IsDevelopment() || builder.Environment.IsEnvironment("Testing");
builder.Configuration.AddJsonFile(".local/appsettings.json", optional: true, reloadOnChange: false)
    .AddEnvironmentVariables().AddCommandLine(hostArgs);
var stateDirectory = Path.GetFullPath(
    builder.Configuration["APP_STATE_DIRECTORY"] ?? "App_Data", builder.Environment.ContentRootPath);

TokenCredential? credential = null;
AccountStore accounts;
if (local)
{
    accounts = new AccountStore(stateDirectory);
}
else
{
    credential = initialize ? new DefaultAzureCredential(new DefaultAzureCredentialOptions
    {
        ExcludeEnvironmentCredential = true, ExcludeWorkloadIdentityCredential = true,
        ExcludeManagedIdentityCredential = true, ExcludeInteractiveBrowserCredential = true
    }) : new DefaultAzureCredential(new DefaultAzureCredentialOptions
    {
        ManagedIdentityClientId = builder.Configuration["AZURE_CLIENT_ID"]
            ?? throw new InvalidOperationException("AZURE_CLIENT_ID is required for the hosted managed identity."),
        ExcludeEnvironmentCredential = true, ExcludeWorkloadIdentityCredential = true,
        ExcludeVisualStudioCredential = true, ExcludeVisualStudioCodeCredential = true,
        ExcludeAzureCliCredential = true, ExcludeAzurePowerShellCredential = true,
        ExcludeAzureDeveloperCliCredential = true, ExcludeInteractiveBrowserCredential = true,
        ExcludeBrokerCredential = true
    });
    accounts = new AccountStore(new BlobClient(
        HostedSettings.BlobUri(builder.Configuration, "APP_ACCOUNTS_BLOB_URI"), credential));
}

if (initialize)
{
    var privateDirectory = Path.GetFullPath(
        builder.Configuration["APP_PRIVATE_DIRECTORY"] ?? ".private", builder.Environment.ContentRootPath);
    var applicationUrl = builder.Configuration["APP_PUBLIC_URL"];
    await AccountInitializer.InitializeAsync(accounts, privateDirectory,
        applicationUrl is null ? null : new Uri(applicationUrl, UriKind.Absolute),
        AccessGuideMode.PrivateFiles);
    Console.WriteLine($"Participant instructions: {Path.Combine(privateDirectory, "participant-access.md")}");
    return;
}

// APP_PUBLIC_URL binds the deployer-reviewed ACA HTTP-ingress boundary to platform metadata.
// The URL/metadata alone do not prove isolation; direct backend TCP exposure requires a new trust review.
var containerAppName = Environment.GetEnvironmentVariable("CONTAINER_APP_NAME");
var containerAppRevision = Environment.GetEnvironmentVariable("CONTAINER_APP_REVISION");
var containerAppHostname = Environment.GetEnvironmentVariable("CONTAINER_APP_HOSTNAME");
var containerAppDnsSuffix = Environment.GetEnvironmentVariable("CONTAINER_APP_ENV_DNS_SUFFIX");
var containerAppPort = Environment.GetEnvironmentVariable("CONTAINER_APP_PORT");
var containerAppsIngress = new[] { containerAppName, containerAppRevision, containerAppHostname,
    containerAppDnsSuffix, containerAppPort }.Any(value => value is not null);
if (string.Equals(builder.Configuration["ASPNETCORE_FORWARDEDHEADERS_ENABLED"], "true", StringComparison.OrdinalIgnoreCase)
    || string.Equals(builder.Configuration["FORWARDEDHEADERS_ENABLED"], "true", StringComparison.OrdinalIgnoreCase)
    || (AppContext.TryGetSwitch("Microsoft.AspNetCore.HttpOverrides.IgnoreUnknownProxiesWithoutFor", out var ignoreUnknownProxies)
        && ignoreUnknownProxies))
    throw new InvalidOperationException("Broad forwarded-header trust is not supported. Use the reviewed scheme-only ingress configuration.");
var forwardedScheme = new ForwardedHeadersOptions
{
    ForwardedHeaders = ForwardedHeaders.XForwardedProto,
    ForwardLimit = 1
};
if (containerAppsIngress)
{
    var reviewedPublicUrlText = builder.Configuration["APP_PUBLIC_URL"];
    var platformPublicHost = $"{containerAppName}.{containerAppDnsSuffix}";
    var reviewedAuthorityText = reviewedPublicUrlText is { } urlText && urlText.EndsWith('/')
        ? urlText[..^1] : reviewedPublicUrlText;
    if (local || string.IsNullOrWhiteSpace(containerAppName) || string.IsNullOrWhiteSpace(containerAppDnsSuffix)
        || !Uri.TryCreate(reviewedPublicUrlText, UriKind.Absolute, out var reviewedPublicUrl)
        || reviewedPublicUrl.Scheme != Uri.UriSchemeHttps || !reviewedPublicUrl.IsDefaultPort
        || reviewedPublicUrl.HostNameType != UriHostNameType.Dns
        || reviewedPublicUrl.UserInfo.Length != 0 || reviewedPublicUrl.Query.Length != 0
        || reviewedPublicUrl.Fragment.Length != 0 || reviewedPublicUrl.AbsolutePath != "/"
        || !string.Equals(reviewedPublicUrl.Host, platformPublicHost, StringComparison.OrdinalIgnoreCase)
        || (!string.Equals(reviewedAuthorityText, $"https://{platformPublicHost}", StringComparison.OrdinalIgnoreCase)
            && !string.Equals(reviewedAuthorityText, $"https://{platformPublicHost}:443", StringComparison.OrdinalIgnoreCase))
        || containerAppRevision is null || !containerAppRevision.StartsWith(containerAppName + "--", StringComparison.Ordinal)
        || containerAppRevision.Length <= containerAppName.Length + 2
        || containerAppHostname != $"{containerAppRevision}.{containerAppDnsSuffix}" || containerAppPort != "8080"
        || builder.Configuration["ASPNETCORE_URLS"] != "http://+:8080"
        || (builder.Configuration["urls"] is { } urls && urls != "http://+:8080")
        || builder.Configuration.GetSection("Kestrel:Endpoints").Exists())
        throw new InvalidOperationException("APP_PUBLIC_URL must be the reviewed HTTPS root URL matching Container Apps metadata and the HTTP-only ingress listener on port 8080.");
    // ACA overwrites X-Forwarded-Proto. No client IP, host or prefix forwarding is enabled.
    // The local options exception relies on managed HTTP-only ingress, NOT guessed proxy IP ranges.
    forwardedScheme.KnownProxies.Clear();
    forwardedScheme.KnownIPNetworks.Clear();
}
// Validate partial settings, but allow completely absent learner agent configuration in hosted support.
_ = FoundryAgentBinding.Read(builder.Configuration, required: false);
_ = await accounts.ReadAsync();
if (!local)
{
    var monitoringConnection = builder.Configuration["APPLICATIONINSIGHTS_CONNECTION_STRING"];
    if (string.IsNullOrWhiteSpace(monitoringConnection))
        throw new InvalidOperationException("APPLICATIONINSIGHTS_CONNECTION_STRING is required for hosted telemetry.");
    builder.Services.AddOpenTelemetry()
        .UseAzureMonitor(options =>
        {
            // The connection setting identifies the workspace; the existing UAMI authenticates ingestion.
            options.ConnectionString = monitoringConnection;
            options.Credential = credential!;
            options.DisableOfflineStorage = true;
            options.EnableLiveMetrics = false;
        })
        .WithTracing(tracing => tracing.AddSource(ScheduleWorkflow.ActivitySourceName));
    builder.Services.Configure<AspNetCoreTraceInstrumentationOptions>(options => options.RecordException = false);
    builder.Services.Configure<HttpClientTraceInstrumentationOptions>(options => options.RecordException = false);
    // Framework exception logs can contain local paths. Export only the bounded workflow events.
    builder.Logging.AddFilter<OpenTelemetryLoggerProvider>((category, level) =>
        category == typeof(ScheduleWorkflow).FullName && level >= LogLevel.Information);
}
builder.Services.AddSingleton<TokenCredential>(credential ?? new DefaultAzureCredential(new DefaultAzureCredentialOptions
{
    ExcludeEnvironmentCredential = true, ExcludeWorkloadIdentityCredential = true,
    ExcludeInteractiveBrowserCredential = true
}));
builder.Services.AddHttpClient("Foundry", client => client.Timeout = Timeout.InfiniteTimeSpan)
    .ConfigurePrimaryHttpMessageHandler(() => new HttpClientHandler { AllowAutoRedirect = false });
var delivery = builder.Configuration["APP_DELIVERY_ID"] ?? (local ? "local-sample" :
    throw new InvalidOperationException("APP_DELIVERY_ID is required."));
builder.Services.AddSingleton(local
    ? new ScheduleRepository(Path.Combine(builder.Environment.ContentRootPath, "SampleData"), stateDirectory, delivery)
    : new ScheduleRepository(
        ScheduleRepository.ContainerUri(builder.Configuration, "APP_INPUT_CONTAINER_URI"),
        ScheduleRepository.ContainerUri(builder.Configuration, "APP_RESULTS_CONTAINER_URI"), credential!, delivery,
        builder.Configuration["APP_INPUT_STAGE"] ?? "start"));
builder.Services.AddSingleton<VarianceEngine>();
builder.Services.AddTransient<FoundryInterpreter>();
builder.Services.AddTransient<ScheduleWorkflow>();
builder.Services.AddSingleton(accounts);
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<IPasswordHasher<AppAccount>, PasswordHasher<AppAccount>>();
builder.Services.AddSingleton<AccountService>();
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.HttpOnly = true;
    options.Cookie.SecurePolicy = local ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
});
builder.Services.AddRazorPages(options =>
{
    options.Conventions.AuthorizeFolder("/");
    options.Conventions.AllowAnonymousToPage("/Account/Login");
    options.Conventions.AuthorizePage("/Coach", "Coach");
});
builder.Services.AddAuthorizationBuilder().AddPolicy("Coach", policy => policy.RequireRole("Coach"));
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(options =>
{
    options.Cookie.Name = local ? "fbc-session" : "__Host-fbc-session";
    options.Cookie.HttpOnly = true;
    options.Cookie.SecurePolicy = local ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.LoginPath = "/Account/Login";
    options.ExpireTimeSpan = TimeSpan.FromHours(2);
    options.SlidingExpiration = false;
    options.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
    options.Events.OnValidatePrincipal = async context =>
    {
        var stored = await accounts.ReadAsync();
        var current = stored.SingleOrDefault(account => account.Username == context.Principal?.Identity?.Name);
        if (current is null
            || current.SecurityStamp != context.Principal?.FindFirstValue("security-stamp")
            || current.Role != context.Principal?.FindFirstValue(ClaimTypes.Role))
            context.RejectPrincipal();
    };
});

var protection = builder.Services.AddDataProtection().SetApplicationName("FbcHackApp");
if (local)
    protection.PersistKeysToFileSystem(new DirectoryInfo(Path.Combine(stateDirectory, "keys")));
else
    protection.PersistKeysToAzureBlobStorage(
        HostedSettings.BlobUri(builder.Configuration, "APP_SESSION_KEYS_BLOB_URI"), credential!);

var app = builder.Build();
app.UseExceptionHandler(handler => handler.Run(async context =>
{
    var error = context.Features.Get<Microsoft.AspNetCore.Diagnostics.IExceptionHandlerFeature>()?.Error;
    var status = error is Microsoft.AspNetCore.Antiforgery.AntiforgeryValidationException ? 400
        : error is WorkflowException known ? known.StatusCode
        : error is FileNotFoundException ? 422
        : error is Azure.RequestFailedException { Status: 409 or 412 } ? 409 : 500;
    context.Response.StatusCode = status;
    var message = error is WorkflowException expected ? expected.Message
        : status == 422 ? "Required data is missing or malformed. Ask the coach to check the released fixtures."
        : status == 409 ? "The saved state changed. Refresh and retry."
        : "The request failed. Ask the operator to check the application logs.";
    await context.Response.WriteAsJsonAsync(new { error = message });
}));
if (containerAppsIngress)
    app.Use(async (context, next) =>
    {
        var scheme = context.Request.Headers[ForwardedHeadersDefaults.XForwardedProtoHeaderName];
        if (scheme.Count != 1 || !string.Equals(scheme[0], Uri.UriSchemeHttps, StringComparison.Ordinal))
            throw new WorkflowException("Managed HTTPS ingress scheme is missing or invalid. No forwarded client data was trusted.", 400);
        await next();
    });
app.UseForwardedHeaders(forwardedScheme);
if (!local)
    app.UseHsts();
app.UseStaticFiles();
app.UseRouting();
app.UseAuthentication();
app.UseAuthorization();
app.Use(async (context, next) =>
{
    context.Response.Headers.CacheControl = "no-store";
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["Content-Security-Policy"] =
        "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'self'";
    await next();
});
var api = app.MapGroup("/api").RequireAuthorization();
api.MapGet("/agent-status", (FoundryInterpreter interpreter) => new
{
    configured = interpreter.Configured,
    state = interpreter.Configured ? "Agent integration configured; runtime invocation not yet verified"
        : FoundryInterpreter.NotConfigured
});
api.MapGet("/csrf", async (HttpContext context, Microsoft.AspNetCore.Antiforgery.IAntiforgery csrf) =>
{
    var token = csrf.GetAndStoreTokens(context);
    await context.Response.WriteAsJsonAsync(new { token = token.RequestToken });
});
api.MapGet("/release", async (ScheduleRepository repository, CancellationToken ct) =>
    await repository.ReadReleaseAsync(ct));
api.MapGet("/state", async (ScheduleRepository repository, CancellationToken ct) =>
    (await repository.LoadAsync(ct)).State);
api.MapPost("/runs", async (RunInput input, ScheduleWorkflow workflow, HttpContext context, CancellationToken ct) =>
    await workflow.RunAsync(input, context.User.Identity!.Name!, ct));
api.MapPost("/reviews", async (ReviewInput input, ScheduleWorkflow workflow, HttpContext context, CancellationToken ct) =>
    await workflow.ReviewAsync(input, context.User.Identity!.Name!, ct));
api.MapPost("/chat", async (ChatInput input, ScheduleWorkflow workflow, CancellationToken ct) =>
    await workflow.ChatAsync(input, ct));
api.MapPost("/reset", async (ResetInput input, ScheduleWorkflow workflow, CancellationToken ct) =>
{
    await workflow.ResetAsync(input.Confirmation, ct);
    return Results.NoContent();
}).RequireAuthorization("Coach");
api.AddEndpointFilter(async (context, next) =>
{
    if (HttpMethods.IsPost(context.HttpContext.Request.Method))
        await context.HttpContext.RequestServices.GetRequiredService<Microsoft.AspNetCore.Antiforgery.IAntiforgery>()
            .ValidateRequestAsync(context.HttpContext);
    return await next(context);
});
app.MapRazorPages();
app.Run();

/// <summary>Exposes the application entry point to its local integration tests.</summary>
public partial class Program;

internal sealed record ResetInput(string Confirmation);
