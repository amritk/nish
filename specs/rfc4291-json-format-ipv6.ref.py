"""A reference for specs/rfc4291-json-format-ipv6.md, written from RFC 4291 §2.2.

    python3 -I rfc4291-json-format-ipv6.ref.py ipv6 '"2001:DB8::8:800:200C:417A"'

The text is a JSON string. It prints whether the text is one of the three text
forms of an IPv6 address, and stops with an error if Python's own `ipaddress`
module answers otherwise. A zone (`%eth0`), which that module reads, is the one
exception: RFC 4291 has none. It uses the standard library only and shares no
code with std/json-format.ts.
"""

import ipaddress
import json
import re
import sys

FIELD = re.compile("[0-9A-Fa-f]{1,4}")
DEC = "(?:0|[1-9][0-9]{0,2})"
QUAD = re.compile(rf"{DEC}\.{DEC}\.{DEC}\.{DEC}")


def fields(text, may_end_in_quad):
    """How many 16-bit fields `text` spells, or None when it is not a list of them."""
    if text == "":
        return 0
    parts = text.split(":")
    count = len(parts)
    if may_end_in_quad and QUAD.fullmatch(parts[-1]):
        if any(int(byte) > 255 for byte in parts.pop().split(".")):
            return None
        count += 1
    return count if all(FIELD.fullmatch(part) for part in parts) else None


def is_ipv6(text):
    sides = text.split("::")
    if len(sides) == 1:
        return fields(text, True) == 8
    if len(sides) != 2:
        return False
    left, right = fields(sides[0], False), fields(sides[1], True)
    return left is not None and right is not None and left + right <= 7


def python_reads(text):
    try:
        ipaddress.IPv6Address(text)
    except ValueError:
        return False
    return True


def main():
    kind, text = sys.argv[1], json.loads(sys.argv[2])
    if kind != "ipv6":
        sys.exit(f"unknown kind {kind}")
    answer = is_ipv6(text)
    if answer != python_reads(text) and "%" not in text:
        sys.exit(f"ipaddress.IPv6Address disagrees about {text!r}")
    print("true" if answer else "false")


main()
