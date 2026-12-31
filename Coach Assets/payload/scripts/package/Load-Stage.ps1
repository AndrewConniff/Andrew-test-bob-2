<#
.SYNOPSIS
    Loads exact original checkpoint files into this group's immutable Blob prefix.
.DESCRIPTION
    Plan-only without Execute. Uploads create-only, verifies existing bytes, commits release.json last.
    Activate requires the same independent azd environment and preserves image, agent binding and review history.
.EXAMPLE
    ./Load-Stage.ps1 -SubscriptionId '[subscription ID]' -ResourceGroup '[existing group]' `
        -OutputsPath '[actual foundation output JSON]' -Stage history -Activate -Execute
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$SubscriptionId,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$ResourceGroup,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$OutputsPath,
    [Parameter(Mandatory)]
    [ValidateSet('start', 'history', 'validation', 'unexpected-versions', 'unexpected-offset',
        'unexpected-drop', 'unexpected-role', 'unexpected-missing')][string]$Stage,
    [switch]$Activate,
    [switch]$Execute
)
$ErrorActionPreference = 'Stop'
$arguments = @("$PSScriptRoot/../application/load_stage.py", '--subscription', $SubscriptionId,
    '--resource-group', $ResourceGroup, '--outputs', $OutputsPath, '--stage', $Stage)
if ($Activate) { $arguments += '--activate' }
if ($Execute) { $arguments += '--execute' }
& python @arguments
if ($LASTEXITCODE -ne 0) { throw "Checkpoint installation failed (exit $LASTEXITCODE); no reset is authorized." }
