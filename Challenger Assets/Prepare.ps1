<#
.SYNOPSIS
    Resolves authorized destination inputs and invokes the canonical Skillable wrapper.
.DESCRIPTION
    Future authorized setup only. Uses the existing human CLI identity; never signs in,
    changes subscription defaults, creates groups or grants directory permissions.
    Restores the portable parameter placeholders even when deployment fails.
.PARAMETER SubscriptionId
    Explicit subscription containing the existing audience group.
.PARAMETER ResourceGroup
    Explicit existing audience group.
.PARAMETER Region
    Azure region for the lab resources, for example eastus2. Deploy.ps1 refuses unsupported regions.
.EXAMPLE
    ./Prepare.ps1 -SubscriptionId '<subscription-id>' -ResourceGroup 'Starter_Group01' -Region 'eastus2'
#>
[CmdletBinding(SupportsShouldProcess = $true, ConfirmImpact = 'High')]
param(
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][guid]$SubscriptionId,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$ResourceGroup,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$Region
)
$ErrorActionPreference = 'Stop'
$location = ($Region -replace '\s', '').ToLowerInvariant()
$audience = Split-Path -Path $PSScriptRoot -Leaf
if (($audience -eq 'Challenger Assets' -and $ResourceGroup -notmatch '^Starter_Group0[1-5]$') -or
    ($audience -eq 'Coach Assets' -and $ResourceGroup -ine 'Solution_Group') -or
    ($audience -notin @('Challenger Assets', 'Coach Assets'))) {
    throw 'Use the mapped existing audience group; no group creation is supported.'
}
if ($PSCmdlet.ShouldProcess("$SubscriptionId/$ResourceGroup", 'Resolve authorized inputs and deploy/initialize')) {
    $groupJson = & az group show --subscription "$SubscriptionId" --name $ResourceGroup --output json --only-show-errors
    if ($LASTEXITCODE -ne 0) { throw 'Existing destination group read failed.' }
    $principal = & az ad signed-in-user show --subscription "$SubscriptionId" --query id --output tsv --only-show-errors
    if ($LASTEXITCODE -ne 0) { throw 'Authorized human identity read failed; no identity or consent fallback.' }
    $parsedPrincipal = [guid]::Empty
    if (-not [guid]::TryParse("$principal".Trim(), [ref]$parsedPrincipal) -or $parsedPrincipal -eq [guid]::Empty) {
        throw 'A real signed-in human object ID is required.'
    }
    $path = Join-Path $PSScriptRoot 'azuredeploy.parameters.json'
    $original = [System.IO.File]::ReadAllBytes($path)
    $document = [System.Text.Encoding]::UTF8.GetString($original) | ConvertFrom-Json
    $document.parameters.environmentName.value = $ResourceGroup.ToLowerInvariant().Replace('_', '-')
    $document.parameters.resourceGroupName.value = $ResourceGroup
    $document.parameters.region.value = $location
    $document.parameters.principalId.value = "$parsedPrincipal"
    if ($document.parameters.PSObject.Properties.Name -contains 'subscriptionId') {
        $document.parameters.subscriptionId.value = "$SubscriptionId"
    }
    try {
        [System.IO.File]::WriteAllText($path, ($document | ConvertTo-Json -Depth 20), [System.Text.UTF8Encoding]::new($false))
        & (Join-Path $PSScriptRoot 'Deploy.ps1') -SubscriptionId $SubscriptionId -ResourceGroup $ResourceGroup `
            -Region $location
        if (-not $? -or $LASTEXITCODE -ne 0) { throw 'Deployment or initialization failed; preserve private partial state.' }
    } finally {
        [System.IO.File]::WriteAllBytes($path, $original)
    }
}
