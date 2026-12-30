"""A reference for specs/rfc1123-json-format-hostname.md, written from RFC 1123 §2.1.

    python3 -I rfc1123-json-format-hostname.ref.py hostname '"3com.example"'

The text is a JSON string. It prints whether the text is a host name of the
spec's profile: the syntax of RFC 1123 §2.1, at most 253 characters, a last
label that is not all digits, no label that IDNA reserves other than an `xn--`
one. It uses the standard library only
and shares no code with std/json-format.ts.
"""

import json
import re
import sys

LET_DIG = "[A-Za-z0-9]"
LABEL = re.compile(f"{LET_DIG}(?:[A-Za-z0-9-]*{LET_DIG})?")


def is_label(label):
    if len(label) > 63 or not LABEL.fullmatch(label):
        return False
    if label[2:4] != "--":
        return True
    # A reserved label: `xn--`, then Punycode with two characters or more after
    # its last hyphen.
    return label[:2].lower() == "xn" and len(label.rpartition("-")[2]) >= 2


def is_hostname(text):
    labels = text.split(".")
    if len(text) > 253 or not all(is_label(label) for label in labels):
        return False
    return re.search("[^0-9]", labels[-1]) is not None


def main():
    kind, text = sys.argv[1], json.loads(sys.argv[2])
    if kind != "hostname":
        sys.exit(f"unknown kind {kind}")
    print("true" if is_hostname(text) else "false")


main()
