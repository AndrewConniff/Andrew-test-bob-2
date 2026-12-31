using System.Text.Json;
using System.Diagnostics;

namespace FbcHackApp.Web.Scheduling;

internal sealed class ScheduleWorkflow(ScheduleRepository repository, VarianceEngine engine,
    FoundryInterpreter interpreter, TimeProvider time, ILogger<ScheduleWorkflow> logger)
{
    internal const string ActivitySourceName = "FbcHackApp.Web.Scheduling";
    internal static readonly ActivitySource Activities = new(ActivitySourceName);

    internal async Task<RunRecord> RunAsync(RunInput input, string reviewer, CancellationToken ct)
    {
        using var activity = Activities.StartActivity("schedule.run");
        RequestId(input.RequestId);
        await using var held = await repository.LockAsync(ct);
        var snapshot = await repository.LoadAsync(ct);
        var duplicate = snapshot.State.Runs.SingleOrDefault(r => r.RequestId == input.RequestId);
        if (duplicate is not null)
            return duplicate.Result.BatchId == input.BatchId ? duplicate
                : throw new WorkflowException("This request ID belongs to another batch.", 409);
        var release = await repository.ReadReleaseAsync(ct);
        var batch = release.Batches.SingleOrDefault(b => b.Id == input.BatchId)
            ?? throw new WorkflowException("Choose a released batch.");
        using var comparisonActivity = Activities.StartActivity("schedule.compare");
        var result = await engine.CompareAsync(release, batch, name => repository.ReadInputAsync(name, ct));
        Evidence[] evidence = batch.Evidence is null ? [] :
            ScheduleRepository.ReadJson<Evidence[]>(await repository.ReadInputAsync(batch.Evidence, ct));
        if (evidence.Any(e => string.IsNullOrWhiteSpace(e.Id) || string.IsNullOrWhiteSpace(e.Text)
            || e.Text.Length > 500 || !release.Properties.ContainsKey(e.Property))
            || evidence.Select(e => e.Id).Distinct().Count() != evidence.Length)
            throw new WorkflowException("The released evidence has invalid or duplicate records.");
        evidence = evidence.Where(e => result.Findings.Any(f => FoundryInterpreter.Relevant(f, e))).ToArray();
        var history = new List<Comparison>();
        foreach (var id in release.History)
            history.Add(await engine.CompareAsync(release, release.Batches.Single(b => b.Id == id),
                name => repository.ReadInputAsync(name, ct)));
        var recurrence = history.Count == 0 ? [] : VarianceEngine.Rank(history);
        var run = new RunRecord(Guid.NewGuid().ToString("N"), input.RequestId, time.GetUtcNow(), reviewer,
            result, evidence, recurrence, "Deterministic results saved");
        activity?.SetTag("schedule.run_id", run.Id);
        comparisonActivity?.SetTag("schedule.run_id", run.Id);
        comparisonActivity?.SetTag("schedule.findings", result.Findings.Length);
        comparisonActivity?.SetTag("schedule.issues", result.Issues.Length);
        snapshot.State.Runs.Add(run);
        snapshot = await repository.SaveAsync(snapshot, held, ct);
        comparisonActivity?.Stop();
        logger.LogInformation("Run {RunId}: deterministic stage committed; findings {Count}, issues {Issues}",
            run.Id, result.Findings.Length, result.Issues.Length);

        if (!interpreter.Configured)
        {
            run = run with { Stage = FoundryInterpreter.NotConfigured, Error = FoundryInterpreter.NotConfigured };
            snapshot.State.Runs[^1] = run;
            await repository.SaveAsync(snapshot, held, CancellationToken.None);
            activity?.SetTag("schedule.stage", run.Stage);
            return run;
        }

        // Reserve budget before any model request so a restart never repeats a charged call silently.
        run = run with { InterpretationRequests = 1, Stage = "Interpretation started" };
        snapshot.State.Runs[^1] = run;
        snapshot = await repository.SaveAsync(snapshot, held, ct);
        try
        {
            using var interpretationActivity = Activities.StartActivity("schedule.interpret");
            run = run with
            {
                Interpretation = await interpreter.InterpretAsync(run,
                    "Summarize the complete weekly derived context and the selected finding evidence.", ct),
                Stage = "Ready for review"
            };
        }
        catch (Exception ex) when (ex is not OutOfMemoryException)
        {
            run = run with
            {
                Stage = "Review without AI",
                Error = ex is WorkflowException known ? known.Message
                    : "Interpretation failed or timed out. Deterministic results are saved; no AI answer was generated."
            };
            logger.LogWarning("Run {RunId}: interpretation unavailable ({ErrorType})", run.Id, ex.GetType().Name);
        }
        snapshot.State.Runs[^1] = run;
        await repository.SaveAsync(snapshot, held, CancellationToken.None);
        activity?.SetTag("schedule.stage", run.Stage);
        activity?.SetTag("schedule.findings", result.Findings.Length);
        activity?.SetTag("schedule.issues", result.Issues.Length);
        return run;
    }

    internal async Task<ChatAnswer> ChatAsync(ChatInput input, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(input.Question) || input.Question.Length > 500)
            throw new WorkflowException("Ask a question of 1 to 500 characters.");
        await using var held = await repository.LockAsync(ct);
        var snapshot = await repository.LoadAsync(ct);
        var index = snapshot.State.Runs.FindIndex(r => r.Id == input.RunId);
        if (index < 0) throw new WorkflowException("This run was not found.", 404);
        var run = snapshot.State.Runs[index];
        // Missing configuration never consumes a request budget or attempts a credential/network call.
        if (!interpreter.Configured) throw new WorkflowException(FoundryInterpreter.NotConfigured, 503);
        if (run.ChatRequests >= 4) throw new WorkflowException("This run has used its four chat requests.", 429);
        run = run with { ChatRequests = run.ChatRequests + 1 };
        snapshot.State.Runs[index] = run;
        await repository.SaveAsync(snapshot, held, ct);
        var answer = await interpreter.InterpretAsync(run, input.Question, ct);
        var scope = FoundryInterpreter.Scope(run.Result);
        return new(answer, scope.Select(f => f.Id).ToArray(),
            run.Evidence.Where(e => scope.Any(f => FoundryInterpreter.Relevant(f, e))).ToArray(), 4 - run.ChatRequests);
    }

    internal async Task<ReviewEvent> ReviewAsync(ReviewInput input, string reviewer, CancellationToken ct)
    {
        RequestId(input.RequestId);
        if (input.Reason is null || input.Target is null || input.Decision is not ("Accept" or "More analysis" or "Dismiss" or "Escalate")
            || input.Reason.Length > 500 || input.Target.Length > 80
            || input.Decision == "Dismiss" && string.IsNullOrWhiteSpace(input.Reason)
            || input.Decision == "Escalate" && input.Target is not ("Area operations" or "Labor relations" or "Forecasting lead")
            || input.Decision != "Escalate" && input.Target.Length != 0)
            throw new WorkflowException("Choose a valid decision. Dismiss needs a reason; escalation needs a simulated target.");
        await using var held = await repository.LockAsync(ct);
        var snapshot = await repository.LoadAsync(ct);
        var existing = snapshot.State.Reviews.SingleOrDefault(e => e.RequestId == input.RequestId);
        if (existing is not null)
        {
            if (existing.RunId != input.RunId || existing.FindingId != input.FindingId
                || existing.Decision != input.Decision || existing.Reason != input.Reason.Trim()
                || existing.Target != input.Target || existing.Reviewer != reviewer)
                throw new WorkflowException("The request ID was already used for another decision.", 409);
            return existing;
        }
        var run = snapshot.State.Runs.SingleOrDefault(r => r.Id == input.RunId)
            ?? throw new WorkflowException("The run was not found.", 404);
        var finding = run.Result.Findings.SingleOrDefault(f => f.Id == input.FindingId)
            ?? throw new WorkflowException("The finding does not belong to this run.", 404);
        ReviewContact? contact = null;
        if (input.Decision == "Escalate")
        {
            var release = await repository.ReadReleaseAsync(ct);
            contact = release.ReviewContacts?.SingleOrDefault(c => c.Property == finding.Property
                && c.RouteTarget == input.Target.ToLowerInvariant())
                ?? throw new WorkflowException("This property's simulated review contact is unresolved. Request more analysis; no escalation was recorded.", 422);
        }
        var version = snapshot.State.Reviews.Count(e => e.FindingId == input.FindingId);
        if (input.ExpectedRevision != version)
            throw new WorkflowException("Another reviewer changed this finding. Refresh its history before deciding.", 409);
        var decision = new ReviewEvent(input.RequestId, input.RunId, input.FindingId, reviewer,
            time.GetUtcNow(), input.Decision, input.Reason.Trim(), input.Target, version + 1,
            contact?.ContactName, contact?.ContactRole, contact?.Channel);
        snapshot.State.Reviews.Add(decision);
        await repository.SaveAsync(snapshot, held, ct);
        return decision;
    }

    internal async Task ResetAsync(string confirmation, CancellationToken ct)
    {
        if (confirmation != repository.DeliveryId)
            throw new WorkflowException("Enter this delivery ID to confirm reset.");
        await using var held = await repository.LockAsync(ct);
        var snapshot = await repository.LoadAsync(ct);
        await repository.SaveAsync(snapshot with { State = new() }, held, ct);
    }

    private static void RequestId(string id)
    {
        if (!Guid.TryParseExact(id, "D", out _))
            throw new WorkflowException("The request ID must be a UUID.");
    }
}
