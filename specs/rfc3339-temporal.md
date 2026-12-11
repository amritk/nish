---
title: "Date and Time on the Internet: Timestamps, read as Plain values"
abbrev: nish/temporal-rfc3339
docname: draft-rfc3339-temporal-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-11
keyword:
  - vector-main-RFC3339
author:
  - name: Nish Authors
    org: nish
normative:
  RFC3339:

--- abstract

A profile of RFC 3339 for the Plain readers of nish/temporal: which
timestamps `plainDateFromOrNull`, `plainTimeFromOrNull` and
`plainDateTimeFromOrNull` accept, and the date, time and date-time they
read from them. Every requirement quotes RFC 3339; every binding sentence
of RFC 3339 (MUST, MUST NOT, SHALL, SHALL NOT, REQUIRED) is tested or
excluded here.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

nish/temporal reads the Internet date/time format of RFC 3339 Section 5.6
into its Plain values, which name a wall-clock date and time with no time
zone. `plainDateFromOrNull(text)` reads a full-date, alone or as the start
of a date-time; `plainTimeFromOrNull(text)` reads a partial-time, alone or
as the time of a date-time; `plainDateTimeFromOrNull(text)` reads a
date-time. Each answers null for text it does not accept. A numeric offset
is checked and then set aside: the value read is the local date and time
the timestamp prints. A date-time whose offset is "Z" names an instant in
UTC and no local time, so the Plain readers refuse it, as the Temporal
proposal's Plain types do; `instantFromOrNull` reads it. A leap second,
second 60, is read as second 59, since a Plain time has no 60th second.

Each value is read back through its `toString()`, which prints the ISO
8601 form with the fraction's trailing zeros dropped.

The readers also accept what RFC 3339 neither requires nor forbids a
reader to accept: the extensions of RFC 9557 (a bracketed time zone or
calendar after the offset; RFC 9557 is listed in
scripts/rfc-unspecified.txt), a space in place of the T, and the forms of
ISO 8601 outside RFC 3339's profile (a basic-format date such as 19850412,
an offset with no colon, a time with no seconds, a comma before the
fraction). No row below reads them.

The readers' refusals are not tested here. A vector of vector 0.8.0 reads a
class result back through its projection and fails the clause when that
result is null, so a row cannot expect null from these readers: the text
Section 5.6's grammar refuses (a date and time with no T between them, a
two-digit year, a 13th month, hour 24) and the "Z" offset are left to
nish/temporal's own tests.

# Interface

~~~ ts-interface
// module: nish/temporal
export const plainDateFromOrNull = (text: string): PlainDate | null /* project .toString(): string */
export const plainTimeFromOrNull = (text: string): PlainTime | null /* project .toString(): string */
export const plainDateTimeFromOrNull = (text: string): PlainDateTime | null /* project .toString(): string */
~~~

# Generators and Clocks

> Internet Protocols MUST generate four digit years in dates.
> {{Section 3 of RFC3339}}
{: gi="blockquote"}

Untested: binds a generator of timestamps; the readers generate none. Their reading of a four-digit year is R-FULLYEAR

> The problems with two digit years amply demonstrate why all dates and times used in Internet protocols MUST be fully qualified.
> {{Section 3 of RFC3339}}
{: gi="blockquote"}

Untested: binds a generator of timestamps; the readers generate none

> Systems that are configured with a local time, are unaware of the corresponding UTC offset, and depend on time synchronization with other Internet systems, MUST use a mechanism that ensures correct synchronization with UTC.
> {{Section 4.4 of RFC3339}}
{: gi="blockquote"}

Untested: binds a system that keeps a clock; the readers keep none

> This host MUST correct unqualified local times that are transmitted to other hosts.
> {{Section 4.4 of RFC3339}}
{: gi="blockquote"}

Untested: binds a gateway host that forwards times; the readers forward none

# Internet Date/Time Format

A year is four digits:

