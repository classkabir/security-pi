#!/usr/bin/env python3
import json
import os
import re
import tempfile
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KEY_FILE = Path.home() / ".config/security-pi/malwarebazaar.key"
OUTPUT = ROOT / "web/js/threat-db.js"
API = "https://mb-api.abuse.ch/api/v1/"
PREFIX = (
    "/* SECURITY Pi - MalwareBazaar threat indicators */\n"
    '"use strict";\n'
    "window.SECURITY_PI_THREAT_DB = Object.freeze("
)
SUFFIX = ");\n"
HASH_PATTERN = re.compile(r"[a-f0-9]{64}")


def load_existing():
    if not OUTPUT.is_file():
        raise SystemExit("Existing threat database not found.")

    content = OUTPUT.read_text(encoding="utf-8")
    if not content.startswith(PREFIX) or not content.endswith(SUFFIX):
        raise SystemExit("Existing database format is invalid. No changes made.")

    try:
        db = json.loads(content[len(PREFIX):-len(SUFFIX)])
    except (ValueError, TypeError):
        raise SystemExit("Existing database JSON is invalid. No changes made.")

    if not isinstance(db, dict) or not isinstance(db.get("hashes"), dict):
        raise SystemExit("Existing database structure is invalid. No changes made.")

    for sha256, record in db["hashes"].items():
        if not isinstance(sha256, str) or not HASH_PATTERN.fullmatch(sha256):
            raise SystemExit("Invalid hash in existing database. No changes made.")
        if not isinstance(record, dict):
            raise SystemExit("Invalid hash record. No changes made.")

    return db


def main():
    if not KEY_FILE.is_file():
        raise SystemExit("MalwareBazaar API key not found.")

    key = KEY_FILE.read_text().strip()
    if not key:
        raise SystemExit("MalwareBazaar API key is empty.")

    old_db = load_existing()
    hashes = dict(old_db["hashes"])

    request = urllib.request.Request(
        API,
        data=b"query=get_recent&selector=100",
        headers={"Auth-Key": key}
    )

    with urllib.request.urlopen(request, timeout=30) as response:
        result = json.loads(response.read())

    if not isinstance(result, dict) or result.get("query_status") != "ok":
        raise SystemExit("MalwareBazaar API returned an unsuccessful status.")

    records = result.get("data", [])
    if not isinstance(records, list):
        raise SystemExit("Invalid API data. Database unchanged.")

    added = 0
    refreshed = 0

    for item in records:
        if not isinstance(item, dict):
            continue

        sha256 = str(item.get("sha256_hash", "")).lower()
        if not HASH_PATTERN.fullmatch(sha256):
            continue

        previous = hashes.get(sha256, {})
        if sha256 in hashes:
            refreshed += 1
        else:
            added += 1

        updated_record = dict(previous)

        for field in ("signature", "first_seen", "file_type"):
            value = item.get(field)
            if isinstance(value, str) and value.strip():
                updated_record[field] = value.strip()
            elif field not in updated_record:
                updated_record[field] = None

        tags = item.get("tags")
        if isinstance(tags, list) and all(isinstance(tag, str) for tag in tags):
            updated_record["tags"] = tags
        elif "tags" not in updated_record:
            updated_record["tags"] = []

        hashes[sha256] = updated_record

    if added + refreshed == 0:
        raise SystemExit("No valid new indicators. Database unchanged.")

    payload = {
        "version": "1.2.0",
        "updated": datetime.now(timezone.utc).isoformat(),
        "source": "MalwareBazaar (abuse.ch)",
        "hashes": hashes
    }

    output = PREFIX + json.dumps(
        payload, ensure_ascii=True, separators=(",", ":")
    ) + SUFFIX

    fd, temp_path = tempfile.mkstemp(
        prefix="threat-db-", suffix=".tmp", dir=OUTPUT.parent
    )

    try:
        with os.fdopen(fd, "w", encoding="utf-8") as file:
            file.write(output)
            file.flush()
            os.fsync(file.fileno())

        os.chmod(temp_path, OUTPUT.stat().st_mode)
        os.replace(temp_path, OUTPUT)
    finally:
        if os.path.exists(temp_path):
            os.unlink(temp_path)

    print("Database updated successfully.")
    print("New indicators:", added)
    print("Refreshed indicators:", refreshed)
    print("Total indicators:", len(hashes))
    print("Version:", payload["version"])


if __name__ == "__main__":
    main()
