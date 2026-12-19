#!/usr/bin/env python3
import json
import re
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KEY_FILE = Path.home() / ".config/security-pi/malwarebazaar.key"
OUTPUT = ROOT / "web/js/threat-db.js"
API = "https://mb-api.abuse.ch/api/v1/"

def main():
    if not KEY_FILE.is_file():
        raise SystemExit("MalwareBazaar API key not found.")

    key = KEY_FILE.read_text().strip()
    if not key:
        raise SystemExit("MalwareBazaar API key is empty.")

    data = b"query=get_recent&selector=100"
    request = urllib.request.Request(
        API,
        data=data,
        headers={"Auth-Key": key}
    )

    with urllib.request.urlopen(request, timeout=30) as response:
        result = json.loads(response.read())

    if result.get("query_status") != "ok":
        raise SystemExit("MalwareBazaar API returned an unsuccessful status.")

    records = result.get("data", [])
    hashes = {}

    for item in records:
        sha256 = str(item.get("sha256_hash", "")).lower()

        if not re.fullmatch(r"[a-f0-9]{64}", sha256):
            continue

        hashes[sha256] = {
            "signature": item.get("signature") or None,
            "first_seen": item.get("first_seen") or None,
            "file_type": item.get("file_type") or None,
            "tags": item.get("tags") if isinstance(item.get("tags"), list) else []
        }

    if not hashes:
        raise SystemExit("No valid SHA-256 indicators received. Database unchanged.")

    payload = {
        "version": "1.1.0",
        "updated": datetime.now(timezone.utc).isoformat(),
        "source": "MalwareBazaar (abuse.ch)",
        "hashes": hashes
    }

    output = (
        "/* SECURITY Pi - MalwareBazaar threat indicators */\n"
        '"use strict";\n'
        "window.SECURITY_PI_THREAT_DB = Object.freeze("
        + json.dumps(payload, ensure_ascii=True, separators=(",", ":"))
        + ");\n"
    )

    OUTPUT.write_text(output, encoding="utf-8")
    print("Database updated successfully.")
    print("Valid SHA-256 indicators:", len(hashes))
    print("Output:", OUTPUT)

if __name__ == "__main__":
    main()
