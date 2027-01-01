"""Scoped native transport shared by the coach installers. No import-time cloud or file writes."""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
STAGES = ("start", "history", "validation", "unexpected-versions", "unexpected-offset",
          "unexpected-drop", "unexpected-role", "unexpected-missing")


class InstallError(ValueError):
    """Non-sensitive actionable failure; no permission or service-key fallback."""


def command(tool: str, arguments: list[str]) -> list[str]:
    """Reuse the installed native Azure CLI launcher without shell argument expansion on Windows."""
    executable = shutil.which(tool)
    if not executable:
        raise InstallError(f"Existing {tool} is required. No installation is attempted.")
    if os.name == "nt" and tool == "az" and Path(executable).suffix.lower() in (".cmd", ".bat"):
        launcher = Path(executable).resolve()
        matches = list(re.finditer(
            r'^\s*@?"%~dp0(?P<relative>[^"\r\n]*python\.exe)"\s+(?P<flags>-[IB]*m)\s+azure\.cli\s+%\*\s*$',
            launcher.read_text(encoding="utf-8-sig"), re.IGNORECASE | re.MULTILINE))
        if len(matches) != 1:
            raise InstallError("Existing Azure CLI launcher is unsupported; use its approved native installation.")
        match = matches[0]
        interpreter = (launcher.parent / match["relative"].replace("\\", "/").lstrip("/")).resolve(strict=True)
        if interpreter.parent not in (launcher.parent, launcher.parent.parent):
            raise InstallError("Azure CLI interpreter is outside its installation.")
        return [str(interpreter), match["flags"], "azure.cli", *arguments]
    return [executable, *arguments]


def run(tool: str, arguments: list[str], *, timeout: int = 120, env: dict | None = None) -> str:
    result = subprocess.run(command(tool, arguments), cwd=ROOT, capture_output=True,
                            text=True, timeout=timeout, check=False, env=env)
    if result.returncode:
        # Native text can contain tokens, signed URLs or target IDs. Do not log it to public material.
        codes = sorted(set(re.findall(r"\b(?:AuthorizationFailed|RequestDisallowedByPolicy|"
                                     r"ResourceGroupNotFound|Forbidden|RoleAssignmentExists)\b", result.stderr)))
        raise InstallError(f"{tool} operation failed (exit {result.returncode}; codes {','.join(codes) or 'unclassified'}). "
                           "Inspect the exact scoped operation privately; no fallback or reset was attempted.")
    return result.stdout


def az(subscription: str, arguments: list[str], *, timeout: int = 120):
    return json.loads(run("az", [*arguments, "--subscription", subscription,
                                "--only-show-errors", "--output", "json"], timeout=timeout) or "null")


def target(subscription: str, group: str, *, skillable: bool = False) -> str:
    try:
        if str(uuid.UUID(subscription)) != subscription.lower():
            raise ValueError()
    except ValueError:
        raise InstallError("Provide the explicit destination subscription UUID.") from None
    if not re.fullmatch(r"[A-Za-z0-9_.()-]{1,90}", group) or group.endswith("."):
        raise InstallError("Provide the explicit existing destination resource group.")
    if skillable and group != "Coach_Group":
        raise InstallError("Skillable coach delivery requires its independent mapped Coach_Group.")
    return f"/subscriptions/{subscription}/resourceGroups/{group}"


def owned_id(value: str, scope: str, kind: str) -> None:
    if not value.lower().startswith((scope + "/providers/" + kind + "/").lower()):
        raise InstallError("A producer resource is outside the explicit destination group/type.")


def outputs(path: str | Path) -> dict:
    raw = json.loads(Path(path).read_text(encoding="utf-8-sig"))
    # Accept actual azd env JSON, actual ARM deployment outputs or the PHASE_OUTPUTS value itself.
    raw = raw.get("properties", {}).get("outputs", raw)
    value = raw.get("PHASE_OUTPUTS", raw)
    if isinstance(value, dict) and "value" in value:
        value = value["value"]
    if isinstance(value, str):
        value = json.loads(value)
    if not isinstance(value, dict):
        raise InstallError("Expected actual foundation PHASE_OUTPUTS, not a template or example.")
    return value


