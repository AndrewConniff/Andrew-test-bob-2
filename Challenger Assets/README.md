# Independent challenger assets

Everything here is publicly readable, including coach solution and scoring material.
No deployment, initialization, image build, live acceptance or Skillable import ran during packaging.
Use this folder independently; it never needs the other audience or the reference environment.

## Authorized future setup

Target an existing `Starter_Group01 through Starter_Group05` group; the operator must confirm actual profile mapping,
assignment mode/effective policy, quota, region eligibility and scoped human Azure/Entra read/write authority.
All destination inputs, including the Azure region, are mandatory with no defaults. Deploy.ps1 lists and
refuses regions where the lab cannot run. No script signs in, changes CLI defaults
or creates a group. The source guide's historical `Coach_Group` mapping is NOT this delivery mapping.

Use existing Azure CLI human authentication, Python 3.10+, PowerShell and the .NET 10 runtime
for the verified published account initializer. Future ACR builds use the included source/Dockerfile
and lockfile, not a local SDK/Docker gate or a reference image. Do not install dependencies during packaging.

```powershell
./Prepare.ps1 -SubscriptionId '<subscription-id>' -ResourceGroup 'Starter_Group01' -Region '<region>'
```

Run only after the destination operator authorizes provisioning, scoped RBAC, image upload/build charges,
local account initialization and support initialization.
Prepare resolves the actual signed-in human object ID and existing group automatically,
temporarily supplies the nonsecret parameter values, invokes canonical Deploy and restores placeholders.
Direct Deploy with the shipped empty target/principal values fails closed; never replace them with dummy IDs.
No manually supplied endpoint, identity, registry, image digest or assumed agent version is required.

## Real producer chain

Canonical Deploy first deploys the support phase and then invokes adjacent Initialize.
Initialize reads Succeeded support/parent outputs and all actual grants before consumers.
It validates exact original stage filenames, hashes, sizes and membership, uploads create-only
`stages/start/` input blobs and commits `release.json` LAST.
No protected/scoring container, definition, model, project or agent is supplied.
The own-registry source-bound image is built/read back before its published initializer is extracted.
Destination-salted local accounts are initialized once; authentication/CSRF and role boundaries stay intact.
The app phase starts supplied deterministic/authenticated support with Agent integration not configured; no inference
is invented.
The complete dispatch is `initialize_delivery.py`, not a README-only stub or an azd hook.
Declared Storage/registry/workspace/environment/Foundry identities and scoped grants precede their consumers.

Private outputs and access notes are written outside this public folder to the destination-salted
`.fbc-skillable-private` directory under the operator home. Deliver only the intended role's access note.
Participant accounts cannot use Coach actions. Local passwords are not Azure credentials.
Do not publish private outputs, tokens, passwords, pending markers or installation receipts.

## Later checkpoints and recovery

All 294 original raw/normalized history, validation and five unexpected inputs are packaged unchanged.
Start is the only initial stage. Load history/validation at Challenge 2 and an unexpected stage only
when instructed. Retain results/auth/reviewer history. The payload's Load-Stage wrapper requires explicit
subscription, resource group and actual foundation output JSON; use the private generated outputs.
Learners create project/model/agent; configure only their actual returned binding and scoped app-project grant.
The payload Configure-Agent tool documents the FBC azd source route, not an ARM fallback.
For this Skillable export, use root Configure-Learner.ps1 with mandatory destination and learner-selected
project/agent NAMES; endpoints, principal and unique immutable version are read back automatically. It preserves the
actual active stage and never creates learner project/model/agent resources.

Stop on denied/failed/mismatching producers. Inspect actual partial deployment/build/agent state privately;
never reset accounts, overwrite immutable inputs, replay uncertain POSTs or start duplicate in-flight builds.
Reuse only a matching destination/source-bound private image receipt with digest readback.
Missing private access notes with existing accounts requires access-owner recovery, not new passwords.
Respect service RBAC/identity/readiness backoff; no key fallback or broad grant.
Log ingestion may need 90 minutes and a natural system event; use direct app feedback meanwhile.
Preserve the explicit Dedicated route, workspace-based Insights, 30-day/1-GB workspace cap,
Basic registry and Consumption 0.5-vCPU/1-GiB/max-three/scale-zero app configuration.

## Runtime and source boundaries

Verify actual login/logout/denials/CSRF, stage counts/history, source-bound image, app UAMI storage access
and real own-agent response separately after authorized setup. Readbacks do not prove these outcomes.
Learner-created project/model/agent are never preprovided or marked verified by local packaging.
FBC future reference/event execution uses the separately retained source Bicep/azd packages.
This ARM/Deploy route is Skillable delivery ONLY, never an FBC fallback.
Source-only docs remain historical stage notes; this README describes final local delivery status.
The portable `dockerignore.txt` preserves the original hidden build-control bytes; initialization restores
`.dockerignore` only around the future build and removes it afterwards.
Original third-party notices are retained; synthetic scoring keys are business answers, not Azure secrets.
