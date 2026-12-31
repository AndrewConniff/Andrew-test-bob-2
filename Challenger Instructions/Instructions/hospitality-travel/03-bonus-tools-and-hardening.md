---
lab:
  title: "Bonus tools and hardening"
  module: "Hotel Schedule Variance Review"
  description: "Optionally deepen the existing human-review handoff and harden the same working agent."
  duration: "30 minutes"
  level: 200
  islab: true
  primarytopics:
    - Microsoft Foundry
    - AI agents
    - Hospitality & Travel
---

# Challenge 3 — Bonus tools and hardening

> **30 minutes** · Two optional increments · Difficulty: Stretch · Path: Low-code + Code-first

**By the end, you can demonstrate an optional in-app handoff and a safer version of your same agent.**

## Scenario

Hotel operations compares published schedules with an optimized plan for four hotels.
Deterministic calculations supply the numbers; a Foundry agent interprets them qualitatively,
and an authenticated human records decisions and history without changing schedules or policy.

## What you will learn

- Extend the existing authenticated action handoff without adding a model-write tool.
- Inspect tracing, relevance, least privilege and ambiguous-input handling.
- Demonstrate earlier successes and failures without redesigning the solution.

## High-level lab steps

1. Choose Bonus 1, Bonus 2, both or neither; the core is complete after Challenge 2.
1. Keep a human accountable for the existing in-app decision and route.
1. Retest core behavior and prepare a truthful demonstration.

## Prerequisites

| Requirement | Evidence |
| --- | --- |
| Core checkpoint or explicit fallback | Start results, real agent response if available and human review |
| Supplied review workflow | Local Participant can save decisions; no Coach role needed |
| [Staged inputs][stages] | Five unexpected input sets and load checkpoints available |
| [Team record][record] | Earlier results and limitations kept without secrets |

## Goal

Optionally deepen one approved in-app action and one safety check without changing the working agent's architecture.

## Why this matters

Elizabeth, Rama and Corey need accountable operations/workforce-management handoffs.
A route recorded inside the app is useful without sending a message or allowing the model to change a schedule.

## Build on what works

**Starting checkpoint:** Grounded start interpretation and human review, or the last working core fallback.

**Smallest useful increment:** Bonus 1 adds a deliberate human handoff; Bonus 2 adds a focused hardening check.

**Keep working:** The original model/agent path, computed values, relevance rules, login and review history.
No new integration, multi-agent pattern, deployment or support-app code is required.

## Choose your path

**Path A — Foundry portal (low-code)**

### Step 1 — Bonus 1: deepen the existing action handoff (optional, 15 minutes)

Use your agent's investigation question to inform, not execute, a human decision in the authenticated app.
Inspect Accept, More analysis, Dismiss with required reason and Escalate with a supplied in-app contact target.
Choose one appropriate action and verify attribution/history; no new agent tool, email or Teams dispatch is added.

### Step 2 — Bonus 2: harden the same agent (optional, 15 minutes)

Choose one missing/unrelated-evidence or untrusted-note check and inspect actual safe behavior or explicit failure.
Keep safety filtering, request caps and scoped identity; use immediate app feedback while telemetry may lag.
If time allows, load one unexpected stage and confirm ambiguity is preserved/routed, not silently corrected.

### Step 3 — Retest and prepare your demo

Return to a known working comparison and check the original agent response and human history.
Record what you actually observed, including failed or pending checks.
Do not reset histories/chat reservations, loosen evidence validation or adopt proposed business thresholds.

<details>
<summary><b>Path B — Foundry SDK (code-first)</b></summary>

Use the existing identity-authenticated client for a focused safety/relevance request to the same agent.
The action path remains the authenticated human-review app; there is no supported portal/SDK model-write tool here.
Inspect sanitized statuses/correlation and supplied scoped permissions without exporting tokens or private logs.
For ambiguous data, use the same stage-loading owner and inspect computed outputs; do not generate new datasets.
Retest the MVP and preserve actual history. Neither optional increment requires another build or testing framework.

</details>

> [!IMPORTANT]
> Bonus 1 is a human-review handoff, not autonomous tool execution.
> Bonus 2 verifies existing boundaries; it does not add services or promise repaired positive-history chat.

## Done when

- [ ] If you choose Bonus 1, the app shows a named review and the intended in-app target/history.
- [ ] If you choose Bonus 2, one safe behavior or explicit rejection is recorded without invented citations.
- [ ] An attempted unexpected stage preserves ambiguity; no file-version selection, clock or policy correction.
- [ ] The core start/MVP path and reviewer history remain usable, or the exact regression is disclosed.
- [ ] No external message, credential exposure, model-owned decision or unsupported tool is introduced.

## Stuck?

<details>
<summary>Hint 1 — nudge</summary>

Choose only one optional increment. A human review is already the approved action path.

</details>

<details>
<summary>Hint 2 — narrower</summary>

Use the supplied contact mapping, not a real address.
For safety, compare missing evidence with unrelated evidence; neither justifies a cause.
Direct app status is useful while logging ingestion catches up.

</details>

<details>
<summary>Hint 3 — recovery</summary>

Keep your core checkpoint and omit unfinished bonuses.
On stale review state, refresh rather than force-overwrite; on rejected model evidence, preserve the error.
Ask the facilitator for a scoped repair, never a role bypass or invented completed result.

</details>

## Stretch goal

Explain the difference between enabling a managed identity and granting it scoped service access.
Show why human administration rights are not assigned to the app.

## Fallback

Use the last working core result for the wrap-up and demonstrate its limitations.
Both bonuses may be skipped; record them as not attempted, not passed.
If core agent access is still blocked, demonstrate deterministic review without AI.
Disclose that incomplete criterion.

## Summary

You optionally deepen human accountability and verify the same agent's safety.
Your demonstration keeps earlier behavior, actual errors and incomplete work visible.

[stages]: ../../Allfiles/stage-checkpoints.md
[record]: ../../Allfiles/checkpoint-record.md
