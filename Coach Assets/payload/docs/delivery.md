# Public delivery source mapping

The final owner assembles `packages/Skillable Repository/`; this stage supplies source only.
Do not run either deployment route while packaging.

| Source | Final audience asset |
| --- | --- |
| This complete coach root, except local validation records | `Coach Assets/payload/` |
| Compiled `infra/main.json` | `Coach Assets/azuredeploy.json`, exported by the final delivery tool |
| `scripts/package/initialize.py` and all supporting tools | `Coach Assets/Initialize.ps1` payload producer route |
| `scripts/package/produce_agent.py` | Coach external-definition producer after actual model/project readiness |
| `data/hotel-review/protected` and `data/score-files.json` | Coach-only payload scoring, never challenger payload |
| `../coach-guide/` | `Coach Instructions/`, including exact challenge copies and Finale |

Each audience needs independent complete ARM, Deploy/Initialize wrappers, manifest and payload;
no sibling package, reference group or source directory may be required after export.
Mandatory nonsecret parameters are destination subscription ID, existing resource group, explicit `westus3`,
environment name and actual authorized human principal. Image/binding values are producer outputs, not defaults.
Skillable's coach destination is `Coach_Group`; FBC's event coach names come from the planned event manifest.
The ARM wrapper must preserve the same serial support, data/image/accounts, model, project, external-agent,
application phases. Exported ARM is the Skillable route only; Bicep/azd remains the FBC runtime route.

Exclude `.azure`, `.private`, `.local`, `.env*`, caches, `node_modules`, `bin`, `obj`, local validation records,
workflow/deployment state and private evidence. Retain client licenses and build inputs.
Scoring is synthetic expected business output, not an Azure secret, but belongs only in Coach Assets.
Coach instructions and complete solutions are publicly accessible; private access notes are never published.
