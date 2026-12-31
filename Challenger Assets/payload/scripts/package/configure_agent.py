"""Consume one learner-produced agent version and scoped project grant; never create project/model/agent/version."""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.request
from urllib.parse import urlsplit

from common import InstallError, az, outputs, run, same_azd_target, set_azd, verify_foundation

FOUNDRY_USER = "53ca6127-db72-4b80-b1b0-d745d6d5456d"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def configure(args: argparse.Namespace) -> None:
    if os.environ.get("FBC_EXECUTE") != "1":
        raise InstallError("Set FBC_EXECUTE=1 only after destination installation/grant/configuration authorization.")
    produced = verify_foundation(args.subscription, args.resource_group, outputs(args.outputs))
    same_azd_target(args.subscription, args.resource_group)
    endpoint = urlsplit(args.project_endpoint)
    if endpoint.scheme != "https" or not endpoint.hostname or not endpoint.hostname.endswith(".services.ai.azure.com") \
            or endpoint.port not in (None, 443) or endpoint.username or endpoint.password or endpoint.query \
            or endpoint.fragment or not re.fullmatch(r"/api/projects/[A-Za-z0-9_-]+/?", endpoint.path):
        raise InstallError("Use the actual credential-free learner project endpoint.")
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,127}", args.agent_name) \
            or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,127}", args.agent_version) \
            or args.agent_version.lower() in ("latest", "draft"):
        raise InstallError("Use the exact service-returned agent name and immutable version.")
    project_name = endpoint.path.strip("/").split("/")[-1]
    project_id = produced["foundryId"] + "/projects/" + project_name
    project = az(args.subscription, ["rest", "--method", "get", "--url",
                                    "https://management.azure.com" + project_id + "?api-version=2025-06-01"])
    if project["id"].lower() != project_id.lower() \
            or project["properties"]["endpoints"]["AI Foundry API"].rstrip("/") != args.project_endpoint.rstrip("/") \
            or not project.get("identity", {}).get("principalId"):
        raise InstallError("Learner project producer/endpoint/identity readback disagrees.")
    token = az(args.subscription, ["account", "get-access-token", "--resource", "https://ai.azure.com"])
    url = args.project_endpoint.rstrip("/") + f"/agents/{args.agent_name}/versions/{args.agent_version}?api-version=v1"
    request = urllib.request.Request(url, headers={"Authorization": "Bearer " + token["accessToken"]})
    with urllib.request.build_opener(NoRedirect()).open(request, timeout=60) as response:
        body = response.read(1_000_001)
    if len(body) > 1_000_000:
        raise InstallError("Agent readback exceeds the bound.")
    agent = json.loads(body)
    if agent.get("name") != args.agent_name or agent.get("version") != args.agent_version \
            or agent.get("id") != f"{args.agent_name}:{args.agent_version}":
        raise InstallError("Agent producer did not return the requested immutable identity.")
    definition = agent["definition"]
    if definition.get("type") != "prompt" or definition.get("tools"):
        raise InstallError("This approved qualitative integration requires a prompt agent without additional tools/services.")
    instructions = definition.get("instructions")
    if not isinstance(instructions, str) or not 0 < len(instructions.encode("utf-8")) < 4000:
        raise InstallError("Agent instructions exceed the retained combined-context budget.")
    model = definition.get("model", "")
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,127}", model):
        raise InstallError("Agent has no safe model deployment reference.")
    deployed = az(args.subscription, ["rest", "--method", "get", "--url", "https://management.azure.com"
                                     + produced["foundryId"] + f"/deployments/{model}?api-version=2025-06-01"])
    if deployed["properties"]["model"]["name"] != "gpt-5-mini" \
            or deployed["properties"]["model"]["version"] != "2025-08-07" \
            or deployed["sku"]["name"] != "GlobalStandard" or deployed["sku"]["capacity"] != 10:
        raise InstallError("Learner agent model is outside the approved exact model/version/SKU/capacity.")
    assignments = az(args.subscription, ["role", "assignment", "list", "--scope", project_id, "--include-inherited"])
    def granted(items):
        return any(item["principalId"].lower() == produced["workloadPrincipalId"].lower()
                   and item.get("scope", "").lower() == project_id.lower()
                   and item["roleDefinitionId"].lower().endswith("/" + FOUNDRY_USER) for item in items)
    if not granted(assignments):
        # Project exists first. Assignment scope is this learner project, never account/group/subscription for workload.
        az(args.subscription, ["role", "assignment", "create", "--assignee-object-id", produced["workloadPrincipalId"],
                               "--assignee-principal-type", "ServicePrincipal", "--role", FOUNDRY_USER,
                               "--scope", project_id])
        if not granted(az(args.subscription, ["role", "assignment", "list", "--scope", project_id,
                                             "--include-inherited"])):
            raise InstallError("Project grant readback is pending. Retry only this dependent operation after propagation.")
    for name, value in (("HOTEL_PROJECT_ENDPOINT", args.project_endpoint.rstrip("/")),
                        ("HOTEL_AGENT_NAME", args.agent_name), ("HOTEL_AGENT_VERSION", args.agent_version),
                        ("HOTEL_AGENT_INSTRUCTIONS_BYTES", str(len(instructions.encode("utf-8")))),
                        ("HOTEL_PHASE", "app")):
        set_azd(name, value)
    run("azd", ["provision", "--no-prompt"], timeout=1800)
    print("Exact learner binding configured after producer readback and project grant. "
          "App-UAMI inference and response/schema/grounding smoke remain unverified.")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("subscription", "resource-group", "outputs", "project-endpoint", "agent-name", "agent-version"):
        parser.add_argument("--" + name, required=True)
    parser.add_argument("--execute", action="store_true")
    args = parser.parse_args()
    if not args.execute:
        print("Plan only. Configure a learner-produced immutable agent only after explicit destination authority.")
        return 0
    try:
        configure(args)
        return 0
    except InstallError as error:
        print(str(error), file=sys.stderr)
    except Exception as error:
        print(f"Agent configuration failed ({type(error).__name__}); no model fallback or canned answer was produced.",
              file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
