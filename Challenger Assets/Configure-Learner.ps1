<#
.SYNOPSIS
    Binds one learner-created immutable agent using actual destination producer readbacks.
.DESCRIPTION
    Future authorized Skillable configuration only. Creates no project, model or agent.
    Resolves endpoints/principals/version from the actual owned project and installs only
    the scoped app-project service grant before consuming that binding.
.PARAMETER SubscriptionId
    Explicit destination subscription.
.PARAMETER ResourceGroup
    Explicit existing challenger group.
.PARAMETER ProjectName
    Learner-selected project name, not a manually supplied resource ID.
.PARAMETER AgentName
    Learner-selected agent name, not a manually supplied endpoint/version.
.EXAMPLE
    ./Configure-Learner.ps1 -SubscriptionId '<subscription-id>' -ResourceGroup 'Starter_Group01' `
        -ProjectName '<learner-project-name>' -AgentName '<learner-agent-name>'
#>
[CmdletBinding(SupportsShouldProcess = $true, ConfirmImpact = 'High')]
param(
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][guid]$SubscriptionId,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$ResourceGroup,
    [Parameter(Mandatory)][ValidatePattern('^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$')][string]$ProjectName,
    [Parameter(Mandatory)][ValidatePattern('^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$')][string]$AgentName
)
$ErrorActionPreference = 'Stop'
if ($PSCmdlet.ShouldProcess("$SubscriptionId/$ResourceGroup", 'Read learner producers, grant scoped access and bind app')) {
    & python -B (Join-Path $PSScriptRoot 'configure_learner.py') --subscription "$SubscriptionId" `
        --resource-group $ResourceGroup --project-name $ProjectName --agent-name $AgentName
    if ($LASTEXITCODE -ne 0) { throw 'Learner configuration failed; preserve the last working support and actual status.' }
}
