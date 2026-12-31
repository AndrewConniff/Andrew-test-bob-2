# Lab files

These learner-safe files support the same hotel agent throughout the hack.
Every stage input is included from the beginning; availability on disk is not permission to load it early.
Use only your own team's deployment and follow the [stage checkpoints](stage-checkpoints.md).

## Contents

| Path | Used by | Purpose |
| --- | --- | --- |
| `hotel-review/start/` | Challenges 0–2 | Raw provenance and normalized start inputs |
| `hotel-review/history/` | Challenge 2 | Eight history weeks plus retained start inputs |
| `hotel-review/heldback/validation/` | Challenge 2 | Later validation inputs |
| `hotel-review/heldback/unexpected/` | Bonus 2 | Five independent ambiguous-input sets |
| `hotel-review/mappings/` | All pages | Four properties, six roles and in-app contacts |
| `hotel-review/stages/` | Loading checkpoints | Exact file membership and SHA256 envelopes |
| `input-files.json` | Setup | Every copied input, size and actual SHA256 |
| `data-contract.md` | Challenges 1–2 | Formats, relevance and output boundaries |
| `stage-checkpoints.md` | All pages | Timing, stage choice and safe load recovery |
| `checkpoint-record.md` | All pages | Team-authored evidence, not completed results |
| `tools/copy_inputs.py` | Content setup | Local byte-preserving copy/check utility; no Azure operations |

## Provenance

FBC Builder generated `hotel-pack-v1` with seed `hotel-aggregate-20261230-v1`.
No source schedule records were uploaded by the user.
Convention Centre, Downtown and Airport names originate in the supplied prose examples.
Contoso Suites (`CS`) comes from company catalog record nine.
Elizabeth Moore, Rama Gokhale and Corey Gray are the supplied fictional personas.
The property/role/contact mappings retain those identities and their in-app handoffs.

Raw and normalized files are both present. Normalization metadata preserves row-level lineage and issues.
Stage envelopes describe files, not permission or proof that Storage has loaded them.
Do not regenerate inputs or infer the cause of a change from a fixture's name.

## Verify local file integrity

From this directory, use the supplied local checker:

```powershell
python -B tools/copy_inputs.py --check
```

It checks input hashes, stage membership and file sizes without contacting Azure or running the application.
If it fails, preserve the files and ask the facilitator to restore the exact input set.
This does not validate your model, agent, application, permissions or deployed environment.
