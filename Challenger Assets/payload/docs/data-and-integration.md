# Input checkpoints and learner agent integration

## Exact synthetic inputs

All 294 original inputs are available from the outset in `data/hotel-review/`;
load them only at the documented checkpoint into **your group's** Storage.
Their exact byte/hash/size inventory is `data/input-files.json`.
Generation provenance remains `hotel-pack-v1`, seed `hotel-aggregate-20261230-v1`. Nothing is regenerated.

| Checkpoint | Envelope member count | Use |
| --- | ---: | --- |
| `start` | 13 | Initial absent-context comparison |
| `history` | 85 | Released multiweek history and relevant context |
| `validation` | 13 | Released validation checkpoint |
| `unexpected-versions` | 14 | Version/completeness challenge |
| `unexpected-offset` | 13 | Offset challenge |
| `unexpected-drop` | 13 | Dropped-data challenge |
| `unexpected-role` | 13 | Role challenge |
| `unexpected-missing` | 13 | Missing-data challenge |

Counts are envelope members, not unique-file totals. Each envelope includes original file paths/hashes,
immutable release and normalization/provenance contracts.
Invalid rows stay visible; incomplete days are not invented removed shifts. Duplicates count once.
Overnight intervals cross midnight; totals use shift-start dates while coverage follows actual local dates.
Do not select export versions or guess missing roles/time zones.

Raw plan CSV header: `plan_row_id,hotel,shift_date,role_code,start_time,end_time,headcount`.
Raw published: `property_code,work_date,position,start_time,end_time,people,plan_row_id,note_id`.
Normalized shifts: `property,date,role,start,end,headcount`.
Notes: `note_id,property,date,role,plan_row_id,text`.
Events: `event_id,property,date,role,event_type,text`.
Contacts: `property,route_target,contact_name,contact_role,channel` (`in-app`).
Evidence JSON contains `id,property,date,role,text`; dates are ISO, times local 24-hour, headcounts positive integers.
Equal start/end is invalid.

## Real Blob installation

`copy_inputs.py` in challenger content is only a local create-only handoff.
This package's standalone `scripts/application/load_stage.py` is the actual OAuth Blob uploader;
it has no generator, scoring inspector or coach dependencies.

```powershell
./scripts/package/Load-Stage.ps1 -SubscriptionId '[destination UUID]' `
  -ResourceGroup '[existing destination group]' -OutputsPath '[actual foundation outputs JSON]' `
  -Stage history -Activate -Execute
```

Without `-Execute`, the wrapper is plan-only. The uploader checks the complete original inventory and envelope,
verifies the actual destination resources, then uploads absent blobs create-only under:

`start-input/stages/<checkpoint>/<original basename>`

It verifies existing/downloaded hashes and commits `release.json` **last**, only after every other member matches.
It does not overwrite/delete previous stages, results or auth. A mismatch stops installation.
`-Activate` requires this package's matching azd destination, sets `HOTEL_INPUT_STAGE`,
and consumes the committed stage through Bicep app phase.
It preserves the existing immutable image, binding and reviewer history.
Upload without activation prepares a checkpoint without changing the active app.

`data/released/` and app `SampleData/` contain only the exact released start files.
Hosted support reads immutable checkpoint prefixes; local development reads start SampleData.
This copied-source stage-prefix change does not alter synthetic input bytes.

## Learner-produced agent

Create your own direct project under this group's provided AIServices parent with supported identity,
then the policy-permitted model deployment (`gpt-5-mini`, `2025-08-07`, GlobalStandard, capacity 10),
then your agent/version using the supported Foundry workflow.
Do not create another parent or use the reference/coach project.
Exact regional availability/quota remains a deployment-time decision; do not silently substitute a model or service.

The support app supplies deterministic complete-week aggregates and at most three largest absolute labor-hour findings
with stable IDs and relevant notes/events. It never asks the agent to recalculate. Preserve the qualitative response:

- `summary`: nonblank, at most 800 characters, **no digits**.
- `links`: exactly one entry for each scoped finding, containing exact `findingId`
  and at most three distinct relevant `evidenceIds`.
- `questions`: one to three nonblank strings, each at most 300 characters, **no digits**.

Digits are permitted in structured identifiers only. Evidence must match property/date and have absent or matching role.
An unrelated event is not evidence; a matching note is context, not motive.
Empty evidence links are correct when context is absent. There are no completed instructions or answers here.

Keep combined instructions/input below 4,000 UTF-8 bytes, 1,000 combined reasoning/output tokens, 60 seconds,
one bounded transient retry and four chat requests per run including failures.
Put supported reasoning/structured-format settings in the learner's definition;
do not introduce unsupported request overrides. Do not reset reservations to disguise failures.

## Configure only after producers exist

```powershell
$env:FBC_EXECUTE = '1' # Not consent; explicit destination authorization still required.
./scripts/package/Configure-Agent.ps1 -SubscriptionId '[destination UUID]' `
  -ResourceGroup '[existing group]' -OutputsPath '[actual foundation outputs JSON]' `
  -ProjectEndpoint '[actual returned project endpoint]' -AgentName '[actual agent name]' `
  -AgentVersion '[exact immutable returned version]' -Execute
```

This performs direct-child project/endpoint/identity and exact version readback, checks the referenced approved model,
derives instruction-byte metadata, then installs/checks Foundry User at that project for the app UAMI.
It consumes the exact endpoint/name/version/byte count through the same azd/Bicep app phase.
There is no assumed version 1, latest/draft reference, project/model/agent/version creation or inference fallback.

Actual app-UAMI inference and grounding must be verified separately after propagation and rollout.
A denied, unsupported, malformed or timed-out call remains an explicit error with preserved deterministic results,
not fabricated success.
