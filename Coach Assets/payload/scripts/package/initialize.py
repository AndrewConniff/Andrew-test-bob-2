"""Produce independent coach data, scoring, image and both local accounts before app consumption."""

from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import os
import re
import sys
from pathlib import Path

from common import InstallError, ROOT, az, outputs, run, target, verify_foundation, verify_grants

sys.path.insert(0, str(ROOT / "scripts/application"))
from load_stage import ingest


def source_hashes() -> dict[str, str]:
    paths = [ROOT / name for name in ("Dockerfile", ".dockerignore", "NuGet.Config", "package.json", "package-lock.json",
                                     "scripts/build-client.mjs")]
    for directory in ("src/FbcHackApp.Web", "src/agents", "client"):
        paths.extend(file for file in (ROOT / directory).rglob("*") if file.is_file()
                     and not any(part in ("bin", "obj", ".private", ".local", "App_Data")
                                 for part in file.relative_to(ROOT).parts))
    if any(file.is_symlink() for file in paths):
        raise InstallError("Source build inputs must not be links.")
    return {file.relative_to(ROOT).as_posix(): hashlib.sha256(file.read_bytes()).hexdigest()
            for file in sorted(paths)}


def publish_image(subscription: str, produced: dict, private: Path, build: bool, image: str | None) -> str:
    hashes = source_hashes()
    fingerprint = hashlib.sha256(json.dumps(hashes, sort_keys=True, separators=(",", ":")).encode()).hexdigest()
    receipt = private / f"image-{fingerprint}.json"
    registry = produced["registryName"]
    prefix = produced["registryEndpoint"] + "/hotel-review@sha256:"
    if receipt.is_file():
        saved = json.loads(receipt.read_text())
        if saved.get("sourceHashes") != hashes or saved.get("registryId") != produced["registryId"] \
                or not saved.get("image", "").startswith(prefix) or image and saved["image"] != image:
            raise InstallError("Existing image receipt disagrees with destination/source. Do not reuse it.")
        image = saved["image"]
    elif build:
        if image:
            raise InstallError("Choose source-bound build or verified receipt reuse, not both.")
        tag = f"hotel-review:coach-{fingerprint[:16]}"
        pending = private / f"build-{fingerprint}.pending.json"
        if pending.exists():
            raise InstallError("Prior build outcome is unresolved. Inspect its actual ACR run and source-bound digest "
                               "through the authorized access owner; no automatic replay/reset is permitted.")
        with pending.open("x", encoding="utf-8") as stream:
            json.dump({"tag": tag, "sourceHashes": hashes, "registryId": produced["registryId"]}, stream, indent=2)
        # No local SDK/Docker requirement; build scope/upload/charges must be separately authorized.
        # Failure/timeout never blindly starts another build; inspect the existing run first.
        run("az", ["acr", "build", "--registry", registry, "--image", tag, "--platform", "linux/amd64",
                   "--file", "Dockerfile", ".", "--subscription", subscription, "--only-show-errors"], timeout=3600)
        digest = az(subscription, ["acr", "repository", "show", "--name", registry, "--image", tag,
                                  "--query", "digest"])
        if not isinstance(digest, str) or not re.fullmatch(r"sha256:[a-f0-9]{64}", digest):
            raise InstallError("Image producer did not return an immutable digest.")
        image = produced["registryEndpoint"] + "/hotel-review@" + digest
        with receipt.open("x", encoding="utf-8") as stream:
            json.dump({"sourceHashes": hashes, "sourceFingerprint": fingerprint,
                       "registryId": produced["registryId"], "image": image}, stream, indent=2)
    else:
        raise InstallError("No destination/source-bound image receipt. Authorize --build-image; never borrow a reference image.")
    if not re.fullmatch(re.escape(prefix) + r"[a-f0-9]{64}", image or ""):
        raise InstallError("Use this destination's actual immutable image.")
    actual = az(subscription, ["acr", "repository", "show", "--name", registry,
                               "--image", image.split("/", 1)[1], "--query", "digest"])
    if actual != image.split("@", 1)[1]:
        raise InstallError("Destination image manifest readback failed.")
    return image


