# Delivery mapping and evidence limits

## Owned starter and final assembly proposal

This folder is independent portable source; final Skillable repository assembly belongs to the conductor's later stage.
No final delivery folder, publication or package receipt is created here.

Proposed mapping:

| Owned source | Future Challenger Assets destination |
| --- | --- |
| Entire participant root, excluding `.private`, `.azure`, caches and validation receipts | `payload/` |
| Locally compiled `infra/main.json` | Root `azuredeploy.json` |
| Canonical Skillable wrapper (final assembler) | Root `Deploy.ps1` |
| Complete initializer payload | Retained within `payload/`; root `Initialize.ps1` dispatches initialization |

The complete initializer payload retains participant `scripts/package/Initialize.ps1`, Python tooling
and all supporting data/build files. Root `Deploy.ps1` requires mandatory subscription/group inputs without defaults.

Final assembly must supply required nonsecret ARM inputs from the explicit existing destination
and actual signed-in deployer: `environmentName`, `resourceGroupName`, `principalId`, `location=westus3`;
subscription/group inputs have no defaults. Foundation is ARM phase `support`, never an externally linked template.
Keep initialization payload complete and derive actual outputs from that exact deployment.
The root initializer performs support producer installation, then consumes the own-image app phase;
this requires the final assembler's explicit ARM route, not an accidental azd hook inside Skillable delivery.
No secure predeployment parameter, static password, implicit group creation
or reference-only security-exclusion tag is permitted.

FBC runtime remains azd/Bicep. Exported ARM/Deploy.ps1 is Skillable delivery only and has not been executed.
Final assembler must validate its independent Challenger Assets/Coach Assets deployments
and four public repository folders through `skillable_delivery.py`.
Preserve Challenger/Coach instruction separation and exclude all private operational evidence.

Shared-inventory proposals, not edits: map loader scripts, `data/input-files.json`, all checkpoint inputs
and new immutable `stages/<checkpoint>/` Blob destinations;
mark learner project/model/agent/grant/configuration destinations as learner-created until they exist.
Do not label an uncreated destination packaged. This package intentionally omits scoring/protected container,
completed agent modules/definition/auto-installer, associated grants/outputs/hooks and Key Vault.

## Evidence boundaries

Static compilation/policy/content checks in this stage are not application builds or deployment/runtime tests.
No Azure/Entra read/write, HTTP/model call, image build/upload, SDK dependency installation,
application/unit/UI test, event deployment or GitHub operation was executed during this starter stage.

Historical approved image evidence applies only to original reference source, not these changed starter files.
It does not establish this destination's positive-evidence app-UAMI access or management-browser behavior.
Detailed retained-reference limitations belong to the conductor's private release/coach notes.
No permanent staged-denial/retention gate or fabricated pass is introduced.

Future authorized destination source-bound build, complete initialization, actual rollout
and per-destination runtime smoke are required.
No inaccessible reference image/identity/endpoint or live URL is claimed.
Final Skillable validation, archive creation, package receipt and publication remain later conductor work.
