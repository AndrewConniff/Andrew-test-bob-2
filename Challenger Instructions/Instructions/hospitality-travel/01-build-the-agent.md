---
lab:
  title: "Build the agent"
  module: "Hotel Schedule Variance Review"
  description: "Build a useful qualitative agent first, then connect it to the supplied deterministic review workflow."
  duration: "40 minutes"
  level: 200
  islab: true
  primarytopics:
    - Microsoft Foundry
    - AI agents
    - Hospitality & Travel
---

# Challenge 1 — Build the agent

> **40 minutes** · Core page 2 of 3 · Difficulty: Intermediate · Path: Low-code + Code-first

**By the end, your agent gives a real useful response through the supplied review workflow.**

## Scenario

Hotel operations compares published schedules with an optimized plan for four hotels.
Deterministic calculations supply the numbers; a Foundry agent interprets them qualitatively,
and an authenticated human records decisions and history without changing schedules or policy.

## What you will learn

- Build a minimal useful agent before adding grounding or optional actions.
- Separate authoritative computed values from model interpretation.
- Integrate your own agent without rebuilding the app or hiding errors.

## High-level lab steps

1. Get one useful agent response in the first 20 minutes.
1. Align your response with the supplied integration contract.
1. Connect your agent and retest model access and computed results.

## Prerequisites

| Requirement | Evidence |
| --- | --- |
| Challenge 0 checkpoint | Your project and real model response, or explicit access-repair fallback |
| Supplied support app | Authenticated start data and deterministic comparison are usable |
| [Response contract][contract] | Summary, questions and scoped structured links understood |
| Integration assistance | Facilitator can install scoped app access/settings in your own deployment |

## Goal

Produce a useful agent response by minute 20, then show the supplied app invoking your own agent.

## Why this matters

Elizabeth needs an understandable weekly observation from Rama's computed results.
Corey needs investigation questions without unsupported claims about who changed a schedule or why.

## Build on what works

**Starting checkpoint:** Your project has real model access and the app can show synthetic computed results.

**Smallest useful increment:** One agent interprets a small derived result and asks an evidence-aware question.

**Keep working:** The model-access checkpoint and authoritative computed tables.
Do not change the engine, authentication, data loader or reviewer persistence.

## Choose your path

**Path A — Foundry portal (low-code)**

### Step 1 — Build a useful MVP before minute 20

Create one agent in your own project using your permitted model access.
Choose instructions that separate observations, possible explanations and missing evidence.
Test one derived-result example from your support app; keep numbers in the computed view, not new model calculations.

### Step 2 — Fit the existing response boundary

Use the [supplied response contract][contract] to shape your agent's qualitative summary, questions and exact links.
Keep safety filtering and the approved request bounds; do not attach new tools or agents.
Use supported agent-definition controls, not an unsupported request override or a completed reference prompt.

### Step 3 — Connect and prove your own integration

Give the facilitator your actual project/agent binding through the lab's private configuration channel.
The supplied installer grants only scoped project access to the app identity and uses actual agent outputs.
Compare the start stage in the app; inspect a real response or explicit failure.
Check computed values stay unchanged.

<details>
<summary><b>Path B — Foundry SDK (code-first)</b></summary>

Use your starter's supported client with `DefaultAzureCredential` to create and invoke one prompt agent.
Keep endpoint, name and service-returned version in local settings; never assume the reference's version.
The existing app client uses an agent reference and validates the response contract.
Configure your own definition through its supported API; do not paste a completed coach definition.
Request installation of the same scoped app binding, then observe a real app call and unchanged computed tables.
No new SDK, support framework, cloud build or external action is part of this increment.

</details>

> [!TIP]
> Keep the first successful prompt simple. Refine structured output after the minute-20 MVP checkpoint.

## Done when

- [ ] Your own agent has a useful real response recorded from the first half of the page.
- [ ] The app invokes your configured agent and shows a completed interpretation, not a canned fallback.
- [ ] Missing evidence produces an honest limitation; no employee blame, fabricated cause or numeric replacement.
- [ ] Repeat the earlier model/access check and inspect unchanged computed start values.

## Stuck?

<details>
<summary>Hint 1 — nudge</summary>

Start with one observation and one investigation question.
Do not add retrieval or tools to solve an instruction problem.

</details>

<details>
<summary>Hint 2 — narrower</summary>

Check the response contract: prose is digit-free, identifiers belong only in structured links,
and link membership must match the app's selected findings.
Model permission and app workload permission are separate.

</details>

<details>
<summary>Hint 3 — recovery</summary>

Keep the real playground MVP if integration fails.
Ask the facilitator to check actual binding/settings and the scoped project grant.
An explicit error is useful diagnosis, but not a passed end-to-end checkpoint.

</details>

## Stretch goal

Compare two versions of your own instructions against the same small result without changing calculations.
Explain which version is more honest about missing evidence; do not publish or add a new agent pattern.

## Fallback

Keep your last working project/model/agent checkpoint and the supplied deterministic app results.
Continue Challenge 2 by inspecting note relevance and drafting your evidence rule.
If the agent cannot complete, record that limitation and use authenticated human review without AI;
do not claim the agent integration passed.

## Summary

You build a useful agent first and connect it to existing support.
You retain computed values and earlier access while treating integration failures explicitly.

[contract]: ../../Allfiles/data-contract.md
