"""Future authorized Skillable ARM route; never an FBC azd fallback or a local acceptance test."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
from pathlib import Path

ASSETS = Path(__file__).resolve().parent
PAYLOAD = ASSETS / "payload"
sys.path.insert(0, str(PAYLOAD / "scripts/package"))
from common import InstallError, az, run, target, verify_foundation
from initialize import initialize


def module_outputs(subscription: str, group: str, name: str) -> dict:
    actual = az(subscription, ["deployment", "group", "show", "--resource-group", group, "--name", name])
    if actual["properties"]["provisioningState"] != "Succeeded":
        raise InstallError("Required producer is not Succeeded; no predicted value is consumed.")
    return actual["properties"]["outputs"]["produced"]["value"]


def verify_assignments(subscription: str, group: str, produced: dict) -> None:
    scope = target(subscription, group)
    for assignment in produced["requiredAssignments"]:
        if not assignment["scope"].lower().startswith(scope.lower() + "/providers/"):
            raise InstallError("A required service grant is outside the destination.")
        actual = az(subscription, ["rest", "--method", "get", "--url", "https://management.azure.com"
            + assignment["scope"] + "/providers/Microsoft.Authorization/roleAssignments/"
            + assignment["name"] + "?api-version=2022-04-01"])
        for key in ("principalId", "roleDefinitionId"):
            if actual["properties"][key].lower() != assignment["properties"][key].lower():
                raise InstallError("Required grant differs from its producer; no consumer may proceed.")


def phase(subscription: str, group: str, name: str, values: dict, private: Path) -> dict:
    """Bound a phase to current template/inputs and reject ambiguous or in-flight retries."""
    parameters = json.loads((ASSETS / "azuredeploy.parameters.json").read_text())["parameters"]
    parameters.update({key: {"value": value} for key, value in values.items()})
    parameters["phase"] = {"value": name}
    fingerprint = hashlib.sha256((ASSETS / "azuredeploy.json").read_bytes()
        + json.dumps(parameters, sort_keys=True, separators=(",", ":")).encode()).hexdigest()
    pending = private / f"phase-{name}-{fingerprint}.pending.json"
    receipt = private / f"phase-{name}-{fingerprint}.json"
    deployment = "skillable-" + name + "-" + fingerprint[:12]
    if pending.exists() or receipt.exists():
        actual = az(subscription, ["deployment", "group", "show", "--resource-group", group, "--name", deployment])
        if actual["properties"]["provisioningState"] != "Succeeded":
            raise InstallError("Previous phase is unresolved/failed. Inspect it privately; no duplicate or reset.")
    else:
        with pending.open("x", encoding="utf-8") as stream:
            json.dump({"deployment": deployment, "fingerprint": fingerprint}, stream)
        parameter_file = private / f"parameters-{name}-{fingerprint}.json"
        parameter_file.write_text(json.dumps({"parameters": parameters}), encoding="utf-8")
        run("az", ["deployment", "group", "create", "--subscription", subscription, "--resource-group", group,
            "--name", deployment, "--template-file", str(ASSETS / "azuredeploy.json"),
            "--parameters", "@" + str(parameter_file), "--only-show-errors", "--output", "none"], timeout=1800)
        actual = az(subscription, ["deployment", "group", "show", "--resource-group", group, "--name", deployment])
    if actual["properties"]["provisioningState"] != "Succeeded":
        raise InstallError("Phase producer is not Succeeded.")
    if not receipt.exists():
        with receipt.open("x", encoding="utf-8") as stream:
            json.dump({"deployment": deployment, "fingerprint": fingerprint}, stream)
    return actual["properties"]["outputs"]["PHASE_OUTPUTS"]["value"]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--subscription", required=True)
    parser.add_argument("--resource-group", required=True)
    args = parser.parse_args()
    dockerignore = PAYLOAD / ".dockerignore"
    created_control = False
    try:
        coach = ASSETS.name == "Coach Assets"
        if ASSETS.name not in ("Challenger Assets", "Coach Assets") or (
            coach and args.resource_group.lower() != "solution_group"
        ) or (not coach and args.resource_group not in tuple(f"Starter_Group0{i}" for i in range(1, 6))):
            raise InstallError("Incompatible audience/group; no implicit group creation.")
        scope = target(args.subscription, args.resource_group)
        parameters = json.loads((ASSETS / "azuredeploy.parameters.json").read_text())["parameters"]
        human = az(args.subscription, ["ad", "signed-in-user", "show", "--query", "id"])
        if parameters["principalId"]["value"] != human \
            or parameters["resourceGroupName"]["value"] != args.resource_group \
            or parameters["location"]["value"] != "westus3":
            raise InstallError("Run Prepare.ps1 with the authorized human and exact destination first.")
        support = module_outputs(args.subscription, args.resource_group, "hotel-support")
        parent = module_outputs(args.subscription, args.resource_group, "hotel-parent")
        foundation = {**support, **parent,
            "requiredAssignments": support["requiredAssignments"] + parent["requiredAssignments"]}
        verify_foundation(args.subscription, args.resource_group, foundation)
        verify_assignments(args.subscription, args.resource_group, foundation)
        private = Path.home() / ".fbc-skillable-private" / hashlib.sha256(scope.lower().encode()).hexdigest()[:16]
        private.mkdir(parents=True, exist_ok=True, mode=0o700)
        completed = private / "delivery-initialization.json"
        if completed.exists():
            saved = json.loads(completed.read_text(encoding="utf-8-sig"))
            if saved["templateSha256"] != hashlib.sha256((ASSETS / "azuredeploy.json").read_bytes()).hexdigest():
                raise InstallError("Completed setup belongs to different template bytes; review, never reset.")
            actual_app = az(args.subscription, ["containerapp", "show", "--resource-group", args.resource_group,
                                               "--name", saved["appName"]])
            if actual_app["id"].lower() != saved["appId"].lower() \
                or actual_app["properties"]["template"]["containers"][0]["image"] != saved["image"]:
                raise InstallError("Completed app readback differs; inspect privately, never replay setup.")
            print("Existing completed infrastructure read back; active stage, binding and accounts preserved.")
            print("Runtime identity/login/chat/Studio acceptance remains unverified.")
            return 0
        if dockerignore.exists():
            raise InstallError("Unreconciled build-context control file; inspect before retrying.")
        # Retain the accepted deny-by-default build context exactly; hidden runtime files never ship.
        dockerignore.write_bytes((PAYLOAD / "dockerignore.txt").read_bytes())
        created_control = True
        image = initialize(args.subscription, args.resource_group, foundation, True, None, str(private))
        values = {"containerImage": image, "inputStage": "start"}
        if coach:
            phase(args.subscription, args.resource_group, "model", {}, private)
            module_outputs(args.subscription, args.resource_group, "hotel-model")
            project = phase(args.subscription, args.resource_group, "project", {}, private)
            verify_assignments(args.subscription, args.resource_group, project)
            from produce_agent import produce
            previous = os.environ.get("FBC_EXECUTE")
            try:
                os.environ["FBC_EXECUTE"] = "1"
                binding = produce(args.subscription, args.resource_group, foundation, private)
            finally:
                if previous is None:
                    os.environ.pop("FBC_EXECUTE", None)
                else:
                    os.environ["FBC_EXECUTE"] = previous
            values.update({parameter: binding[key] for parameter, key in (
                ("projectEndpoint", "HOTEL_PROJECT_ENDPOINT"), ("agentName", "HOTEL_AGENT_NAME"),
                ("agentVersion", "HOTEL_AGENT_VERSION"), ("agentInstructionsBytes", "HOTEL_AGENT_INSTRUCTIONS_BYTES"))})
        app = phase(args.subscription, args.resource_group, "app", values, private)
        module_outputs(args.subscription, args.resource_group, "hotel-application")
        private.joinpath("app-outputs.json").write_text(json.dumps(app, indent=2), encoding="utf-8")
        with completed.open("x", encoding="utf-8") as stream:
            json.dump({**app, "templateSha256": hashlib.sha256((ASSETS / "azuredeploy.json").read_bytes()).hexdigest()},
                      stream, indent=2)
        print("Infrastructure producers completed; runtime login/MI/chat/Studio acceptance remains unverified.")
        if not coach:
            print("Agent integration not configured. Learners own project/model/agent creation.")
        print("Deliver only the intended role's private access note; never publish private destination state.")
        return 0
    except Exception as error:
        print(str(error) if isinstance(error, InstallError) else
              f"Delivery initialization failed ({type(error).__name__}); inspect private partial state.", file=sys.stderr)
        return 1
    finally:
        # Only remove the file created by this invocation, not an unreconciled predecessor.
        if created_control:
            dockerignore.unlink(missing_ok=True)


if __name__ == "__main__":
    raise SystemExit(main())
