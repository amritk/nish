"""A reference for specs/rfc3986-json-format-uri.md, written from RFC 3986 Appendix A.

    python3 -I rfc3986-json-format-uri.ref.py uri '"http://www.ietf.org/rfc/rfc2396.txt"'
    python3 -I rfc3986-json-format-uri.ref.py uri-reference '"../g"'

The text is a JSON string. It prints whether the text is the grammar's `URI` or
`URI-reference` rule: one regular expression for each ABNF rule, joined as the
ABNF joins them. It stops with an error if Python's own `ipaddress` disagrees
about a bracketed IPv6 address, or if `urllib.parse` splits an accepted text at
another scheme, authority, path, query or fragment. It uses the standard library
only and shares no code with std/json-format.ts.
"""

import ipaddress
import json
import re
import sys
import urllib.parse

UNRESERVED = r"[A-Za-z0-9\-._~]"
SUB_DELIMS = r"[!$&'()*+,;=]"
PCT_ENCODED = r"%[0-9A-Fa-f]{2}"
PCHAR = f"(?:{UNRESERVED}|{PCT_ENCODED}|{SUB_DELIMS}|[:@])"

DEC_OCTET = r"(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]|[0-9])"
IPV4 = rf"{DEC_OCTET}\.{DEC_OCTET}\.{DEC_OCTET}\.{DEC_OCTET}"
H16 = r"[0-9A-Fa-f]{1,4}"
LS32 = f"(?:{H16}:{H16}|{IPV4})"
IPV6 = "(?:" + "|".join([
    f"(?:{H16}:){{6}}{LS32}",
    f"::(?:{H16}:){{5}}{LS32}",
    f"(?:{H16})?::(?:{H16}:){{4}}{LS32}",
    f"(?:(?:{H16}:){{0,1}}{H16})?::(?:{H16}:){{3}}{LS32}",
    f"(?:(?:{H16}:){{0,2}}{H16})?::(?:{H16}:){{2}}{LS32}",
    f"(?:(?:{H16}:){{0,3}}{H16})?::{H16}:{LS32}",
    f"(?:(?:{H16}:){{0,4}}{H16})?::{LS32}",
    f"(?:(?:{H16}:){{0,5}}{H16})?::{H16}",
    f"(?:(?:{H16}:){{0,6}}{H16})?::",
]) + ")"
# ABNF's quoted strings are case-insensitive, so "v" is either case.
IPVFUTURE = f"[vV][0-9A-Fa-f]+\\.(?:{UNRESERVED}|{SUB_DELIMS}|:)+"
IP_LITERAL = rf"\[(?:{IPV6}|{IPVFUTURE})\]"
REG_NAME = f"(?:{UNRESERVED}|{PCT_ENCODED}|{SUB_DELIMS})*"
HOST = f"(?:{IP_LITERAL}|{IPV4}|{REG_NAME})"
USERINFO = f"(?:{UNRESERVED}|{PCT_ENCODED}|{SUB_DELIMS}|:)*"
AUTHORITY = f"(?:{USERINFO}@)?{HOST}(?::[0-9]*)?"

SEGMENT = f"{PCHAR}*"
SEGMENT_NZ = f"{PCHAR}+"
SEGMENT_NZ_NC = f"(?:{UNRESERVED}|{PCT_ENCODED}|{SUB_DELIMS}|@)+"
PATH_ABEMPTY = f"(?:/{SEGMENT})*"
PATH_ABSOLUTE = f"/(?:{SEGMENT_NZ}(?:/{SEGMENT})*)?"
PATH_NOSCHEME = f"{SEGMENT_NZ_NC}(?:/{SEGMENT})*"
PATH_ROOTLESS = f"{SEGMENT_NZ}(?:/{SEGMENT})*"

QUERY = f"(?:{PCHAR}|[/?])*"
FRAGMENT = f"(?:{PCHAR}|[/?])*"
TAIL = rf"(?:\?{QUERY})?(?:#{FRAGMENT})?"
SCHEME = r"[A-Za-z][A-Za-z0-9+\-.]*"
HIER_PART = f"(?://{AUTHORITY}{PATH_ABEMPTY}|{PATH_ABSOLUTE}|{PATH_ROOTLESS}|)"
RELATIVE_PART = f"(?://{AUTHORITY}{PATH_ABEMPTY}|{PATH_ABSOLUTE}|{PATH_NOSCHEME}|)"
URI = f"{SCHEME}:{HIER_PART}{TAIL}"
RELATIVE_REF = f"{RELATIVE_PART}{TAIL}"
RULES = {
    "uri": URI,
    "uri-reference": f"(?:{URI}|{RELATIVE_REF})",
}
# The regular expression of Appendix B, which splits any reference.
SPLIT = re.compile(r"(([^:/?#]+):)?(//([^/?#]*))?([^?#]*)(\?([^#]*))?(#(.*))?", re.DOTALL)


def check_ipv6(text):
    for literal in re.findall(r"//(?:[^/?#@]*@)?\[([0-9A-Fa-f:.]*)\]", text):
        try:
            ipaddress.IPv6Address(literal)
            known = True
        except ValueError:
            known = False
        if known != bool(re.fullmatch(IPV6, literal)):
            sys.exit(f"ipaddress disagrees about {literal!r}")


def check_split(text):
    parts = SPLIT.fullmatch(text)
    if "[" in (parts[4] or ""):
        return  # urlsplit has bracket rules of its own
    split = urllib.parse.urlsplit(text)
    ours = ((parts[2] or "").lower(), parts[4] or "", parts[5], parts[7] or "", parts[9] or "")
    if tuple(split) != ours:
        sys.exit(f"urllib.parse splits {text!r} as {tuple(split)}")


def main():
    kind, text = sys.argv[1], json.loads(sys.argv[2])
    if kind not in RULES:
        sys.exit(f"unknown kind {kind}")
    accepted = bool(re.fullmatch(RULES[kind], text))
    check_ipv6(text)
    if accepted:
        check_split(text)
    print("true" if accepted else "false")


if __name__ == "__main__":
    main()
