<#
.SYNOPSIS
    Installs the scoped project grant and consumes one learner-created agent version.
.DESCRIPTION
    No project/model/agent/version is created. Actual producer readbacks must match the destination.
    Keeps immutable image, input checkpoint and reviewer state. No endpoint is used as a generic model-write tool.
.EXAMPLE
    ./Configure-Agent.ps1 -SubscriptionId '[subscription ID]' -ResourceGroup '[existing group]' `
        -OutputsPath '[actual foundation output JSON]' -ProjectEndpoint '[project endpoint]' `
        -AgentName '[agent name]' -AgentVersion '[returned immutable version]' -Execute
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$SubscriptionId,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$ResourceGroup,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$OutputsPath,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$ProjectEndpoint,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$AgentName,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$AgentVersion,
    [switch]$Execute
)
$ErrorActionPreference = 'Stop'
$arguments = @("$PSScriptRoot/configure_agent.py", '--subscription', $SubscriptionId,
    '--resource-group', $ResourceGroup, '--outputs', $OutputsPath, '--project-endpoint', $ProjectEndpoint,
    '--agent-name', $AgentName, '--agent-version', $AgentVersion)
if ($Execute) { $arguments += '--execute' }
& python @arguments
if ($LASTEXITCODE -ne 0) { throw "Learner binding configuration failed (exit $LASTEXITCODE); no fallback is authorized." }
