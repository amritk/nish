"""A reference for specs/rfc7515-base64url.md, written from RFC 7515.

    python3 -I rfc7515-base64url.ref.py encode HEX
    python3 -I rfc7515-base64url.ref.py decode TEXT

encode prints the base64url text of the bytes HEX spells. decode prints the
bytes TEXT spells, as hex, or null when TEXT is refused.

encode and decode follow the two C# functions of RFC 7515 Appendix C step by
step. The Appendix C decoder hands its text to a standard base64 decoder, and
so takes a "+", a "/" or padding that Section 2 leaves out of the encoding:
refused() looks for those first. It also looks for pad bits that are not zero,
by RFC 4648 Section 3.5.

It uses the standard library only and shares no code with
std/crypto/base64url.ts, which works on bits and calls no base64 decoder.
"""

import base64
import re
import sys


def encode(octets):
    s = base64.b64encode(octets).decode("ascii")
    s = s.split("=")[0]
    s = s.replace("+", "-")
    return s.replace("/", "_")


def decode(text):
    s = text.replace("-", "+")
    s = s.replace("_", "/")
    s += {0: "", 2: "==", 3: "="}[len(s) % 4]
    return base64.b64decode(s, validate=True)


def refused(text):
    if re.fullmatch(r"[A-Za-z0-9_-]*", text) is None or len(text) % 4 == 1:
        return True
    return encode(decode(text)) != text


def main():
    verb, value = sys.argv[1:]
    if verb == "encode":
        print(encode(bytes.fromhex(value)))
    elif verb == "decode":
        print("null" if refused(value) else decode(value).hex())
    else:
        sys.exit("unknown verb: " + verb)


main()
