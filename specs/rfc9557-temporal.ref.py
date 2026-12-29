"""A reference reader for specs/rfc9557-temporal.md.

Reads one string by the grammar of RFC 9557 Section 4.1 and prints what
nish/temporal's zonedDateTimeFromOrNull should read back from it, or null
when this profile refuses it:

    python3 -I rfc9557-temporal.ref.py TEXT

It uses the standard library only (`re`, `datetime` and `zoneinfo`, which
reads the system's Time Zone Database) and shares no code with
nish/temporal, but it is not an independent reading of RFC 9557: where
RFC 9557 leaves a choice to the recipient, it restates the choice of this
profile. Those choices are that a string with no time zone is refused, that
an offset the time zone does not have is refused whether or not the zone is
marked critical, that a calendar other than iso8601 is refused, that a
fraction of more than nine digits is refused, that a leap second reads as
second 59, and that an offset prints to the nearest minute.

It departs from the module in three places, where RFC 9557 decides and the
module does otherwise: a key that starts with an underscore is refused
(Section 3.2), an offset of -00:00 means what "Z" does (Section 2), and an
offset that only rounds to the zone's is inconsistent with it (Section 3.4).
"""

import re
import sys
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

# RFC 3339 Section 5.6, with the lower-case "t" and "z" and the space its NOTEs allow.
DATE_TIME = (
    r"(?P<date>[0-9]{4}-[0-9]{2}-[0-9]{2})[Tt ]"
    r"(?P<hm>[0-9]{2}:[0-9]{2}):(?P<s>[0-5][0-9]|60)(?:\.(?P<f>[0-9]{1,9}))?"
    r"(?P<off>[Zz]|[+-][0-9]{2}:[0-9]{2})"
)
# RFC 9557 Section 4.1, Figure 3.
PART = r"(?!\.{1,2}[/\]])[A-Za-z._][A-Za-z._0-9+-]*"
TIME_ZONE = r"(?:\[!?(?P<zone>" + PART + "(?:/" + PART + r")*|[+-][0-9]{2}:[0-9]{2})\])?"
SUFFIX_TAG = r"\[(!?)([a-z_][a-z_0-9-]*)=([A-Za-z0-9]+(?:-[A-Za-z0-9]+)*)\]"
DATE_TIME_EXT = re.compile(DATE_TIME + TIME_ZONE + "(?P<tags>(?:" + SUFFIX_TAG + ")*)")


def offset_of(text):
    """A time-numoffset as a timedelta."""
    size = timedelta(hours=int(text[1:3]), minutes=int(text[4:6]))
    return -size if text[0] == "-" else size


def tags_ok(tags):
    """Sections 3.2 and 3.3: which suffix tags leave the string readable."""
    calendars = []
    for critical, key, value in re.findall(SUFFIX_TAG, tags):
        if key.startswith("_"):
            return False
        if key == "u-ca":
            calendars.append((critical, value))
        elif critical:
            return False
    if len(calendars) > 1 and any(critical for critical, _ in calendars):
        return False
    return not calendars or calendars[0][1].lower() == "iso8601"


def read(text):
    """The zoned date-time TEXT names, printed, or None when it is refused."""
    m = DATE_TIME_EXT.fullmatch(text)
    if m is None or m["zone"] is None or not tags_ok(m["tags"]):
        return None
    zone = timezone(offset_of(m["zone"])) if m["zone"][0] in "+-" else ZoneInfo(m["zone"])
    # datetime has no year 0: read it as year 400, which has the same calendar
    # and is as far before any zone's first transition, and take the 400 off below.
    shift = 400 if m["date"].startswith("0000") else 0
    date = "0400" + m["date"][4:] if shift else m["date"]
    local = datetime.fromisoformat(f"{date}T{m['hm']}:{min(int(m['s']), 59):02d}")
    exact = m["off"] in ("Z", "z", "-00:00")
    given = timedelta(0) if exact else offset_of(m["off"])
    here = local.replace(tzinfo=timezone(given)).astimezone(zone)
    if not exact and here.utcoffset() != given:
        return None
    if here.year < shift:  # a local year before 0000, which RFC 3339 cannot write
        return None
    out = f"{here.year - shift:04d}" + here.replace(tzinfo=None).isoformat()[4:]
    fraction = (m["f"] or "").rstrip("0")
    size = here.utcoffset()
    minutes = (abs(size) + timedelta(seconds=30)) // timedelta(minutes=1)
    sign = "-" if size < timedelta(0) and minutes else "+"
    offset = f"{sign}{minutes // 60:02d}:{minutes % 60:02d}"
    return out + ("." + fraction if fraction else "") + offset + "[" + m["zone"] + "]"


try:
    answer = read(sys.argv[1])
except (ValueError, OverflowError, ZoneInfoNotFoundError):  # a month 13, a year past 9999, an unknown zone
    answer = None
print("null" if answer is None else answer)
