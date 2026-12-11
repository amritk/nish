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
scripts/rfc-unspecified.txt), and the forms of ISO 8601 outside RFC
3339's profile (a basic-format date such as 19850412, an offset with no
colon, a time with no seconds, a comma before the fraction). No row
below reads them. A space in place of the T, which Section 5.6's NOTE
lets an application choose, is read: the row DT-SPACE reads it.

The readers' refusals are not tested here: the Out of Scope section says why. Each reader's
answer for the text it accepts is tested; its null answer is not.

Out of scope: plainDateFrom, the same reader as plainDateFromOrNull answering a `Result<PlainDate, string>`, which no ts-interface type declares; plainDateFromOrNull answers null exactly where it answers `Err`

Out of scope: plainTimeFrom, the same reader as plainTimeFromOrNull answering a `Result<PlainTime, string>`, which no ts-interface type declares; plainTimeFromOrNull answers null exactly where it answers `Err`

Out of scope: plainDateTimeFrom, the same reader as plainDateTimeFromOrNull answering a `Result<PlainDateTime, string>`, which no ts-interface type declares; plainDateTimeFromOrNull answers null exactly where it answers `Err`

Out of scope: plainYearMonthFromOrNull, a reader of a year and month, which RFC 3339 Section 5.6 has no production for

Out of scope: plainYearMonthFrom, the same reader as plainYearMonthFromOrNull answering a `Result`, and a year and month, which RFC 3339 Section 5.6 has no production for

Out of scope: plainMonthDayFromOrNull, a reader of a month and day, which RFC 3339 Section 5.6 has no production for

Out of scope: plainMonthDayFrom, the same reader as plainMonthDayFromOrNull answering a `Result`, and a month and day, which RFC 3339 Section 5.6 has no production for

Out of scope: instantFromOrNull, the reader of a date-time as a UTC instant, "Z" included; it answers an Instant, whose projection to text is a profile of its own, not this Plain one

Out of scope: instantFrom, the same reader as instantFromOrNull answering a `Result`

Out of scope: zonedDateTimeFromOrNull, the reader of RFC 9557's bracketed time zone, which needs a zone database; RFC 9557 is listed in scripts/rfc-unspecified.txt

Out of scope: zonedDateTimeFrom, the same reader as zonedDateTimeFromOrNull answering a `Result`

Out of scope: durationFromOrNull, the reader of an ISO 8601 duration, RFC 3339 Appendix A's informative grammar, not Section 5.6's

