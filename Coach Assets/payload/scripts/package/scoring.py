"""Independent synthetic coach answer assets: never imported by the app or stage input loader."""

from __future__ import annotations

import hashlib
import json
import tempfile
from pathlib import Path

from common import InstallError, ROOT, az, run, verify_foundation


def inspect_scoring() -> dict:
    base = ROOT / "data/hotel-review/protected"
    manifest = json.loads((ROOT / "data/score-files.json").read_text())
    expected = {entry["path"]: entry for entry in manifest["files"]}
    if set(expected) != {"case-ledger.csv", "history-key.json", "pack-manifest.json",
                         "start-key.json", "unexpected-key.json", "validation-key.json"}:
        raise InstallError("Coach answer inventory membership differs.")
    if {p.name for p in base.iterdir()} != set(expected):
        raise InstallError("Undeclared coach answer asset.")
    for name, entry in expected.items():
        file = base / name
        body = file.read_bytes()
        if file.is_symlink() or len(body) != entry["bytes"] or len(body) > 64_000_000 \
                or hashlib.sha256(body).hexdigest() != entry["sha256"]:
            raise InstallError("Coach answer bytes/size do not match the supplied derivation.")
    return manifest


def upload_scoring(subscription: str, group: str, produced: dict) -> None:
    manifest = inspect_scoring()
    verify_foundation(subscription, group, produced)
    shared = ["--account-name", produced["storageName"], "--container-name", "protected", "--auth-mode", "login"]
    files = {entry["path"]: ROOT / "data/hotel-review/protected" / entry["path"] for entry in manifest["files"]}
    files["score-files.json"] = ROOT / "data/score-files.json"
    present = {item["name"] for item in az(subscription, ["storage", "blob", "list", *shared])}
    if not present.issubset(files) or "score-files.json" in present and present != set(files):
        raise InstallError("Protected answer destination membership differs; never reset or overwrite it.")
    with tempfile.TemporaryDirectory() as directory:
        def verify(name: str) -> None:
            downloaded = Path(directory) / name
            run("az", ["storage", "blob", "download", *shared, "--name", name, "--file", str(downloaded),
                       "--overwrite", "true", "--subscription", subscription, "--only-show-errors", "--output", "none"])
            if downloaded.read_bytes() != files[name].read_bytes():
                raise InstallError("Existing protected answer bytes differ; no overwrite attempted.")
        for name in sorted(present):
            verify(name)
        order = sorted(set(files) - present - {"score-files.json"})
        if "score-files.json" not in present:
            order.append("score-files.json")
        for name in order:
            run("az", ["storage", "blob", "upload", *shared, "--name", name, "--file", str(files[name]),
                       "--overwrite", "false", "--if-none-match", "*", "--subscription", subscription,
                       "--only-show-errors", "--output", "none"])
            verify(name)
        if {item["name"] for item in az(subscription, ["storage", "blob", "list", *shared])} != set(files):
            raise InstallError("Protected answer readback incomplete; preserve state for scoped recovery.")
