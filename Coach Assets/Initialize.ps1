<#
.SYNOPSIS
    Dispatches the complete independent Skillable producer chain after foundation deployment.
.DESCRIPTION
    Future authorized execution only. Reads real producer outputs, builds the destination image,
    loads immutable inputs and initializes local accounts. Coach additionally installs the
    reviewed immutable external agent before the app. No sign-in, defaults or group creation.
.PARAMETER SubscriptionId
    Explicit destination subscription.
.PARAMETER ResourceGroup
    Explicit existing audience resource group.
.EXAMPLE
    ./Initialize.ps1 -SubscriptionId '<subscription-id>' -ResourceGroup 'Solution_Group'
#>
[CmdletBinding(SupportsShouldProcess = $true, ConfirmImpact = 'High')]
param(
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][guid]$SubscriptionId,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$ResourceGroup
)
$ErrorActionPreference = 'Stop'
if ($PSCmdlet.ShouldProcess("$SubscriptionId/$ResourceGroup", 'Initialize independent audience producers')) {
    & python -B (Join-Path $PSScriptRoot 'initialize_delivery.py') --subscription "$SubscriptionId" --resource-group $ResourceGroup
    if ($LASTEXITCODE -ne 0) { throw 'Initialization failed; keep private receipts and inspect the exact failed producer.' }
}
