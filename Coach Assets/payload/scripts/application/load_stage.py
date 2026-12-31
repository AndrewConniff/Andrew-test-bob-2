"""Validate supplied immutable stages; optionally ingest one into the explicit destination using Azure CLI OAuth."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "package"))
from common import InstallError, ROOT, STAGES, az, outputs, run, same_azd_target, set_azd, verify_foundation


def inspect_inputs() -> dict:
    """Schema/content check only: preserve every original byte and reject undeclared or unsafe membership."""
    base = ROOT / "data"
    inventory = json.loads((base / "input-files.json").read_text())
    entries = inventory["files"]
    if inventory["origin"] != "builder-generated" or inventory["revision"] != "hotel-pack-v1" or len(entries) != 294:
        raise InstallError("Unexpected learner input inventory/provenance.")
    hashes = {}
    for entry in entries:
        path = Path(entry["path"])
        if path.is_absolute() or ".." in path.parts or "\\" in entry["path"] or path.parts[0] != "hotel-review":
            raise InstallError("Unsafe learner inventory path.")
        file = base / path
        if file.is_symlink() or not file.is_file() or entry["path"] in hashes:
            raise InstallError("Missing, linked or duplicate learner input.")
        body = file.read_bytes()
        if len(body) != entry["bytes"] or hashlib.sha256(body).hexdigest() != entry["sha256"]:
            raise InstallError("Learner input bytes differ from the supplied inventory.")
        hashes[entry["path"]] = entry["sha256"]
    # Coach answer assets are checked separately; never loaded into this learner-safe input workflow.
    actual = {f.relative_to(base).as_posix() for f in (base / "hotel-review").rglob("*")
              if f.is_file() and "protected" not in f.relative_to(base / "hotel-review").parts}
    if actual != set(hashes):
        raise InstallError("Undeclared learner input or scoring material.")
    for stage in STAGES:
        source, envelope = stage_inputs(stage)
        if len(envelope["files"]) != inventory["stageReleasedFileCounts"][stage]:
            raise InstallError("Stage membership count disagrees with original inventory.")
        for item in envelope["files"]:
            if hashes[source.joinpath(item["path"]).relative_to(base).as_posix()] != item["sha256"]:
                raise InstallError("Stage envelope hash disagrees with inventory.")
    return inventory


def stage_inputs(stage: str) -> tuple[Path, dict]:
    if stage not in STAGES:
        raise InstallError("Choose a documented checkpoint.")
    base = ROOT / "data/hotel-review"
    relative = stage if stage in ("start", "history") else "heldback/validation" if stage == "validation" \
        else "heldback/unexpected/" + stage.removeprefix("unexpected-")
    source = base / relative / "released"
    envelope = json.loads((base / "stages" / f"{stage}.json").read_text())
    files = envelope["files"]
    if envelope["released"] is not True or not isinstance(envelope["provenance"], dict):
        raise InstallError("Missing original stage envelope.")
    names = []
    for item in files:
        name = item["path"]
        if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,99}\.(csv|json)", name) \
                or not re.fullmatch(r"[a-f0-9]{64}", item["sha256"]):
            raise InstallError("Unsafe runtime filename/hash.")
        file = source / name
        body = file.read_bytes()
        if file.is_symlink() or len(body) > 1_000_000 or hashlib.sha256(body).hexdigest() != item["sha256"]:
            raise InstallError("Stage hash/size does not match the original envelope.")
        names.append(name)
    if len(set(names)) != len(names) or "release.json" not in names \
            or {f.name for f in source.iterdir() if f.is_file()} != set(names):
        raise InstallError("Stage membership is incomplete or contains undeclared files.")
    release = json.loads((source / "release.json").read_text())
    dependencies = {"release.json"}
    for batch in release["batches"]:
        dependencies.add(batch["plan"]["name"])
        dependencies.update(item["name"] for item in batch["published"])
        dependencies.update(batch[key] for key in ("evidence", "normalization") if batch.get(key))
    if not dependencies.issubset(names) or len(release["properties"]) != 4 or len(release["reviewContacts"]) != 12:
        raise InstallError("Stage release has unresolved dependencies/mappings.")
    return source, envelope


def ingest(subscription: str, group: str, produced: dict, stage: str) -> None:
    inspect_inputs()  # Entire local pack validated before ANY Azure operation or write.
    verify_foundation(subscription, group, produced)
    source, envelope = stage_inputs(stage)
    prefix = f"stages/{stage}/"
    account = produced["storageName"]
    shared = ["--account-name", account, "--container-name", "start-input", "--auth-mode", "login"]
    existing = az(subscription, ["storage", "blob", "list", *shared, "--prefix", prefix])
    expected = {prefix + entry["path"]: entry for entry in envelope["files"]}
    if any(blob["name"] not in expected for blob in existing):
        raise InstallError("Destination checkpoint contains undeclared blobs. Stop for explicit owned-state reconciliation.")
    present = {blob["name"] for blob in existing}
    # A committed release is immutable; partial pre-commit uploads may be resumed without overwrite.
    if prefix + "release.json" in present and present != set(expected):
        raise InstallError("Committed checkpoint is incomplete; do not reset or claim it loaded.")
    with tempfile.TemporaryDirectory() as private:
        def verify(name: str) -> None:
            file = Path(private) / expected[name]["path"]
            run("az", ["storage", "blob", "download", *shared, "--name", name, "--file", str(file),
                       "--overwrite", "true", "--subscription", subscription, "--only-show-errors",
                       "--output", "none"])
            if hashlib.sha256(file.read_bytes()).hexdigest() != expected[name]["sha256"]:
                raise InstallError("Existing destination checkpoint bytes differ. No blob was overwritten.")

        for name in sorted(present):
            verify(name)
        order = sorted(set(expected) - present - {prefix + "release.json"})
        if prefix + "release.json" not in present:
            order.append(prefix + "release.json")
        for name in order:
            # Create only: a racing write fails, never silently replaces another installer's bytes.
            run("az", ["storage", "blob", "upload", *shared, "--name", name,
                       "--file", str(source / expected[name]["path"]), "--overwrite", "false",
                       "--if-none-match", "*", "--subscription", subscription, "--only-show-errors",
                       "--output", "none"])
            verify(name)
        final = az(subscription, ["storage", "blob", "list", *shared, "--prefix", prefix])
        if {blob["name"] for blob in final} != set(expected):
            raise InstallError("Destination checkpoint verification failed.")
    print(f"{stage}: {len(expected)} original files ingested and readback hashes verified; release committed last.")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--execute", action="store_true")
    parser.add_argument("--subscription")
    parser.add_argument("--resource-group")
    parser.add_argument("--outputs")
    parser.add_argument("--stage", choices=STAGES, default="start")
    parser.add_argument("--activate", action="store_true")
    args = parser.parse_args()
    try:
        if args.check:
            inventory = inspect_inputs()
            print(json.dumps({"files": len(inventory["files"]), "stages": inventory["stageReleasedFileCounts"],
                              "checks": "Original bytes, sizes, membership and release dependencies; no Azure calls"}))
            return 0
        if not args.execute:
            print("Plan only. Execution requires explicit subscription, existing group, actual outputs and --execute.")
            return 0
        if not all((args.subscription, args.resource_group, args.outputs)):
            raise InstallError("Execution requires explicit destination subscription/group/outputs.")
        if args.activate:
            same_azd_target(args.subscription, args.resource_group)
        ingest(args.subscription, args.resource_group, outputs(args.outputs), args.stage)
        if args.activate:
            set_azd("HOTEL_INPUT_STAGE", args.stage)
            set_azd("HOTEL_PHASE", "app")
            run("azd", ["provision", "--no-prompt"], timeout=1800)
        return 0
    except InstallError as error:
        print(str(error), file=sys.stderr)
    except Exception as error:
        print(f"Stage installation failed ({type(error).__name__}); retain partial state and inspect privately.", file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
