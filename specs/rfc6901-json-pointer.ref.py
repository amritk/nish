"""A reference for specs/rfc6901-json-pointer.md, written from RFC 6901.

    python3 -I rfc6901-json-pointer.ref.py pointer STRING
    python3 -I rfc6901-json-pointer.ref.py escape STRING

STRING is a JSON string, quotes included, as the row's Call writes it.
`pointer` prints true when it is a json-pointer by the ABNF of RFC 6901
Section 3, and false when it is not. `escape` prints it written as a
reference token (Section 3), after checking that Section 4's decoding, "~1"
to "/" and then "~0" to "~", gives it back.

It uses the standard library only and shares no code with
std/json-pointer.ts, which scans bytes and has no regular expression.
"""

import json
import re
import sys

UNESCAPED = r"[\x00-\x2e\x30-\x7d\x7f-\U0010ffff]"
ESCAPED = r"~[01]"
REFERENCE_TOKEN = f"(?:{UNESCAPED}|{ESCAPED})*"
JSON_POINTER = re.compile(f"(?:/{REFERENCE_TOKEN})*")


def escape(token):
    written = token.replace("~", "~0").replace("/", "~1")
    assert re.fullmatch(REFERENCE_TOKEN, written)
    assert written.replace("~1", "/").replace("~0", "~") == token
    return written


def main():
    kind, text = sys.argv[1], json.loads(sys.argv[2])
    if kind == "pointer":
        print("true" if JSON_POINTER.fullmatch(text) else "false")
    elif kind == "escape":
        print(escape(text))
    else:
        sys.exit(f"unknown kind {kind}")


main()
