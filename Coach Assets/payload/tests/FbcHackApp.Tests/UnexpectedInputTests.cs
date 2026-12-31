using System.Net;
using System.Text.Json;
using FbcHackApp.Web.Scheduling;
using static FbcHackApp.Tests.ScenarioFactory;

namespace FbcHackApp.Tests;

/// <summary>Exercises representative unexpected conditions through authenticated comparison requests.</summary>
public sealed class UnexpectedInputTests
{
    [Fact]
    public async Task Broken_rows_mark_days_incomplete_duplicates_count_once_and_never_create_false_removals()
    {
        using var factory = new ScenarioFactory();
        await SetBatch(factory, """
            property,date,role,start,end,headcount
            CC,2027-01-11,fsa,14:00,17:00,10
            CC,2027-01-12,fsa,14:00,17:00,10
            """, """
            property,date,role,start,end,headcount
            CC,2027-01-11,fsa,14:00,17:00,10
            CC,2027-01-11,fsa,14:00,17:00,10
            CC,2027-01-12,new role,14:00,17:00,10
            CC,2027-01-12,fsa,broken,17:00,10
            """);
        using var client = factory.Client();
        await Login(client, factory);
        var run = await Run(client);
        Assert.Equal(3, run.Result.Issues.Count(i => i.File == "cc.csv"));
        Assert.Equal(30, run.Result.Totals.Single(t => t.Date.Day == 11).PublishedHours);
        Assert.False(run.Result.Totals.Single(t => t.Date.Day == 11).Incomplete);
        Assert.True(run.Result.Totals.Single(t => t.Date.Day == 12).Incomplete);
        Assert.DoesNotContain(run.Result.Findings, f => f.Kind == "Removed");
        Assert.Contains(run.Result.Findings, f => f.Kind == "Data quality review");
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Whole_property_eight_hour_offset_is_routed_once_not_as_many_moves(bool wrapsMidnight)
    {
        using var factory = new ScenarioFactory();
        await SetBatch(factory, """
            property,date,role,start,end,headcount
            CC,2027-01-11,fsa,06:00,10:00,2
            CC,2027-01-12,fsa,06:00,10:00,2
            CC,2027-01-13,fsa,06:00,10:00,2
            """, """
            property,date,role,start,end,headcount
            CC,2027-01-11,fsa,14:00,18:00,2
            CC,2027-01-12,fsa,14:00,18:00,2
            CC,2027-01-13,fsa,14:00,18:00,2
            """);
        if (wrapsMidnight)
        {
            var planPath = Path.Combine(factory.InputDirectory, "plan.csv");
            var publishedPath = Path.Combine(factory.InputDirectory, "cc.csv");
            await File.WriteAllTextAsync(planPath, (await File.ReadAllTextAsync(planPath))
                .Replace("06:00,10:00", "20:00,23:00"));
            await File.WriteAllTextAsync(publishedPath, (await File.ReadAllTextAsync(publishedPath))
                .Replace("14:00,18:00", "04:00,07:00"));
        }
        using var client = factory.Client();
        await Login(client, factory);
        var run = await Run(client);
        Assert.Contains(run.Result.Issues, i => i.Code == "export-offset");
        Assert.Single(run.Result.Findings, f => f.Kind == "Export review");
        Assert.DoesNotContain(run.Result.Findings, f => f.Kind == "Moved");
        Assert.Contains(run.Result.Coverage, c => c.Delta == -2);
        Assert.Contains(run.Result.Coverage, c => c.Delta == 2);
        Assert.All(run.Result.Totals, t => Assert.True(t.Incomplete));
        Assert.All(run.Result.Totals, t => Assert.Equal(0, t.Delta));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Missing_or_multiple_versions_are_preserved_and_routed_not_silently_selected(bool missing)
    {
        using var factory = new ScenarioFactory();
        var release = await Release(factory);
        if (missing) File.Delete(Path.Combine(factory.InputDirectory, "ap.csv"));
        else
        {
            release = release with { Batches = release.Batches.Select(b => b.Id == "sample-week" ?
                b with { Published = [.. b.Published, new("cc-other.csv", "CC")] } : b).ToArray() };
            await File.WriteAllTextAsync(Path.Combine(factory.InputDirectory, "cc-other.csv"),
                File.ReadAllText(Path.Combine(factory.InputDirectory, "cc.csv")));
            await WriteRelease(factory, release);
        }
        using var client = factory.Client();
        await Login(client, factory);
        var run = await Run(client);
        Assert.Contains(run.Result.Issues, i => i.Code == (missing ? "missing-file" : "multiple-versions"));
        Assert.Contains(run.Result.Findings, f => f.Kind == "Data quality review");
        Assert.DoesNotContain(run.Result.Findings, f => f.Property == (missing ? "AP" : "CC") && f.Kind == "Removed");
    }

    [Fact]
    public async Task Unexplained_drop_and_ambiguous_pairs_are_visible_without_guessing_a_match()
    {
        using var factory = new ScenarioFactory();
        await SetBatch(factory, """
            property,date,role,start,end,headcount
            CC,2027-01-11,fsa,08:00,16:00,10
            CC,2027-01-11,fsa,09:00,17:00,10
            """, """
            property,date,role,start,end,headcount
            CC,2027-01-11,fsa,11:00,15:00,1
            """);
        using var client = factory.Client();
        await Login(client, factory);
        var run = await Run(client);
        Assert.Contains(run.Result.Issues, i => i.Code == "unexplained-drop");
        Assert.Contains(run.Result.Issues, i => i.Code == "ambiguous-match");
        Assert.Contains(run.Result.Findings, f => f.Kind == "Ambiguous review");
        Assert.DoesNotContain(run.Result.Findings, f => f.Kind is "Moved" or "Removed" or "Added");
        Assert.Equal(-156, run.Result.Totals.Single().Delta);
    }

    [Fact]
    public async Task Quoted_csv_declared_dates_and_partial_hour_overnight_coverage_are_supported()
    {
        using var factory = new ScenarioFactory();
        await SetBatch(factory, """
            property,date,role,start,end,headcount
            "CC",11/01/2027,"fsa",11:30 PM,12:30 AM,2
            """, """
            property,date,role,start,end,headcount
            CC,11/01/2027,fsa,11:30 PM,1:00 AM,2
            """);
        var release = await Release(factory);
        release = release with { Batches = release.Batches.Select(b => b with
        {
            Plan = b.Plan with { DateFormat = "dd/MM/yyyy" },
            Published = b.Published.Select(s => s with { DateFormat = "dd/MM/yyyy" }).ToArray()
        }).ToArray() };
        await WriteRelease(factory, release);
        using var client = factory.Client();
        await Login(client, factory);
        var run = await Run(client);
        Assert.Empty(run.Result.Issues);
        Assert.Contains(run.Result.Findings, f => f.Kind == "Extended" && f.HoursDelta == 1);
        Assert.Equal(1, run.Result.Coverage.Single(c => c.Hour == new DateTime(2027, 1, 12, 0, 0, 0)).Delta);
    }

    [Fact]
    public async Task Released_manifest_cannot_point_to_protected_paths_or_secret_container_urls()
    {
        using var factory = new ScenarioFactory();
        var release = await Release(factory);
        release = release with { Batches = release.Batches.Select(b => b with { Plan = new("../protected/key.csv") }).ToArray() };
        await WriteRelease(factory, release);
        using var client = factory.Client();
        await Login(client, factory);
        Assert.Equal(HttpStatusCode.BadRequest, (await Post(client, "runs",
            new RunInput("sample-week", Guid.NewGuid().ToString()))).StatusCode);
        Assert.Equal(0, factory.Requests);
    }

    [Fact]
    public async Task Empty_plan_or_export_routes_to_review_instead_of_false_additions_or_removals()
    {
        using var factory = new ScenarioFactory();
        await SetBatch(factory, "property,date,role,start,end,headcount", """
            property,date,role,start,end,headcount
            CC,2027-01-11,fsa,08:00,16:00,2
            """);
        using var client = factory.Client();
        await Login(client, factory);
        var emptyPlan = await Run(client);
        Assert.Contains(emptyPlan.Result.Issues, i => i.Code == "empty-plan");
        Assert.DoesNotContain(emptyPlan.Result.Findings, f => f.Kind == "Added");
        Assert.All(emptyPlan.Result.Totals, t => Assert.True(t.Incomplete));
        await SetBatch(factory, """
            property,date,role,start,end,headcount
            CC,2027-01-11,fsa,08:00,16:00,2
            """, "property,date,role,start,end,headcount");
        var emptyExport = await Run(client);
        Assert.Contains(emptyExport.Result.Issues, i => i.Code == "empty-export");
        Assert.DoesNotContain(emptyExport.Result.Findings, f => f.Kind == "Removed");
    }

    [Fact]
    public async Task Structurally_invalid_release_is_an_explicit_failure_without_model_requests()
    {
        using var factory = new ScenarioFactory();
        await File.WriteAllTextAsync(Path.Combine(factory.InputDirectory, "release.json"), "{}");
        using var client = factory.Client();
        await Login(client, factory);
        var response = await Post(client, "runs", new RunInput("sample-week", Guid.NewGuid().ToString()));
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("manifest", await response.Content.ReadAsStringAsync());
        Assert.Equal(0, factory.Requests);
    }

    [Fact]
    public async Task Wrong_property_in_a_property_export_marks_the_declared_property_incomplete()
    {
        using var factory = new ScenarioFactory();
        await SetBatch(factory, """
            property,date,role,start,end,headcount
            CC,2027-01-11,fsa,08:00,16:00,2
            """, """
            property,date,role,start,end,headcount
            DT,2027-01-11,fsa,08:00,16:00,2
            """);
        using var client = factory.Client();
        await Login(client, factory);
        var run = await Run(client);
        Assert.Contains(run.Result.Issues, i => i.Code == "unknown-property" && i.Property == "CC");
        Assert.True(run.Result.Totals.Single(t => t.Property == "CC").Incomplete);
        Assert.DoesNotContain(run.Result.Findings, f => f.Kind == "Removed");
    }

    private static async Task SetBatch(ScenarioFactory factory, string plan, string published)
    {
        var release = await Release(factory);
        release = release with { History = [], Batches =
            [new("sample-week", new(2027, 1, 11), new("plan.csv"), [new("cc.csv", "CC")])] };
        await WriteRelease(factory, release);
        await File.WriteAllTextAsync(Path.Combine(factory.InputDirectory, "plan.csv"), plan);
        await File.WriteAllTextAsync(Path.Combine(factory.InputDirectory, "cc.csv"), published);
    }
    private static async Task<Release> Release(ScenarioFactory factory) =>
        JsonSerializer.Deserialize<Release>(await File.ReadAllTextAsync(Path.Combine(factory.InputDirectory, "release.json")),
            ScheduleRepository.Json)!;
    private static Task WriteRelease(ScenarioFactory factory, Release release) =>
        File.WriteAllTextAsync(Path.Combine(factory.InputDirectory, "release.json"), JsonSerializer.Serialize(release, ScheduleRepository.Json));
}
