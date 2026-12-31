"""Copy unchanged synthetic input files, or check the local learner input inventory.

No generation, application execution, cloud access, scoring material or deployment state.
"""

import argparse
import hashlib
import json
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
STAGES = {
    "start": "start",
    "history": "history",
    "validation": "heldback/validation",
    **{f"unexpected-{s}": f"heldback/unexpected/{s}"
       for s in ("versions", "offset", "drop", "role", "missing")},
}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def allowed(path):
    return (path.parts[0] in {"start", "history", "heldback", "mappings", "stages"}
            and "protected" not in path.parts and path.suffix in {".csv", ".json"})


def validate_stages(pack):
    counts = {}
    for stage, directory in STAGES.items():
        envelope = json.loads((pack / "stages" / f"{stage}.json").read_bytes())
        released = pack / directory / "released"
        names = set()
        for item in envelope["files"]:
            name = item["path"]
            if Path(name).name != name or name in names:
                raise ValueError("Unsafe or duplicate stage basename")
            names.add(name)
            file = released / name
            if file.is_symlink() or not file.is_file() or file.stat().st_size > 1_000_000:
                raise ValueError("Missing, linked or oversized input")
            if digest(file.read_bytes()) != item["sha256"]:
                raise ValueError("Stage hash mismatch")
        if names != {p.name for p in released.iterdir() if p.is_file()}:
            raise ValueError("Stage membership mismatch")
        counts[stage] = len(names)
    return counts


def copy(source):
    if source.is_symlink() or not source.is_dir():
        raise ValueError("Source pack must be a regular directory")
    counts = validate_stages(source)
    files = {}
    for file in sorted(source.rglob("*")):
        rel = file.relative_to(source)
        if not file.is_file() or not allowed(rel):
            continue
        if file.is_symlink() or file.stat().st_size > 1_000_000:
            raise ValueError("Linked or oversized source input")
        files[rel.as_posix()] = file.read_bytes()
    for rel, data in files.items():
        target = BASE / "hotel-review" / rel
        if target.is_symlink() or (target.exists() and target.read_bytes() != data):
            raise ValueError("Existing input differs; preserve it for repair")
    entries = [{"path": f"hotel-review/{rel}", "sha256": digest(data), "bytes": len(data)}
               for rel, data in files.items()]
    inventory = {
        "schemaVersion": 1, "origin": "builder-generated",
        "revision": "hotel-pack-v1", "seed": "hotel-aggregate-20261230-v1",
        "stageReleasedFileCounts": counts, "files": entries,
    }
    encoded = (json.dumps(inventory, indent=2) + "\n").encode()
    manifest = BASE / "input-files.json"
    if manifest.exists() and manifest.read_bytes() != encoded:
        raise ValueError("Existing inventory differs; preserve it for repair")
    for rel, data in files.items():
        target = BASE / "hotel-review" / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.exists():
            target.write_bytes(data)
    manifest.write_bytes(encoded)
    check()


def check():
    inventory = json.loads((BASE / "input-files.json").read_bytes())
    names = set()
    for entry in inventory["files"]:
        path = Path(entry["path"])
        if path.is_absolute() or ".." in path.parts or path.parts[0] != "hotel-review":
            raise ValueError("Nonportable inventory path")
        if not allowed(Path(*path.parts[1:])) or entry["path"] in names:
            raise ValueError("Forbidden or duplicate input")
        names.add(entry["path"])
        target = BASE / path
        data = target.read_bytes()
        if target.is_symlink() or digest(data) != entry["sha256"] or len(data) != entry["bytes"]:
            raise ValueError("Input differs from inventory")
    actual = {p.relative_to(BASE).as_posix() for p in (BASE / "hotel-review").rglob("*") if p.is_file()}
    if names != actual:
        raise ValueError("Input inventory is incomplete")
    if validate_stages(BASE / "hotel-review") != inventory["stageReleasedFileCounts"]:
        raise ValueError("Stage count mismatch")
    print(f"Local input integrity passed: {len(names)} files; all eight stage envelopes match")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--source-pack", type=Path)
    mode.add_argument("--check", action="store_true")
    args = parser.parse_args()
    if args.check:
        check()
    else:
        copy(args.source_pack)
