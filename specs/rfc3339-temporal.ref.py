"""A reference reader for specs/rfc3339-temporal.md.

Reads one string by the grammar of RFC 3339 Section 5.6 and the limits of
Section 5.7, and prints what nish/temporal's Plain reader for KIND should
read back from it, or null when the grammar refuses it:

    python3 -I rfc3339-temporal.ref.py date|time|datetime TEXT

It uses the standard library only and shares no code with nish/temporal,
but it is not an independent reading of RFC 3339: it restates the choices
of nish/temporal's Plain profile. Two choices are Temporal's, not RFC 3339's, and are made here on purpose:
a Plain value names no instant, so a time-offset of "Z" (a UTC instant) is
refused and a numeric offset is read past, and a Plain time has no second
60, so a leap second reads as second 59. As the module does, it reads a
full-date alone as a date-time at midnight.
"""

import re
import sys

FULL_DATE = r"(?P<y>[0-9]{4})-(?P<mo>[0-9]{2})-(?P<d>[0-9]{2})"
PARTIAL_TIME = r"(?P<h>[0-9]{2}):(?P<mi>[0-9]{2}):(?P<s>[0-9]{2})(?:\.(?P<f>[0-9]+))?"
TIME_OFFSET = r"(?P<z>[Zz])|(?P<num>[+-](?P<oh>[0-9]{2}):(?P<om>[0-9]{2}))"
FULL_TIME = PARTIAL_TIME + "(?:" + TIME_OFFSET + ")"
# Section 5.6: "T" or "t", or a space, which its second NOTE allows.
DATE_TIME = FULL_DATE + "[Tt ]" + FULL_TIME

# Section 5.7's table: the most days each month has, February in a leap year.
MDAY_MAX = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]


def leap(year):
    """Appendix C's leap year rule."""
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)


def date_ok(m):
    """Section 5.6's month range and Section 5.7's day limit."""
    y, mo, d = int(m["y"]), int(m["mo"]), int(m["d"])
    if not 1 <= mo <= 12:
        return False
    most = 28 if mo == 2 and not leap(y) else MDAY_MAX[mo - 1]
    return 1 <= d <= most


def time_ok(m):
    """Section 5.6's hour, minute and second ranges, and the offset's."""
    if int(m["h"]) > 23 or int(m["mi"]) > 59 or int(m["s"]) > 60:
        return False
    if m.groupdict().get("num"):
        return int(m["oh"]) <= 23 and int(m["om"]) <= 59
    return True


def date_text(m):
    return m["y"] + "-" + m["mo"] + "-" + m["d"]


def time_text(m):
    second = min(int(m["s"]), 59)
    text = m["h"] + ":" + m["mi"] + ":" + f"{second:02d}"
    frac = (m["f"] or "").rstrip("0")
    return text + ("." + frac if frac else "")


def read(kind, text):
    """The projected value for KIND, or None when it is refused."""
    whole = re.fullmatch(DATE_TIME, text)
    if whole is not None:
        if not date_ok(whole) or not time_ok(whole) or whole["z"]:
            return None
        if kind == "date":
            return date_text(whole)
        if kind == "time":
            return time_text(whole)
        return date_text(whole) + "T" + time_text(whole)
    if kind in ("date", "datetime"):
        m = re.fullmatch(FULL_DATE, text)
        if m is None or not date_ok(m):
            return None
        return date_text(m) + ("" if kind == "date" else "T00:00:00")
    if kind == "time":
        m = re.fullmatch(PARTIAL_TIME, text) or re.fullmatch(FULL_TIME, text)
        if m is None or not time_ok(m) or m.groupdict().get("z"):
            return None
        return time_text(m)


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in ("date", "time", "datetime"):
        sys.exit("usage: rfc3339-temporal.ref.py date|time|datetime TEXT")
    value = read(sys.argv[1], sys.argv[2])
    print("null" if value is None else value)


main()