> date-fullyear = 4DIGIT
> {{Section 5.6 of RFC3339}}
{: #R-FULLYEAR gi="blockquote"}

A month is 01 to 12:

> date-month = 2DIGIT ; 01-12
> {{Section 5.6 of RFC3339}}
{: #R-MONTH gi="blockquote"}

A day is 01 to the last day of its month, February having 29 days in a
leap year:

> date-mday = 2DIGIT ; 01-28, 01-29, 01-30, 01-31 based on ; month/year
> {{Section 5.6 of RFC3339}}
{: #R-MDAY gi="blockquote"}

An hour is 00 to 23:

> time-hour = 2DIGIT ; 00-23
> {{Section 5.6 of RFC3339}}
{: #R-HOUR gi="blockquote"}

A minute is 00 to 59:

> time-minute = 2DIGIT ; 00-59
> {{Section 5.6 of RFC3339}}
{: #R-MINUTE gi="blockquote"}

A second is 00 to 60, 60 only for a leap second:

> time-second = 2DIGIT ; 00-58, 00-59, 00-60 based on leap second ; rules
> {{Section 5.6 of RFC3339}}
{: #R-SECOND gi="blockquote"}

A fraction is a point and at least one digit:

> time-secfrac = "." 1*DIGIT
> {{Section 5.6 of RFC3339}}
{: #R-SECFRAC gi="blockquote"}

> partial-time = time-hour ":" time-minute ":" time-second [time-secfrac]
> {{Section 5.6 of RFC3339}}
{: #R-PARTIAL-TIME gi="blockquote"}

> full-date = date-fullyear "-" date-month "-" date-mday
> {{Section 5.6 of RFC3339}}
{: #R-FULL-DATE gi="blockquote"}

A date-time joins its date and time with a T:

> date-time = full-date "T" full-time
> {{Section 5.6 of RFC3339}}
{: #R-DATE-TIME gi="blockquote"}

The T may be lower case:

> the "T" and "Z" characters in this syntax may alternatively be lower case "t" or "z" respectively.
> {{Section 5.6 of RFC3339}}
{: #R-LOWER gi="blockquote"}

# Known Answers

The rows read the examples of RFC 3339 Section 5.8 that carry a numeric
offset through each of the three readers, the date and time of its first
example alone, February 29 of a leap year, the last second of a day, and
a date-time with a lower-case t. RFC 3339 prints no Plain value, so each
expected answer below is computed by `--run-sources` from the command in
its Source cell: `specs/rfc3339-temporal.ref.py`, a reader of Section
5.6's grammar and Section 5.7's limits written for this spec with
Python's `re`, which uses the standard library only and shares no code
with nish/temporal. Its first argument names the reader (date, time,
datetime) and its second is the text.

| Id | Call | Expected | Covers | Source | Title |
| --- | --- | --- | --- | --- | --- |
| DATE-1996 | `plainDateFromOrNull("1996-12-19T16:39:57-08:00")` | `"1996-12-19"` | R-DATE-TIME, R-FULL-DATE, R-FULLYEAR, R-MONTH, R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1996-12-19T16:39:57-08:00` | Section 5.8's second example, with a numeric offset |
| DATE-LEAP | `plainDateFromOrNull("1990-12-31T15:59:60-08:00")` | `"1990-12-31"` | R-DATE-TIME, R-FULL-DATE, R-FULLYEAR, R-MONTH, R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1990-12-31T15:59:60-08:00` | Section 5.8's leap second at -08:00, read as second 59 |
| DATE-1937 | `plainDateFromOrNull("1937-01-01T12:00:27.87+00:20")` | `"1937-01-01"` | R-DATE-TIME, R-FULL-DATE, R-FULLYEAR, R-MONTH, R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1937-01-01T12:00:27.87+00:20` | Section 5.8's last example, with a fraction and an offset of +00:20 |
| TIME-1996 | `plainTimeFromOrNull("1996-12-19T16:39:57-08:00")` | `"16:39:57"` | R-DATE-TIME, R-PARTIAL-TIME, R-HOUR, R-MINUTE, R-SECOND | `python3 -I ../specs/rfc3339-temporal.ref.py time 1996-12-19T16:39:57-08:00` | Section 5.8's second example, with a numeric offset |
| TIME-LEAP | `plainTimeFromOrNull("1990-12-31T15:59:60-08:00")` | `"15:59:59"` | R-DATE-TIME, R-PARTIAL-TIME, R-HOUR, R-MINUTE, R-SECOND | `python3 -I ../specs/rfc3339-temporal.ref.py time 1990-12-31T15:59:60-08:00` | Section 5.8's leap second at -08:00, read as second 59 |
| TIME-1937 | `plainTimeFromOrNull("1937-01-01T12:00:27.87+00:20")` | `"12:00:27.87"` | R-DATE-TIME, R-PARTIAL-TIME, R-HOUR, R-MINUTE, R-SECOND, R-SECFRAC | `python3 -I ../specs/rfc3339-temporal.ref.py time 1937-01-01T12:00:27.87+00:20` | Section 5.8's last example, with a fraction and an offset of +00:20 |
| DT-1996 | `plainDateTimeFromOrNull("1996-12-19T16:39:57-08:00")` | `"1996-12-19T16:39:57"` | R-DATE-TIME, R-FULL-DATE, R-PARTIAL-TIME | `python3 -I ../specs/rfc3339-temporal.ref.py datetime 1996-12-19T16:39:57-08:00` | Section 5.8's second example, with a numeric offset |
| DT-LEAP | `plainDateTimeFromOrNull("1990-12-31T15:59:60-08:00")` | `"1990-12-31T15:59:59"` | R-DATE-TIME, R-FULL-DATE, R-PARTIAL-TIME | `python3 -I ../specs/rfc3339-temporal.ref.py datetime 1990-12-31T15:59:60-08:00` | Section 5.8's leap second at -08:00, read as second 59 |
| DT-1937 | `plainDateTimeFromOrNull("1937-01-01T12:00:27.87+00:20")` | `"1937-01-01T12:00:27.87"` | R-DATE-TIME, R-FULL-DATE, R-PARTIAL-TIME, R-SECFRAC | `python3 -I ../specs/rfc3339-temporal.ref.py datetime 1937-01-01T12:00:27.87+00:20` | Section 5.8's last example, with a fraction and an offset of +00:20 |
| DATE-ONLY | `plainDateFromOrNull("1985-04-12")` | `"1985-04-12"` | R-FULL-DATE, R-FULLYEAR | `python3 -I ../specs/rfc3339-temporal.ref.py date 1985-04-12` | Section 5.8's first date, a full-date alone |
| DATE-FEB29 | `plainDateFromOrNull("1996-02-29")` | `"1996-02-29"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1996-02-29` | February 29 of a leap year |
| TIME-ONLY | `plainTimeFromOrNull("23:20:50.52")` | `"23:20:50.52"` | R-PARTIAL-TIME, R-SECFRAC, R-HOUR | `python3 -I ../specs/rfc3339-temporal.ref.py time 23:20:50.52` | Section 5.8's first time, a partial-time alone, at hour 23 |
| TIME-MAX | `plainTimeFromOrNull("23:59:59.999999999")` | `"23:59:59.999999999"` | R-PARTIAL-TIME, R-HOUR, R-MINUTE, R-SECOND, R-SECFRAC | `python3 -I ../specs/rfc3339-temporal.ref.py time 23:59:59.999999999` | the last hour, minute and second, with nine fraction digits |
| DT-LOWER-T | `plainDateTimeFromOrNull("1996-12-19t16:39:57-08:00")` | `"1996-12-19T16:39:57"` | R-LOWER | `python3 -I ../specs/rfc3339-temporal.ref.py datetime 1996-12-19t16:39:57-08:00` | Section 5.8's second example with a lower-case t |
