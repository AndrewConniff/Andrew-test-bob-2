using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.VisualBasic.FileIO;

namespace FbcHackApp.Web.Scheduling;

internal sealed class VarianceEngine
{
    internal async Task<Comparison> CompareAsync(Release release, Batch batch,
        Func<string, Task<string>> read)
    {
        var issues = new List<QualityIssue>();
        var receipts = new List<SourceReceipt>();
        Normalization? normalization = batch.Normalization is null ? null :
            ScheduleRepository.ReadJson<Normalization>(await read(batch.Normalization));
        var sourceNames = batch.Published.Append(batch.Plan).Select(s => s.Name).ToHashSet();
        if (normalization is not null && (normalization.SchemaVersion != 1
            || normalization.Origin != "builder-generated" || normalization.BatchId != batch.Id
            || normalization.Records is null || normalization.Declarations is null
            || normalization.Records.Any(r => r is null || !sourceNames.Contains(r.ReleasedFile)
                || r.RawFile != r.ReleasedFile || r.RawRow < 2 || r.ReleasedRow < 2
                || r.RawSha256 is null || r.RawSha256.Length != 64 || r.RawSha256.Any(c => !char.IsAsciiHexDigit(c))
                || r.RawText is null || r.RawText.Length > 2000
                || r.IssueCode is not (null or "duplicate" or "invalid-date" or "invalid-time"
                    or "unknown-role" or "unknown-property" or "invalid-headcount" or "broken-row"))
            || normalization.Records.Select(r => (r.ReleasedFile, r.ReleasedRow)).Distinct().Count() != normalization.Records.Length
            || normalization.Declarations.Any(d => d is null || !batch.Published.Any(s => s.Name == d.File && s.Property == d.Property)
                || d.DeclaredRows < 0 || d.ObservedRows < 0 || string.IsNullOrWhiteSpace(d.Version))
            || normalization.Declarations.Select(d => d.File).Distinct().Count() != batch.Published.Length))
            throw new WorkflowException("Released normalization provenance is missing, malformed or inconsistent.", 422);
        var planLinks = new Dictionary<Shift, string>();
        var publishedLinks = new Dictionary<Shift, string>();
        var plan = await Parse(batch.Plan, true);
        var published = new List<Shift>();
        foreach (var duplicate in batch.Published.GroupBy(s => s.Property).Where(g => g.Count() > 1))
            issues.Add(new(string.Join(", ", duplicate.Select(s => s.Name).Order()), 0, "multiple-versions",
                "Multiple published versions. Choose a version before relying on this property's totals.",
                duplicate.Key, null));
        foreach (var source in batch.Published)
        {
            if (source.Property is null || !release.Properties.ContainsKey(source.Property))
                throw new WorkflowException("Each published file needs a known property in the release manifest.");
            var blocks = await Parse(source, false); // Preserve receipts for BOTH versions; never choose/combine.
            if (batch.Published.Count(s => s.Property == source.Property) == 1) published.AddRange(blocks);
        }
        foreach (var property in plan.Select(s => s.Property).Distinct())
            if (!batch.Published.Any(s => s.Property == property))
                issues.Add(new("manifest", 0, "missing-property", "A published property file is missing.", property, null));

        bool Incomplete(string property, DateOnly date) => issues.Any(i =>
            i.Code != "duplicate" && (i.Property is null || i.Property == property)
            && (i.Date is null || i.Date == date));
        var findings = new List<Finding>();
        var exportProperties = new HashSet<string>();
        foreach (var property in plan.Select(s => s.Property).Distinct())
        {
            var a = plan.Where(s => s.Property == property).ToArray();
            var b = published.Where(s => s.Property == property).ToArray();
            // A whole-export offset is not evidence that every individual shift was moved.
            if (a.Length >= 3 && a.Length == b.Length
                && a.All(s => b.Count(t => t.Role == s.Role && t.Date == s.Date
                    && t.Headcount == s.Headcount && t.End - t.Start == s.End - s.Start
                    && t.Start.TimeOfDay == s.Start.AddHours(8).TimeOfDay
                    && t.End.TimeOfDay == s.End.AddHours(8).TimeOfDay) == 1))
            {
                exportProperties.Add(property);
                issues.Add(new("manifest", 0, "export-offset",
                    "Every matched block has an eight-hour clock offset, modulo a day. Possible export issue; review original dates and times.",
                    property, null));
                Add("Export review", a[0], b[0], b.Sum(s => s.Hours) - a.Sum(s => s.Hours));
            }
            if (!issues.Any(i => i.Property == property && i.Code == "multiple-versions")
                && a.Sum(s => s.Hours) > 0 && b.Sum(s => s.Hours) < a.Sum(s => s.Hours) / 2)
                issues.Add(new("manifest", 0, "unexplained-drop",
                    "Published hours are less than half the plan. Check for missing rows before drawing conclusions.",
                    property, null));
            if (!issues.Any(i => i.Property == property && i.Date is null))
                foreach (var date in a.Select(s => s.Date).Distinct().Where(date => !b.Any(s => s.Date == date)))
                    issues.Add(new("manifest", 0, "missing-day",
                        "Plan blocks exist but this published day has no usable rows. Completeness declarations do not prove completeness; review, not removals.",
                        property, date));
        }
        foreach (var group in plan.Concat(published).Select(s => s.Group).Distinct().Order())
        {
            var a = plan.Where(s => s.Group == group).OrderBy(s => s.Start).ThenBy(s => s.End).ToList();
            var b = published.Where(s => s.Group == group).OrderBy(s => s.Start).ThenBy(s => s.End).ToList();
            var example = a.FirstOrDefault() ?? b[0];
            if (exportProperties.Contains(example.Property))
                continue;
            Match((x, y) => planLinks.TryGetValue(x, out var id)
                    && publishedLinks.TryGetValue(y, out var link) && id == link,
                Classify);
            Match((x, y) => x.Start == y.Start && x.End == y.End,
                (x, y) => y.Headcount > x.Headcount ? "Headcount up" : "Headcount down");
            Match((x, y) => x.Headcount == y.Headcount && (x.Start == y.Start || x.End == y.End),
                (x, y) => y.Hours > x.Hours ? "Extended" : "Shortened");
            Match((x, y) => x.Headcount == y.Headcount && x.End - x.Start == y.End - y.Start,
                (_, _) => "Moved");
            // A unique shared-boundary or equal-duration pair can have multiple attributes.
            // The bidirectional uniqueness check still rejects ambiguous candidates, even without a source link.
            Match((x, y) => x.Start == y.Start || x.End == y.End || x.End - x.Start == y.End - y.Start,
                Classify);
            if (a.Count > 0 && b.Count > 0)
            {
                issues.Add(new("manifest", 0, "ambiguous-match",
                    "Several blocks could match, or multiple fields changed. Review these blocks; no match was guessed.",
                    example.Property, example.Date));
                Add("Ambiguous review", a[0], b[0], b.Sum(s => s.Hours) - a.Sum(s => s.Hours));
            }
            else if (!Incomplete(example.Property, example.Date))
            {
                foreach (var shift in a) Add("Removed", shift, null, -shift.Hours);
                foreach (var shift in b) Add("Added", null, shift, shift.Hours);
            }

            void Match(Func<Shift, Shift, bool> predicate, Func<Shift, Shift, string> classify)
            {
                foreach (var x in a.ToArray())
                {
                    var candidates = b.Where(y => predicate(x, y)).ToArray();
                    if (candidates.Length != 1 || a.Count(z => predicate(z, candidates[0])) != 1)
                        continue;
                    var y = candidates[0];
                    if (x != y) Add(classify(x, y), x, y, y.Hours - x.Hours);
                    a.Remove(x);
                    b.Remove(y);
                }
            }
        }
        var totals = plan.Concat(published).GroupBy(s => s.Group).OrderBy(g => g.Key)
            .Select(g => new LaborTotal(g.First().Property, g.First().Date, g.First().Role,
                plan.Where(s => s.Group == g.Key).Sum(s => s.Hours),
                published.Where(s => s.Group == g.Key).Sum(s => s.Hours),
                Incomplete(g.First().Property, g.First().Date))).ToArray();
        var coverage = CoverageBins(plan, published);
        foreach (var total in totals.Where(t => t.Delta == 0))
        {
            var groupCoverage = CoverageBins(
                plan.Where(s => s.Property == total.Property && s.Role == total.Role && s.Date == total.Date).ToList(),
                published.Where(s => s.Property == total.Property && s.Role == total.Role && s.Date == total.Date).ToList());
            var changed = groupCoverage.Any(c => c.Delta != 0);
            if (changed && findings.Any(f => f.Property == total.Property && f.Date == total.Date
                && f.Role == total.Role))
            {
                var canonical = $"{batch.Id}|{total.Property}|{total.Date:yyyy-MM-dd}|{total.Role}|coverage|"
                    + JsonSerializer.Serialize(groupCoverage);
                findings.Add(new(Hash(canonical), total.Property, total.Date, total.Role, "Coverage change",
                    0, null, null, total.Incomplete));
            }
        }
        foreach (var issue in issues.Where(i => i.Code != "duplicate"))
            findings.Add(new(Hash($"{batch.Id}|quality|{JsonSerializer.Serialize(issue)}"),
                issue.Property ?? "Unresolved property", issue.Date ?? batch.Week, "Input quality",
                "Data quality review", 0, null, null, true));
        return new(batch.Id, batch.Week, receipts.ToArray(), issues.OrderBy(i => i.File).ThenBy(i => i.Row)
            .ThenBy(i => i.Code).ToArray(), findings.OrderBy(f => f.Id).ToArray(), totals, coverage);

        void Add(string kind, Shift? a, Shift? b, decimal delta)
        {
            var s = a ?? b!;
            var id = Hash($"{batch.Id}|{kind}|{JsonSerializer.Serialize(a)}|{JsonSerializer.Serialize(b)}|{delta.ToString(CultureInfo.InvariantCulture)}");
            findings.Add(new(id, s.Property, s.Date, s.Role, kind, delta, a, b, Incomplete(s.Property, s.Date)));
        }

        async Task<List<Shift>> Parse(SourceFile source, bool required)
        {
            string content;
            try { content = await read(source.Name); }
            catch (Exception ex) when (!required && ex is FileNotFoundException)
            {
                issues.Add(new(source.Name, 0, "missing-file", "The published file is missing.", source.Property, null));
                return [];
            }
            using var parser = new TextFieldParser(new StringReader(content))
            {
                TextFieldType = FieldType.Delimited, HasFieldsEnclosedInQuotes = true, TrimWhiteSpace = true
            };
            parser.SetDelimiters(",");
            var header = parser.ReadFields();
            string[] columns = ["property", "date", "role", "start", "end", "headcount"];
            if (header is null || !header.SequenceEqual(columns))
                throw new WorkflowException($"Required CSV columns are invalid in {source.Name}.");
            var shifts = new List<Shift>();
            var count = 0;
            while (!parser.EndOfData)
            {
                count++;
                var origin = normalization?.Records.SingleOrDefault(r => r.ReleasedFile == source.Name && r.ReleasedRow == count + 1);
                if (normalization is not null && origin is null)
                    throw new WorkflowException("A normalized row has no attributable source record.", 422);
                string[]? fields;
                try { fields = parser.ReadFields(); }
                catch (MalformedLineException)
                {
                    issues.Add(new(source.Name, count + 1, "broken-csv",
                        "A CSV row could not be read. Property days may be incomplete.", source.Property, null));
                    continue;
                }
                var property = fields?.ElementAtOrDefault(0)?.ToUpperInvariant();
                DateOnly? date = DateOnly.TryParseExact(fields?.ElementAtOrDefault(1), source.DateFormat,
                    CultureInfo.InvariantCulture, DateTimeStyles.None, out var parsedDate) ? parsedDate : null;
                var roleName = fields?.ElementAtOrDefault(2)?.ToLowerInvariant();
                string? code = origin?.IssueCode is not (null or "duplicate") ? origin!.IssueCode
                    : fields?.Length != 6 ? "broken-row"
                    : property is null || !release.Properties.ContainsKey(property)
                        || source.Property is not null && property != source.Property ? "unknown-property"
                    : date is null || date < batch.Week || date > batch.Week.AddDays(6) ? "invalid-date"
                    : roleName is null || !release.Roles.ContainsKey(roleName) ? "unknown-role" : null;
                var start = TimeOnly.MinValue;
                var end = TimeOnly.MinValue;
                var headcount = 0;
                if (code is null && (!Time(fields![3], out start) || !Time(fields[4], out end)
                    || start == end || !int.TryParse(fields[5], NumberStyles.None, CultureInfo.InvariantCulture, out headcount)
                    || headcount is < 1 or > 1000))
                    code = "invalid-time-or-count";
                if (code is not null)
                {
                    issues.Add(new(origin?.RawFile ?? source.Name, origin?.RawRow ?? count + 1, code,
                        "This row was excluded. Check its property, date, role, times and headcount.",
                        origin?.Property ?? source.Property ?? (property is not null && release.Properties.ContainsKey(property) ? property : null),
                        date >= batch.Week && date <= batch.Week.AddDays(6) ? date : null, origin?.RawText));
                    continue;
                }
                var shift = new Shift(property!, date!.Value, release.Roles[roleName!],
                    date.Value.ToDateTime(start), date.Value.ToDateTime(end).AddDays(end < start ? 1 : 0), headcount);
                if (shifts.Contains(shift))
                    issues.Add(new(origin?.RawFile ?? source.Name, origin?.RawRow ?? count + 1, "duplicate",
                        "Duplicate counted once.", property, date, origin?.RawText));
                else
                {
                    shifts.Add(shift);
                    if (required && origin?.PlanRowId is { } planId)
                    {
                        if (planLinks.Values.Contains(planId))
                            throw new WorkflowException("A plan-row ID is duplicated in normalization provenance.", 422);
                        planLinks[shift] = planId;
                    }
                    if (!required && origin?.PlanLink is { } link)
                    {
                        if (!planLinks.Any(p => p.Value == link && p.Key.Property == shift.Property))
                            throw new WorkflowException("A published plan-row link does not identify a same-property plan row.", 422);
                        publishedLinks[shift] = link;
                    }
                }
            }
            var originals = normalization?.Records.Where(r => r.ReleasedFile == source.Name).ToArray();
            if (originals is not null && (originals.Length != count || originals.Select(r => r.RawSha256).Distinct().Count() != 1))
                throw new WorkflowException("Source provenance count or original-file hash is inconsistent.", 422);
            var declaration = normalization?.Declarations.SingleOrDefault(d => d.File == source.Name);
            if (declaration is not null && declaration.ObservedRows != count)
                throw new WorkflowException("Observed export row count does not match normalization provenance.", 422);
            receipts.Add(new(source.Name, Hash(content), count, shifts.Count,
                originals?.FirstOrDefault()?.RawFile, originals?.FirstOrDefault()?.RawSha256, declaration?.DeclaredRows));
            if (shifts.Count == 0)
                issues.Add(new(source.Name, 0, required ? "empty-plan" : "empty-export",
                    "No valid blocks were read. Totals are incomplete; check the original file.", source.Property, null));
            return shifts;
        }
    }

