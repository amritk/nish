"""A reference for specs/rfc5321-json-format-email.md, written from RFC 5321 §4.1.2 and §4.1.3.

    python3 -I rfc5321-json-format-email.ref.py email '"joe@example.com"'

The text is a JSON string. It prints whether the text is the `Mailbox` rule of
the grammar within the length limits of §4.5.3.1, narrowed as the spec's
"Narrower Than the Grammar" section says. `ipaddress` judges the address
literals. It uses the standard library only and shares no code with
std/json-format.ts.
"""

import ipaddress
import json
import re
import sys

ATEXT = r"[A-Za-z0-9!#$%&'*+\-/=?^_`{|}~]"
ATOM = f"{ATEXT}+"
DOT_STRING = rf"{ATOM}(?:\.{ATOM})*"
QTEXT_SMTP = r"[\x20-\x21\x23-\x5b\x5d-\x7e]"
QUOTED_PAIR_SMTP = r"\\[\x20-\x7e]"
QUOTED_STRING = f'"(?:{QTEXT_SMTP}|{QUOTED_PAIR_SMTP})*"'
MAILBOX = re.compile(f"({DOT_STRING}|{QUOTED_STRING})@(.*)", re.DOTALL)
SUB_DOMAIN = re.compile("[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?")
GENERAL_ADDRESS_LITERAL = re.compile(r"[A-Za-z0-9-]*[A-Za-z0-9]:[\x21-\x5a\x5e-\x7e]+")


def reads(address_class, text):
    try:
        address_class(text)
    except ValueError:
        return False
    return "%" not in text


def is_sub_domain(label):
    if len(label) > 63 or not SUB_DOMAIN.fullmatch(label):
        return False
    if label[2:4] != "--":
        return True
    return label[:2].lower() == "xn" and len(label.rpartition("-")[2]) >= 2


def is_domain(text):
    return len(text) <= 253 and all(is_sub_domain(label) for label in text.split("."))


def is_address_literal(inner):
    tag, colon, rest = inner.partition(":")
    if colon and tag.lower() == "ipv6":
        return reads(ipaddress.IPv6Address, rest)
    return reads(ipaddress.IPv4Address, inner) or bool(GENERAL_ADDRESS_LITERAL.fullmatch(inner))


def is_mailbox(text):
    match = MAILBOX.fullmatch(text)
    if not match:
        return False
    local, domain = match.groups()
    if len(local) > 64 or len(domain) > 255:
        return False
    if domain.startswith("[") and domain.endswith("]"):
        return is_address_literal(domain[1:-1])
    return is_domain(domain)


def main():
    kind, text = sys.argv[1], json.loads(sys.argv[2])
    if kind != "email":
        sys.exit(f"unknown kind {kind}")
    print("true" if is_mailbox(text) else "false")


main()
