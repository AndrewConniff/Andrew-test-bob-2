# Sample application accounts and Azure boundaries

## Participant access

The support initializer creates one destination-specific local application account with role `Participant`;
generated passwords are cryptographically random and only salted password hashes enter private `auth/accounts.json`.
Secure session keys persist separately in `auth/session-keys.xml`.

Public handoff template:

| Field | Value |
| --- | --- |
| App URL | `[actual destination app URL]` |
| Username | `[generated Participant username]` |
| Password | `[provided privately by destination installer]` |
| Role | `Participant` |

No reference password or Coach credential is included. The installer writes actual access notes only under
the destination's private `access/participant-access.md` directory; the C# private-file helper restricts it
to the current owner on Windows and owner-only modes on Unix. Restrict the entire private parent directory operationally
and never package, commit or publish it.

If accounts already exist, matching private access notes must still be present.
Missing notes are an explicit recovery decision: do not silently reset passwords or overwrite accounts.
Participant role can compare, inspect quality/history, chat when configured, and record review decisions.
Coach-only pages remain server-authorized and cannot be unlocked by client controls.
No Coach account is generated in this starter.

These are application accounts, **not Entra consent steps**.
Participants do not authorize Azure with their application passwords.

## Azure installation and runtime roles

| Principal | Installed scope and permission |
| --- | --- |
| App UAMI | Blob Data Reader on `start-input` only |
| App UAMI | Blob Data Contributor separately on `results` and `auth` |
| App UAMI | AcrPull on its own registry; Monitoring Metrics Publisher on its own App Insights |
| Deploying human | Blob Data Contributor on its own Storage; AcrPush on its own registry |
| Deploying human | Managed Identity Operator on its own UAMI; Log Analytics Reader on its own workspace |
| Deploying human | Azure AI User / Foundry User (`53ca6127-db72-4b80-b1b0-d745d6d5456d`) on provided parent |
| App UAMI, only after learner project exists | Same Foundry User role on that **direct project** |

Management/build and role-assignment authority must be provided separately
by the authorized subscription/group operator. No account-level model permission is automatically given to the workload;
no key fallback or Coach identity is borrowed. Storage shared keys and Foundry local auth are disabled;
registry admin/anonymous access is off.

Inspect installed assignment IDs, principal IDs and exact scopes from actual foundation outputs before consuming them.
Then validate effective data access using real destination operations; allow ordinary RBAC propagation
and retry the dependent check, not resource recreation.
The initializer's OAuth ingestion/account operations verify human data access.
Registry manifest readback verifies the image producer.
Runtime identity data/telemetry/inference access requires separate post-rollout smoke.
Project assignment readback is not proof of inference.

Do not increase scopes or turn on keys when access is denied.
Learners and deployers remain separate from application reviewer roles.