    internal static Recurrence[] Rank(IEnumerable<Comparison> history)
    {
        var weeks = history.DistinctBy(c => c.Week).ToArray();
        if (weeks.Length != 8)
            throw new WorkflowException("Recurrence needs eight distinct released history weeks.");
        return weeks.SelectMany(c => c.Findings.Where(f => !f.Incomplete && f.Kind is not ("Coverage change" or "Export review" or "Ambiguous review" or "Data quality review"))
                .Select(f => (c.Week, Finding: f)))
            .GroupBy(x => new { x.Finding.Property, x.Finding.Role, x.Finding.Date.DayOfWeek, x.Finding.Kind })
            .Select(g => new Recurrence(g.Key.Property, g.Key.Role, g.Key.DayOfWeek, g.Key.Kind,
                g.Select(x => x.Week).Distinct().Count(), g.Sum(x => x.Finding.HoursDelta),
                g.Select(x => x.Week).Distinct().Count() >= 4))
            .OrderByDescending(r => r.CumulativeHours).ThenBy(r => r.Property, StringComparer.Ordinal)
            .ThenBy(r => r.Role, StringComparer.Ordinal).ThenBy(r => r.Day.ToString(), StringComparer.Ordinal)
            .ThenBy(r => r.Kind, StringComparer.Ordinal).ToArray();
    }

