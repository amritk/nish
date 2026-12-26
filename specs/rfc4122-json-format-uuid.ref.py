"""A reference for specs/rfc4122-json-format-uuid.md, written from RFC 4122 §3.

    python3 -I rfc4122-json-format-uuid.ref.py uuid '"f81d4fae-7dec-11d0-a765-00a0c91e6bf6"'

The text is a JSON string. It prints whether the text is the `UUID` rule of the
grammar, and stops with an error if Python's own `uuid` module reads an accepted
text as any other UUID. It uses the standard library only and shares no code
with std/json-format.ts.
"""

import json
import re
import sys
import uuid

HEX_OCTET = "[0-9a-fA-F][0-9a-fA-F]"
TIME_LOW = f"(?:{HEX_OCTET}){{4}}"
TIME_MID = f"(?:{HEX_OCTET}){{2}}"
TIME_HIGH_AND_VERSION = f"(?:{HEX_OCTET}){{2}}"
CLOCK_SEQ_AND_RESERVED = HEX_OCTET
CLOCK_SEQ_LOW = HEX_OCTET
NODE = f"(?:{HEX_OCTET}){{6}}"
UUID = re.compile(
    f"{TIME_LOW}-{TIME_MID}-{TIME_HIGH_AND_VERSION}-{CLOCK_SEQ_AND_RESERVED}{CLOCK_SEQ_LOW}-{NODE}"
)


def is_uuid(text):
    if not UUID.fullmatch(text):
        return False
    if str(uuid.UUID(text)) != text.lower():
        sys.exit(f"uuid.UUID reads {text!r} as another UUID")
    return True


def main():
    kind, text = sys.argv[1], json.loads(sys.argv[2])
    if kind != "uuid":
        sys.exit(f"unknown kind {kind}")
    print("true" if is_uuid(text) else "false")


main()
