"""A TZif reader (RFC 9636), written for the test vectors of
specs/rfc9636-tzif.md and independent of nish/temporal-tzif.

Usage: python3 -I rfc9636-tzif.ref.py valid FILE
       python3 -I rfc9636-tzif.ref.py offset FILE T
       python3 -I rfc9636-tzif.ref.py next FILE T
       python3 -I rfc9636-tzif.ref.py prev FILE T
       python3 -I rfc9636-tzif.ref.py count FILE LOCAL
       python3 -I rfc9636-tzif.ref.py cand FILE LOCAL K

FILE is the TZif file as hex; T, LOCAL and K are decimal integers. `valid`
prints true or false: whether the file keeps every rule the spec's
requirements quote. The others print a decimal integer, the answer of the
function of the same name in the spec's interface, with -1000000000000000
(or -1 for `count`) for a refused file and for a K outside the candidates.
Standard library only.
"""

import sys

REFUSED = -1000000000000000
MAX_BYTES = 1 << 20
MAX_COUNT = 1 << 20
MIN_UTOFF = -89999
MAX_UTOFF = 93599
MIN_TIME = -(1 << 59)
LIMIT = 8640000000000
WINDOW = 93600


class Refused(Exception):
    pass


def need(ok):
    if not ok:
        raise Refused()


def clamp(t):
    return max(-LIMIT, min(LIMIT, t))


def days_from_civil(y, m, d):
    """Days from 1970-01-01 to y-m-d, proleptic Gregorian."""
    y -= m <= 2
    era = y // 400
    yoe = y - era * 400
    doy = (153 * (m + (-3 if m > 2 else 9)) + 2) // 5 + d - 1
    doe = yoe * 365 + yoe // 4 - yoe // 100 + doy
    return era * 146097 + doe - 719468