    private static string Classify(Shift plan, Shift published)
    {
        var kinds = new List<string>();
        if (plan.Headcount != published.Headcount)
            kinds.Add(published.Headcount > plan.Headcount ? "Headcount up" : "Headcount down");
        var planDuration = plan.End - plan.Start;
        var publishedDuration = published.End - published.Start;
        if (planDuration != publishedDuration)
            kinds.Add(publishedDuration > planDuration ? "Extended" : "Shortened");
        else if (plan.Start != published.Start)
            kinds.Add("Moved");
        return string.Join(" + ", kinds);
    }

    private static bool Time(string value, out TimeOnly time) => TimeOnly.TryParseExact(value,
        ["H:mm", "HH:mm", "h:mm tt", "hh:mm tt", "h tt", "hh tt"], CultureInfo.InvariantCulture,
        DateTimeStyles.AllowWhiteSpaces, out time);

    private static Coverage[] CoverageBins(List<Shift> plan, List<Shift> published)
    {
        var bins = new Dictionary<(string Property, string Role, DateTime Hour), (decimal Plan, decimal Published)>();
        Accumulate(plan, true);
        Accumulate(published, false);
        return bins.OrderBy(b => b.Key.Property).ThenBy(b => b.Key.Role).ThenBy(b => b.Key.Hour)
            .Select(b => new Coverage(b.Key.Property, b.Key.Role, b.Key.Hour, b.Value.Plan, b.Value.Published)).ToArray();
        void Accumulate(IEnumerable<Shift> shifts, bool isPlan)
        {
            foreach (var shift in shifts)
            {
                var hour = new DateTime(shift.Start.Year, shift.Start.Month, shift.Start.Day, shift.Start.Hour, 0, 0);
                for (; hour < shift.End; hour = hour.AddHours(1))
                {
                    var begin = shift.Start > hour ? shift.Start : hour;
                    var finish = shift.End < hour.AddHours(1) ? shift.End : hour.AddHours(1);
                    var value = (decimal)(finish - begin).TotalMinutes / 60 * shift.Headcount;
                    var key = (shift.Property, shift.Role, hour);
                    var prior = bins.GetValueOrDefault(key);
                    bins[key] = (prior.Plan + (isPlan ? value : 0), prior.Published + (isPlan ? 0 : value));
                }
            }
        }
    }

    private static string Hash(string value) =>
        Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(value)));
}
