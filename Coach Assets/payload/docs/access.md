# Local sample accounts and Azure access

Future installation generates separate, unique eight-character passwords for `participant` and `coach`.
Public templates use `[private participant password]`, `[private coach password]` and `[provided app URL]`.
No reference password is copied. The retained account store saves salted password hashes and security stamps;
session keys persist in the private `auth` container with managed identity.

The Participant role can inspect computed findings and record its own attributable review.
The Coach role opens the facilitator workspace. Neither local role grants Azure resource permissions.
Give only the Participant access note to learners; keep the Coach note with facilitators.
Azure/Entra sign-in or consent is not part of the participant/coach sample-account guide.

The separately authorized deployer uses existing scoped human management authority, verified human identity
and service-data grants. The workload UAMI has only input Reader, results/auth Contributor,
registry Pull, telemetry Publisher and project Foundry User access.
It has no protected-container grant, human administration or external business-write capability.
Full scenario-scoped human control/data administration must be arranged and verified by the access owner;
never assign those human permissions to the application to bypass a failed operation.

Private destination files are generated under `.private/[scope hash]/access` and must not enter public delivery.
Both JSON/Markdown account notes and a matching destination receipt are required on resume.
If accounts exist but notes are missing, recover the original notes privately; do not reset accounts,
regenerate passwords, loosen roles, disable CSRF or force-overwrite review history.