def initializer(subscription: str, produced: dict, private: Path, image: str) -> Path:
    spec = importlib.util.spec_from_file_location("fetch_initializer", ROOT / "scripts/application/fetch-initializer.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    folder = private / ("initializer-" + image.split(":")[-1][:16])
    receipt = private / ("initializer-" + image.split(":")[-1][:16] + ".json")
    if receipt.is_file():
        saved = json.loads(receipt.read_text())
        if saved["image"] != image:
            raise InstallError("Initializer receipt image mismatch.")
        expected = saved["publishedArtifact"]["files"]
        if not folder.is_dir() or {f.relative_to(folder).as_posix() for f in folder.rglob("*") if f.is_file()} != set(expected) \
                or any(hashlib.sha256((folder / name).read_bytes()).hexdigest() != digest
                       for name, digest in expected.items()):
            raise InstallError("Published initializer bytes changed; preserve partial state for operator recovery.")
    else:
        args = argparse.Namespace(registry=produced["registryName"], login_server=produced["registryEndpoint"],
                                  subscription=subscription, image=image.split("/", 1)[1], destination=str(folder))
        saved = module.retrieve(args)  # Real verified image layer, no download of reference binaries.
        with receipt.open("x", encoding="utf-8") as stream:
            json.dump(saved, stream, indent=2)
    return folder


def initialize_accounts(subscription: str, group: str, produced: dict, private: Path, published: Path) -> None:
    access = private / "access"  # C# PrivateFiles creates this new directory with restrictive OS access.
    exists = az(subscription, ["storage", "blob", "exists", "--account-name", produced["storageName"],
                               "--container-name", "auth", "--name", "accounts.json", "--auth-mode", "login"])
    context = private / "account-destination.json"
    wanted = {"subscription": subscription, "resourceGroup": group, "accountsBlobUri": produced["accountsBlobUri"],
              "applicationUrl": produced["predictedAppUrl"]}
    if exists["exists"]:
        if not context.is_file() or json.loads(context.read_text()) != wanted \
                or not all((access / f"{role}-access.{extension}").is_file()
                           for role in ("participant", "coach") for extension in ("md", "json")):
            raise InstallError("Account state already exists but matching private delivery notes are unavailable. "
                               "Recover them through the access owner; never reset accounts.")
        return
    if access.exists():
        raise InstallError("Partial private account output exists. Reconcile it before retrying; do not regenerate passwords.")
    env = dict(os.environ, ASPNETCORE_ENVIRONMENT="Production", APP_ACCOUNTS_BLOB_URI=produced["accountsBlobUri"],
               APP_PRIVATE_DIRECTORY=str(access), APP_PUBLIC_URL=produced["predictedAppUrl"])
    run("dotnet", [str(published / "FbcHackApp.Web.dll"), "--initialize-accounts"], env=env, timeout=180)
    confirmed = az(subscription, ["storage", "blob", "exists", "--account-name", produced["storageName"],
                                  "--container-name", "auth", "--name", "accounts.json", "--auth-mode", "login"])
    if confirmed["exists"] is not True or not all((access / f"{role}-access.{extension}").is_file()
                                                for role in ("participant", "coach") for extension in ("md", "json")):
        raise InstallError("Both local account/private-note producers must complete; no reset was attempted.")
    with context.open("x", encoding="utf-8") as stream:
        json.dump(wanted, stream, indent=2)


def initialize(subscription: str, group: str, produced: dict, build: bool, image: str | None,
               private_directory: str | None = None) -> str:
    verify_foundation(subscription, group, produced)
    verify_grants(subscription, group, produced)
    ingest(subscription, group, produced, "start")
    from scoring import upload_scoring
    upload_scoring(subscription, group, produced)
    destination = hashlib.sha256(target(subscription, group).lower().encode()).hexdigest()[:16]
    private = Path(private_directory).resolve() if private_directory else ROOT / ".private" / destination
    private.mkdir(parents=True, exist_ok=True, mode=0o700)
    actual_image = publish_image(subscription, produced, private, build, image)
    published = initializer(subscription, produced, private, actual_image)
    initialize_accounts(subscription, group, produced, private, published)
    with (private / "foundation-outputs.json").open("w", encoding="utf-8") as stream:
        json.dump(produced, stream, indent=2)
    print("Coach data/scoring/image/both accounts produced; distribute access notes separately and privately.")
    print("Project/model/external agent/app producers and actual destination smoke remain required.")
    return actual_image


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--subscription", required=True)
    parser.add_argument("--resource-group", required=True)
    parser.add_argument("--outputs", required=True)
    parser.add_argument("--private-directory")
    parser.add_argument("--image")
    parser.add_argument("--build-image", action="store_true")
    parser.add_argument("--execute", action="store_true")
    args = parser.parse_args()
    try:
        target(args.subscription, args.resource_group)
        if not args.execute:
            print("Plan only. No cloud/credential/file operation; explicit installation authorization is still required.")
            return 0
        initialize(args.subscription, args.resource_group, outputs(args.outputs),
                   args.build_image, args.image, args.private_directory)
        return 0
    except InstallError as error:
        print(str(error), file=sys.stderr)
    except Exception as error:
        print(f"Initialization failed ({type(error).__name__}); retain partial state and inspect privately.", file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
