using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Azure.Core;
using Azure.Identity;

namespace FbcHackApp.Web.Scheduling;

internal sealed class FoundryInterpreter(IHttpClientFactory clients, TokenCredential credential, IConfiguration config)
{
    internal const string NotConfigured = "Agent integration not configured";
    internal bool Configured => FoundryAgentBinding.Read(config, required: false) is not null;
    internal static Finding[] Scope(Comparison result) => result.Findings
        .OrderByDescending(f => Math.Abs(f.HoursDelta)).ThenBy(f => f.Id).Take(3).ToArray();

    internal async Task<Interpretation> InterpretAsync(RunRecord run, string question, CancellationToken ct)
    {
        if (!Configured) throw new WorkflowException(NotConfigured, 503);
        try { return await InvokeAsync(run, question, ct); }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            throw new WorkflowException("Foundry timed out. Deterministic results are unchanged; no AI answer was generated.", 504);
        }
        catch (HttpRequestException)
        {
            throw new WorkflowException("The Foundry connection failed. No fallback answer was generated.", 502);
        }
        catch (AuthenticationFailedException)
        {
            throw new WorkflowException("Foundry authentication failed. Check the configured identity and project access; no service-key fallback is available.", 503);
        }
        catch (Exception ex) when (ex is JsonException or KeyNotFoundException or InvalidOperationException)
        {
            throw new WorkflowException("Foundry returned a malformed response. No interpretation was saved.", 502);
        }
    }

    private async Task<Interpretation> InvokeAsync(RunRecord run, string question, CancellationToken ct)
    {
        var binding = FoundryAgentBinding.Read(config, required: true)!;
        var scope = Scope(run.Result);
        var evidence = run.Evidence.Where(e => scope.Any(f => Relevant(f, e))).ToArray();
        var input = JsonSerializer.Serialize(new
        {
            question,
            scope = "Summary: complete-week aggregates, including incompleteness and coverage changes. Detail links: only the three largest absolute labor-hour findings, or fewer if fewer exist.",
            weekly = new
            {
                run.Result.Week,
                properties = run.Result.Totals.GroupBy(t => t.Property).OrderBy(g => g.Key).Select(g => new
                {
                    property = g.Key, planHours = g.Sum(t => t.PlanHours),
                    publishedHours = g.Sum(t => t.PublishedHours), incomplete = g.Any(t => t.Incomplete),
                    increasedCoverageHours = run.Result.Coverage.Where(c => c.Property == g.Key && c.Delta > 0).Sum(c => c.Delta),
                    decreasedCoverageHours = run.Result.Coverage.Where(c => c.Property == g.Key && c.Delta < 0).Sum(c => -c.Delta)
                }),
                changes = run.Result.Findings.GroupBy(f => f.Kind).OrderBy(g => g.Key)
                    .Select(g => new { kind = g.Key, count = g.Count() }),
                issues = run.Result.Issues.GroupBy(i => i.Code).OrderBy(g => g.Key)
                    .Select(g => new { code = g.Key, count = g.Count() })
            },
            findings = scope.Select(f => new { findingId = f.Id, f.Property, f.Date, f.Role, f.Kind, f.HoursDelta, f.Incomplete }),
            evidence
        }, ScheduleRepository.Json);
        // A byte ceiling conservatively bounds text tokens without silently dropping evidence.
        if (binding.InstructionBytes + Encoding.UTF8.GetByteCount(input) > 4000)
            throw new WorkflowException("The weekly context and evidence exceed the interpretation budget. No context was truncated and no AI call was made.", 422);
        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(ct);
        timeout.CancelAfter(TimeSpan.FromSeconds(60));
        var http = clients.CreateClient("Foundry");
        for (var attempt = 0; ; attempt++)
        {
            var token = await credential.GetTokenAsync(new TokenRequestContext(["https://ai.azure.com/.default"]), timeout.Token);
            using var request = new HttpRequestMessage(HttpMethod.Post,
                $"{binding.Project.AbsoluteUri.TrimEnd('/')}/openai/v1/responses");
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token.Token);
            request.Content = JsonContent.Create(new
            {
                input,
                agent_reference = new { type = "agent_reference", name = binding.Name, version = binding.Version },
                // This cap includes reasoning and visible output. Keep the reviewed bound, not a larger retry.
                max_output_tokens = 1000, store = false
            });
            using var response = await http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, timeout.Token);
            if (attempt == 0 && response.StatusCode is HttpStatusCode.TooManyRequests or HttpStatusCode.ServiceUnavailable)
            {
                var wait = response.Headers.RetryAfter?.Delta
                    ?? (response.Headers.RetryAfter?.Date is { } retryAt ? retryAt - DateTimeOffset.UtcNow : TimeSpan.FromSeconds(1));
                if (wait >= TimeSpan.Zero && wait <= TimeSpan.FromSeconds(5))
                {
                    await Task.Delay(wait, timeout.Token);
                    continue;
                }
            }
            if (!response.IsSuccessStatusCode)
                throw new WorkflowException($"Foundry did not complete (HTTP {(int)response.StatusCode}). No AI answer was generated.", 502);
            await using var stream = await response.Content.ReadAsStreamAsync(timeout.Token);
            using var document = await JsonDocument.ParseAsync(stream, cancellationToken: timeout.Token);
            var root = document.RootElement;
            if (root.TryGetProperty("status", out var responseStatus) && responseStatus.GetString() == "incomplete"
                && root.TryGetProperty("incomplete_details", out var incomplete) && incomplete.ValueKind == JsonValueKind.Object
                && incomplete.TryGetProperty("reason", out var reason) && reason.ValueKind == JsonValueKind.String
                && reason.GetString() == "max_output_tokens")
                throw new WorkflowException("Foundry reached the response token limit before completing an answer. Deterministic results are unchanged; the incomplete response was not saved or automatically retried.", 502);
            if (!root.TryGetProperty("status", out var status) || status.GetString() != "completed")
                throw new WorkflowException("Foundry returned an incomplete or safety-filtered response.", 502);
            var texts = new List<string>();
            foreach (var item in root.GetProperty("output").EnumerateArray())
            {
                if (item.GetProperty("type").GetString() != "message") continue;
                if (item.GetProperty("role").GetString() != "assistant") continue;
                foreach (var part in item.GetProperty("content").EnumerateArray())
                {
                    if (part.GetProperty("type").GetString() == "refusal")
                        throw new WorkflowException("Foundry declined this interpretation. Review the evidence without AI.", 502);
                    if (part.GetProperty("type").GetString() == "output_text") texts.Add(part.GetProperty("text").GetString()!);
                }
            }
            var text = string.Join(string.Empty, texts);
            if (text.Length > 10_000) throw new WorkflowException("Foundry returned too much text.", 502);
            var answer = JsonSerializer.Deserialize<Interpretation>(text, new JsonSerializerOptions(ScheduleRepository.Json)
            {
                UnmappedMemberHandling = System.Text.Json.Serialization.JsonUnmappedMemberHandling.Disallow
            });
            Validate(answer, scope, evidence);
            return answer!;
        }
    }

    internal static bool Relevant(Finding f, Evidence e) => f.Property == e.Property && f.Date == e.Date
        && (e.Role is null || e.Role == f.Role);

    private static void Validate(Interpretation? answer, Finding[] scope, Evidence[] evidence)
    {
        if (answer is null || string.IsNullOrWhiteSpace(answer.Summary) || answer.Summary.Length > 800
            || answer.Summary.Any(char.IsDigit) || answer.Links is null || answer.Questions is null
            || answer.Questions.Length is < 1 or > 3
            || answer.Questions.Any(q => string.IsNullOrWhiteSpace(q) || q.Length > 300 || q.Any(char.IsDigit))
            || answer.Links.Length != scope.Length || answer.Links.Any(l => l is null)
            || answer.Links.Select(l => l.FindingId).Distinct().Count() != scope.Length)
            throw new WorkflowException("Foundry returned an invalid interpretation. Deterministic results are unchanged.", 502);
        foreach (var link in answer.Links)
        {
            var finding = scope.SingleOrDefault(f => f.Id == link.FindingId);
            if (finding is null || link.EvidenceIds is null || link.EvidenceIds.Length > 3
                || link.EvidenceIds.Distinct().Count() != link.EvidenceIds.Length
                || link.EvidenceIds.Any(id => !evidence.Any(e => e.Id == id && Relevant(finding, e))))
                throw new WorkflowException("Foundry returned an unsupported evidence reference. No interpretation was saved.", 502);
        }
    }
}
