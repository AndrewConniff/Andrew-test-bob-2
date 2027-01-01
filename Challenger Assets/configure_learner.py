"""Consume actual learner-created project/model/immutable-agent outputs through the Skillable-only ARM route."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit

from initialize_delivery import ASSETS, PAYLOAD, az, module_outputs, phase, target, verify_foundation
from common import InstallError

ROLE = "53ca6127-db72-4b80-b1b0-d745d6d5456d"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def configure(args: argparse.Namespace) -> None:
    if ASSETS.name != "Challenger Assets" or args.resource_group not in tuple(
        f"Starter_Group0{i}" for i in range(1, 6)
    ) or not all(re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,127}", value)
                 for value in (args.project_name, args.agent_name)):
        raise InstallError("Explicit existing challenger target and learner-selected names are required.")
    scope = target(args.subscription, args.resource_group)
    private = Path.home() / ".fbc-skillable-private" / hashlib.sha256(scope.lower().encode()).hexdigest()[:16]
    foundation = json.loads((private / "foundation-outputs.json").read_text(encoding="utf-8-sig"))
    verify_foundation(args.subscription, args.resource_group, foundation)
    project_id = foundation["foundryId"] + "/projects/" + args.project_name
    project = az(args.subscription, ["rest", "--method", "get", "--url", "https://management.azure.com"
                                   + project_id + "?api-version=2025-06-01"])
    endpoint = project["properties"]["endpoints"]["AI Foundry API"].rstrip("/")
    parsed = urlsplit(endpoint)
    region = az(args.subscription, ["resource", "show", "--ids", foundation["foundryId"]])["location"].lower()
    if project["id"].lower() != project_id.lower() or not project.get("identity", {}).get("principalId") \
        or project["properties"].get("provisioningState") != "Succeeded" or project["location"].lower() != region \
        or parsed.scheme != "https" or not parsed.hostname or not parsed.hostname.endswith(".services.ai.azure.com") \
        or parsed.path != "/api/projects/" + args.project_name or parsed.query or parsed.fragment \
        or parsed.username or parsed.password or parsed.port not in (None, 443):
        raise InstallError("Owned learner project identity/endpoint/readiness is not valid.")
    token = az(args.subscription, ["account", "get-access-token", "--resource", "https://ai.azure.com"])["accessToken"]
    opener = urllib.request.build_opener(NoRedirect())

    def get(path: str) -> dict:
        req = urllib.request.Request(endpoint + path + ("&" if "?" in path else "?") + "api-version=v1",
                                     headers={"Authorization": "Bearer " + token})
        with opener.open(req, timeout=60) as response:
            data = response.read(1_000_001)
        if len(data) > 1_000_000:
            raise InstallError("Agent readback exceeded its bound; no binding accepted.")
        return json.loads(data)

    versions = get("/agents/" + args.agent_name + "/versions?limit=100")
    # Do not silently choose latest or a partial/ambiguous collection.
    if versions.get("has_more") is not False or len(versions["data"]) != 1:
        raise InstallError("No unique complete immutable version readback. Review the learner-owned agent; never reset.")
    selected = versions["data"][0]
    version = selected.get("version", "")
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,127}", version) or version.lower() in ("latest", "draft"):
        raise InstallError("Service did not return an immutable version.")
    agent = get("/agents/" + args.agent_name + "/versions/" + version)
    if agent.get("name") != args.agent_name or agent.get("version") != version \
        or agent.get("id") != args.agent_name + ":" + version:
        raise InstallError("Exact service-returned immutable agent identity disagrees.")
    definition = agent["definition"]
    if definition.get("kind", definition.get("type")) != "prompt" or definition.get("tools"):
        raise InstallError("Only the approved prompt-only qualitative integration is supported.")
    instructions = definition.get("instructions")
    if not isinstance(instructions, str) or not 0 < len(instructions.encode("utf-8")) < 4000:
        raise InstallError("Actual instruction bytes exceed the retained combined-context bound.")
    model = definition.get("model", "")
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,127}", model):
        raise InstallError("No valid model producer reference.")
    deployed = az(args.subscription, ["rest", "--method", "get", "--url", "https://management.azure.com"
                   + foundation["foundryId"] + "/deployments/" + model + "?api-version=2025-06-01"])
    if deployed["properties"].get("provisioningState") != "Succeeded" \
        or deployed["properties"]["model"] != {"format": "OpenAI", "name": "gpt-5-mini", "version": "2025-08-07"} \
        or deployed["sku"]["name"] != "GlobalStandard" or deployed["sku"]["capacity"] != 10:
        raise InstallError("Actual learner model/readiness is outside the approved exact configuration.")
    assignments = az(args.subscription, ["role", "assignment", "list", "--scope", project_id, "--include-inherited"])

    def granted(items: list) -> bool:
        return any(item["principalId"].lower() == foundation["workloadPrincipalId"].lower()
                   and item["scope"].lower() == project_id.lower()
                   and item["roleDefinitionId"].lower().endswith("/" + ROLE) for item in items)
    if not granted(assignments):
        az(args.subscription, ["role", "assignment", "create", "--assignee-object-id", foundation["workloadPrincipalId"],
             "--assignee-principal-type", "ServicePrincipal", "--role", ROLE, "--scope", project_id])
        if not granted(az(args.subscription, ["role", "assignment", "list", "--scope", project_id, "--include-inherited"])):
            raise InstallError("Exact project grant is pending/denied. Retry only this dependency after propagation.")
    app = json.loads((private / "app-outputs.json").read_text(encoding="utf-8-sig"))
    if not app["appId"].lower().startswith((scope + "/providers/Microsoft.App/containerApps/").lower()) \
        or not app["image"].startswith(foundation["registryEndpoint"] + "/hotel-review@sha256:"):
        raise InstallError("Own initialized app/image producer receipt is absent.")
    actual = az(args.subscription, ["acr", "repository", "show", "--name", foundation["registryName"],
                                  "--image", app["image"].split("/", 1)[1], "--query", "digest"])
    if actual != app["image"].split("@", 1)[1]:
        raise InstallError("Own immutable image readback differs.")
    deployed_app = az(args.subscription, ["containerapp", "show", "--resource-group", args.resource_group,
                                          "--name", app["appName"]])
    if deployed_app["id"].lower() != app["appId"].lower() \
        or deployed_app["properties"]["template"]["containers"][0]["image"] != app["image"]:
        raise InstallError("Actual app/image producer differs from the own initialized receipt.")
    environment = {item["name"]: item.get("value") for item in
                   deployed_app["properties"]["template"]["containers"][0]["env"]}
    stage = environment.get("APP_INPUT_STAGE")
    from common import STAGES
    if stage not in STAGES:
        raise InstallError("Actual active checkpoint is unknown; no configuration reset is permitted.")
    # The template's human/destination inputs are produced afresh, never requested as manual IDs.
    parameters_path = ASSETS / "azuredeploy.parameters.json"
    original = parameters_path.read_bytes()
    parameters = json.loads(original)["parameters"]
    parameters.update({key: {"value": value} for key, value in {
        "environmentName": args.resource_group.lower().replace("_", "-"), "resourceGroupName": args.resource_group,
        "region": region, "principalId": az(args.subscription, ["ad", "signed-in-user", "show", "--query", "id"])
    }.items()})
    values = {"containerImage": app["image"], "projectEndpoint": endpoint, "agentName": args.agent_name,
              "agentVersion": version, "agentInstructionsBytes": str(len(instructions.encode("utf-8"))),
              "inputStage": stage}
    try:
        parameters_path.write_text(json.dumps({"parameters": parameters}), encoding="utf-8")
        result = phase(args.subscription, args.resource_group, "app", values, private)
        module_outputs(args.subscription, args.resource_group, "hotel-application")
        (private / "learner-binding.json").write_text(json.dumps(values), encoding="utf-8")
        (private / "app-outputs.json").write_text(json.dumps(result), encoding="utf-8")
    finally:
        parameters_path.write_bytes(original)
    print("Actual learner immutable binding configured; app-UAMI inference/grounding/runtime acceptance is unverified.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("subscription", "resource-group", "project-name", "agent-name"):
        parser.add_argument("--" + name, required=True)
    try:
        configure(parser.parse_args())
    except Exception as error:
        print(str(error) if isinstance(error, InstallError) else
              f"Learner configuration failed ({type(error).__name__}); retain prior support/status.", file=sys.stderr)
        raise SystemExit(1)
