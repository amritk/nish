"""A reference for specs/rfc6570-json-format-uri-template.md, from RFC 6570 §2.

    python3 -I rfc6570-json-format-uri-template.ref.py uri-template '"/mapper{?address*}"'

The text is a JSON string. It prints whether the text is the grammar's
`URI-Template` rule: one regular expression for each ABNF rule, joined as the
ABNF joins them. A second reading, which cuts the text at its braces and splits
each expression at its commas, must agree, or it stops with an error. It uses the
standard library only and shares no code with std/json-format.ts.
"""

import json
import re
import sys

UCSCHAR = "".join(
    f"{chr(low)}-{chr(high)}"
    for low, high in [(0xA0, 0xD7FF), (0xF900, 0xFDCF), (0xFDF0, 0xFFEF)]
    + [(plane << 16, (plane << 16) + 0xFFFD) for plane in range(1, 14)]
    + [(0xE1000, 0xEFFFD)]
)
IPRIVATE = "\ue000-\uf8ff\U000f0000-\U000ffffd\U00100000-\U0010fffd"
PCT_ENCODED = "%[0-9A-Fa-f]{2}"
LITERALS = (
    r"(?:[\x21\x23\x24\x26\x28-\x3b\x3d\x3f-\x5b\x5d\x5f\x61-\x7a\x7e"
    + f"{UCSCHAR}{IPRIVATE}]|{PCT_ENCODED})"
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
    if inside[:1] and inside[0] in "+#./;?&=,!@|":
        inside = inside[1:]
    for spec in inside.split(","):
        name, colon, length = spec.partition(":")
        if colon:
            if not (re.fullmatch("[0-9]{1,4}", length) and length[0] != "0"):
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
    if accepted != by_splitting(text):
        sys.exit(f"the two readings disagree about {text!r}")
    print("true" if accepted else "false")


main()