def year_of(t):
    """The proleptic Gregorian year instant t falls in."""
    z = t // 86400 + 719468
    era = z // 146097
    doe = z - era * 146097
    yoe = (doe - doe // 1460 + doe // 36524 - doe // 146096) // 365
    doy = doe - (365 * yoe + yoe // 4 - yoe // 100)
    mp = (5 * doy + 2) // 153
    return yoe + era * 400 + (1 if mp >= 10 else 0)


def is_leap(y):
    return y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)


def month_days(y, m):
    if m == 2:
        return 29 if is_leap(y) else 28
    return 30 if m in (4, 6, 9, 11) else 31


# The POSIX TZ string of the footer (Section 3.3).


class Text:
    def __init__(self, s):
        self.s = s
        self.i = 0

    def peek(self):
        return self.s[self.i] if self.i < len(self.s) else ""

    def take(self, ch):
        if self.peek() == ch:
            self.i += 1
            return True
        return False

    def digits(self, least, most):
        start = self.i
        while self.i - start < most and self.peek().isdigit() and self.peek().isascii():
            self.i += 1
        need(self.i - start >= least)
        return int(self.s[start:self.i])

    def at_end(self):
        return self.i == len(self.s)


def name(x):
    """A designation: <...> of three or more alphanumerics, + or -, or three or more letters."""
    if x.take("<"):
        start = x.i
        while x.peek() != "" and x.peek().isascii() and (x.peek().isalnum() or x.peek() in "+-"):
            x.i += 1
        need(x.i - start >= 3)
        need(x.take(">"))
        return
    start = x.i
    while x.peek() != "" and x.peek().isascii() and x.peek().isalpha():
        x.i += 1
    need(x.i - start >= 3)


def clock(x, max_hours):
    """hh[:mm[:ss]] as seconds."""
    h = x.digits(1, 3 if max_hours > 99 else 2)
    need(h <= max_hours)
    total = h * 3600
    if x.take(":"):
        m = x.digits(2, 2)
        need(m <= 59)
        total += m * 60
        if x.take(":"):
            s = x.digits(2, 2)
            need(s <= 59)
            total += s
    return total


def signed_start(x):
    c = x.peek()
    return c in "+-" or (c.isdigit() and c.isascii())


def offset(x):
    """A POSIX offset, which counts west, as seconds east of UT."""
    minus = x.peek() == "-"
    if x.peek() in ("+", "-") and x.peek() != "":
        x.i += 1
    seconds = clock(x, 24)
    need(seconds <= 89999)
    return seconds if minus else -seconds


def rule_date(x, version):
    """date[/time] as (kind, a, w, d, seconds of local time)."""
    if x.take("J"):
        a = x.digits(1, 3)
        need(1 <= a <= 365)
        date = ("J", a, 0, 0)
    elif x.take("M"):
        m = x.digits(1, 2)
        need(1 <= m <= 12)
        need(x.take("."))
        w = x.digits(1, 1)
        need(1 <= w <= 5)
        need(x.take("."))
        d = x.digits(1, 1)
        need(d <= 6)
        date = ("M", m, w, d)
    else:
        a = x.digits(1, 3)
        need(a <= 365)
        date = ("N", a, 0, 0)
    seconds = 7200
    if x.take("/"):
        if version >= 3:
            # Section 3.3.1: hours may run -167 to 167.
            minus = x.peek() == "-"
            if x.peek() in ("+", "-") and x.peek() != "":
                x.i += 1
            seconds = clock(x, 167)
            if minus:
                seconds = -seconds
        else:
            seconds = clock(x, 24)
    return date + (seconds,)


def parse_rule(text, version):
    """(std, dst, start, end), with start None when there is no daylight time."""
    need(all(0x20 < b < 0x7F for b in text))
    x = Text(text.decode("ascii"))
    name(x)
    need(signed_start(x))
    std = offset(x)
    if x.at_end():
        return (std, std, None, None)
    name(x)
    dst = offset(x) if signed_start(x) else std + 3600
    need(MIN_UTOFF <= dst <= MAX_UTOFF)
    need(x.take(","))
    start = rule_date(x, version)
    need(x.take(","))
    end = rule_date(x, version)
    need(x.at_end())
    return (std, dst, start, end)


def date_day(date, y):
    """Days from 1970-01-01 to the day date names in year y."""
    kind, a, w, d, _ = date
    jan1 = days_from_civil(y, 1, 1)
    if kind == "J":
        # Jn counts 1 to 365 and never names February 29.
        return jan1 + a - 1 + (1 if a >= 60 and is_leap(y) else 0)
    if kind == "N":
        return jan1 + a
    first = days_from_civil(y, a, 1)
    weekday = (first + 4) % 7
    day = 1 + (d - weekday) % 7 + 7 * (w - 1)
    while day > month_days(y, a):
        day -= 7
    return first + day - 1


def rule_events(rule, y):
    """(instant, is_start) for daylight time's start and end in year y."""
    std, dst, start, end = rule
    s = date_day(start, y) * 86400 + start[4] - std
    e = date_day(end, y) * 86400 + end[4] - dst
    if s == e:
        # A year whose start and end are one instant has no daylight time: it
        # ends there, so every year has an event however wide the window.
        return [(e, False)]
    return [(s, True), (e, False)]


def rule_offset(rule, t):
    std, dst, start, _ = rule
    if start is None:
        return std
    y = year_of(t)
    events = []
    for k in range(y - 2, y + 3):
        events += rule_events(rule, k)
    # The last start or end at or before t decides; a start wins a tie.
    best = None
    for when, is_start in sorted(events, key=lambda ev: (ev[0], ev[1])):
        if when <= t:
            best = is_start
    return dst if best else std


def rule_instants(rule, lo, hi):
    """Every start or end of the rule in [lo, hi]."""
    if rule[2] is None:
        return []
    out = set()
    for y in range(year_of(lo) - 2, year_of(hi) + 3):
        for when, _ in rule_events(rule, y):
            if lo <= when <= hi:
                out.add(when)
    return sorted(out)


# The file (Sections 3.1 and 3.2).


def be(b, at, size):
    return int.from_bytes(b[at:at + size], "big", signed=True)


def header(b, at):
    need(at + 44 <= len(b))
    need(b[at:at + 4] == b"TZif")
    need(b[at + 4] in (0, 0x32, 0x33, 0x34))
    counts = [int.from_bytes(b[at + 20 + 4 * i:at + 24 + 4 * i], "big") for i in range(6)]
    need(all(c <= MAX_COUNT for c in counts))
    isut, isstd, leap, time, typ, chars = counts
    need(1 <= typ <= 256 and chars >= 1)
    need(isut in (0, typ) and isstd in (0, typ))
    return b[at + 4], counts


def block(b, at, counts, size, version):
    """The data block at b[at] with size-octet times: (times, offsets, utoff of type 0), and its end."""
    isut, isstd, leap, time, typ, chars = counts
    # A file that ends inside its counts' data is refused (R-COUNTS), before
    # any read of it.
    need(at + time * (size + 1) + typ * 6 + chars + leap * (size + 4) + isstd + isut <= len(b))
    p = at
    times = [be(b, p + i * size, size) for i in range(time)]
    p += time * size
    idx = list(b[p:p + time])
    p += time
    types = []
    for i in range(typ):
        utoff = be(b, p, 4)
        isdst = b[p + 4]
        desig = b[p + 5]
        need(MIN_UTOFF <= utoff <= MAX_UTOFF and isdst in (0, 1) and desig < chars)
        types.append(utoff)
        p += 6
    designations = b[p:p + chars]
    p += chars
    need(designations[-1] == 0)
    leaps = []
    for _ in range(leap):
        leaps.append((be(b, p, size), be(b, p + size, 4)))
        p += size + 4
    std_ind = list(b[p:p + isstd])
    p += isstd
    ut_ind = list(b[p:p + isut])
    p += isut
    need(all(t >= MIN_TIME for t in times))
    need(all(x < y for x, y in zip(times, times[1:])))
    need(all(i < typ for i in idx))
    for k, (occ, corr) in enumerate(leaps):
        if k == 0:
            need(occ >= 0)
            # Truncation at the start is allowed from version 4 on.
            need(version >= 4 or corr in (1, -1))
        else:
            diff = corr - leaps[k - 1][1]
            expiry = version >= 4 and k == leap - 1 and diff == 0
            need(occ > leaps[k - 1][0] and (diff in (1, -1) or expiry))
    need(all(v in (0, 1) for v in std_ind))
    need(all(v in (0, 1) for v in ut_ind))
    # A UT indicator of 1 needs its standard indicator set (ISUT-NO-ISSTD),
    # and with no standard indicators there is none set.
    need(all(v == 0 or (k < len(std_ind) and std_ind[k] == 1) for k, v in enumerate(ut_ind)))
    return (times, [types[i] for i in idx], types[0]), p


def read(b):
    """(times, offsets, initial, rule) of the file, or Refused."""
    need(len(b) <= MAX_BYTES)
    vbyte, counts = header(b, 0)
    if vbyte == 0:
        zone, end = block(b, 44, counts, 4, 1)
        need(end == len(b))
        return zone + (None,)
    version = vbyte - 0x30
    isut, isstd, leap, time, typ, chars = counts
    # Section 4: a version 2+ reader skips the version 1 data block.
    v1_end = 44 + time * 5 + typ * 6 + chars + leap * 8 + isstd + isut
    need(v1_end <= len(b))
    vbyte2, counts2 = header(b, v1_end)
    need(vbyte2 == vbyte)
    zone, end = block(b, v1_end + 44, counts2, 8, version)
    footer = b[end:]
    need(len(footer) >= 2 and footer[0] == 0x0A and footer[-1] == 0x0A)
    text = footer[1:-1]
    need(len(text) <= 255 and 0x0A not in text and 0 not in text)
    rule = parse_rule(text, version) if text else None
    return zone + (rule,)


# The questions.


def offset_at(zone, t):
    times, offsets, initial, rule = zone
    t = clamp(t)
    before = [k for k, when in enumerate(times) if when <= t]
    if len(before) == len(times) and rule is not None:
        return rule_offset(rule, t)
    return offsets[before[-1]] if before else initial


def changes(zone, lo, hi):
    """Every instant in [lo, hi] at which the offset changes, rising."""
    times, _, _, rule = zone
    found = set(t for t in times if lo <= t <= hi)
    if rule is not None:
        after = times[-1] + 1 if times else lo
        found.update(rule_instants(rule, max(lo, after), hi))
    return [c for c in sorted(found) if offset_at(zone, c) != offset_at(zone, c - 1)]


def next_transition(zone, t):
    t = clamp(t)
    lo = t + 1
    while lo <= LIMIT:
        hi = min(LIMIT, lo + 4 * 366 * 86400)
        found = changes(zone, lo, hi)
        if found:
            return found[0]
        times = zone[0]
        if zone[3] is None or zone[3][2] is None or zone[3][0] == zone[3][1]:
            later = [w for w in times if w > hi]
            if not later:
                return t
            lo = later[0]
            continue
        lo = hi + 1
    return t


def prev_transition(zone, t):
    t = clamp(t)
    hi = t
    while hi >= -LIMIT:
        lo = max(-LIMIT, hi - 4 * 366 * 86400)
        found = changes(zone, lo, hi)
        if found:
            return found[-1]
        times = zone[0]
        # The rule holds before `lo` too while no transition stands between.
        if zone[3] is not None and zone[3][2] is not None and (not times or lo > times[-1]):
            hi = lo - 1
            continue
        earlier = [w for w in times if w < lo]
        if not earlier:
            return t
        hi = earlier[-1]
    return t


def candidates(zone, local):
    wall = clamp(local)
    lo = clamp(wall - WINDOW)
    hi = clamp(wall + WINDOW)
    starts = [lo] + [c for c in changes(zone, lo + 1, hi)]
    ends = [c - 1 for c in starts[1:]] + [hi]
    out = []
    for start, end in zip(starts, ends):
        o = offset_at(zone, start)
        if start <= wall - o <= end:
            out.append(o)
    return out


def main(argv):
    query, data = argv[1], bytes.fromhex(argv[2])
    try:
        zone = read(data)
    except (Refused, ValueError):
        zone = None
    if query == "valid":
        return "true" if zone is not None else "false"
    if query == "count":
        return str(-1 if zone is None else len(candidates(zone, int(argv[3]))))
    if zone is None:
        return str(REFUSED)
    t = int(argv[3])
    if query == "offset":
        return str(offset_at(zone, t))
    if query == "next":
        return str(next_transition(zone, t))
    if query == "prev":
        return str(prev_transition(zone, t))
    if query == "cand":
        found = candidates(zone, t)
        k = int(argv[4])
        return str(found[k] if 0 <= k < len(found) else REFUSED)
    raise SystemExit("unknown query " + query)


if __name__ == "__main__":
    print(main(sys.argv))
