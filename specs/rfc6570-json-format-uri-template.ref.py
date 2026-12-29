"""A reference for specs/rfc6570-json-format-uri-template.md, from RFC 6570 §2.

    python3 -I rfc6570-json-format-uri-template.ref.py uri-template '"/mapper{?address*}"'

The text is a JSON string. It prints whether the text is the grammar's
`URI-Template` rule: one regular expression for each ABNF rule, joined as the
ABNF joins them. A second reading, which cuts the text at its braces and splits
each expression at its commas, must agree, and so must Unicode's own data about
the range of each character, or it stops with an error. It uses the
standard library only and shares no code with std/json-format.ts.
"""

import importlib.util
import json
import pathlib
import re
import sys


def load_iri():
    """specs/rfc3987-json-format-iri.ref.py, whose name is not an importable one."""
    path = pathlib.Path(__file__).resolve().parent / "rfc3987-json-format-iri.ref.py"
    spec = importlib.util.spec_from_file_location("iri_ref", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


# §1.5 takes `ucschar` and `iprivate` from RFC 3987, and `pct-encoded` from RFC 3986.
sys.dont_write_bytecode = True  # leave no __pycache__ in specs/
iri = load_iri()
PCT_ENCODED = iri.uri.PCT_ENCODED
# §2.1 as erratum 6937 (Verified) corrects it: %x26-3B, which holds the apostrophe.
LITERALS = (
    r"(?:[\x21\x23\x24\x26-\x3b\x3d\x3f-\x5b\x5d\x5f\x61-\x7a\x7e"
    + f"{iri.UCSCHAR}{iri.IPRIVATE}]|{PCT_ENCODED})"
)
VARCHAR = f"(?:[A-Za-z0-9_]|{PCT_ENCODED})"
VARNAME = rf"{VARCHAR}(?:\.?{VARCHAR})*"
MODIFIER = r"(?::[1-9][0-9]{0,3}|\*)"
VARSPEC = f"{VARNAME}{MODIFIER}?"
OPERATOR = "[+#./;?&=,!@|]"
EXPRESSION = rf"\{{{OPERATOR}?{VARSPEC}(?:,{VARSPEC})*\}}"
TEMPLATE = re.compile(f"(?:{LITERALS}|{EXPRESSION})*")


def is_expression(inside):
    """The text between two braces, read by splitting."""
    if inside and inside[0] in "+#./;?&=,!@|":
        inside = inside[1:]
    for spec in inside.split(","):
        name, colon, length = spec.partition(":")
        if colon:
            if not re.fullmatch("[1-9][0-9]{0,3}", length):
                return False
        elif name.endswith("*"):
            name = name[:-1]
        if not all(re.fullmatch(f"{VARCHAR}+", part) for part in name.split(".")):
            return False
    return True


def by_splitting(text):
    first, *rest = text.split("{")
    if not re.fullmatch(f"{LITERALS}*", first):
        return False
    for piece in rest:
        inside, brace, after = piece.partition("}")
        if not (brace and is_expression(inside) and re.fullmatch(f"{LITERALS}*", after)):
            return False
    return True


def main():
    kind, text = sys.argv[1], json.loads(sys.argv[2])
    if kind != "uri-template":
        sys.exit(f"unknown kind {kind}")
    accepted = bool(TEMPLATE.fullmatch(text))
    iri.check_ranges(text)
    if accepted != by_splitting(text):
        sys.exit(f"the two readings disagree about {text!r}")
    print("true" if accepted else "false")


if __name__ == "__main__":
    main()
