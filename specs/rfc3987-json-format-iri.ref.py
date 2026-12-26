"""A reference for specs/rfc3987-json-format-iri.md, written from RFC 3987 §2.2.

    python3 -I rfc3987-json-format-iri.ref.py iri '"http://r\\u00e9sum\\u00e9.example.org"'
    python3 -I rfc3987-json-format-iri.ref.py iri-reference '"../g"'

The text is a JSON string. It prints whether the text is the grammar's `IRI` or
`IRI-reference` rule: one regular expression for each ABNF rule, joined as the
ABNF joins them. The rules §2.2 takes from RFC 3986 are those of
rfc3986-json-format-uri.ref.py. It stops with an error if an accepted text,
mapped to a URI as §3.1 maps it (UTF-8, then percent-encoding), is not a URI
there, or if a character is in another range than Unicode's own data gives it.
It uses the standard library only and shares no code with std/json-format.ts.
"""

import importlib.util
import json
import pathlib
import re
import sys
import unicodedata

# The upper bound of each range is as §2.2 prints it.
UCSCHAR = "".join(
    f"{chr(low)}-{chr(high)}"
    for low, high in [(0xA0, 0xD7FF), (0xF900, 0xFDCF), (0xFDF0, 0xFFEF)]
    + [(plane << 16, (plane << 16) + 0xFFFD) for plane in range(1, 14)]
    + [(0xE1000, 0xEFFFD)]
)
IPRIVATE = "\ue000-\uf8ff\U000f0000-\U000ffffd\U00100000-\U0010fffd"



def load_uri():
    """specs/rfc3986-json-format-uri.ref.py, whose name is not an importable one."""
    path = pathlib.Path(__file__).resolve().parent / "rfc3986-json-format-uri.ref.py"
    spec = importlib.util.spec_from_file_location("uri_ref", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


sys.dont_write_bytecode = True  # leave no __pycache__ in specs/
uri = load_uri()

IUNRESERVED = f"[A-Za-z0-9\\-._~{UCSCHAR}]"
IPCHAR = f"(?:{IUNRESERVED}|{uri.PCT_ENCODED}|{uri.SUB_DELIMS}|[:@])"
IREG_NAME = f"(?:{IUNRESERVED}|{uri.PCT_ENCODED}|{uri.SUB_DELIMS})*"
IHOST = f"(?:{uri.IP_LITERAL}|{uri.IPV4}|{IREG_NAME})"
IUSERINFO = f"(?:{IUNRESERVED}|{uri.PCT_ENCODED}|{uri.SUB_DELIMS}|:)*"
IAUTHORITY = f"(?:{IUSERINFO}@)?{IHOST}(?::[0-9]*)?"
ISEGMENT_NZ_NC = f"(?:{IUNRESERVED}|{uri.PCT_ENCODED}|{uri.SUB_DELIMS}|@)+"
IPATH_ABEMPTY = f"(?:/{IPCHAR}*)*"
IPATH_ABSOLUTE = f"/(?:{IPCHAR}+{IPATH_ABEMPTY})?"
IPATH_NOSCHEME = f"{ISEGMENT_NZ_NC}{IPATH_ABEMPTY}"
IPATH_ROOTLESS = f"{IPCHAR}+{IPATH_ABEMPTY}"
IQUERY = f"(?:{IPCHAR}|[/?{IPRIVATE}])*"
IFRAGMENT = f"(?:{IPCHAR}|[/?])*"
TAIL = rf"(?:\?{IQUERY})?(?:#{IFRAGMENT})?"
IHIER_PART = f"(?://{IAUTHORITY}{IPATH_ABEMPTY}|{IPATH_ABSOLUTE}|{IPATH_ROOTLESS}|)"
IRELATIVE_PART = f"(?://{IAUTHORITY}{IPATH_ABEMPTY}|{IPATH_ABSOLUTE}|{IPATH_NOSCHEME}|)"
IRI = f"{uri.SCHEME}:{IHIER_PART}{TAIL}"
RULES = {
    "iri": IRI,
    "iri-reference": f"(?:{IRI}|{IRELATIVE_PART}{TAIL})",
}


def check_ranges(text):
    """Each character past ASCII is in the range Unicode's own data gives it."""
    for c in text:
        code = ord(c)
        if code < 0x80:
            continue
        category = unicodedata.category(c)
        private = category == "Co"
        noncharacter = code & 0xFFFE == 0xFFFE or 0xFDD0 <= code <= 0xFDEF
        special = 0xFFF0 <= code <= 0xFFFD or 0xE0000 <= code <= 0xE0FFF
        other = code >= 0xA0 and not (private or category == "Cs" or noncharacter or special)
        if [private, other] != [bool(re.match(f"[{r}]", c)) for r in (IPRIVATE, UCSCHAR)]:
            sys.exit(f"Unicode disagrees about U+{code:04X}")


def to_uri(text):
    return "".join(
        c if ord(c) < 0x80 else "".join(f"%{b:02X}" for b in c.encode("utf-8"))
        for c in text
    )


def main():
    kind, text = sys.argv[1], json.loads(sys.argv[2])
    if kind not in RULES:
        sys.exit(f"unknown kind {kind}")
    accepted = bool(re.fullmatch(RULES[kind], text))
    check_ranges(text)
    if accepted and not re.fullmatch(uri.RULES[kind.replace("iri", "uri")], to_uri(text)):
        sys.exit(f"{to_uri(text)!r}, the URI of {text!r}, is no URI")
    print("true" if accepted else "false")


if __name__ == "__main__":
    main()
