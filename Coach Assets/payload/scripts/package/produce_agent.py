"""Install the retained EXTERNAL agent definition only after actual destination project/model/grant readiness."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from urllib.parse import quote, urlsplit

from common import InstallError, ROOT, az, outputs, verify_foundation, verify_grants

FOUNDRY_USER = "53ca6127-db72-4b80-b1b0-d745d6d5456d"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def canonical(definition: dict) -> dict:
    """Only normalize the documented service discriminator; never strip tools or weaken definition equality."""
    result = dict(definition)
    if result.get("type") == "prompt" and "kind" not in result:
        result["kind"] = result.pop("type")
    return result


def produce(subscription: str, group: str, foundation: dict, private, *, allow_create: bool = True) -> dict:
    if os.environ.get("FBC_EXECUTE") != "1":
        raise InstallError("External-agent execution requires separately authorized FBC_EXECUTE=1.")
    verify_foundation(subscription, group, foundation)
    verify_grants(subscription, group, foundation)
    project_id = foundation["foundryId"] + "/projects/hotel-review"
    project = az(subscription, ["rest", "--method", "get", "--url",
                               "https://management.azure.com" + project_id + "?api-version=2025-06-01"])
    endpoint = project["properties"]["endpoints"]["AI Foundry API"].rstrip("/")
    parsed = urlsplit(endpoint)
    account = az(subscription, ["resource", "show", "--ids", foundation["foundryId"]])
    if project["id"].lower() != project_id.lower() or not project.get("identity", {}).get("principalId") \
            or project.get("location", "").lower() != account["location"].lower() \
            or project["properties"].get("provisioningState") != "Succeeded" \
            or parsed.scheme != "https" or not parsed.hostname \
            or not parsed.hostname.endswith(".services.ai.azure.com") or parsed.port not in (None, 443) \
            or parsed.username or parsed.password or parsed.query or parsed.fragment \
            or parsed.path != "/api/projects/hotel-review":
        raise InstallError("Actual owned direct project identity/endpoint/readiness disagrees.")
    model = az(subscription, ["rest", "--method", "get", "--url", "https://management.azure.com"
                             + foundation["foundryId"] + "/deployments/gpt-5-mini?api-version=2025-06-01"])
    if model["properties"].get("provisioningState") != "Succeeded" \
            or model["properties"]["model"] != {"format": "OpenAI", "name": "gpt-5-mini", "version": "2025-08-07"} \
            or model["sku"]["name"] != "GlobalStandard" or model["sku"]["capacity"] != 10 \
            or model["properties"].get("versionUpgradeOption") != "NoAutoUpgrade" \
            or model["properties"].get("raiPolicyName") != "Microsoft.DefaultV2":
        raise InstallError("Exact approved model producer/safety/readiness is absent; no alternate model is allowed.")
    human = az(subscription, ["ad", "signed-in-user", "show", "--query", "id"])
    grants = az(subscription, ["role", "assignment", "list", "--scope", project_id, "--include-inherited"])
    for principal in (human, foundation["workloadPrincipalId"]):
        if not any(g["principalId"].lower() == principal.lower() and g["scope"].lower() == project_id.lower()
                   and g["roleDefinitionId"].lower().endswith("/" + FOUNDRY_USER) for g in grants):
            raise InstallError("Exact project service grant is pending. Repair/verify this dependency, never widen it.")
    source = json.loads((ROOT / "src/agents/hotel-review-interpreter.json").read_text())
    name, desired = source["name"], source["definition"]
    if name != "hotel-review-interpreter" or desired.get("kind") != "prompt" or desired.get("tools"):
        raise InstallError("External definition is outside the approved prompt-only contract.")
    fingerprint = hashlib.sha256(json.dumps(desired, sort_keys=True, separators=(",", ":")).encode()).hexdigest()
    instructions_size = len(desired["instructions"].encode("utf-8"))
    if not 0 < instructions_size < 4000:
        raise InstallError("External instructions violate the retained combined-context bound.")
    token = az(subscription, ["account", "get-access-token", "--resource", "https://ai.azure.com"])["accessToken"]
    opener = urllib.request.build_opener(NoRedirect())
    deadline = time.monotonic() + 180

    def request(path: str, body: dict | None = None, *, absent: bool = False):
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise InstallError("Agent producer deadline reached. Preserve pending state; never replay an uncertain POST.")
        url = endpoint + path + ("&" if "?" in path else "?") + "api-version=v1"
        req = urllib.request.Request(url, data=None if body is None else json.dumps(body).encode(),
            headers={"Authorization": "Bearer " + token, "Content-Type": "application/json"},
            method="GET" if body is None else "POST")
        try:
            with opener.open(req, timeout=min(60, remaining)) as response:
                data = response.read(1_000_001)
            if len(data) > 1_000_000:
                raise InstallError("Agent readback exceeded its bound; no binding accepted.")
            return json.loads(data)
        except urllib.error.HTTPError as error:
            if absent and error.code == 404:
                return None
            raise InstallError(f"Agent service HTTP {error.code}. Preserve state; no fallback or POST replay.") from None

    def pages(path: str):
        cursor, seen = "", set()
        for _ in range(10):
            body = request(path + "?limit=100" + ("&after=" + quote(cursor, safe="") if cursor else ""))
            yield from body["data"]
            if body.get("has_more") is False:
                return
            cursor = body.get("last_id", "")
            if not cursor or cursor in seen:
                break
            seen.add(cursor)
        raise InstallError("Collection readback incomplete; no POST or version selection may proceed.")

    def identity(version: dict) -> str:
        value = version.get("version", "")
        if version.get("name") != name or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,127}", value) \
                or value.lower() in ("latest", "draft") or version.get("id") != name + ":" + value:
            raise InstallError("Agent returned no exact immutable identity.")
        return value

    def matches() -> list:
        versions = list(pages(f"/agents/{name}/versions"))
        return [v for v in versions if canonical(v.get("definition", {})) == desired]

    receipt = private / "external-agent-binding.json"
    pending = private / ("external-agent-" + fingerprint + ".pending.json")
    if receipt.is_file():
        saved = json.loads(receipt.read_text())
        if saved.get("projectId") != project_id or saved.get("definitionSha256") != fingerprint:
            raise InstallError("Existing immutable agent receipt differs; operator review required, never overwrite it.")
        selected = request(f"/agents/{name}/versions/{quote(saved['version'], safe='')}")
    else:
        agent = request(f"/agents/{name}", absent=True)
        if agent is not None:
            candidates = matches()
            if len(candidates) != 1:
                raise InstallError("Existing agent has no unique exact definition. Review/pin it; never auto-upgrade it.")
            selected = candidates[0]
        else:
            if not allow_create or pending.exists():
                raise InstallError("Agent absent or prior create unresolved. Reconcile actual service; no replay/reset.")
            # Resolve named GET/collection races before ANY write.
            if any(item.get("name") == name for item in pages("/agents")):
                raise InstallError("Named agent appeared after 404; inspect its settled state, no POST sent.")
            with pending.open("x", encoding="utf-8") as stream:
                json.dump({"projectId": project_id, "definitionSha256": fingerprint, "name": name}, stream, indent=2)
            try:
                created = request("/agents", {"name": name, "definition": desired})
                selected = created["versions"]["latest"]
            except Exception:
                # Exactly one bounded read/list reconciliation; the POST is NEVER retried.
                agent = request(f"/agents/{name}", absent=True)
                if agent is None:
                    raise InstallError("Create outcome unresolved; preserve pending receipt for private recovery.") from None
                candidates = matches()
                if len(candidates) != 1:
                    raise InstallError("Create reconciliation is ambiguous; pin after private operator review.") from None
                selected = candidates[0]
    version = identity(selected)
    actual = request(f"/agents/{name}/versions/{quote(version, safe='')}")
    identity(actual)
    if actual["version"] != version or canonical(actual["definition"]) != desired:
        raise InstallError("Immutable version/definition readback differs; do not deploy app or weaken output validation.")
    binding = {"HOTEL_PROJECT_ENDPOINT": endpoint, "HOTEL_AGENT_NAME": name,
               "HOTEL_AGENT_VERSION": version, "HOTEL_AGENT_INSTRUCTIONS_BYTES": str(instructions_size)}
    if not receipt.exists():
        with receipt.open("x", encoding="utf-8") as stream:
            json.dump({"projectId": project_id, "definitionSha256": fingerprint, "version": version,
                       "settings": binding}, stream, indent=2)
    return binding


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    for argument in ("subscription", "resource-group", "outputs"):
        parser.add_argument("--" + argument, required=True)
    parser.add_argument("--execute", action="store_true")
    args = parser.parse_args()
    if not args.execute:
        print("Plan only. No cloud/token/version/file access; separate destination execution authorization required.")
        return 0
    try:
        from common import target
        scope = target(args.subscription, args.resource_group)
        private = ROOT / ".private" / hashlib.sha256(scope.lower().encode()).hexdigest()[:16]
        private.mkdir(parents=True, exist_ok=True, mode=0o700)
        produce(args.subscription, args.resource_group, outputs(args.outputs), private)
        print("Actual immutable binding recorded privately. No app-UAMI inference success is claimed.")
        return 0
    except InstallError as error:
        print(str(error), file=sys.stderr)
    except Exception as error:
        print(f"External agent failed ({type(error).__name__}); inspect private producer state, never replay blindly.",
              file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
