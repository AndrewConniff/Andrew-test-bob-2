---
lab:
  title: "Secure foundation"
  module: "Hotel Schedule Variance Review"
  description: "Create your own project and prove identity-based model access without rebuilding supplied support."
  duration: "40 minutes"
  level: 100
  islab: true
  primarytopics:
    - Microsoft Foundry
    - AI agents
    - Hospitality & Travel
---

# Challenge 0 — Secure foundation

> **40 minutes** · Core page 1 of 3 · Difficulty: Introductory · Path: Low-code + Code-first

**By the end, your own project returns one real model response using identity-based access.**

## Scenario

Hotel operations compares published schedules with an optimized plan for four hotels.
Deterministic calculations supply the numbers; a Foundry agent interprets them qualitatively,
and an authenticated human records decisions and history without changing schedules or policy.

## What you will learn

- Separate your Foundry access from a local sample-app account.
- Create the project needed for your agent in the provided account.
- Check model access, safety and observable feedback before building an agent.

## High-level lab steps

1. Verify supplied support and the start-only dataset.
1. Create your project and configure policy-permitted model access.
1. Capture one real baseline response and a safe-access check.

## Prerequisites

| Requirement | Evidence |
| --- | --- |
| Your independently provisioned support and Foundry account | App login works; account is visible |
| Private participant instructions | Correct team URL, username `participant` and private password |
| Lab identity with project creation access | Authorized project operation available in the provided account |
| [Supplied files][files] | Local integrity check passes; `start` is the only loaded stage |

## Goal

Show one real, identity-authenticated model response in your own project and retain the working support checkpoint.

## Why this matters

Elizabeth Moore's operations team and Rama Gokhale's workforce management team need trustworthy access,
not a new support application. Corey Gray needs a safe foundation that does not expose schedules or credentials.

## Build on what works

**Starting checkpoint:** Sign in to the supplied app and see its released start dataset.
`Agent integration not configured` is expected; the data viewer and deterministic support must still work.

**Smallest useful increment:** Your own project and one baseline model request.

**Keep working:** Local sign-in, source provenance and role boundaries remain unchanged.
Do not rebuild storage, the app, its comparison engine or review history.

## Choose your path

**Path A — Foundry portal (low-code)**

### Step 1 — Verify your starting environment

Open your provided account and your team's app. Keep local app credentials private.
Confirm synthetic data for Convention Centre, Downtown, Airport and Contoso Suites is available.
If access fails, use the lab access owner; do not use another team's project or coach sign-in.

### Step 2 — Establish your project and model access

Create your project in the provided account with its supported identity and assigned lab access.
Use the policy-permitted `gpt-5-mini` / `2025-08-07`, GlobalStandard model deployment path;
the lab's capacity plan is ten units, subject to actual quota. Do not switch services, region or use keys.

### Step 3 — Prove a baseline response

Use the project's model playground for a short qualitative question about synthetic hotel review.
Record an actual completed response and its status, not an assumed success.
Keep safety filtering enabled and note one safe refusal or missing-context response without sending real records.

<details>
<summary><b>Path B — Foundry SDK (code-first)</b></summary>

Use your starter's supported .NET client and `DefaultAzureCredential` with your lab identity.
Create/manage your project through the supported management path, then invoke its actual model deployment.
The retained support uses Azure Identity and an HTTP client; installing a new SDK is not required.
Use producer-returned settings locally, never copied reference endpoints or pasted keys.
Capture one completed response and the same safe-access observation as the portal path.
Do not run app builds or local test suites as a prerequisite.

</details>

> [!TIP]
> Prove the model before authoring instructions. A visible account alone does not prove model access or quota.

## Done when

- [ ] Your own project is visible in the provided account and one actual model response is recorded.
- [ ] Local sample sign-in remains separate from Azure identity; no service credential appears in your notes.
- [ ] Safety filtering remains enabled and missing context does not produce an asserted business cause.
- [ ] Reopen the support app: sign-in and start-source provenance still work.

## Stuck?

<details>
<summary>Hint 1 — nudge</summary>

Identify which identity failed: the local app account or your lab Azure identity.
They do not grant each other's permissions.

</details>

<details>
<summary>Hint 2 — narrower</summary>

Check project creation access and actual deployment readiness in your provided account.
RBAC or model readiness can lag; continue inspecting the supplied start data while the owner checks the dependency.

</details>

<details>
<summary>Hint 3 — recovery</summary>

Ask the facilitator to repair scoped access in your own environment.
Keep the supplied support checkpoint and mark the model request pending; do not paste keys or borrow a project.

</details>

## Stretch goal

Explain which workload identity will call your agent and why it must not receive human administrative access.
This is not a new deployment or extra role-grant exercise.

## Fallback

Keep the working authenticated support app and inspect synthetic computed inputs for Challenge 1.
Draft your agent's behavior locally while the access owner resolves your project's dependency.
The model/agent checkpoint remains incomplete until a real call succeeds; never present simulated output as proof.

## Summary

You establish identity-based model access in your own project.
You preserve supplied support and record any pending access instead of weakening it.

[files]: ../../Allfiles/README.md
