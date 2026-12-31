using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace FbcHackApp.Web.Scheduling;

internal sealed record FoundryAgentBinding(Uri Project, string Name, string Version)
{
    internal static FoundryAgentBinding? Read(IConfiguration config, bool required)
    {
        var values = new[] { config["AZURE_AI_PROJECT_ENDPOINT"], config["AZURE_AI_AGENT_NAME"],
            config["AZURE_AI_AGENT_VERSION"] };
        if (values.All(string.IsNullOrWhiteSpace) && !required) return null;
        if (values.Any(string.IsNullOrWhiteSpace))
            throw new WorkflowException(
                "Foundry requires AZURE_AI_PROJECT_ENDPOINT, AZURE_AI_AGENT_NAME and AZURE_AI_AGENT_VERSION together. No model fallback is available.", 503);
        return new(ProjectUri(values[0]), AgentName(values[1]), AgentVersion(values[2]));
    }

    internal static Uri ProjectUri(string? value)
    {
        if (!Uri.TryCreate(value, UriKind.Absolute, out var project)
            || project.Scheme != "https" || !project.Host.EndsWith(".services.ai.azure.com", StringComparison.OrdinalIgnoreCase)
            || !project.IsDefaultPort || project.Query.Length != 0 || project.Fragment.Length != 0
            || project.UserInfo.Length != 0 || !Regex.IsMatch(project.AbsolutePath, "^/api/projects/[A-Za-z0-9_-]+/?$"))
            throw new WorkflowException("The Foundry project endpoint is invalid.", 503);
        return new Uri(project.AbsoluteUri.TrimEnd('/'));
    }

    internal static string AgentName(string? value) => value == FoundryAgentDefinition.Name ? value
        : throw new WorkflowException("The Foundry agent name must match the reviewed hotel-review-interpreter definition.", 503);

    internal static string AgentVersion(string? value) =>
        value is not null && Regex.IsMatch(value, "^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$")
            && !value.Equals("latest", StringComparison.OrdinalIgnoreCase)
            && !value.Equals("draft", StringComparison.OrdinalIgnoreCase) ? value
        : throw new WorkflowException("Foundry requires the exact service-returned immutable agent version, not latest or draft.", 503);
}

internal static class FoundryAgentDefinition
{
    private static readonly JsonElement Source = Load();
    internal static string Name => Source.GetProperty("name").GetString()!;
    internal static JsonElement Definition => Source.GetProperty("definition");
    internal static string Instructions => Definition.GetProperty("instructions").GetString()!;
    internal static string Model => Definition.GetProperty("model").GetString()!;

    internal static bool Matches(JsonElement definition) =>
        JsonNode.DeepEquals(JsonNode.Parse(Definition.GetRawText()), JsonNode.Parse(definition.GetRawText()));

    internal static bool MatchesReasoningPredecessor(JsonElement definition)
    {
        var predecessor = JsonNode.Parse(Definition.GetRawText())!.AsObject();
        predecessor.Remove("reasoning");
        return JsonNode.DeepEquals(predecessor, JsonNode.Parse(definition.GetRawText()));
    }

    private static JsonElement Load()
    {
        using var stream = typeof(FoundryAgentDefinition).Assembly.GetManifestResourceStream("HotelReview.Agent.json")
            ?? throw new InvalidOperationException("The reviewed Foundry agent definition is missing from this artifact.");
        using var document = JsonDocument.Parse(stream);
        return document.RootElement.Clone();
    }
}
