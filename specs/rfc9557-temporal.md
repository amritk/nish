---
title: "Date and Time on the Internet: Timestamps with Additional Information, read as zoned date-times"
abbrev: nish/temporal-rfc9557
docname: draft-rfc9557-temporal-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-29
keyword:
  - vector-main-RFC9557
author:
  - name: Nish Authors
    org: nish
normative:
  RFC3339:
  RFC9557:

--- abstract

A profile of RFC 9557 for `zonedDateTimeFromOrNull` of nish/temporal:
which Internet Extended Date/Time Format (IXDTF) strings it reads, and
the zoned date-time it reads from each. Every requirement quotes RFC
9557; every binding sentence of RFC 9557 (MUST, MUST NOT, SHALL, SHALL
NOT, REQUIRED) is tested or excluded here.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

RFC 9557 adds a suffix to the timestamp of {{RFC3339}}: a time zone in
brackets, then any number of tags. `zonedDateTimeFromOrNull(text)` reads
such a string into a ZonedDateTime, an instant in a time zone, and
answers null for text it does not accept. Three choices RFC 9557 leaves
to the recipient are made here. A string with no time zone in brackets is
refused, since a ZonedDateTime has one. A numeric offset the time zone
does not have at that local time, to the nearest minute, is refused,
whether or not the time zone is marked critical. A calendar other than
iso8601, in any case, is refused.

Each value is read back through its `toString()`, which prints the local
date and time in the zone, the fraction without its trailing zeros, the
zone's offset at that instant to the nearest minute, and the zone in
brackets. A local year outside 0000 to 9999, which RFC 3339 cannot write,
prints with a sign and six digits, and has no row. It prints neither the
critical flag nor any suffix tag. A leap second, second 60, is read as
second 59. A ZonedDateTime counts nanoseconds, so a fraction of more than
nine digits, which RFC 3339's grammar allows, is refused.

An IANA time zone is looked up in the system's Time Zone Database, which
nish/temporal reads from `$TZDIR` or else /usr/share/zoneinfo. The name is
looked up ignoring case and printed as the database spells it. A row that
names one needs that directory.

The reader also accepts what RFC 9557 neither requires nor forbids, among
it the forms of ISO 8601 outside RFC 3339's profile. No row below reads
them.

The reader's refusals are not tested here, and three of its answers
differ from RFC 9557's: the Out of Scope section lists them.

Out of scope: zonedDateTimeFrom, the same reader as zonedDateTimeFromOrNull answering a `Result<ZonedDateTime, string>`, which no ts-interface type declares

Out of scope: plainDateFromOrNull, the reader of a date with no time zone, specified by rfc3339-temporal

Out of scope: plainTimeFromOrNull, the reader of a time with no time zone, specified by rfc3339-temporal

Out of scope: plainDateTimeFromOrNull, the reader of a date-time with no time zone, specified by rfc3339-temporal

Out of scope: instantFromOrNull, the reader of a timestamp as a UTC instant, which has no time zone

# Interface

~~~ ts-interface
// module: nish/temporal
export const zonedDateTimeFromOrNull = (text: string): ZonedDateTime | null /* project .toString(): string */
~~~

# Generators

> In particular, programs MUST NOT copy the UTC offset from a timestamp into an offset time zone in order to satisfy another program that requires a time zone suffix in its input.
> {{Section 1.2 of RFC9557}}
{: gi="blockquote"}

Untested: binds a program that writes a time zone suffix; the reader keeps the time zone it is given

# Format

The suffix follows a timestamp of RFC 3339:

