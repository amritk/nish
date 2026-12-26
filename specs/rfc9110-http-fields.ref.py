"""A reference for specs/rfc9110-http-fields.md, written from RFC 9110.

    python3 -I rfc9110-http-fields.ref.py date SECONDS
    python3 -I rfc9110-http-fields.ref.py printed SECONDS
    python3 -I rfc9110-http-fields.ref.py name HEX
    python3 -I rfc9110-http-fields.ref.py value HEX

`date` prints, in hex, the IMF-fixdate of SECONDS since 1970, which
email.utils.formatdate writes and the ABNF of Section 5.6.7 must match.
`printed` prints, in hex, the IMF-fixdate Section 5.6.7 gives as its example,
read from rfcs/rfc9110.txt, after checking that it names SECONDS.
`name` prints true when the octets HEX spells are a field-name (Section 5.1)
with no uppercase letter, and `value` when they are a field-value (Section
5.5). Both print false otherwise.

It uses the standard library only and shares no code with
std/net/http-fields.ts, which compares octets and does its own calendar.
"""

import calendar
import email.utils
import pathlib
import re
import sys

DAY_NAME = "(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)"
MONTH = "(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)"
IMF_FIXDATE = re.compile(
    f"{DAY_NAME}, [0-9]{{2}} {MONTH} [0-9]{{4}} [0-9]{{2}}:[0-9]{{2}}:[0-9]{{2}} GMT"
)

TOKEN = re.compile(rb"[!#$%&'*+\-.^_`|~0-9A-Za-z]+")

FIELD_VCHAR = rb"[\x21-\x7e\x80-\xff]"
FIELD_CONTENT = rb"%b(?:[ \t\x21-\x7e\x80-\xff]*%b)?" % (FIELD_VCHAR, FIELD_VCHAR)
FIELD_VALUE = re.compile(rb"(?:%b)?" % FIELD_CONTENT)


def date(seconds):
    written = email.utils.formatdate(int(seconds), usegmt=True)
    assert IMF_FIXDATE.fullmatch(written)
    return written.encode("ascii").hex()


def printed(seconds):
    rfc = pathlib.Path(__file__).parent.parent / "rfcs" / "rfc9110.txt"
    example = re.search(r"(\S.*?) +; IMF-fixdate\n", rfc.read_text("utf-8")).group(1)
    assert IMF_FIXDATE.fullmatch(example)
    assert calendar.timegm(email.utils.parsedate(example)) == int(seconds)
    return example.encode("ascii").hex()


def name(octets):
    held = bytes.fromhex(octets)
    return bool(TOKEN.fullmatch(held)) and held == held.lower()


def value(octets):
    return bool(FIELD_VALUE.fullmatch(bytes.fromhex(octets)))


MODES = {"date": date, "printed": printed, "name": name, "value": value}
answer = MODES[sys.argv[1]](sys.argv[2])
print(answer if isinstance(answer, str) else str(answer).lower())
