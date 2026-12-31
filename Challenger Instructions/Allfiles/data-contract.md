# Data and response contract

## Supplied deterministic support

The support app owns normalization, matching, classification, labor hours, hourly coverage and recurrence.
Keep those numbers unchanged. Your Foundry agent owns qualitative interpretation, not recalculation.
Invalid source rows remain visible; incomplete days are not invented removed shifts.
Duplicate rows count once. Overnight intervals cross midnight without becoming negative shifts.

## Input formats

- Raw plan CSV: `plan_row_id,hotel,shift_date,role_code,start_time,end_time,headcount`.
- Raw published CSV: `property_code,work_date,position,start_time,end_time,people,plan_row_id,note_id`.
- Normalized CSV: `property,date,role,start,end,headcount`.
- Notes CSV: `note_id,property,date,role,plan_row_id,text`.
- Events CSV: `event_id,property,date,role,event_type,text`.
- Evidence JSON: array of `{id,property,date,role,text}` objects.
- Property CSV: `property_code,property_name,alias,origin,catalog_record`.
- Role CSV: `role_code,canonical_role,published_alias`.
- Contact CSV: `property,route_target,contact_name,contact_role,channel`; channel is always `in-app`.

CSV uses UTF-8, headers and quoted comma-delimited values; JSON uses camelCase.
Normalized dates are ISO, times are local 24-hour values, and headcounts are positive integers.
Equal start/end is invalid, not a full-day assumption.
Labor totals use the shift-start date; coverage uses actual local dates across midnight.
Do not select export versions, guess roles or correct time zones.

`release.json` contains notice, property/role mappings, batches and history;
batch file references are safe basenames within the selected released stage.
Normalization metadata records source names/hashes/rows, conversions/rejections and completeness declarations.
Declared completeness is not observed completeness.
Each stage envelope's `files` array contains `path` and `sha256`.
The loader checks the whole stage before committing `release.json` last.

## What the agent receives

The supplied app sends complete-week aggregate results and at most the three largest absolute
labor-hour findings, with stable finding IDs and only relevant notes/events.
Weekly summary scope and detail-link scope are different: do not invent links for other findings.
Evidence is relevant only when property and date match, and its role is absent or matches the finding.
An unrelated event is not evidence for a cause. A matching note supplies context, not proof of motive.

The integration accepts an object with:

- `summary`: nonblank qualitative text, at most 800 characters, with no digits.
- `links`: exactly one entry per supplied scoped finding; each has `findingId` and `evidenceIds`.
  Copy supplied identifiers exactly. Use at most three distinct relevant evidence IDs per finding.
- `questions`: one to three nonblank investigation questions, at most 300 characters each, with no digits.

Numbers stay in computed tables; weekdays and relative week language can keep prose qualitative.
Digits in identifiers are permitted only in structured links, not summary/questions.
An empty `evidenceIds` array is correct when relevant evidence is absent.
Do not invent citations, numeric dates, IDs, explanations or completed positive-evidence results.
No completed instructions or agent definition are supplied in these files.

## Runtime and safety boundaries

The integration keeps the approved context ceiling, response cap and timeout:
4,000 bytes of instructions plus input, 1,000 combined reasoning/output tokens and 60 seconds.
It permits one bounded transient retry and at most four chat requests per run, including failed requests.
Do not raise limits or reset reservations to hide a failure.
With a referenced agent, keep reasoning/format configuration in the supported agent definition,
not an unsupported request-level override.

The app validates structured responses and scoped evidence before saving interpretation.
A refused, malformed, incomplete or unsupported response is an explicit failure, not an AI success.
Computed findings and previous review state remain usable.
Record `More analysis` or seek assistance; never fill the gap with plausible model prose.
