# Independent coach deployment: preparation only

This source package does not authorize resource creation, model calls, builds, uploads or event rollout.
No installation, Azure/Entra operation or account change was executed during composition.
Final delivery exports ARM locally; actual deployment is a separate confirmed request.

## Destination and authority

Use one independent existing resource group, subscription and named azd environment for the coach.
FBC event names are in the planned event manifest; Skillable delivery maps the coach to `Coach_Group`.
Each team uses its own independent destination; no reference target, URL, identity or state is inherited.
Mandatory inputs have no target defaults: subscription ID, existing resource group, environment name,
actual signed-in human object ID and an explicit `region`. Any region works except those `Deploy.ps1` refuses.
The Bicep entry point verifies subscription/group against deployment scope; installers never create a group.

Before future execution, the access owner verifies scenario-scoped human control/data administration,
deployment/role-assignment authority and exact subscription-specific region/model/SKU/quota eligibility.
Human access is distinct from least-privilege workload grants; do not grant the app group administration.
The package installs scoped human Blob Contributor, AcrPush, Managed Identity Operator,
Log Analytics Reader and Foundry User service grants and reads them back before consumption.
Existing scoped management authority must also cover provisioning and the authorized source build.
A management browser check and effective identity-specific protected denial remain unverified until actually observed.
Never replace managed identity with keys or broaden grants to diagnose a failed dependent operation.

## Explicit resources

StorageV2 uses Standard_LRS/Hot, TLS 1.2, anonymous and shared-key access disabled.
Private containers are `start-input`, `results`, `auth` and coach-only `protected`.
The independent Basic registry has admin/anonymous access off and scoped UAMI Pull.
The Consumption app uses 0.5 vCPU, 1 GiB, zero minimum and three maximum replicas, HTTPS ingress.
Log Analytics is PerGB2018, 30-day retention, 1 GB/day cap; AppInsights is workspace-based.
One environment diagnostic route sends console/system logs to the same-group workspace.
Supported initial identities are explicit on storage, registry, workspace, environment,
Foundry parent and direct project; the app uses its separate UAMI.
Ordinary children/AppInsights have no invented identity declaration.
No Key Vault is required: local passwords are app accounts, not service secrets.

Foundry is an AIServices S0 parent, direct `hotel-review` project and `gpt-5-mini` deployment,
version `2025-08-07`, GlobalStandard capacity ten, NoAutoUpgrade and Microsoft.DefaultV2 safety.
No hub, capability host, Search, Cosmos, extra agent, connection or external tool is introduced.
No reference-only policy bypass tag is delivered.
Provider-created Failure Anomalies/default action groups are not required declared resources.

## Serial producer/consumer route

The future authorized FBC route uses this independent coach root, `azure.yaml` and Bicep through azd.
Select its environment explicitly; set exact destination values and `HOTEL_PHASE=support`.
Only after execution scope is confirmed may the operator enable `FBC_EXECUTE=1` and invoke azd provisioning.
Do not invoke those operations while composing packages.

1. Preprovision checks existing group, explicit destination and actual signed-in human identity.
1. Support and parent provision their initial identities/storage/grants/telemetry independently.
1. Actual succeeded module outputs and grant readback precede initialization.
1. The standalone stage loader validates filenames, full membership, byte hashes, sizes and release dependencies.
   It uploads `start` under immutable `stages/start/`, uses create-only writes, reads bytes back
   and commits `release.json` last. History, validation and five unexpected inputs remain operator-controlled.
1. The separate coach scoring producer validates six exact answer assets and commits its manifest last
   in `protected`, with create-only writes/readback. It never feeds `start-input` or the agent.
1. A separately authorized own-registry source build records exact source hashes and immutable digest.
   The initializer ZIP is retrieved from that verified image layer, not the reference artifact.
1. The published retained account initializer creates both accounts once, writes private access notes
   and verifies the accounts Blob. Durable salted hashes/session protection and CSRF remain unchanged.
1. Model provisioning must settle before direct project provisioning. Project/model/identity/grants
   are read back before installing the external JSON via the actual project Agents API.
1. The external producer creates only an absent agent, or reuses one uniquely matching immutable version.
   It verifies name, returned version/id, full definition and instruction-byte count; no assumed version is used.
1. Only actual image and external binding outputs permit the app phase.
   Final app readback is not inference, sign-in, identity-denial or UI verification.

`Initialize.ps1` has mandatory subscription/group/output inputs and is plan-only without `-Execute`.
It initializes support/data/image/accounts, not an app or agent.
`Load-Stage.ps1` exposes the retained safe loader; activation preserves accounts/history and existing binding.
`produce_agent.py` also has mandatory destination inputs and is plan-only without `--execute`.
All supporting Python, PowerShell, source, lock/build files and original notices are included.

## Safe resume and recovery

Keep the same scope, environment, names and actual module state. Never launch a duplicate in-flight deployment.
On propagation, respect the service backoff and verify only the dependent grant/readiness operation;
independent authorized producers may continue, but no failed required producer may be bypassed.
Preserve source-build pending markers; inspect the existing run/digest/source privately.
Never launch another blind build.
A supplied image is accepted only with a matching destination/source-bound private receipt and actual digest readback.

An ambiguous agent POST leaves a create-only pending receipt.
The producer performs one bounded read/list reconciliation and never replays the POST.
If it cannot identify one exact version, inspect/pin the real service state privately before further execution.
Mismatching or multiple definitions require operator review, not automatic upgrade or overwritten versions.
Coach tuning of the known positive-history failure needs separately reviewed instructions and a new immutable version;
preserve the predecessor and record actual response evidence. Composition does not execute that tuning.

Never delete committed stages, reset accounts/chat history or regenerate passwords to hide partial state.
If private account notes are missing while the accounts Blob exists, recover them through the access owner.
If released hashes/membership disagree, stop the affected checkpoint and reconcile owned state without overwrite.
If model quota/permission fails, retain deterministic support and mark the real model checkpoint pending.
If chat rejects evidence, use the diagnosis/recovery in [solution overview](solution-overview.md).

## Future runtime acceptance and delivery

After separate authorization, verify each destination's actual sign-in, role/CSRF boundaries,
start data/compare/history persistence, source-bound app image, UAMI storage/project access,
real agent response/absence and any attempted positive-note behavior.
Retained DS5 observations certify none of the changed packaging or initializers.
The two known history HTTP 502 failures, unproven positive-note UAMI path
and unverified protected probe remain disclosed.

The final owner assembles four public Skillable folders with independent ARM, Deploy/Initialize wrappers,
complete payloads and manifests. ARM is Skillable delivery only; FBC event rollout stays Bicep/azd.
Keep private destination receipts/access outside public folders. Publication needs explicit repository confirmation.
Planned team count does not authorize event deployment; request rollout separately from the scenario orchestrator.
