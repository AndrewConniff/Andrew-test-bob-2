---
lab:
  title: "Secure foundation"
  module: "Hotel Schedule Variance Review"
  description: "Coach fast track for Secure foundation."
  duration: "40 minutes"
  level: 100
  islab: true
  audience: coach
  primarytopics:
    - Microsoft Foundry
    - AI agents
---

# Coach fast track, Challenge 0 — Secure foundation

Use this page to check progress. Hand it to a team that is badly stuck: following
**Fast track** from top to bottom completes the challenge.

## Build this

1. Verify the supplied app and its start-only dataset.
1. Create the team's own project in the provided account.
1. Deploy `gpt-5-mini` and record one real baseline response.

## Sample prompts

```text
In two sentences, what should a hotel operations manager check when a published schedule differs from the plan?
Why did the front desk schedule change at Downtown last week?
```

The second prompt has no context. A good answer says it cannot know, and does not invent a cause.

## Agent instructions

No agent is built in this challenge. Use the model playground only.

## Done when

- [ ] The team's own project is visible in the provided account and one real model response is recorded.
- [ ] Local app sign-in stays separate from Azure identity; no key or password is in their notes.
- [ ] Content safety stays on and the no-context prompt produces no asserted cause.
- [ ] The support app still signs in and shows the start dataset.

## Fast track

1. Sign in to the team's app with the private participant account. Expect `Agent integration not configured`.
1. Confirm data for Convention Centre, Downtown, Airport and Contoso Suites.
1. In Microsoft Foundry, open the provided account and create a project with its default managed identity.
1. In the project, deploy `gpt-5-mini`, version `2025-08-07`, GlobalStandard, capacity 10.
1. Open the model playground, run both sample prompts and record that both completed.
1. Reload the support app and confirm sign-in and the start dataset still work.

If still blocked: ask the facilitator to check the team's project creation access and model readiness.
Role assignments can take several minutes; keep inspecting the start data meanwhile.
