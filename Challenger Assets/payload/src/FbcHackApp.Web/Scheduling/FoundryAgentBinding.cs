using System.Globalization;
using System.Text.RegularExpressions;

namespace FbcHackApp.Web.Scheduling;

internal sealed record FoundryAgentBinding(Uri Project, string Name, string Version, int InstructionBytes)
{
    internal static FoundryAgentBinding? Read(IConfiguration config, bool required)
    {
        var values = new[] { config["AZURE_AI_PROJECT_ENDPOINT"], config["AZURE_AI_AGENT_NAME"],
            config["AZURE_AI_AGENT_VERSION"], config["AZURE_AI_AGENT_INSTRUCTIONS_BYTES"] };
        if (values.All(string.IsNullOrWhiteSpace) && !required) return null;
        if (values.All(string.IsNullOrWhiteSpace))
            throw new WorkflowException(FoundryInterpreter.NotConfigured, 503);
        if (values.Any(string.IsNullOrWhiteSpace)
            || !int.TryParse(values[3], NumberStyles.None, CultureInfo.InvariantCulture, out var bytes)
            || bytes is < 1 or >= 4000)
            throw new WorkflowException("Agent integration configuration is incomplete or exceeds the instruction budget. Run Configure-Agent.ps1 after creating your agent.", 503);
        return new(ProjectUri(values[0]), AgentName(values[1]), AgentVersion(values[2]), bytes);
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

    internal static string AgentName(string? value) =>
        value is not null && Regex.IsMatch(value, "^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$") ? value
        : throw new WorkflowException("Use your service-returned agent name.", 503);

    internal static string AgentVersion(string? value) =>
        value is not null && Regex.IsMatch(value, "^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$")
            && !value.Equals("latest", StringComparison.OrdinalIgnoreCase)
            && !value.Equals("draft", StringComparison.OrdinalIgnoreCase) ? value
        : throw new WorkflowException("Use the exact service-returned immutable agent version, not latest or draft.", 503);
}
