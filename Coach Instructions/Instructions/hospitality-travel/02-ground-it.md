---
lab:
  title: "Ground it"
  module: "Hotel Schedule Variance Review"
  description: "Add finding-scoped context, keep evidence absence honest and complete an authenticated human review."
  duration: "40 minutes"
  level: 200
  islab: true
  primarytopics:
    - Microsoft Foundry
    - AI agents
    - Hospitality & Travel
---

# Challenge 2 — Ground it

> **40 minutes** · Core page 3 of 3 · Difficulty: Intermediate · Path: Low-code + Code-first

**By the end, your agent gives evidence-bounded interpretation and a human records a review decision.**

## Scenario

Hotel operations compares published schedules with an optimized plan for four hotels.
Deterministic calculations supply the numbers; a Foundry agent interprets them qualitatively,
and an authenticated human records decisions and history without changing schedules or policy.

## What you will learn

- Ground the same working agent in supplied finding-specific notes and events.
- Treat correct evidence absence as a valid grounded outcome.
- Preserve computed history and accountable review while testing later inputs.

## High-level lab steps

1. Add a relevance rule for one supplied knowledge source to your working agent.
1. Verify a scoped citation when present, or explicit absence when absent.
1. Record a human decision, then inspect history and validation at their load checkpoints.

## Prerequisites

| Requirement | Evidence |
| --- | --- |
| Challenge 1 checkpoint | Real MVP and app integration, or clearly recorded fallback |
| [Data/response contract][contract] | Property/date/role relevance and identifier constraints understood |
| [Stage checkpoints][stages] | Start retained; later inputs locally available; load owner identified |
| Local Participant role | You can inspect findings and record your own decision |

## Goal

Demonstrate an evidence-bounded weekly interpretation, exact finding links and an attributable in-app review.

## Why this matters

Rama's workforce management context helps Elizabeth interpret operational differences.
Corey must distinguish a supported note from an invented reason; a reviewer, not the model, decides what happens next.

## Build on what works

**Starting checkpoint:** Your own agent responds through the app on the start dataset.

**Smallest useful increment:** Context from the existing synthetic notes/events, scoped to the selected findings.

**Keep working:** The MVP response, authoritative computed tables, identity boundaries and reviewer history.
No new retrieval service, embedding pipeline or support-app work is needed.

## Choose your path

**Path A — Foundry portal (low-code)**

### Step 1 — Add conditional grounding to the same agent

Inspect supplied notes/events for a selected finding and revise your own instructions around relevance.
The existing app supplies bounded context; do not connect the support app as a new model tool.
Use property/date/role matching and insist on explicit absence when no relevant evidence exists.

### Step 2 — Verify interpretation and complete human review

In the app, compare start and inspect its scoped links, weekly observation and investigation questions.
Accept only actual relevant citations or correct empty evidence links; a failure is not a citation pass.
As the signed-in Participant, save a decision and confirm reviewer, finding association and history are visible.

### Step 3 — Extend data without changing the agent's job

After grounded start works, ask the facilitator to load `history`, then `validation` at the stated checkpoints.
Inspect computed eight-week recurrence and later inputs, retaining your start evidence and review history.
Retest the same MVP; positive-evidence history follow-up chat tuning is not a core requirement.

<details>
<summary><b>Path B — Foundry SDK (code-first)</b></summary>

Use your supported identity-authenticated client to refine the same agent definition and invoke it
with the existing app's selected result/context shape.
Check exact finding/evidence membership, qualitative prose and explicit absence before accepting output.
Do not add a vector service, completed reference prompt, new model or extra agent.
Use the authenticated app for the human decision; do not impersonate a reviewer in a model request.
Follow the same operator-controlled history/validation loading checkpoints and MVP regression.

</details>

> [!NOTE]
> Start findings may correctly have no relevant evidence. Empty links plus honest absence are not failed grounding.
> A note supplies possible context, never proof of a scheduler's motive.

## Done when

- [ ] Your agent distinguishes weekly observations from possible explanations and says when evidence is absent.
- [ ] Structured links use exactly the selected finding IDs; every nonempty evidence link is actually relevant.
- [ ] A saved human decision shows the signed-in reviewer, finding/run association and retained history.
- [ ] The MVP still works on start; later-stage loading/results are recorded honestly, including any incomplete work.
- [ ] No schedule, policy or external communication changes; a rejected model response is not reported as success.

## Stuck?

<details>
<summary>Hint 1 — nudge</summary>

Begin with an absent-evidence finding. Your agent can be grounded by refusing to invent a cause.

</details>

<details>
<summary>Hint 2 — narrower</summary>

Separate weekly summary scope from the app's limited detail-link scope.
An event for another hotel, day or role is not usable evidence for this finding.
Keep identifiers in links and numbers in deterministic tables.

</details>

<details>
<summary>Hint 3 — recovery</summary>

Return to the last working start checkpoint if later context is rejected.
Preserve the exact error and computed results, choose `More analysis` where appropriate,
and ask the facilitator to investigate without weakening evidence validation or resetting chat limits.

</details>

## Stretch goal

Explain why zero net labor hours can still change hourly coverage.
Use the supplied computed view; do not have the model calculate a replacement total or adopt an unconfirmed threshold.

## Fallback

Retain start, its real agent response and your human review as the working checkpoint.
Inspect later-stage inputs locally if loading is pending; mark history/validation evidence incomplete.
If interpretation fails, review without AI and disclose the failed agent criterion.
Do not invent successful positive-note results to continue the optional page.

## Summary

You ground one agent conditionally and complete the core human-review outcome.
You preserve MVP behavior, numbers and history while labeling later-stage or model failures honestly.

[contract]: ../../Allfiles/data-contract.md
[stages]: ../../Allfiles/stage-checkpoints.md