def verify_foundation(subscription: str, group: str, produced: dict) -> dict:
    scope = target(subscription, group)
    az(subscription, ["group", "show", "--name", group])  # Must already exist; never create a group.
    locations = set()
    for key, kind in (("storageId", "Microsoft.Storage/storageAccounts"),
                      ("registryId", "Microsoft.ContainerRegistry/registries"),
                      ("identityId", "Microsoft.ManagedIdentity/userAssignedIdentities"),
                      ("environmentId", "Microsoft.App/managedEnvironments"),
                      ("foundryId", "Microsoft.CognitiveServices/accounts")):
        owned_id(produced.get(key, ""), scope, kind)
        actual = az(subscription, ["resource", "show", "--ids", produced[key]])
        locations.add(actual.get("location", "").lower())
        if actual["id"].lower() != produced[key].lower() or len(locations) != 1 or "" in locations:
            raise InstallError("Foundation readback does not match its target/region.")
    account = az(subscription, ["storage", "account", "show", "--name", produced["storageName"],
                                "--resource-group", group])
    if account["id"].lower() != produced["storageId"].lower():
        raise InstallError("Storage name and producer ID disagree.")
    if account["primaryEndpoints"]["blob"] != produced["blobEndpoint"]:
        raise InstallError("Use the destination's actual Blob endpoint.")
    if account.get("allowSharedKeyAccess") is not False or account.get("allowBlobPublicAccess") is not False:
        raise InstallError("Storage key/anonymous boundary is not configured.")
    registry = az(subscription, ["acr", "show", "--name", produced["registryName"], "--resource-group", group])
    if registry["loginServer"] != produced["registryEndpoint"] or registry.get("adminUserEnabled") is not False:
        raise InstallError("Registry producer/authentication boundary disagrees.")
    identity = az(subscription, ["identity", "show", "--name", produced["identityId"].split("/")[-1],
                                 "--resource-group", group])
    if identity["clientId"] != produced["clientId"] or identity["principalId"] != produced["workloadPrincipalId"]:
        raise InstallError("Workload identity producer disagrees.")
    return produced


def azd_values() -> dict:
    return json.loads(run("azd", ["env", "get-values", "--output", "json"]))


def same_azd_target(subscription: str, group: str) -> dict:
    if Path.cwd().resolve() != ROOT:
        raise InstallError("Run azd consumption from this independent coach/payload root, not a shared project.")
    values = azd_values()
    if values.get("AZURE_SUBSCRIPTION_ID", "").lower() != subscription.lower() \
            or values.get("AZURE_RESOURCE_GROUP", "").lower() != group.lower() \
            or not values.get("AZURE_LOCATION"):
        raise InstallError("Select this package's independent azd environment with the exact destination first.")
    return values


def set_azd(name: str, value: str) -> None:
    run("azd", ["env", "set", name, value])


def verify_grants(subscription: str, group: str, produced: dict) -> None:
    scope = target(subscription, group)
    for assignment in produced.get("requiredAssignments", []):
        if not assignment["scope"].lower().startswith(scope.lower() + "/providers/"):
            raise InstallError("Required service grant is outside this destination.")
        actual = az(subscription, ["rest", "--method", "get", "--url", "https://management.azure.com"
                    + assignment["scope"] + "/providers/Microsoft.Authorization/roleAssignments/"
                    + assignment["name"] + "?api-version=2022-04-01"])
        for key in ("principalId", "roleDefinitionId"):
            if actual["properties"][key].lower() != assignment["properties"][key].lower():
                raise InstallError("Required scoped grant readback disagrees; repair only this dependency.")
