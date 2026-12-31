<#
.SYNOPSIS
    Initializes independent learner support producers; does not deploy or create an agent.
.DESCRIPTION
    Plan-only without Execute. Requires actual foundation outputs, an existing destination group,
    scoped installation authority and an authorized source-bound image build or matching private receipt.
.EXAMPLE
    ./Initialize.ps1 -SubscriptionId '[subscription ID]' -ResourceGroup '[existing group]' `
        -OutputsPath '[actual foundation output JSON]' -BuildImage -Execute
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$SubscriptionId,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$ResourceGroup,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$OutputsPath,
    [string]$PrivateDirectory,
    [string]$Image,
    [switch]$BuildImage,
    [switch]$Execute
)
$ErrorActionPreference = 'Stop'
$arguments = @("$PSScriptRoot/initialize.py", '--subscription', $SubscriptionId,
    '--resource-group', $ResourceGroup, '--outputs', $OutputsPath)
if ($PrivateDirectory) { $arguments += @('--private-directory', $PrivateDirectory) }
if ($Image) { $arguments += @('--image', $Image) }
if ($BuildImage) { $arguments += '--build-image' }
if ($Execute) { $arguments += '--execute' }
& python @arguments
if ($LASTEXITCODE -ne 0) { throw "Learner initialization failed (exit $LASTEXITCODE); retain partial state." }
