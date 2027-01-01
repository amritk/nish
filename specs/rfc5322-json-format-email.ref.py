"""A reference for specs/rfc5322-json-format-email.md, written from RFC 5322 §3.4.1.

    python3 -I rfc5322-json-format-email.ref.py email '"joe@example.com"'

The text is a JSON string. It prints whether the text is the `addr-spec` rule
of the grammar, with no comment, folding white space or obsolete form, and is
also inside the narrower profile the spec states. It stops with an error if
Python's `email.headerregistry` does not read an accepted text as the same
local part and domain. It uses the standard library only and shares no code
with std/json-format.ts.
"""

import email.errors
import email.headerregistry
import ipaddress
import json
import re
import sys

ATEXT = r"[A-Za-z0-9!#$%&'*+\-/=?^_`{|}~]"
DOT_ATOM_TEXT = rf"{ATEXT}+(?:\.{ATEXT}+)*"
# The space is the FWS that may stand around a qcontent.
QCONTENT = r"[ \x21\x23-\x5b\x5d-\x7e]|\\[\x20-\x7e]"
QUOTED_STRING = f'"(?:{QCONTENT})*"'
DOMAIN_LITERAL = r"\[[\x21-\x5a\x5e-\x7e]*\]"
ADDR_SPEC = re.compile(f"({DOT_ATOM_TEXT}|{QUOTED_STRING})@({DOT_ATOM_TEXT}|{DOMAIN_LITERAL})")
LDH_LABEL = re.compile("(?!-)[A-Za-z0-9-]{1,63}(?<!-)")
TAGGED = re.compile("[A-Za-z0-9-]*[A-Za-z0-9]:.+")


def reads(address_class, text):
    try:
        address_class(text)
    except ValueError:
        return False
    return "%" not in text


def in_profile(local, domain):
    """What the spec's "The Mailbox Profile" section keeps of the grammar."""
    if len(local) > 64 or len(domain) > 255:
        return False
    if domain.startswith("["):
        inner = domain[1:-1]
        if inner[:5].lower() == "ipv6:":
            return reads(ipaddress.IPv6Address, inner[5:])
        return reads(ipaddress.IPv4Address, inner) or bool(TAGGED.fullmatch(inner))
    if len(domain) > 253:
        return False
    for label in domain.split("."):
        if not LDH_LABEL.fullmatch(label):
            return False
        if label[:4].lower() == "xn--" and not re.fullmatch("....(?:.*-)?[^-]{2,}", label):
            return False
    return True


def is_addr_spec(text):
    match = ADDR_SPEC.fullmatch(text)
    if not match or not in_profile(*match.groups()):
        return False
    local, domain = match.groups()
    if local.startswith('"'):
        local = re.sub(r"\\(.)", r"\1", local[1:-1])
    try:
        address = email.headerregistry.Address(addr_spec=text)
    except (ValueError, email.errors.MessageError) as error:
        # It decodes an RFC 2047 encoded word, such as `=?utf-8?q?a?=`, in an atom.
        sys.exit(f"email.headerregistry does not read {text!r}: {error!r}")
    if (address.username, address.domain) != (local, domain):
        sys.exit(f"email.headerregistry reads {text!r} as {address!r}")
    return True


def main():
    kind, text = sys.argv[1], json.loads(sys.argv[2])
    if kind != "email":
        sys.exit(f"unknown kind {kind}")
    print("true" if is_addr_spec(text) else "false")


main()
