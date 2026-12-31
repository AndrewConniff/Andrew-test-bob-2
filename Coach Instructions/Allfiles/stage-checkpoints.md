# Stage checkpoints and loading

## Timing

| Checkpoint | Stage | Use |
| --- | --- | --- |
| Before kickoff and Challenge 0 | `start` | Start-only Azure dataset; all local files available |
| Challenge 1, first 20 minutes | Keep `start` | MVP before grounding or extension work |
| Challenge 2, after grounded start check | `history` | Eight-week recurrence; start remains included |
| Challenge 2, final checkpoint | `validation` | Unchanged later inputs; retain prior evidence |
| Optional Bonus 2 | One unexpected stage at a time | Preserve ambiguity and route for review |

Unexpected stages are `unexpected-versions`, `unexpected-offset`, `unexpected-drop`,
`unexpected-role` and `unexpected-missing`.
They are separate batches, not a combined dataset and not a reason to change source rules.

## Exact stage locations

Under `hotel-review/`, use:

- `stages/start.json` with `start/released/`: 13 files.
- `stages/history.json` with `history/released/`: 85 files.
- `stages/validation.json` with `heldback/validation/released/`: 13 files.
- `stages/unexpected-versions.json` with `heldback/unexpected/versions/released/`: 14 files.
- `stages/unexpected-offset.json` with `heldback/unexpected/offset/released/`: 13 files.
- `stages/unexpected-drop.json` with `heldback/unexpected/drop/released/`: 13 files.
- `stages/unexpected-role.json` with `heldback/unexpected/role/released/`: 13 files.
- `stages/unexpected-missing.json` with `heldback/unexpected/missing/released/`: 13 files.

Raw counterparts remain for provenance inspection, not direct upload into the normalized runtime.
Never mix another stage's files or invent a new release manifest.

## Load safely

1. Record the last working run/stage and your own checkpoint results without secrets or target identifiers.
1. Ask the facilitator to use your starter's stage loader for the chosen checkpoint in your team's deployment.
   Supply the exact envelope and corresponding released directory; local app passwords are not Azure credentials.
1. Require validation of every filename, size and SHA256 before any write.
   Matching local handoffs are idempotent; different existing stages require explicit reconciliation, not overwrite.
1. The authorized installer uses scoped keyless access to your team's `start-input`,
   commits `release.json` last and verifies actual loaded membership/counts before enabling comparison.
1. Refresh the app and confirm the chosen batch names and source hashes.
   Preserve results/reviewer history; stop on missing, partial or inconsistent data.

The reference's create-only local loader is not itself a Blob uploader.
Use the starter's supplied installation path, not a fabricated upload command or browser endpoint.
Stage availability does not authorize releases/resets outside your lab's explicitly granted operations.
No permanent exclusion of these local inputs or new denial probe is required for instructional timing.

## Recovery

Keep the last complete stage and continue agent work on it if the next stage cannot load.
Use the existing start checkpoint for the next page and mark later-stage evidence incomplete.
Do not copy another team's state, use coach credentials, silently select a version, change clocks,
drop ambiguous rows, clear histories or pretend a failed model response succeeded.

Additional positive-evidence history follow-up chat is not a core gate.
If a response fails evidence validation, preserve the exact error and deterministic results.
The facilitator handles follow-up tuning within the same solution.
