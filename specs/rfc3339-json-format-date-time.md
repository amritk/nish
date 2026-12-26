---
title: "RFC 3339 Date and Time Formats for nish/json-format"
abbrev: nish/json-format
docname: draft-rfc3339-json-format-date-time-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-26
keyword:
  - RFC 3339
  - date-time
  - JSON Schema
author:
  - name: Nish Authors
    org: nish
normative:
  RFC3339:

--- abstract

A profile of RFC 3339 for nish/json-format (std/json-format.ts): `isDateTime`, `isDate` and `isTime`, which answer whether a whole string is a `date-time`, a `full-date` or a `full-time`.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

These are the checks behind JSON Schema's `date-time`, `date` and `time`
formats. Each reads the grammar of {{Section 5.6 of RFC3339}} within the limits
of {{Section 5.7 of RFC3339}}, over the whole string.

# Interface

~~~ ts-interface
// module: nish/json-format
export const isDateTime = (s: string): boolean
export const isDate = (s: string): boolean
export const isTime = (s: string): boolean
~~~

# Dates

> full-date = date-fullyear "-" date-month "-" date-mday
> {{Section 5.6 of RFC3339}}
{: #R-FULL-DATE gi="blockquote"}

> date-fullyear = 4DIGIT
> {{Section 5.6 of RFC3339}}
{: #R-YEAR gi="blockquote"}

> date-month = 2DIGIT ; 01-12
> {{Section 5.6 of RFC3339}}
{: #R-MONTH gi="blockquote"}

> date-mday = 2DIGIT ; 01-28, 01-29, 01-30, 01-31 based on ; month/year
> {{Section 5.6 of RFC3339}}
{: #R-MDAY gi="blockquote"}

> The grammar element date-mday represents the day number within the current month. The maximum value varies based on the month and year as follows:
> {{Section 5.7 of RFC3339}}
{: #R-MDAY-MAX gi="blockquote"}


isDate MUST answer true when the whole string is a `full-date` whose month and
day the calendar of its year has, and false for every other string.
{: #R-DATE-ANSWER}

# Times

> full-time = partial-time time-offset
> {{Section 5.6 of RFC3339}}
{: #R-FULL-TIME gi="blockquote"}

> partial-time = time-hour ":" time-minute ":" time-second [time-secfrac]
> {{Section 5.6 of RFC3339}}
{: #R-PARTIAL-TIME gi="blockquote"}

> time-hour = 2DIGIT ; 00-23
> {{Section 5.6 of RFC3339}}
{: #R-HOUR gi="blockquote"}

> Although ISO 8601 permits the hour to be "24", this profile of ISO 8601 only allows values between "00" and "23" for the hour in order to reduce confusion.
> {{Section 5.7 of RFC3339}}
{: #R-HOUR-24 gi="blockquote"}

> time-minute = 2DIGIT ; 00-59
> {{Section 5.6 of RFC3339}}
{: #R-MINUTE gi="blockquote"}

> time-second = 2DIGIT ; 00-58, 00-59, 00-60 based on leap second ; rules
> {{Section 5.6 of RFC3339}}
{: #R-SECOND gi="blockquote"}

> At all other times the maximum value of time-second is "59".
> {{Section 5.7 of RFC3339}}
{: #R-SECOND-59 gi="blockquote"}

> Further, in time zones other than "Z", the leap second point is shifted by the zone offset (so it happens at the same instant around the globe).
> {{Section 5.7 of RFC3339}}
{: #R-LEAP-SHIFT gi="blockquote"}

> time-secfrac = "." 1\*DIGIT
> {{Section 5.6 of RFC3339}}
{: #R-FRACTION gi="blockquote"}

> time-offset = "Z" / time-numoffset
> {{Section 5.6 of RFC3339}}
{: #R-OFFSET gi="blockquote"}

> time-numoffset = ("+" / "-") time-hour ":" time-minute
> {{Section 5.6 of RFC3339}}
{: #R-NUMOFFSET gi="blockquote"}


isTime MUST answer true when the whole string is a `full-time` within the limits
above, and false for every other string.
{: #R-TIME-ANSWER}

A second of 60 MUST be answered true where the time is 23:59 in UTC once the
offset is taken off, and false at every other time of day.
{: #R-LEAP-SECOND}

The date is no part of that rule: isDateTime does not check that a second of 60
ends a month, or that a leap second was announced for that day.

# Dates with a Time

> date-time = full-date "T" full-time
> {{Section 5.6 of RFC3339}}
{: #R-DATE-TIME gi="blockquote"}

> NOTE: Per [ABNF] and ISO8601, the "T" and "Z" characters in this syntax may alternatively be lower case "t" or "z" respectively.
> {{Section 5.6 of RFC3339}}
{: #R-LOWER-CASE gi="blockquote"}


isDateTime MUST answer true when the whole string is a `date-time` whose date
isDate accepts and whose time isTime accepts, and false for every other string.
A space in place of the "T" is refused.
{: #R-DATE-TIME-ANSWER}

~~~ ts-property
// P-JOIN covers R-DATE-TIME, R-DATE-TIME-ANSWER — a date-time is a date, a T and a time
// samples: 200
forall (y: string /* 4..4 digit */, m: string /* 1..1 "0123456789" */, d: string /* 2..2 "0123" */, h: string /* 2..2 "012" */, t: string /* 2..2 "0123456" */) => {
  const date = y + "-0" + m + "-" + d;
  const time = h + ":" + t + ":" + t + "Z";
  return isDateTime(date + "T" + time) == (isDate(date) && isTime(time));
}
~~~

~~~ ts-property
// P-LENGTH-DATE covers R-FULL-DATE, R-DATE-ANSWER — any text after a date is refused
forall (a: string /* 1..4 ascii-printable */) => !isDate("1985-04-12" + a) && !isDate(a + "1985-04-12")
~~~

~~~ ts-property
// P-FRACTION covers R-FRACTION — a fraction of any length is accepted
forall (f: string /* 1..60 digit */) => isTime("23:20:50." + f + "Z") && isDateTime("1985-04-12T23:20:50." + f + "-08:00")
~~~

~~~ ts-property
// P-OFFSET covers R-OFFSET, R-NUMOFFSET — a time with no offset, or with text after it, is refused
forall (a: string /* 1..4 " !09:+-.zZ" */) => !isTime("23:20:50Z" + a) && !isTime("23:20:50+08:00" + a) && !isTime("23:20:50")
~~~

~~~ ts-property
// P-SPACE covers R-DATE-TIME, R-DATE-TIME-ANSWER — a character other than T or t between the date and the time is refused
forall (a: string /* 1..1 " _-:SUsuZ0" */) => !isDateTime("1985-04-12" + a + "23:20:50Z")
~~~

# Test Vectors

The rows marked §5.8 are the examples RFC 3339 prints. Every row's source is a
reference written from §5.6 and §5.7, which also checks each date against
Python's `datetime`.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| DT-EXAMPLE-1 | `isDateTime("1985-04-12T23:20:50.52Z")` | `true` | R-DATE-TIME, R-FRACTION, R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1985-04-12T23:20:50.52Z"'` | §5.8: 20 minutes and 50.52 seconds after the 23rd hour |
| DT-EXAMPLE-2 | `isDateTime("1996-12-19T16:39:57-08:00")` | `true` | R-DATE-TIME, R-NUMOFFSET, R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1996-12-19T16:39:57-08:00"'` | §5.8: an offset of -08:00 |
| DT-EXAMPLE-3 | `isDateTime("1990-12-31T23:59:60Z")` | `true` | R-LEAP-SECOND, R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1990-12-31T23:59:60Z"'` | §5.8: the leap second at the end of 1990 |
| DT-EXAMPLE-4 | `isDateTime("1990-12-31T15:59:60-08:00")` | `true` | R-LEAP-SECOND, R-LEAP-SHIFT, R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1990-12-31T15:59:60-08:00"'` | §5.8: the same leap second in Pacific Standard Time |
| DT-EXAMPLE-5 | `isDateTime("1937-01-01T12:00:27.87+00:20")` | `true` | R-NUMOFFSET, R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1937-01-01T12:00:27.87+00:20"'` | §5.8: noon in the Netherlands, 20 minutes ahead of UTC |
| DT-LOWER | `isDateTime("1985-04-12t23:20:50.52z")` | `true` | R-LOWER-CASE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1985-04-12t23:20:50.52z"'` | t and z in lower case |
| DT-LOWER-T | `isDateTime("1985-04-12t23:20:50.52Z")` | `true` | R-LOWER-CASE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1985-04-12t23:20:50.52Z"'` | t alone in lower case |
| DT-SPACE | `isDateTime("1985-04-12 23:20:50.52Z")` | `false` | R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1985-04-12 23:20:50.52Z"'` | a space for the T |
| DT-BAD-DATE | `isDateTime("1985-04-31T23:20:50.52Z")` | `false` | R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1985-04-31T23:20:50.52Z"'` | a day April does not have, with a good time |
| DT-BAD-TIME | `isDateTime("1985-04-12T24:20:50.52Z")` | `false` | R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1985-04-12T24:20:50.52Z"'` | hour 24, with a good date |
| DT-BAD-LEAP | `isDateTime("1990-12-31T22:59:60Z")` | `false` | R-LEAP-SECOND, R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1990-12-31T22:59:60Z"'` | a leap second an hour early |
| DT-DATE-ONLY | `isDateTime("1985-04-12")` | `false` | R-DATE-TIME, R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1985-04-12"'` | a date alone |
| DT-DATE-T | `isDateTime("1985-04-12T")` | `false` | R-DATE-TIME, R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1985-04-12T"'` | a date and a T |
| DT-TIME-ONLY | `isDateTime("23:20:50.52Z")` | `false` | R-DATE-TIME, R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"23:20:50.52Z"'` | a time alone |
| DT-NO-OFFSET | `isDateTime("1985-04-12T23:20:50.52")` | `false` | R-OFFSET, R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"1985-04-12T23:20:50.52"'` | no offset |
| DT-EMPTY | `isDateTime("")` | `false` | R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '""'` | the empty string |
| DT-BASIC | `isDateTime("19850412T232050Z")` | `false` | R-FULL-DATE, R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"19850412T232050Z"'` | ISO 8601's basic format |
| DT-TWO-DIGIT-YEAR | `isDateTime("85-04-12T23:20:50Z")` | `false` | R-YEAR, R-DATE-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date-time '"85-04-12T23:20:50Z"'` | a year of two digits |
| D-EXAMPLE | `isDate("1985-04-12")` | `true` | R-FULL-DATE, R-DATE-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-04-12"'` | the date of §5.8's first example |
| D-YEAR-0 | `isDate("0000-01-01")` | `true` | R-YEAR | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"0000-01-01"'` | the first year the grammar can write |
| D-YEAR-0-LEAP | `isDate("0000-02-29")` | `true` | R-YEAR, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"0000-02-29"'` | year 0 is a multiple of 400 |
| D-YEAR-9999 | `isDate("9999-12-31")` | `true` | R-YEAR | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"9999-12-31"'` | the last day the grammar can write |
| D-MAX-01 | `isDate("2021-01-31")` | `true` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-01-31"'` | the last day of month 1 |
| D-OVER-01 | `isDate("2021-01-32")` | `false` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-01-32"'` | one day past the end of month 1 |
| D-MAX-02 | `isDate("2021-02-28")` | `true` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-02-28"'` | the last day of month 2 |
| D-OVER-02 | `isDate("2021-02-29")` | `false` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-02-29"'` | one day past the end of month 2 |
| D-MAX-03 | `isDate("2021-03-31")` | `true` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-03-31"'` | the last day of month 3 |
| D-OVER-03 | `isDate("2021-03-32")` | `false` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-03-32"'` | one day past the end of month 3 |
| D-MAX-04 | `isDate("2021-04-30")` | `true` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-04-30"'` | the last day of month 4 |
| D-OVER-04 | `isDate("2021-04-31")` | `false` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-04-31"'` | one day past the end of month 4 |
| D-MAX-05 | `isDate("2021-05-31")` | `true` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-05-31"'` | the last day of month 5 |
| D-OVER-05 | `isDate("2021-05-32")` | `false` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-05-32"'` | one day past the end of month 5 |
| D-MAX-06 | `isDate("2021-06-30")` | `true` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-06-30"'` | the last day of month 6 |
| D-OVER-06 | `isDate("2021-06-31")` | `false` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-06-31"'` | one day past the end of month 6 |
| D-MAX-07 | `isDate("2021-07-31")` | `true` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-07-31"'` | the last day of month 7 |
| D-OVER-07 | `isDate("2021-07-32")` | `false` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-07-32"'` | one day past the end of month 7 |
| D-MAX-08 | `isDate("2021-08-31")` | `true` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-08-31"'` | the last day of month 8 |
| D-OVER-08 | `isDate("2021-08-32")` | `false` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-08-32"'` | one day past the end of month 8 |
| D-MAX-09 | `isDate("2021-09-30")` | `true` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-09-30"'` | the last day of month 9 |
| D-OVER-09 | `isDate("2021-09-31")` | `false` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-09-31"'` | one day past the end of month 9 |
| D-MAX-10 | `isDate("2021-10-31")` | `true` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-10-31"'` | the last day of month 10 |
| D-OVER-10 | `isDate("2021-10-32")` | `false` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-10-32"'` | one day past the end of month 10 |
| D-MAX-11 | `isDate("2021-11-30")` | `true` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-11-30"'` | the last day of month 11 |
| D-OVER-11 | `isDate("2021-11-31")` | `false` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-11-31"'` | one day past the end of month 11 |
| D-MAX-12 | `isDate("2021-12-31")` | `true` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-12-31"'` | the last day of month 12 |
| D-OVER-12 | `isDate("2021-12-32")` | `false` | R-MDAY, R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2021-12-32"'` | one day past the end of month 12 |
| D-LEAP-2020 | `isDate("2020-02-29")` | `true` | R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2020-02-29"'` | 29 February of 2020, a multiple of 4 |
| D-LEAP-2016 | `isDate("2016-02-29")` | `true` | R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2016-02-29"'` | 29 February of 2016, a multiple of 4 and not of 5 |
| D-LEAP-2015 | `isDate("2015-02-29")` | `false` | R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2015-02-29"'` | 29 February of 2015, a multiple of 5 and not of 4 |
| D-LEAP-2000 | `isDate("2000-02-29")` | `true` | R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2000-02-29"'` | 29 February of 2000, a multiple of 400 |
| D-LEAP-1900 | `isDate("1900-02-29")` | `false` | R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1900-02-29"'` | 29 February of 1900, a multiple of 100 and not of 400 |
| D-LEAP-2100 | `isDate("2100-02-29")` | `false` | R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2100-02-29"'` | 29 February of 2100, a multiple of 100 and not of 400 |
| D-LEAP-2022 | `isDate("2022-02-29")` | `false` | R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2022-02-29"'` | 29 February of 2022, even and no multiple of 4 |
| D-LEAP-30 | `isDate("2020-02-30")` | `false` | R-MDAY-MAX | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"2020-02-30"'` | 30 February of a leap year |
| D-MONTH-0 | `isDate("1985-00-12")` | `false` | R-MONTH | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-00-12"'` | month 0 |
| D-MONTH-13 | `isDate("1985-13-12")` | `false` | R-MONTH | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-13-12"'` | month 13 |
| D-MONTH-20 | `isDate("1985-20-12")` | `false` | R-MONTH | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-20-12"'` | month 20 |
| D-DAY-0 | `isDate("1985-04-00")` | `false` | R-MDAY | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-04-00"'` | day 0 |
| D-DAY-10 | `isDate("1985-10-10")` | `true` | R-MONTH, R-MDAY | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-10-10"'` | month 10 and day 10 |
| D-DAY-99 | `isDate("1985-01-99")` | `false` | R-MDAY | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-01-99"'` | day 99 |
| D-YEAR-5 | `isDate("11985-04-12")` | `false` | R-YEAR | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"11985-04-12"'` | a year of five digits |
| D-YEAR-SIGN | `isDate("+985-04-12")` | `false` | R-YEAR | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"+985-04-12"'` | a sign in the year |
| D-MONTH-1-DIGIT | `isDate("1985-4-12")` | `false` | R-MONTH | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-4-12"'` | a month of one digit |
| D-DAY-1-DIGIT | `isDate("1985-04-1")` | `false` | R-MDAY | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-04-1"'` | a day of one digit |
| D-SLASH-1 | `isDate("1985/04-12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985/04-12"'` | a slash for the first hyphen |
| D-SLASH-2 | `isDate("1985-04/12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-04/12"'` | a slash for the second hyphen |
| D-EMPTY | `isDate("")` | `false` | R-DATE-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '""'` | the empty string |
| D-TRAILING-Z | `isDate("1985-04-12Z")` | `false` | R-DATE-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-04-12Z"'` | a Z after the date |
| D-DATE-TIME | `isDate("1985-04-12T23:20:50.52Z")` | `false` | R-DATE-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-04-12T23:20:50.52Z"'` | a whole date-time |
| D-DIGIT-0-SLASH | `isDate("/985-04-12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"/985-04-12"'` | a slash, next to the digits in ASCII, at offset 0 |
| D-DIGIT-0-COLON | `isDate(":985-04-12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '":985-04-12"'` | a colon, next to the digits in ASCII, at offset 0 |
| D-DIGIT-1-SLASH | `isDate("1/85-04-12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1/85-04-12"'` | a slash, next to the digits in ASCII, at offset 1 |
| D-DIGIT-1-COLON | `isDate("1:85-04-12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1:85-04-12"'` | a colon, next to the digits in ASCII, at offset 1 |
| D-DIGIT-2-SLASH | `isDate("19/5-04-12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"19/5-04-12"'` | a slash, next to the digits in ASCII, at offset 2 |
| D-DIGIT-2-COLON | `isDate("19:5-04-12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"19:5-04-12"'` | a colon, next to the digits in ASCII, at offset 2 |
| D-DIGIT-3-SLASH | `isDate("198/-04-12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"198/-04-12"'` | a slash, next to the digits in ASCII, at offset 3 |
| D-DIGIT-3-COLON | `isDate("198:-04-12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"198:-04-12"'` | a colon, next to the digits in ASCII, at offset 3 |
| D-DIGIT-5-SLASH | `isDate("1985-/4-12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-/4-12"'` | a slash, next to the digits in ASCII, at offset 5 |
| D-DIGIT-5-COLON | `isDate("1985-:4-12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-:4-12"'` | a colon, next to the digits in ASCII, at offset 5 |
| D-DIGIT-6-SLASH | `isDate("1985-0/-12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-0/-12"'` | a slash, next to the digits in ASCII, at offset 6 |
| D-DIGIT-6-COLON | `isDate("1985-0:-12")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-0:-12"'` | a colon, next to the digits in ASCII, at offset 6 |
| D-DIGIT-8-SLASH | `isDate("1985-04-/2")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-04-/2"'` | a slash, next to the digits in ASCII, at offset 8 |
| D-DIGIT-8-COLON | `isDate("1985-04-:2")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-04-:2"'` | a colon, next to the digits in ASCII, at offset 8 |
| D-DIGIT-9-SLASH | `isDate("1985-04-1/")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-04-1/"'` | a slash, next to the digits in ASCII, at offset 9 |
| D-DIGIT-9-COLON | `isDate("1985-04-1:")` | `false` | R-FULL-DATE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-04-1:"'` | a colon, next to the digits in ASCII, at offset 9 |
| D-FULLWIDTH | `isDate("1985-04-1２")` | `false` | R-MDAY | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py date '"1985-04-1２"'` | a fullwidth digit two |
| T-EXAMPLE | `isTime("23:20:50.52Z")` | `true` | R-FULL-TIME, R-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50.52Z"'` | the time of §5.8's first example |
| T-LOWER-Z | `isTime("23:20:50.52z")` | `true` | R-LOWER-CASE, R-OFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50.52z"'` | z in lower case |
| T-MIDNIGHT | `isTime("00:00:00Z")` | `true` | R-HOUR, R-MINUTE, R-SECOND | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"00:00:00Z"'` | the first second of a day |
| T-LAST | `isTime("23:59:59Z")` | `true` | R-HOUR, R-MINUTE, R-SECOND | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:59:59Z"'` | the last second of an ordinary day |
| T-HOUR-24 | `isTime("24:00:00Z")` | `false` | R-HOUR, R-HOUR-24 | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"24:00:00Z"'` | hour 24, which ISO 8601 permits |
| T-HOUR-19 | `isTime("19:00:00Z")` | `true` | R-HOUR | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"19:00:00Z"'` | hour 19 |
| T-HOUR-30 | `isTime("30:00:00Z")` | `false` | R-HOUR | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"30:00:00Z"'` | hour 30 |
| T-MINUTE-60 | `isTime("23:60:00Z")` | `false` | R-MINUTE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:60:00Z"'` | minute 60 |
| T-SECOND-60 | `isTime("12:00:60Z")` | `false` | R-SECOND-59, R-LEAP-SECOND | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"12:00:60Z"'` | second 60 at noon |
| T-SECOND-61 | `isTime("23:59:61Z")` | `false` | R-SECOND, R-LEAP-SECOND | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:59:61Z"'` | second 61 where a leap second may be |
| T-LEAP-UTC | `isTime("23:59:60Z")` | `true` | R-LEAP-SECOND | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:59:60Z"'` | a leap second in UTC |
| T-LEAP-LOWER | `isTime("23:59:60z")` | `true` | R-LEAP-SECOND, R-LOWER-CASE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:59:60z"'` | a leap second with z in lower case |
| T-LEAP-FRACTION | `isTime("23:59:60.123Z")` | `true` | R-LEAP-SECOND, R-FRACTION | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:59:60.123Z"'` | a fraction of a leap second |
| T-LEAP-MINUTE | `isTime("23:58:60Z")` | `false` | R-LEAP-SECOND | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:58:60Z"'` | second 60 a minute early |
| T-LEAP-HOUR | `isTime("22:59:60Z")` | `false` | R-LEAP-SECOND | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"22:59:60Z"'` | second 60 an hour early |
| T-LEAP-ZERO | `isTime("00:00:60Z")` | `false` | R-LEAP-SECOND | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"00:00:60Z"'` | second 60 a minute late |
| T-LEAP-WEST | `isTime("15:59:60-08:00")` | `true` | R-LEAP-SHIFT | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"15:59:60-08:00"'` | the leap second of §5.8, west of UTC |
| T-LEAP-EAST | `isTime("01:29:60+01:30")` | `true` | R-LEAP-SHIFT | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"01:29:60+01:30"'` | a leap second east of UTC, after local midnight |
| T-LEAP-EAST-SAME-DAY | `isTime("23:59:60+00:00")` | `true` | R-LEAP-SHIFT | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:59:60+00:00"'` | a leap second at a zero offset |
| T-LEAP-MINUS-ZERO | `isTime("23:59:60-00:00")` | `true` | R-LEAP-SHIFT | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:59:60-00:00"'` | a leap second at the unknown local offset -00:00 |
| T-LEAP-FAR-EAST | `isTime("23:58:60+23:59")` | `true` | R-LEAP-SHIFT | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:58:60+23:59"'` | a leap second at the largest offset east |
| T-LEAP-FAR-WEST | `isTime("00:00:60-23:59")` | `true` | R-LEAP-SHIFT | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"00:00:60-23:59"'` | a leap second at the largest offset west |
| T-LEAP-EAST-WRONG | `isTime("23:59:60+01:00")` | `false` | R-LEAP-SHIFT | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:59:60+01:00"'` | local 23:59 at +01:00 is 22:59 in UTC |
| T-LEAP-WEST-WRONG | `isTime("23:59:60-01:00")` | `false` | R-LEAP-SHIFT | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:59:60-01:00"'` | local 23:59 at -01:00 is 00:59 in UTC |
| T-LEAP-SIGN | `isTime("01:29:60-01:30")` | `false` | R-LEAP-SHIFT | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"01:29:60-01:30"'` | the sign of the offset counts |
| T-LEAP-HALF | `isTime("05:29:60+05:30")` | `true` | R-LEAP-SHIFT | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"05:29:60+05:30"'` | a leap second at +05:30 |
| T-LEAP-HALF-WRONG | `isTime("05:59:60+05:30")` | `false` | R-LEAP-SHIFT | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"05:59:60+05:30"'` | the minutes of the offset count |
| T-FRACTION-1 | `isTime("23:20:50.0Z")` | `true` | R-FRACTION | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50.0Z"'` | a fraction of one digit |
| T-FRACTION-LONG | `isTime("23:20:50.000000000000000000000001Z")` | `true` | R-FRACTION | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50.000000000000000000000001Z"'` | a fraction of 24 digits |
| T-FRACTION-NONE | `isTime("23:20:50.Z")` | `false` | R-FRACTION | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50.Z"'` | a point and no digit |
| T-FRACTION-COMMA | `isTime("23:20:50,52Z")` | `false` | R-FRACTION | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50,52Z"'` | ISO 8601's comma for the point |
| T-FRACTION-SLASH | `isTime("23:20:50.5/Z")` | `false` | R-FRACTION | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50.5/Z"'` | a slash after a fraction digit |
| T-FRACTION-COLON | `isTime("23:20:50.5:Z")` | `false` | R-FRACTION | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50.5:Z"'` | a colon after a fraction digit |
| T-FRACTION-END | `isTime("23:20:50.52")` | `false` | R-OFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50.52"'` | a fraction and no offset |
| T-FRACTION-OFFSET | `isTime("23:20:50.52+05:30")` | `true` | R-FRACTION, R-NUMOFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50.52+05:30"'` | a fraction and a numeric offset |
| T-OFFSET-NONE | `isTime("23:20:50")` | `false` | R-OFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50"'` | no offset |
| T-OFFSET-MAX | `isTime("23:20:50+23:59")` | `true` | R-NUMOFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50+23:59"'` | the largest offset |
| T-OFFSET-MIN | `isTime("23:20:50-23:59")` | `true` | R-NUMOFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50-23:59"'` | the least offset |
| T-OFFSET-UNKNOWN | `isTime("23:20:50-00:00")` | `true` | R-NUMOFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50-00:00"'` | the unknown local offset of §4.3 |
| T-OFFSET-24 | `isTime("23:20:50+24:00")` | `false` | R-NUMOFFSET, R-HOUR | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50+24:00"'` | an offset of 24 hours |
| T-OFFSET-60 | `isTime("23:20:50+01:60")` | `false` | R-NUMOFFSET, R-MINUTE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50+01:60"'` | an offset of 60 minutes |
| T-OFFSET-SHORT | `isTime("23:20:50+01")` | `false` | R-NUMOFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50+01"'` | an offset with no minutes |
| T-OFFSET-BASIC | `isTime("23:20:50+0100")` | `false` | R-NUMOFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50+0100"'` | an offset with no colon |
| T-OFFSET-6 | `isTime("23:20:50+01000")` | `false` | R-NUMOFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50+01000"'` | a digit for the offset's colon |
| T-OFFSET-LONG | `isTime("23:20:50+01:000")` | `false` | R-NUMOFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50+01:000"'` | an offset of three minute digits |
| T-OFFSET-HOUR-X | `isTime("23:20:50+0x:00")` | `false` | R-NUMOFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50+0x:00"'` | a letter in the offset's hour |
| T-OFFSET-MINUTE-X | `isTime("23:20:50+01:0x")` | `false` | R-NUMOFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50+01:0x"'` | a letter in the offset's minute |
| T-OFFSET-Z-LONG | `isTime("23:20:50ZZ")` | `false` | R-OFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50ZZ"'` | two Zs |
| T-OFFSET-NO-SIGN | `isTime("23:20:50 01:00")` | `false` | R-NUMOFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50 01:00"'` | a space for the sign |
| T-OFFSET-LETTER | `isTime("23:20:50A")` | `false` | R-OFFSET | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:50A"'` | a military zone letter |
| T-NO-SECONDS | `isTime("23:20Z")` | `false` | R-PARTIAL-TIME | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20Z"'` | no seconds |
| T-HOUR-1-DIGIT | `isTime("3:20:50Z")` | `false` | R-HOUR | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"3:20:50Z"'` | an hour of one digit |
| T-COLON-1 | `isTime("23-20:50Z")` | `false` | R-PARTIAL-TIME | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23-20:50Z"'` | a hyphen for the first colon |
| T-COLON-2 | `isTime("23:20-50Z")` | `false` | R-PARTIAL-TIME | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20-50Z"'` | a hyphen for the second colon |
| T-EMPTY | `isTime("")` | `false` | R-TIME-ANSWER | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '""'` | the empty string |
| T-HOUR-X | `isTime("2x:20:50Z")` | `false` | R-HOUR | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"2x:20:50Z"'` | a letter in the hour |
| T-MINUTE-X | `isTime("23:x0:50Z")` | `false` | R-MINUTE | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:x0:50Z"'` | a letter in the minute |
| T-SECOND-X | `isTime("23:20:5xZ")` | `false` | R-SECOND | `python3 -I ../specs/rfc3339-json-format-date-time.ref.py time '"23:20:5xZ"'` | a letter in the second |

# Out of Scope

Out of scope: isDuration, the grammar of RFC 3339's informational Appendix A, which no spec covers yet.

Out of scope: isIpv4, an RFC 2673 format.

Out of scope: isIpv6, an RFC 4291 format.

Out of scope: isHostname, an RFC 1123 format.

Out of scope: isEmail, an RFC 5321 format.

Out of scope: isRegex, nish/regex's own grammar.

Out of scope: isUuid, an RFC 4122 format; see specs/rfc4122-json-format-uuid.md.

Out of scope: isUri, an RFC 3986 format; see specs/rfc3986-json-format-uri.md.

Out of scope: isUriReference, an RFC 3986 format; see specs/rfc3986-json-format-uri.md.

Out of scope: isIri, an RFC 3987 format; see specs/rfc3987-json-format-iri.md.

Out of scope: isIriReference, an RFC 3987 format; see specs/rfc3987-json-format-iri.md.

Out of scope: isUriTemplate, an RFC 6570 format; see specs/rfc6570-json-format-uri-template.md.

Out of scope: jsonFormatId, the dispatcher's name lookup, which is this module's own interface.

Out of scope: jsonFormatCheck, the dispatcher over these predicates, which is this module's own interface.

Out of scope: jsonFormatValidate, the two dispatcher calls in one.

Out of scope: JSON_FORMAT_VALID, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_INVALID, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_UNKNOWN, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_DATE_TIME, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_DATE, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_TIME, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_DURATION, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_EMAIL, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_HOSTNAME, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_IPV4, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_IPV6, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_UUID, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_URI, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_URI_REFERENCE, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_IRI, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_IRI_REFERENCE, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_URI_TEMPLATE, a constant the dispatcher answers or takes.

Out of scope: JSON_FORMAT_REGEX, a constant the dispatcher answers or takes.
