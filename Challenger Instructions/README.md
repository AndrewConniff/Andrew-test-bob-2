# Hotel Schedule Variance Review

Build one Microsoft Foundry agent that explains schedule differences without inventing their causes.
Keep computed numbers authoritative and leave decisions with an authenticated human reviewer.

## Scenario

Hotel operations compares published schedules with an optimized plan for four hotels.
Deterministic calculations supply the numbers; a Foundry agent interprets them qualitatively,
and an authenticated human records decisions and history without changing schedules or policy.

**Business scope:** Hospitality & Travel / Hotels; operations and workforce management.
Elizabeth Moore, VP Hotel Operations, needs operational findings.
Rama Gokhale, Workforce Analytics Manager, supplies source context.
Corey Gray, scheduling lead, needs evidence-bounded questions rather than blame.

Convention Centre, Downtown and Airport come from the scenario examples.
Contoso Suites is the fourth, builder-generated hotel from company catalog record nine.
First Up Consultants is only the provisional fictional operator label.
All records and personas are synthetic; no employee-level analysis or real contact is authorized.

## Schedule

| Page | Time | Outcome |
| --- | --- | --- |
| Kickoff | 10 min | Story, boundaries and private access |
| [Secure foundation][c0] | 40 min | Project, identity and one model response |
| [Build the agent][c1] | 40 min | Useful agent and support-app integration |
| [Ground it][c2] | 40 min | Scoped evidence, honest absence and human review |
| [Optional bonuses][c3] | 30 min | In-app handoff and hardening |
| **Build total** | **150 min** | Three core pages plus two optional increments |
| Wrap-up | 20 min | Demonstrate outcomes, failures and human ownership |
| **Event total** | **180 min** | One continuous solution |

## Prerequisites

| Requirement | Validation |
| --- | --- |
| Your independently provisioned support app and data | Local sign-in and released start dataset visible |
| Your provided Foundry account and lab access | Account visible; project creation authorized |
| Private participant access instructions | Username and password delivered only to your team |
| [Lab files](Allfiles/README.md) | Hash check and stage checkpoints understood |

You receive the authenticated support app, deterministic calculations, input viewer, review history,
storage, monitoring and required data tooling. Do not build those components.
You create your project, configure model access, build your agent and connect your own integration.
The initial app reports `Agent integration not configured`; that is not a successful AI response.

## Sample application access

Use `[application URL]/Account/Login`, username `participant`, and `[participant password]`
from your privately delivered deployment-specific instructions.
The server assigns the Participant role; you can compare released inputs and record your own reviews.
You cannot initialize accounts, release stages, reset other teams or select the Coach role.
No Entra consent or app registration is needed for this local sample sign-in.
Your lab Azure identity is separate and is used for Foundry access, not the sample password.

## Security

- Use only supplied synthetic data; never paste service keys or real customer records.
- Azure workloads use managed identity; code-first access uses `DefaultAzureCredential`.
- Keep resolved endpoints, credentials and target identifiers out of submissions and public content.
- The model does not change numbers, schedules, policy or reviewer identity.
- No email, Teams dispatch, external business write or extra agent is part of this hack.
- Keep safety filtering, scoped access and logging; use direct app feedback during telemetry delays.

## Resources

Use [resources.md](resources.md) and the [instruction index](index.md).
This challenger content is locally authored. Event deployment and final package validation are separate.

[c0]: Instructions/hospitality-travel/00-secure-foundation.md
[c1]: Instructions/hospitality-travel/01-build-the-agent.md
[c2]: Instructions/hospitality-travel/02-ground-it.md
[c3]: Instructions/hospitality-travel/03-bonus-tools-and-hardening.md