Out of scope: durationFrom, the same reader as durationFromOrNull answering a `Result`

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
example alone, the last day of every month (February 28 of a common year,
February 29 of 1980, 1996, 2000 and 2020), the last second of a day,
fractions of one, three and nine digits and one with trailing zeros, a
full-time alone, the first and last dates alone and as date-times with
the largest offset, a space for the T, and a date-time with a lower-case
t. RFC 3339 prints no Plain value, so each
expected answer below is computed by `--run-sources` from the command in
its Source cell: `specs/rfc3339-temporal.ref.py`, a reader of Section
5.6's grammar and Section 5.7's limits written for this spec with
Python's `re`, which uses the standard library only and shares no code
with nish/temporal. It is not an independent reading of RFC 3339: where
RFC 3339 leaves a choice to the reader (the "Z" offset, second 60, a
full-date alone read as a date-time), it restates this profile's choice,
so a row checks the module against the profile, and only the grammar's
digits and ranges against RFC 3339 itself. Its first argument names the reader (date, time,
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
| TIME-FRAC9 | `plainTimeFromOrNull("1985-04-12T23:59:59.999999999+00:00")` | `"23:59:59.999999999"` | R-DATE-TIME, R-PARTIAL-TIME, R-SECFRAC | `python3 -I ../specs/rfc3339-temporal.ref.py time 1985-04-12T23:59:59.999999999+00:00` | a date-time with nine fraction digits, read for its time |
| DT-FRAC9 | `plainDateTimeFromOrNull("1985-04-12T23:59:59.999999999-00:00")` | `"1985-04-12T23:59:59.999999999"` | R-DATE-TIME, R-PARTIAL-TIME, R-SECFRAC | `python3 -I ../specs/rfc3339-temporal.ref.py datetime 1985-04-12T23:59:59.999999999-00:00` | a date-time with nine fraction digits and the -00:00 offset |
| TIME-0530 | `plainTimeFromOrNull("1996-12-19T00:00:00.1+05:30")` | `"00:00:00.1"` | R-DATE-TIME, R-PARTIAL-TIME, R-HOUR, R-SECFRAC | `python3 -I ../specs/rfc3339-temporal.ref.py time 1996-12-19T00:00:00.1+05:30` | midnight with a one-digit fraction and an offset of +05:30 |
| DT-YEAR0 | `plainDateTimeFromOrNull("0000-01-01T00:00:00+00:00")` | `"0000-01-01T00:00:00"` | R-FULLYEAR, R-DATE-TIME | `python3 -I ../specs/rfc3339-temporal.ref.py datetime 0000-01-01T00:00:00+00:00` | the first day of year 0000, Section 5.6's smallest date-fullyear |
| DT-YEAR9999 | `plainDateTimeFromOrNull("9999-12-31T23:59:59+23:59")` | `"9999-12-31T23:59:59"` | R-FULLYEAR, R-MONTH, R-MDAY, R-DATE-TIME | `python3 -I ../specs/rfc3339-temporal.ref.py datetime 9999-12-31T23:59:59+23:59` | the last second of year 9999 at the largest offset, +23:59 |
| DT-SPACE | `plainDateTimeFromOrNull("1996-12-19 16:39:57-08:00")` | `"1996-12-19T16:39:57"` | R-DATE-TIME | `python3 -I ../specs/rfc3339-temporal.ref.py datetime "1996-12-19 16:39:57-08:00"` | Section 5.8's second example with a space for the T |
| DATE-2000 | `plainDateFromOrNull("2000-02-29")` | `"2000-02-29"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 2000-02-29` | February 29 of 2000, a leap year by the 400-year rule |
| DATE-APR30 | `plainDateFromOrNull("1996-04-30")` | `"1996-04-30"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1996-04-30` | the last day of a 30-day month |
| DATE-JAN31 | `plainDateFromOrNull("1996-01-31")` | `"1996-01-31"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1996-01-31` | the last day of January, a 31-day month |
| DATE-MAR31 | `plainDateFromOrNull("1996-03-31")` | `"1996-03-31"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1996-03-31` | the last day of March, a 31-day month |
| DATE-MAY31 | `plainDateFromOrNull("1996-05-31")` | `"1996-05-31"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1996-05-31` | the last day of May, a 31-day month |
| DATE-JUL31 | `plainDateFromOrNull("1996-07-31")` | `"1996-07-31"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1996-07-31` | the last day of July, a 31-day month |
| DATE-AUG31 | `plainDateFromOrNull("1996-08-31")` | `"1996-08-31"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1996-08-31` | the last day of August, a 31-day month |
| DATE-OCT31 | `plainDateFromOrNull("1996-10-31")` | `"1996-10-31"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1996-10-31` | the last day of October, a 31-day month |
| DATE-JUN30 | `plainDateFromOrNull("1996-06-30")` | `"1996-06-30"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1996-06-30` | the last day of June, a 30-day month |
| DATE-SEP30 | `plainDateFromOrNull("1996-09-30")` | `"1996-09-30"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1996-09-30` | the last day of September, a 30-day month |
| DATE-NOV30 | `plainDateFromOrNull("1996-11-30")` | `"1996-11-30"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1996-11-30` | the last day of November, a 30-day month |
| DATE-FEB28 | `plainDateFromOrNull("1985-02-28")` | `"1985-02-28"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1985-02-28` | February 28 of a common year |
| DATE-1980 | `plainDateFromOrNull("1980-02-29")` | `"1980-02-29"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1980-02-29` | February 29 of 1980, a leap year by the 4-year rule |
| DATE-2020 | `plainDateFromOrNull("2020-02-29")` | `"2020-02-29"` | R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 2020-02-29` | February 29 of 2020, a leap year by the 4-year rule |
| DATE-9999 | `plainDateFromOrNull("9999-12-31")` | `"9999-12-31"` | R-FULL-DATE, R-FULLYEAR, R-MONTH, R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 9999-12-31` | the last full-date alone, with a month and day of 10 or more |
| DATE-1219 | `plainDateFromOrNull("1996-12-19")` | `"1996-12-19"` | R-FULL-DATE, R-FULLYEAR, R-MONTH, R-MDAY | `python3 -I ../specs/rfc3339-temporal.ref.py date 1996-12-19` | Section 5.8's second date alone, every pair of digits two different digits |
| DATE-0000 | `plainDateFromOrNull("0000-01-01")` | `"0000-01-01"` | R-FULL-DATE, R-FULLYEAR | `python3 -I ../specs/rfc3339-temporal.ref.py date 0000-01-01` | the first full-date alone |
| TIME-FRAC3 | `plainTimeFromOrNull("1985-04-12T23:20:50.001+01:00")` | `"23:20:50.001"` | R-DATE-TIME, R-SECFRAC | `python3 -I ../specs/rfc3339-temporal.ref.py time 1985-04-12T23:20:50.001+01:00` | a date-time with a three-digit fraction, read for its time |
| TIME-TRIM | `plainTimeFromOrNull("12:00:00.500")` | `"12:00:00.5"` | R-PARTIAL-TIME, R-SECFRAC | `python3 -I ../specs/rfc3339-temporal.ref.py time 12:00:00.500` | a fraction with trailing zeros, printed without them |
| TIME-OFFSET | `plainTimeFromOrNull("16:39:57-08:00")` | `"16:39:57"` | R-PARTIAL-TIME | `python3 -I ../specs/rfc3339-temporal.ref.py time 16:39:57-08:00` | a full-time alone, a partial-time with its offset |

# Out of Scope

The readers' refusals. Section 5.6's grammar refuses a date and time with
no T or space between them, a two-digit year, a 13th month and hour 24,
and this profile refuses the "Z" offset; each reader answers null for
them. No row here expects that null. vector 0.8.0 reads a class result
back through its `/* project */` method and refuses a null Expected for
it: a row `plainDateFromOrNull("85-04-12")` expecting `null` is refused
by `vector spec extract` with "Expected: plainDateFromOrNull returns
string, not null". Nor can the refusal be written as an out-of-scope
export, which extract refuses with "plainDateFromOrNull is a function
under test, so it cannot be out of scope". The form a null row needs (a
projected class result that may be null) is filed by VSPEC S7 (#2680);
until it lands, nish/temporal's own tests hold the refusals.

contracts/rfc3339-temporal.survivors.json lists, with a reason each, the
lines of std/temporal.ts whose mutants no row here can kill. Most are
reached only through a class outside these readers (Duration, Instant,
ZonedDateTime, rounding and difference). The rest are lines only a
refusal reaches, equivalent forms of the readers' fast paths and default
parameters, and printing that no RFC 3339 value reaches, such as a year
outside 0000 to 9999.
