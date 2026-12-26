"""A reference for specs/rfc3339-json-format-date-time.md, written from RFC 3339 §5.6 and §5.7.

    python3 -I rfc3339-json-format-date-time.ref.py date-time '"1985-04-12T23:20:50.52Z"'
    python3 -I rfc3339-json-format-date-time.ref.py date '"1985-04-12"'
    python3 -I rfc3339-json-format-date-time.ref.py time '"23:20:50.52Z"'

The text is a JSON string. It prints whether the text is the grammar's
`date-time`, `full-date` or `full-time` rule within the limits of §5.7, and stops
with an error if Python's own `datetime` module disagrees about a date it can
hold (the years 1 to 9999). It uses the standard library only and shares no code
with std/json-format.ts.
"""

import datetime
import json
import re
import sys

FULL_DATE = r"(?P<year>[0-9]{4})-(?P<month>[0-9]{2})-(?P<mday>[0-9]{2})"
PARTIAL_TIME = r"(?P<hour>[0-9]{2}):(?P<minute>[0-9]{2}):(?P<second>[0-9]{2})(?:\.[0-9]+)?"
TIME_OFFSET = r"(?:[Zz]|(?P<sign>[+-])(?P<off_hour>[0-9]{2}):(?P<off_minute>[0-9]{2}))"
FULL_TIME = PARTIAL_TIME + TIME_OFFSET
RULES = {
    "date-time": re.compile(f"{FULL_DATE}[Tt]{FULL_TIME}"),
    "date": re.compile(FULL_DATE),
    "time": re.compile(FULL_TIME),
}

# The table of §5.7, with February's 29 days in a leap year (Appendix C).
MDAY_MAX = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]


def leap(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)


def date_ok(match):
    year, month, mday = (int(match[name]) for name in ("year", "month", "mday"))
    ok = 1 <= month <= 12 and 1 <= mday <= MDAY_MAX[month - 1] + (month == 2 and leap(year))
    if year >= 1:
        try:
            datetime.date(year, month, mday)
            agrees = ok
        except ValueError:
            agrees = not ok
        if not agrees:
            sys.exit(f"datetime.date disagrees about {match[0]!r}")
    return ok


def time_ok(match):
    hour, minute, second = (int(match[name]) for name in ("hour", "minute", "second"))
    if hour > 23 or minute > 59:
        return False
    offset = 0
    if match["sign"]:
        off_hour, off_minute = int(match["off_hour"]), int(match["off_minute"])
        if off_hour > 23 or off_minute > 59:
            return False
        offset = (off_hour * 60 + off_minute) * (-1 if match["sign"] == "-" else 1)
    if second == 60:
        # A leap second is the last of a UTC day, wherever the local clock is.
        return (hour * 60 + minute - offset) % 1440 == 23 * 60 + 59
    return second <= 59


def valid(kind, text):
    match = RULES[kind].fullmatch(text)
    if not match:
        return False
    return (kind == "time" or date_ok(match)) and (kind == "date" or time_ok(match))


def main():
    kind, text = sys.argv[1], json.loads(sys.argv[2])
    if kind not in RULES:
        sys.exit(f"unknown kind {kind}")
    print("true" if valid(kind, text) else "false")


main()
