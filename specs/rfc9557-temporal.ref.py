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
a time zone name is looked up ignoring case and printed as the Time Zone
Database spells it, that an offset the time zone does not have is refused
whether or not the zone is marked critical, that an elective zone has an
offset when its own rounds to it, that a calendar other than iso8601, in any
case, is refused, that a fraction of more than nine digits is refused, that a
leap second reads as second 59, and that an offset prints to the nearest
minute.

It departs from the module in three places, where RFC 9557 decides and the
module does otherwise: a key that starts with an underscore is refused
(Section 3.2), an offset of -00:00 means what "Z" does (Section 2), and an
offset that only rounds to that of a critical zone is inconsistent with it
(Section 3.4). It also prints null for an answer whose local year is outside
0000 to 9999, which RFC 3339 cannot write and the module prints with a sign.
"""

import re
import sys
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo, available_timezones

# RFC 3339 Section 5.6, with the lower-case "t" and "z" and the space its NOTEs allow.
NUMOFFSET = "[+-](?:[01][0-9]|2[0-3]):[0-5][0-9]"
DATE_TIME = (
    r"(?P<date>[0-9]{4}-[0-9]{2}-[0-9]{2})[Tt ]"
    r"(?P<hm>[0-9]{2}:[0-9]{2}):(?P<s>[0-5][0-9]|60)(?:\.(?P<f>[0-9]{1,9}))?"
    r"(?P<off>[Zz]|" + NUMOFFSET + ")"
)
# RFC 9557 Section 4.1, Figure 3.
PART = r"(?!\.{1,2}[/\]])[A-Za-z._][A-Za-z._0-9+-]*"
TIME_ZONE = r"(?:\[(?P<critical>!?)(?P<zone>" + PART + "(?:/" + PART + ")*|" + NUMOFFSET + r")\])?"
SUFFIX_TAG = r"\[(!?)([a-z_][a-z_0-9-]*)=([A-Za-z0-9]+(?:-[A-Za-z0-9]+)*)\]"
DATE_TIME_EXT = re.compile(DATE_TIME + TIME_ZONE + "(?P<tags>(?:" + SUFFIX_TAG + ")*)")


def offset_of(text):
    """A time-numoffset as a timedelta."""
    size = timedelta(hours=int(text[1:3]), minutes=int(text[4:6]))
    return -size if text[0] == "-" else size


def minutes_of(size):
    """A timedelta's sign and its size in minutes, half a minute rounding away from zero."""
    minutes = (abs(size) + timedelta(seconds=30)) // timedelta(minutes=1)
    return -minutes if size < timedelta(0) else minutes


def zone_of(text):
    """The name and rules of a bracketed time zone; None when there is no such name."""
    if text[0] in "+-":
        return text, timezone(offset_of(text))
    names = [name for name in available_timezones() if name.lower() == text.lower()]
    return (names[0], ZoneInfo(names[0])) if names else None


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
    found = zone_of(m["zone"])
    if found is None:
        return None
    name, zone = found
    # datetime has the years 1 to 9999 only, and converting can pass through UTC
    # in the year on either side. So a year at an end is read 400 years inward,
    # where the calendar is the same and so are the zone's rules (none has a
    # transition before the year 1800), and the 400 is taken off below.
    year = int(m["date"][:4])
    shift = 400 if year < 2 else -400 if year > 9998 else 0
    date = f"{year + shift:04d}{m['date'][4:]}"
    local = datetime.fromisoformat(f"{date}T{m['hm']}:{min(int(m['s']), 59):02d}")
    if m["off"] in ("Z", "z", "-00:00"):
        here = local.replace(tzinfo=timezone.utc).astimezone(zone)
    else:
        given = offset_of(m["off"])
        for fold in (0, 1):
            here = local.replace(tzinfo=zone, fold=fold)
            size = here.utcoffset()
            if size == given or not m["critical"] and minutes_of(size) == minutes_of(given):
                break
        else:
            return None
        if here.astimezone(timezone.utc).astimezone(zone).replace(tzinfo=None) != local:
            return None  # a local time the zone skips
    if not 0 <= here.year - shift <= 9999:  # a local year RFC 3339 cannot write
        return None
    out = f"{here.year - shift:04d}" + here.replace(tzinfo=None, fold=0).isoformat()[4:]
    fraction = (m["f"] or "").rstrip("0")
    minutes = minutes_of(here.utcoffset())
    offset = f"{'-' if minutes < 0 else '+'}{abs(minutes) // 60:02d}:{abs(minutes) % 60:02d}"
    return out + ("." + fraction if fraction else "") + offset + "[" + name + "]"


try:
    answer = read(sys.argv[1])
except ValueError:  # a month 13, an hour 24
    answer = None
print("null" if answer is None else answer)
