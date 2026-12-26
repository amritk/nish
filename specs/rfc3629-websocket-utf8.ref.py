"""A reference for specs/rfc3629-websocket-utf8.md, written from RFC 3629.

    python3 -I rfc3629-websocket-utf8.ref.py PART...

Each PART is hex, such as e282ac, or a run of it, such as 64x41 for 64 bytes
of 41. The parts are joined, and it prints true when the bytes are UTF-8 by
the ABNF of RFC 3629 Section 4, and false when they are not. Python's own
strict decoder must agree, or it fails.

It uses the standard library only and shares no code with
std/net/websocket.ts, which counts the octets still owed and has no regular
expression.
"""

import re
import sys

UTF8_1 = rb"[\x00-\x7f]"
UTF8_TAIL = rb"[\x80-\xbf]"
UTF8_2 = rb"[\xc2-\xdf]" + UTF8_TAIL
UTF8_3 = (
    rb"\xe0[\xa0-\xbf]" + UTF8_TAIL
    + rb"|[\xe1-\xec]" + UTF8_TAIL + UTF8_TAIL
    + rb"|\xed[\x80-\x9f]" + UTF8_TAIL
    + rb"|[\xee-\xef]" + UTF8_TAIL + UTF8_TAIL
)
UTF8_4 = (
    rb"\xf0[\x90-\xbf]" + UTF8_TAIL + UTF8_TAIL
    + rb"|[\xf1-\xf3]" + UTF8_TAIL + UTF8_TAIL + UTF8_TAIL
    + rb"|\xf4[\x80-\x8f]" + UTF8_TAIL + UTF8_TAIL
)
UTF8_OCTETS = re.compile(rb"(?:" + rb"|".join([UTF8_1, UTF8_2, UTF8_3, UTF8_4]) + rb")*")


def read(part):
    count, x, run = part.partition("x")
    return bytes.fromhex(run) * int(count) if x else bytes.fromhex(part)


def decodes(octets):
    try:
        octets.decode("utf-8", "strict")
    except UnicodeDecodeError:
        return False
    return True


def main():
    octets = b"".join(read(part) for part in sys.argv[1:])
    valid = UTF8_OCTETS.fullmatch(octets) is not None
    assert valid == decodes(octets)
    print("true" if valid else "false")


main()
