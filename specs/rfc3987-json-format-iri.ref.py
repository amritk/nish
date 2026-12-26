"""A reference for specs/rfc3987-json-format-iri.md, written from RFC 3987 §2.2.

    python3 -I rfc3987-json-format-iri.ref.py iri '"http://r\\u00e9sum\\u00e9.example.org"'
    python3 -I rfc3987-json-format-iri.ref.py iri-reference '"../g"'

The text is a JSON string. It prints whether the text is the grammar's `IRI` or
`IRI-reference` rule: one regular expression for each ABNF rule, joined as the
ABNF joins them. It stops with an error if an accepted text, mapped to a URI as
§3.1 maps it (UTF-8, then percent-encoding), is not a URI of RFC 3986, whose
rules are the same expressions with no `ucschar` and no `iprivate`. It uses the
standard library only and shares no code with std/json-format.ts.
"""

import json
import re
import sys

# The upper bound of each range is as §2.2 prints it.
UCSCHAR = "".join(
    f"{chr(low)}-{chr(high)}"
    for low, high in [(0xA0, 0xD7FF), (0xF900, 0xFDCF), (0xFDF0, 0xFFEF)]
    + [(plane << 16, (plane << 16) + 0xFFFD) for plane in range(1, 14)]
    + [(0xE1000, 0xEFFFD)]
)
IPRIVATE = "\ue000-\uf8ff\U000f0000-\U000ffffd\U00100000-\U0010fffd"

UNRESERVED = r"A-Za-z0-9\-._~"
SUB_DELIMS = r"[!$&'()*+,;=]"
PCT_ENCODED = r"%[0-9A-Fa-f]{2}"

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
IPVFUTURE = f"[vV][0-9A-Fa-f]+\\.(?:[{UNRESERVED}]|{SUB_DELIMS}|:)+"
IP_LITERAL = rf"\[(?:{IPV6}|{IPVFUTURE})\]"
SCHEME = r"[A-Za-z][A-Za-z0-9+\-.]*"


def rules(ucschar, iprivate):
    """The rules of §2.2; with two empty strings, those of RFC 3986."""
    iunreserved = f"[{UNRESERVED}{ucschar}]"
    ipchar = f"(?:{iunreserved}|{PCT_ENCODED}|{SUB_DELIMS}|[:@])"
    ireg_name = f"(?:{iunreserved}|{PCT_ENCODED}|{SUB_DELIMS})*"
    ihost = f"(?:{IP_LITERAL}|{IPV4}|{ireg_name})"
    iuserinfo = f"(?:{iunreserved}|{PCT_ENCODED}|{SUB_DELIMS}|:)*"
    iauthority = f"(?:{iuserinfo}@)?{ihost}(?::[0-9]*)?"
    isegment_nz_nc = f"(?:{iunreserved}|{PCT_ENCODED}|{SUB_DELIMS}|@)+"
    ipath_abempty = f"(?:/{ipchar}*)*"
    ipath_absolute = f"/(?:{ipchar}+{ipath_abempty})?"
    ipath_noscheme = isegment_nz_nc + ipath_abempty
    ipath_rootless = f"{ipchar}+{ipath_abempty}"
    iquery = f"(?:{ipchar}|[/?{iprivate}])*"
    ifragment = f"(?:{ipchar}|[/?])*"
    tail = rf"(?:\?{iquery})?(?:#{ifragment})?"
    ihier_part = f"(?://{iauthority}{ipath_abempty}|{ipath_absolute}|{ipath_rootless}|)"
    irelative_part = f"(?://{iauthority}{ipath_abempty}|{ipath_absolute}|{ipath_noscheme}|)"
    iri = f"{SCHEME}:{ihier_part}{tail}"
    return {
        "iri": re.compile(iri),
        "iri-reference": re.compile(f"(?:{iri}|{irelative_part}{tail})"),
    }


IRI = rules(UCSCHAR, IPRIVATE)
URI = rules("", "")


def to_uri(text):
    return "".join(
        c if ord(c) < 0x80 else "".join(f"%{b:02X}" for b in c.encode("utf-8"))
        for c in text
    )


def main():
    kind, text = sys.argv[1], json.loads(sys.argv[2])
    if kind not in IRI:
        sys.exit(f"unknown kind {kind}")
    accepted = bool(IRI[kind].fullmatch(text))
    if accepted and not URI[kind].fullmatch(to_uri(text)):
        sys.exit(f"{to_uri(text)!r}, the URI of {text!r}, is no URI")
    print("true" if accepted else "false")


main()
