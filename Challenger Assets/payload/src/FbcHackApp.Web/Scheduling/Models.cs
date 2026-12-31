namespace FbcHackApp.Web.Scheduling;

internal sealed record SourceFile(string Name, string? Property = null, string DateFormat = "yyyy-MM-dd");
internal sealed record Batch(string Id, DateOnly Week, SourceFile Plan, SourceFile[] Published,
    string? Evidence = null, string? Normalization = null);
internal sealed record Release(string Notice, Dictionary<string, string> Properties,
    Dictionary<string, string> Roles, Batch[] Batches, string[] History, ReviewContact[]? ReviewContacts = null);
internal sealed record ReviewContact(string Property, string RouteTarget, string ContactName, string ContactRole, string Channel);
internal sealed record NormalizationRecord(string RawFile, string RawSha256, int RawRow, string RawText,
    string? PlanRowId, string? PlanLink, string ReleasedFile, int ReleasedRow, string Conversion,
    string? IssueCode, string? Property, DateOnly? Date, string? NoteId);
internal sealed record ExportDeclaration(string File, string Property, string Version, bool DeclaredComplete,
    int DeclaredRows, int ObservedRows);
internal sealed record Normalization(int SchemaVersion, string Origin, string BatchId,
    NormalizationRecord[] Records, ExportDeclaration[] Declarations);
internal sealed record Evidence(string Id, string Property, DateOnly Date, string? Role, string Text);
internal sealed record Shift(string Property, DateOnly Date, string Role, DateTime Start, DateTime End, int Headcount)
{
    internal decimal Hours => (decimal)(End - Start).TotalMinutes / 60 * Headcount;
    internal string Group => $"{Property}|{Date:yyyy-MM-dd}|{Role}";
}
internal sealed record QualityIssue(string File, int Row, string Code, string Message,
    string? Property, DateOnly? Date, string? RawText = null);
internal sealed record SourceReceipt(string Name, string Sha256, int Rows, int ValidRows,
    string? OriginalName = null, string? OriginalSha256 = null, int? DeclaredRows = null);
internal sealed record Finding(string Id, string Property, DateOnly Date, string Role,
    string Kind, decimal HoursDelta, Shift? Plan, Shift? Published, bool Incomplete);
internal sealed record LaborTotal(string Property, DateOnly Date, string Role,
    decimal PlanHours, decimal PublishedHours, bool Incomplete)
{
    public decimal Delta => PublishedHours - PlanHours;
}
internal sealed record Coverage(string Property, string Role, DateTime Hour, decimal Plan, decimal Published)
{
    public decimal Delta => Published - Plan;
}
internal sealed record Comparison(string BatchId, DateOnly Week, SourceReceipt[] Sources, QualityIssue[] Issues,
    Finding[] Findings, LaborTotal[] Totals, Coverage[] Coverage);
internal sealed record Recurrence(string Property, string Role, DayOfWeek Day, string Kind,
    int Weeks, decimal CumulativeHours, bool ProvisionalRecurring)
{
    public decimal Magnitude => Math.Abs(CumulativeHours);
}
internal sealed record EvidenceLink(string FindingId, string[] EvidenceIds);
internal sealed record Interpretation(string Summary, EvidenceLink[] Links, string[] Questions);
internal sealed record RunRecord(string Id, string RequestId, DateTimeOffset CreatedAt, string Reviewer,
    Comparison Result, Evidence[] Evidence, Recurrence[] Recurrence, string Stage,
    Interpretation? Interpretation = null, string? Error = null, int InterpretationRequests = 0,
    int ChatRequests = 0);
internal sealed record ReviewEvent(string RequestId, string RunId, string FindingId, string Reviewer,
    DateTimeOffset At, string Decision, string Reason, string Target, int Revision,
    string? ContactName = null, string? ContactRole = null, string? Channel = null);
internal sealed class DeliveryState
{
    public List<RunRecord> Runs { get; set; } = [];
    public List<ReviewEvent> Reviews { get; set; } = [];
}
internal sealed record ReviewInput(string RunId, string FindingId, string RequestId, string Decision,
    string Reason, string Target, int ExpectedRevision);
internal sealed record RunInput(string BatchId, string RequestId);
internal sealed record ChatInput(string RunId, string Question);
internal sealed record ChatAnswer(Interpretation Answer, string[] FindingScope, Evidence[] Evidence, int RemainingRequests);
internal sealed class WorkflowException(string message, int statusCode = 400) : Exception(message)
{
    internal int StatusCode { get; } = statusCode;
}
