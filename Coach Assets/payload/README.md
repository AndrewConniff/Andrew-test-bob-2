# Hotel Schedule Variance Review: coach solution

This is the complete sanitized coach source, not a new implementation or a live deployment.
It is intended for public Skillable delivery; answers are separated by audience, not made confidential.
Do not place credentials, target receipts or private operational evidence here.

## Navigate

- [Solution and scoring](docs/solution-overview.md)
- [Deployment and scoped access](docs/deployment-guide.md)
- [Portable delivery mapping](docs/delivery.md)
- [Local account boundaries](docs/access.md)

The companion Coach Instructions contain the four exact challenge copies and challenge-by-challenge Finale.
They are teaching material, not a deployment dependency of this complete asset root.

## Approved workflow

Hospitality & Travel targets **operations** and **workforce management**.
Elizabeth Moore receives the area-operations handoff; Rama Gokhale is the forecasting lead;
Corey Gray is the scheduling lead and labor-relations liaison.
Convention Centre, Downtown, Airport and Contoso Suites use aggregate synthetic schedules, not employee records.
Deterministic results remain authoritative. A bounded prompt agent interprets them;
an authenticated human records decisions and history without external dispatch or schedule/policy changes.

## Contents

`src/FbcHackApp.Web` reuses the reference application, identity/authentication and deterministic engine.
`Program.cs`, `FoundryInterpreter.cs`, project/build definitions and client notices retain reference bytes.
Only the hosted repository gains the accepted immutable stage-prefix adapter.
`src/agents/hotel-review-interpreter.json` is the external agent-three definition installed separately.
The retained DS5 image embedded an earlier definition; it does not certify this package, adapter or installer.
No original image, archive, target, deployment state or private evidence is supplied.

`data/input-files.json` checks all 294 original learner-safe staged files.
The six original synthetic expected-result/provenance files under `data/hotel-review/protected`
are coach scoring assets: never agent inputs, Docker payload, challenger content or workload permissions.
`data/score-files.json` independently records their exact sizes/hashes.
Reference test source is retained for provenance; it is not a new test gate or a claim it was run here.

## Execution boundary

`azure.yaml` and group-scoped `infra/main.bicep` provide the FBC runtime route.
Supply subscription, existing resource group, explicit `westus3`, independent environment and actual human principal.
The installer verifies existing group/target, exact producers and scoped grants before consumers.
After separate authorization it initializes inputs, source-bound image and both local accounts,
then provisions model/project, installs an immutable external agent and rolls out the app.
No service key, assumed version, borrowed endpoint or implicit group creation is supported.

Local checks do not authorize installation, source upload/build, model calls, publication or event deployment.
The event manifest remains planned. Final Skillable assembly and validation belong to the final package owner.
