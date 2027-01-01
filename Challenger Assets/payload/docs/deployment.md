# Independent support deployment

## Authority and prerequisites

Local packaging is not deployment consent. Run the following only after explicit authorization
for the exact subscription, existing group, build and installation operations.
Use the already authorized Azure CLI identity;
these tools do not sign in, alter shared subscription defaults or create a group.

Deployers need Azure CLI, azd, Python, PowerShell and the .NET 10 runtime for the verified image's initializer.
A future authorized ACR source build uses the included Dockerfile and pinned restore/build inputs.
No locally installed Docker, SDK tests or reference registry access is required by this packaging phase.

The deployer requires scoped management deployment permission in the destination group
and scoped role-assignment installation authority. Contributor alone cannot install RBAC.
Do not grant Owner to the app identity.
Verify policy, API availability, model regional availability and quota at deployment time.

## Required producer ordering

1. Existing destination group and explicitly selected independent azd environment.
2. Support phase: identity, Storage and private containers, grants, registry, environment, telemetry,
   provided Foundry parent.
3. Actual foundation-output readback. Ingest all start-stage files, then commit `release.json` last.
4. Build current source into **this destination's registry**, resolve and verify its immutable digest;
   extract the initializer from that exact image.
5. Initialize this group's Participant account privately, preserving existing accounts on retry.
6. App phase consumes those completed producers; there is no bootstrap/reference image.
7. Later, learners create their direct project, permitted model and agent.
   Project-scoped runtime grant and exact producer readbacks precede binding consumption.

Each group derives unique names from its own resource-group ID.
Teams never share Storage, registry, identity or agent binding.
Consumption is 0.5 vCPU / 1 GiB, min 0 / max 3; telemetry is PerGB2018, 30 days, 1 GB/day,
workspace-based App Insights and one Dedicated environment diagnostic route.
Parent AIServices is S0 with SystemAssigned identity. Key Vault and scoring/protected resources are omitted.

## FBC runtime route: azd and Bicep

Run from this package root. Replace every bracketed placeholder with an explicitly chosen destination value;
do not copy reference settings.

```powershell
$subscription = '[destination subscription UUID]'
$group = '[existing destination resource group]'
$environment = '[unique independent environment name]'
azd env new $environment
if ($LASTEXITCODE -ne 0) { throw 'Independent azd environment creation failed.' }
azd env set AZURE_SUBSCRIPTION_ID $subscription
if ($LASTEXITCODE -ne 0) { throw 'Subscription configuration failed.' }
azd env set AZURE_RESOURCE_GROUP $group
if ($LASTEXITCODE -ne 0) { throw 'Group configuration failed.' }
$region = '[Azure region, for example eastus2; infra\blocked-regions.json lists unsupported regions]'
azd env set AZURE_LOCATION $region
if ($LASTEXITCODE -ne 0) { throw 'Destination configuration failed.' }
$principal = az ad signed-in-user show --subscription $subscription --query id --output tsv
if ($LASTEXITCODE -ne 0) { throw 'Actual human principal readback failed.' }
azd env set AZURE_PRINCIPAL_ID $principal
if ($LASTEXITCODE -ne 0) { throw 'Principal configuration failed.' }
azd env set HOTEL_PHASE support
if ($LASTEXITCODE -ne 0) { throw 'Support phase configuration failed.' }
azd env set HOTEL_INPUT_STAGE start
if ($LASTEXITCODE -ne 0) { throw 'Start checkpoint configuration failed.' }
# This switch records intent locally; it is NOT consent.
$env:FBC_EXECUTE = '1'
azd provision --no-prompt
if ($LASTEXITCODE -ne 0) { throw 'Provisioning stopped; retain state and inspect the failing producer.' }
```

The preprovision hook verifies the existing group, actual azd destination and signed-in human object ID.
Postprovision reads actual outputs, verifies this group's resources, initializes data/image/accounts,
and then invokes the **same** azd/Bicep project in app phase. No project/model/agent/version is created.
The app phase never rebuilds the image or resets accounts/results.
All Azure commands carry the explicit subscription.

Private actual foundation outputs and image receipts are under `.private/<destination-scope hash>/`;
do not distribute that tree. The `predictedAppUrl` support output is not a live-app success claim;
only completed app-phase outputs produce the rollout URL.

## Retry and partial failure

Never reset a destination to hide a failure. Inspect the reported operation code privately.
Resource readback and data create-only checks fail explicitly on mismatch.
Existing matching input bytes are verified; different existing bytes cause a stop.
Earlier checkpoint prefixes, accounts and reviewer state are never deleted.

The private image receipt binds all actual source hashes, registry ID and immutable image digest.
A missing receipt or unknown ACR build outcome is not permission to rebuild blindly:
inspect the destination producer first. A newly authorized changed-source build
requires a deliberately managed destination receipt decision, not editing hashes to force a pass.

If initialization must resume after support succeeded, run the wrapper with the retained actual foundation output JSON:

```powershell
./scripts/package/Initialize.ps1 -SubscriptionId $subscription -ResourceGroup $group `
  -OutputsPath '[private actual foundation output JSON]' -Execute
```

Use `-BuildImage` only when that build is explicitly authorized and its outcome is known.
The wrapper alone does not roll out the app; after successful initialization set its verified image in `HOTEL_IMAGE`,
set `HOTEL_PHASE` to `app`, and run `azd provision --no-prompt`.
Existing images require the matching private source receipt.

## Post-rollout acceptance, not yet executed

Verify actual revision image/identity, HTTPS login, secure cookies and CSRF, start-stage comparison, quality output,
persistent run/review history across revisions and explicit absent-agent state.
After binding, separately verify the **app UAMI's** inference access, structured response, absence-grounding
and relevant positive-evidence grounding. Human readback and assignment existence do not prove app-UAMI inference.

Denied/malformed/timeout responses must remain errors with committed deterministic state.
Never claim success from a canned response, assume endpoint reachability, or weaken permissions to fix a smoke failure.