> date-time-ext = date-time suffix
> {{Section 4.1 of RFC9557}}
{: #R-EXT gi="blockquote"}

> suffix = [time-zone] *suffix-tag
> {{Section 4.1 of RFC9557}}
{: #R-SUFFIX gi="blockquote"}

A time zone is a name or an offset:

> time-zone = "[" critical-flag time-zone-name / time-numoffset "]"
> {{Section 4.1 of RFC9557}}
{: #R-TIME-ZONE gi="blockquote"}

> time-zone-name = time-zone-part *("/" time-zone-part)
> {{Section 4.1 of RFC9557}}
{: #R-ZONE-NAME gi="blockquote"}

> time-zone-part = time-zone-initial *time-zone-char
> {{Section 4.1 of RFC9557}}
{: #R-ZONE-PART gi="blockquote"}

> time-zone-initial = ALPHA / "." / "_"
> {{Section 4.1 of RFC9557}}
{: #R-ZONE-INITIAL gi="blockquote"}

> time-zone-char = time-zone-initial / DIGIT / "-" / "+"
> {{Section 4.1 of RFC9557}}
{: #R-ZONE-CHAR gi="blockquote"}

A tag is a key and a value:

> suffix-tag = "[" critical-flag suffix-key "=" suffix-values "]"
> {{Section 4.1 of RFC9557}}
{: #R-SUFFIX-TAG gi="blockquote"}

> suffix-key = key-initial *key-char
> {{Section 4.1 of RFC9557}}
{: #R-SUFFIX-KEY gi="blockquote"}

> key-initial = lcalpha / "_"
> {{Section 4.1 of RFC9557}}
{: #R-KEY-INITIAL gi="blockquote"}

> key-char = key-initial / DIGIT / "-"
> {{Section 4.1 of RFC9557}}
{: #R-KEY-CHAR gi="blockquote"}

> suffix-value = 1*alphanum
> {{Section 4.1 of RFC9557}}
{: #R-SUFFIX-VALUE gi="blockquote"}

> suffix-values = suffix-value *("-" suffix-value)
> {{Section 4.1 of RFC9557}}
{: #R-SUFFIX-VALUES gi="blockquote"}

> critical-flag = [ "!" ]
> {{Section 4.1 of RFC9557}}
{: #R-CRITICAL-FLAG gi="blockquote"}

# Suffix Tags

An elective tag the reader does not know is ignored:

> Similarly, an unknown suffix may be entirely ignored
> {{Section 3.3 of RFC9557}}
{: #R-IGNORE gi="blockquote"}

Of two elective tags with one key, the first is read:

> An application that encounters duplicate use of a suffix key in elective suffixes and does not want to perform additional processing on this inconsistency MUST choose the first suffix that has that key, that is,
> {{Section 3.3 of RFC9557}}
{: #R-FIRST gi="blockquote"}

The critical tags the reader refuses are null answers, which no row can
expect yet (Out of Scope):

> A suffix tag may also indicate that it is \_critical\_: The recipient is advised that it MUST NOT act on the IXDTF string unless it can process the suffix tag as specified.
> {{Section 3.3 of RFC9557}}
{: gi="blockquote"}

Untested: the reader answers null for a critical tag it cannot process, and a null answer waits on amritk/vector#286

> each have an internal inconsistency or an unrecognized suffix key/ value that is marked as critical, so a recipient MUST treat these IXDTF strings as erroneous.
> {{Section 3.3 of RFC9557}}
{: gi="blockquote"}

Untested: the reader answers null for all four strings, and a null answer waits on amritk/vector#286

> This means that the application MUST reject the data or perform some other error handling, such as asking the user how to resolve the inconsistency (see Section 3.4).
> {{Section 3.3 of RFC9557}}
{: gi="blockquote"}

Untested: the reader rejects such a string by answering null, which waits on amritk/vector#286

> Key names that start with an underscore are intended for experiments in controlled environments and cannot be registered; such keys MUST NOT be used for interchange and MUST be rejected by implementations not specifically configured to take part in such an experiment.
> {{Section 3.2 of RFC9557}}
{: gi="blockquote"}

Untested: the reader does not meet this sentence; Out of Scope records what it does

# Time Zones and Offsets

A timestamp whose offset is "Z" takes its local time from the time zone:

> Instead, applications that receive these strings can calculate the local offset and local time using the rules of the time zone suffix
> {{Section 3.4 of RFC9557}}
{: #R-Z gi="blockquote"}

> In case of an inconsistency between time-offset and time zone suffix, if the critical flag is used on the time zone suffix, an application MUST act on the inconsistency.
> {{Section 3.4 of RFC9557}}
{: gi="blockquote"}

Untested: the reader acts by answering null, critical or not, except where the offset is the zone's to the nearest minute (Out of Scope); a null answer waits on amritk/vector#286

> However, because Europe/London used offset +01:00 in July 2022, the timestamps are inconsistent, where the first case is one for which the application MUST act on the inconsistency (the time zone suffix is marked critical) and the second case is one for which it MAY act on the inconsistency (the time zone suffix is elective).
> {{Section 3.4 of RFC9557}}
{: gi="blockquote"}

Untested: the reader acts by answering null for both of Figure 1's timestamps, and a null answer waits on amritk/vector#286

# Known Answers

The rows read RFC 9557's examples that name a time zone and a consistent
instant: Figure 5, both of Figure 2, Section 1.2's offset time zone and
Section 3.3's Europe/Paris. The others cover the characters of a time
zone name and of a tag, the critical flag on what the reader can process,
the choice of the first calendar, both sides of a clock change, years the
zone's rules reach only by its repeating rule, zone offsets that are not
whole minutes, the largest and smallest offset time zone, the first and last
year RFC 3339 writes, fractions of a second of up to nine digits, the
last day of most months, and a date the offset carries over a day, a month
and a year. Section 1.2's "2020-01-01T00:00+01:00[Europe/Paris]" and
"2020-01-01T00:00+01:00[+01:00]" have no row: they leave out the seconds
that the grammar of Section 4.1 requires. Of the grammar's characters, these have no row: an underscore
that starts a key, which Section 3.2 has a recipient reject, and in a time
zone name a "." anywhere or a "\_" that starts a part, since the Time Zone
Database has no such name.

RFC 9557 prints the answers of FIG5 and OFFSET-ZONE, which are the
strings themselves, and those rows cite it. It prints PARIS-Z's as well,
in an aside a row cannot cite. Every row but FIG5 and OFFSET-ZONE has its
expected answer computed by `--run-sources` from the command in its
Source cell: `specs/rfc9557-temporal.ref.py`, a reader of Section 4.1's
grammar that takes a zone's rules from Python's `zoneinfo`. It shares no
code with nish/temporal, but it reads the same Time Zone Database, and it
is not an independent reading of RFC 9557: where RFC 9557 leaves a choice
to the recipient, it restates this profile's.

| Id | Call | Expected | Covers | Source | Title |
| --- | --- | --- | --- | --- | --- |
| FIG5 | `zonedDateTimeFromOrNull("1996-12-19T16:39:57-08:00[America/Los_Angeles]")` | `"1996-12-19T16:39:57-08:00[America/Los_Angeles]"` | R-TIME-ZONE, R-ZONE-NAME, R-ZONE-PART, R-ZONE-INITIAL, R-ZONE-CHAR, R-EXT | {{Section 4.2 of RFC9557}} | Figure 5, an IANA time zone name after a numeric offset |
| OFFSET-ZONE | `zonedDateTimeFromOrNull("2022-07-08T00:14:07+08:45[+08:45]")` | `"2022-07-08T00:14:07+08:45[+08:45]"` | R-TIME-ZONE, R-EXT | {{Section 1.2 of RFC9557}} | Section 1.2's offset time zone |
| PARIS-Z | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Europe/Paris]")` | `"2022-07-08T02:14:07+02:00[Europe/Paris]"` | R-Z, R-EXT | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Europe/Paris]'` | Section 3.3's Z with a time zone, which the RFC prints as 02:14:07+02:00 |
| FIG2-ELECTIVE | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Europe/London]")` | `"2022-07-08T01:14:07+01:00[Europe/London]"` | R-Z, R-EXT | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Europe/London]'` | Figure 2's second timestamp, the time zone elective |
| FIG2-CRITICAL | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[!Europe/London]")` | `"2022-07-08T01:14:07+01:00[Europe/London]"` | R-Z, R-TIME-ZONE, R-CRITICAL-FLAG | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[!Europe/London]'` | Figure 2's first timestamp, the time zone marked critical |
| LONDON-0100 | `zonedDateTimeFromOrNull("2022-07-08T01:14:07+01:00[!Europe/London]")` | `"2022-07-08T01:14:07+01:00[Europe/London]"` | R-TIME-ZONE, R-CRITICAL-FLAG | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T01:14:07+01:00[!Europe/London]'` | Figure 1's instant with the offset London has, the time zone marked critical |
| OFFSET-CRITICAL | `zonedDateTimeFromOrNull("2022-07-08T00:14:07+08:45[!+08:45]")` | `"2022-07-08T00:14:07+08:45[+08:45]"` | R-TIME-ZONE, R-CRITICAL-FLAG | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07+08:45[!+08:45]'` | Section 1.2's offset time zone marked critical |
| OFFSET-Z | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[-05:00]")` | `"2022-07-07T19:14:07-05:00[-05:00]"` | R-Z, R-TIME-ZONE | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[-05:00]'` | Z with an offset time zone west of UTC, on the day before |
| KNORT | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Europe/Paris][knort=blargel]")` | `"2022-07-08T02:14:07+02:00[Europe/Paris]"` | R-IGNORE, R-SUFFIX, R-SUFFIX-TAG, R-SUFFIX-KEY | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Europe/Paris][knort=blargel]'` | Section 3.3's unknown elective tag, after a time zone, ignored |
| TWO-TAGS | `zonedDateTimeFromOrNull("1996-12-19T16:39:57-08:00[America/Los_Angeles][x-a1=b2-C3][z_9=0]")` | `"1996-12-19T16:39:57-08:00[America/Los_Angeles]"` | R-IGNORE, R-SUFFIX, R-SUFFIX-TAG, R-SUFFIX-KEY, R-KEY-INITIAL, R-KEY-CHAR, R-SUFFIX-VALUE, R-SUFFIX-VALUES | `python3 -I ../specs/rfc9557-temporal.ref.py '1996-12-19T16:39:57-08:00[America/Los_Angeles][x-a1=b2-C3][z_9=0]'` | two unknown elective tags with every kind of key and value character |
| FIRST-CALENDAR | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Europe/Paris][u-ca=iso8601][u-ca=japanese]")` | `"2022-07-08T02:14:07+02:00[Europe/Paris]"` | R-FIRST | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Europe/Paris][u-ca=iso8601][u-ca=japanese]'` | a duplicate elective u-ca key, the first one chosen |
| ISO-CRITICAL | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Europe/Paris][!u-ca=iso8601]")` | `"2022-07-08T02:14:07+02:00[Europe/Paris]"` | R-SUFFIX-TAG, R-CRITICAL-FLAG | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Europe/Paris][!u-ca=iso8601]'` | a critical tag this reader can process |
| ZONE-SIGN | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Etc/GMT+5]")` | `"2022-07-07T19:14:07-05:00[Etc/GMT+5]"` | R-ZONE-NAME, R-ZONE-CHAR | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Etc/GMT+5]'` | a time zone name with a plus sign and a digit |
| ZONE-HYPHEN | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[America/Port-au-Prince]")` | `"2022-07-07T20:14:07-04:00[America/Port-au-Prince]"` | R-ZONE-NAME, R-ZONE-CHAR | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[America/Port-au-Prince]'` | a time zone name with hyphens |
| ZONE-THREE | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[America/Argentina/Buenos_Aires]")` | `"2022-07-07T21:14:07-03:00[America/Argentina/Buenos_Aires]"` | R-ZONE-NAME, R-ZONE-CHAR | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[America/Argentina/Buenos_Aires]'` | a time zone name of three parts |
| ZONE-ONE | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[UTC]")` | `"2022-07-08T00:14:07+00:00[UTC]"` | R-Z, R-ZONE-NAME, R-ZONE-PART | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[UTC]'` | a time zone name of one part |
| FOLD-FIRST | `zonedDateTimeFromOrNull("2022-11-06T01:30:00-04:00[America/New_York]")` | `"2022-11-06T01:30:00-04:00[America/New_York]"` | R-EXT | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-11-06T01:30:00-04:00[America/New_York]'` | the first 01:30 of the night New York sets its clocks back |
| FOLD-SECOND | `zonedDateTimeFromOrNull("2022-11-06T01:30:00-05:00[America/New_York]")` | `"2022-11-06T01:30:00-05:00[America/New_York]"` | R-EXT | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-11-06T01:30:00-05:00[America/New_York]'` | the second 01:30 of that night |
| GAP-BEFORE | `zonedDateTimeFromOrNull("2022-03-13T06:59:59Z[America/New_York]")` | `"2022-03-13T01:59:59-05:00[America/New_York]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-03-13T06:59:59Z[America/New_York]'` | the last second before New York sets its clocks forward |
| GAP-AFTER | `zonedDateTimeFromOrNull("2022-03-13T07:00:00Z[America/New_York]")` | `"2022-03-13T03:00:00-04:00[America/New_York]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-03-13T07:00:00Z[America/New_York]'` | the first second after New York sets its clocks forward |
| SOUTH-SUMMER | `zonedDateTimeFromOrNull("2022-01-08T00:14:07Z[Australia/Sydney]")` | `"2022-01-08T11:14:07+11:00[Australia/Sydney]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-01-08T00:14:07Z[Australia/Sydney]'` | summer time in the southern hemisphere |
| FUTURE-SUMMER | `zonedDateTimeFromOrNull("2100-07-08T00:14:07Z[Europe/Paris]")` | `"2100-07-08T02:14:07+02:00[Europe/Paris]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2100-07-08T00:14:07Z[Europe/Paris]'` | a summer past the last transition a zoneinfo file lists |
| FUTURE-WINTER | `zonedDateTimeFromOrNull("2100-01-08T00:14:07Z[Europe/Paris]")` | `"2100-01-08T01:14:07+01:00[Europe/Paris]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2100-01-08T00:14:07Z[Europe/Paris]'` | a winter past the last transition a zoneinfo file lists |
| HALF-HOUR | `zonedDateTimeFromOrNull("2022-07-08T18:29:59.123456789Z[Asia/Kolkata]")` | `"2022-07-08T23:59:59.123456789+05:30[Asia/Kolkata]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T18:29:59.123456789Z[Asia/Kolkata]'` | a half-hour offset, the last second of a day, with nine fraction digits |
| FRACTION-TRIM | `zonedDateTimeFromOrNull("1937-01-01T12:00:27.870+00:20[+00:20]")` | `"1937-01-01T12:00:27.87+00:20[+00:20]"` | R-TIME-ZONE | `python3 -I ../specs/rfc9557-temporal.ref.py '1937-01-01T12:00:27.870+00:20[+00:20]'` | RFC 3339 Section 5.8's last example with a trailing zero, in an offset time zone |
| LEAP-SECOND | `zonedDateTimeFromOrNull("1990-12-31T15:59:60-08:00[America/Los_Angeles]")` | `"1990-12-31T15:59:59-08:00[America/Los_Angeles]"` | R-EXT | `python3 -I ../specs/rfc9557-temporal.ref.py '1990-12-31T15:59:60-08:00[America/Los_Angeles]'` | RFC 3339 Section 5.8's leap second at -08:00, read as second 59 |
| LOWER | `zonedDateTimeFromOrNull("2022-07-08t00:14:07z[Europe/Paris]")` | `"2022-07-08T02:14:07+02:00[Europe/Paris]"` | R-Z, R-EXT | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08t00:14:07z[Europe/Paris]'` | lower-case t and z, which RFC 3339 Section 5.6 allows |
| LEAP-DAY | `zonedDateTimeFromOrNull("2024-02-29T23:30:00Z[Asia/Tokyo]")` | `"2024-03-01T08:30:00+09:00[Asia/Tokyo]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2024-02-29T23:30:00Z[Asia/Tokyo]'` | February 29 carried into March |
| YEAR-END | `zonedDateTimeFromOrNull("2022-12-31T23:30:00Z[Asia/Tokyo]")` | `"2023-01-01T08:30:00+09:00[Asia/Tokyo]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-12-31T23:30:00Z[Asia/Tokyo]'` | December 31 carried into the next year |
| SUB-MINUTE | `zonedDateTimeFromOrNull("1971-01-01T12:00:00Z[Africa/Monrovia]")` | `"1971-01-01T11:15:30-00:45[Africa/Monrovia]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '1971-01-01T12:00:00Z[Africa/Monrovia]'` | an offset of -00:44:30, exact in the local time and printed to the nearest minute |
| SUB-MINUTE-READ | `zonedDateTimeFromOrNull("1971-01-01T11:15:30-00:45[Africa/Monrovia]")` | `"1971-01-01T11:15:30-00:45[Africa/Monrovia]"` | R-EXT, R-TIME-ZONE | `python3 -I ../specs/rfc9557-temporal.ref.py '1971-01-01T11:15:30-00:45[Africa/Monrovia]'` | the answer of SUB-MINUTE read back, its offset the elective zone's to the nearest minute |
| BEFORE-1970 | `zonedDateTimeFromOrNull("1969-07-20T20:17:40Z[America/New_York]")` | `"1969-07-20T16:17:40-04:00[America/New_York]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '1969-07-20T20:17:40Z[America/New_York]'` | an instant before 1970 |
| LAST-1969 | `zonedDateTimeFromOrNull("1969-12-31T23:59:59Z[UTC]")` | `"1969-12-31T23:59:59+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '1969-12-31T23:59:59Z[UTC]'` | the last second of 1969 |
| CALENDAR-FIRST-OF-THREE | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Europe/Paris][u-ca=iso8601][u-ca=japanese][u-ca=hebrew]")` | `"2022-07-08T02:14:07+02:00[Europe/Paris]"` | R-FIRST | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Europe/Paris][u-ca=iso8601][u-ca=japanese][u-ca=hebrew]'` | three elective u-ca keys, the first one chosen |
| ISO-ELECTIVE | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Europe/Paris][u-ca=iso8601]")` | `"2022-07-08T02:14:07+02:00[Europe/Paris]"` | R-SUFFIX-TAG | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Europe/Paris][u-ca=iso8601]'` | an elective tag this reader can process |
| ISO-UPPER | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Europe/Paris][u-ca=ISO8601]")` | `"2022-07-08T02:14:07+02:00[Europe/Paris]"` | R-SUFFIX-TAG | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Europe/Paris][u-ca=ISO8601]'` | an elective calendar in capitals, which leaves the answer alone whether it is known or ignored |
| TAG-EDGES | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Europe/Paris][az-09_=09-AZ-az]")` | `"2022-07-08T02:14:07+02:00[Europe/Paris]"` | R-IGNORE, R-SUFFIX-KEY, R-KEY-INITIAL, R-KEY-CHAR, R-SUFFIX-VALUE, R-SUFFIX-VALUES | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Europe/Paris][az-09_=09-AZ-az]'` | an unknown elective tag with the first and last letter and digit of each range |
| KEY-Z | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Europe/Paris][z=Z][a=A]")` | `"2022-07-08T02:14:07+02:00[Europe/Paris]"` | R-IGNORE, R-SUFFIX-KEY, R-KEY-INITIAL, R-SUFFIX-VALUE | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Europe/Paris][z=Z][a=A]'` | two unknown elective tags of one-character keys and values |
| ZONE-Z | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Europe/Zurich]")` | `"2022-07-08T02:14:07+02:00[Europe/Zurich]"` | R-ZONE-NAME, R-ZONE-INITIAL | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Europe/Zurich]'` | a part of a time zone name that starts with Z |
| ZONE-LOWER-A | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[america/new_york]")` | `"2022-07-07T20:14:07-04:00[America/New_York]"` | R-ZONE-NAME, R-ZONE-INITIAL | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[america/new_york]'` | a time zone name in lower case, its first letter a |
| ZONE-LOWER-Z | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[europe/zurich]")` | `"2022-07-08T02:14:07+02:00[Europe/Zurich]"` | R-ZONE-NAME, R-ZONE-INITIAL | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[europe/zurich]'` | a time zone name in lower case, a part of which starts with z |
| ZONE-DIGITS | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Etc/GMT-10]")` | `"2022-07-08T10:14:07+10:00[Etc/GMT-10]"` | R-ZONE-NAME, R-ZONE-CHAR | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Etc/GMT-10]'` | a time zone name with a hyphen and the digit zero |
| ZONE-NINE | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Etc/GMT+9]")` | `"2022-07-07T15:14:07-09:00[Etc/GMT+9]"` | R-ZONE-NAME, R-ZONE-CHAR | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Etc/GMT+9]'` | a time zone name with the digit nine |
| OFFSET-MAX | `zonedDateTimeFromOrNull("2022-07-08T23:59:59+23:59[+23:59]")` | `"2022-07-08T23:59:59+23:59[+23:59]"` | R-TIME-ZONE | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T23:59:59+23:59[+23:59]'` | the largest offset time zone |
| OFFSET-MIN | `zonedDateTimeFromOrNull("2022-07-08T00:00:00-23:59[-23:59]")` | `"2022-07-08T00:00:00-23:59[-23:59]"` | R-TIME-ZONE | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:00:00-23:59[-23:59]'` | the smallest offset time zone |
| OFFSET-NINES | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[+19:39]")` | `"2022-07-08T19:53:07+19:39[+19:39]"` | R-Z, R-TIME-ZONE | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[+19:39]'` | Z with an offset time zone whose hour and minute end in nine |
| OFFSET-WEST-MINUTES | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[America/St_Johns]")` | `"2022-07-07T21:44:07-02:30[America/St_Johns]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[America/St_Johns]'` | an offset west of UTC that is not whole hours |
| SUB-MINUTE-EAST | `zonedDateTimeFromOrNull("1900-01-01T12:00:00Z[Europe/Helsinki]")` | `"1900-01-01T13:39:49+01:40[Europe/Helsinki]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '1900-01-01T12:00:00Z[Europe/Helsinki]'` | an offset east of UTC that is not whole minutes |
| SUB-MINUTE-HALF | `zonedDateTimeFromOrNull("1900-01-01T12:00:00Z[Asia/Omsk]")` | `"1900-01-01T16:53:30+04:54[Asia/Omsk]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '1900-01-01T12:00:00Z[Asia/Omsk]'` | an offset east of UTC that ends in half a minute |
| YEAR-FIRST | `zonedDateTimeFromOrNull("0000-01-01T00:00:00Z[UTC]")` | `"0000-01-01T00:00:00+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '0000-01-01T00:00:00Z[UTC]'` | the first year of RFC 3339's grammar |
| YEAR-LAST | `zonedDateTimeFromOrNull("9999-12-31T23:59:59.999999999Z[UTC]")` | `"9999-12-31T23:59:59.999999999+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '9999-12-31T23:59:59.999999999Z[UTC]'` | the last nanosecond of RFC 3339's grammar |
| FRACTION-ONE | `zonedDateTimeFromOrNull("2000-02-29T00:14:07.1Z[UTC]")` | `"2000-02-29T00:14:07.1+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2000-02-29T00:14:07.1Z[UTC]'` | a fraction of one digit, on the last day of February 2000 |
| FRACTION-FIVE | `zonedDateTimeFromOrNull("2002-08-31T00:14:07.10001Z[UTC]")` | `"2002-08-31T00:14:07.10001+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2002-08-31T00:14:07.10001Z[UTC]'` | a fraction of five digits, three of them zero, on the last day of August |
| FRACTION-SEVEN | `zonedDateTimeFromOrNull("2100-03-01T00:14:07.1234567Z[UTC]")` | `"2100-03-01T00:14:07.1234567+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2100-03-01T00:14:07.1234567Z[UTC]'` | a fraction of seven digits, on the first day of March 2100 |
| FRACTION-EIGHT | `zonedDateTimeFromOrNull("2021-12-01T00:14:07.12345678Z[UTC]")` | `"2021-12-01T00:14:07.12345678+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2021-12-01T00:14:07.12345678Z[UTC]'` | a fraction of eight digits, on the first day of December |
| END-01 | `zonedDateTimeFromOrNull("2022-01-31T00:14:07Z[UTC]")` | `"2022-01-31T00:14:07+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-01-31T00:14:07Z[UTC]'` | the last day of January |
| END-02 | `zonedDateTimeFromOrNull("2023-02-28T00:14:07Z[UTC]")` | `"2023-02-28T00:14:07+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2023-02-28T00:14:07Z[UTC]'` | the last day of February in a common year |
| END-03 | `zonedDateTimeFromOrNull("2022-03-31T00:14:07Z[UTC]")` | `"2022-03-31T00:14:07+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-03-31T00:14:07Z[UTC]'` | the last day of March |
| END-04 | `zonedDateTimeFromOrNull("2022-04-30T00:14:07Z[UTC]")` | `"2022-04-30T00:14:07+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-04-30T00:14:07Z[UTC]'` | the last day of April |
| END-05 | `zonedDateTimeFromOrNull("2022-05-31T00:14:07Z[UTC]")` | `"2022-05-31T00:14:07+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-05-31T00:14:07Z[UTC]'` | the last day of May |
| END-07 | `zonedDateTimeFromOrNull("2022-07-31T00:14:07Z[UTC]")` | `"2022-07-31T00:14:07+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-31T00:14:07Z[UTC]'` | the last day of July |
| END-10 | `zonedDateTimeFromOrNull("2022-10-31T00:14:07Z[UTC]")` | `"2022-10-31T00:14:07+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-10-31T00:14:07Z[UTC]'` | the last day of October |
| LEAP-1980 | `zonedDateTimeFromOrNull("1980-02-29T00:14:07Z[UTC]")` | `"1980-02-29T00:14:07+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '1980-02-29T00:14:07Z[UTC]'` | 29 February in a leap year that 99 divides |
| LEAP-2020 | `zonedDateTimeFromOrNull("2020-02-29T00:14:07Z[UTC]")` | `"2020-02-29T00:14:07+00:00[UTC]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2020-02-29T00:14:07Z[UTC]'` | 29 February in a leap year that 101 divides |
| SPACE | `zonedDateTimeFromOrNull("2022-07-08 00:14:07Z[Europe/Paris]")` | `"2022-07-08T02:14:07+02:00[Europe/Paris]"` | R-Z | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08 00:14:07Z[Europe/Paris]'` | a space for the T |
| KEY-LIKE-CALENDAR | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[Europe/Paris][x-ca=hebrew]")` | `"2022-07-08T02:14:07+02:00[Europe/Paris]"` | R-IGNORE, R-SUFFIX-KEY | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[Europe/Paris][x-ca=hebrew]'` | an unknown elective key that differs from u-ca in its first letter only |
| OFFSET-WEST-ONES | `zonedDateTimeFromOrNull("2022-07-08T00:14:07Z[-01:01]")` | `"2022-07-07T23:13:07-01:01[-01:01]"` | R-Z, R-TIME-ZONE | `python3 -I ../specs/rfc9557-temporal.ref.py '2022-07-08T00:14:07Z[-01:01]'` | Z with an offset time zone one hour and one minute west of UTC |

# Out of Scope

Three answers of zonedDateTimeFromOrNull differ from RFC 9557, and no row
here hides them. Section 3.2 has an implementation outside the experiment
reject a key that starts with an underscore; the reader ignores such a tag
when it is elective, as it does any key it does not know, so
"1996-12-19T16:39:57-08:00[America/Los_Angeles][_foo=bar]" is read as
though the tag were absent. Sections 2 and 3.4 give an offset of -00:00
the meaning of "Z"; the reader takes it for the numeric offset +00:00, so
it answers null for "2022-07-08T00:14:07-00:00[Europe/London]", where the
same string with "Z" is read. Section 3.4 has a recipient act on an offset
that is inconsistent with a critical time zone; the reader takes a
whole-minute offset for the zone's own when the zone's rounds to it. So
"1971-01-01T12:00:00-00:45[!Africa/Monrovia]" is read, though the zone's
offset was -00:44:30 then, and its instant is 30 seconds before the one
the timestamp alone names.

The reader's refusals, among them a fraction of more than nine digits,
have no rows. It answers null for these strings of RFC 9557:

* "1996-12-19T16:39:57-08:00" (Figure 4) and
  "2022-07-08T00:14:07+01:00[knort=blargel]" (Section 3.3), which have no
  time zone in brackets, and Figure 7, which has none either;
* "2022-07-08T00:14:07Z[u-ca=chinese]" and
  "2022-07-08T00:14:07Z[u-ca=chinese][u-ca=japanese]" (Section 3.3), which
  have no time zone in brackets and a calendar that is not iso8601;
* "1996-12-19T16:39:57-08:00[America/Los_Angeles][u-ca=hebrew]"
  (Figure 6), whose calendar is not iso8601;
* "2022-07-08T00:14:07+01:00[Europe/Paris]" (Section 3.3) and both of
  Figure 1's timestamps, whose offset the time zone did not have then;
* the four strings Section 3.3 has a recipient treat as erroneous:
  "2022-07-08T00:14:07+01:00[!Europe/Paris]",
  "2022-07-08T00:14:07Z[!u-ca=chinese][u-ca=japanese]",
  "2022-07-08T00:14:07Z[u-ca=chinese][!u-ca=japanese]" and
  "2022-07-08T00:14:07Z[!knort=blargel]". The last three have no time zone
  in brackets, so they are refused for that as well.

vector 0.8.1 reads a class result back through its `/* project */` method
and refuses a null Expected for it, so none of these can be a row. The
form they need, a projected class result that may be null, is
amritk/vector#286. Until it ships, these answers are untested here.

contracts/rfc9557-temporal.survivors.json lists, with a reason each, the
lines of std/temporal.ts with a mutant that no row here kills. Most are
reached only through the functions and classes of nish/temporal outside
this reader. The rest include lines only a refusal reaches, bounds beyond the
years 0000 to 9999, equivalent forms, fields the printed string leaves
out, and ISO 8601 forms that RFC 9557's grammar does not have.
