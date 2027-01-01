"""A reference for specs/rfc2673-json-format-ipv4.md, written from RFC 2673 §3.2.

    python3 -I rfc2673-json-format-ipv4.ref.py ipv4 '"192.168.0.1"'

The text is a JSON string. It prints whether the text is the `dotted-quad` rule
of the grammar with no leading zero in a part, and stops with an error if
Python's own `ipaddress` module answers otherwise. It uses the standard library
only and shares no code with std/json-format.ts.
"""

import ipaddress
import json
import re
import sys

DECBYTE = "[0-9]{1,3}"
DOTTED_QUAD = re.compile(rf"{DECBYTE}\.{DECBYTE}\.{DECBYTE}\.{DECBYTE}")


def is_ipv4(text):
    if not DOTTED_QUAD.fullmatch(text):
        return False
    return all(int(part) <= 255 and str(int(part)) == part for part in text.split("."))


def python_reads(text):
    try:
        ipaddress.IPv4Address(text)
    except ValueError:
        return False
    return True


def main():
    kind, text = sys.argv[1], json.loads(sys.argv[2])
    if kind != "ipv4":
        sys.exit(f"unknown kind {kind}")
    answer = is_ipv4(text)
    if answer != python_reads(text):
        sys.exit(f"ipaddress.IPv4Address disagrees about {text!r}")
    print("true" if answer else "false")


main()
