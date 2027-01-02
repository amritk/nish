---
title: "nish/net/http-fields — field names, field values and HTTP-date"
abbrev: nish/net/http-fields
docname: draft-rfc9110-http-fields-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-26
author:
  - name: Nish Authors
    org: nish
normative:
  RFC9110:
--- abstract

Status: proposed. Module: std/net/http-fields.ts (nish/net/http-fields).
httpFieldNameValid and httpFieldValueValid say whether a program may send
octets as an HTTP field name or a field value (RFC 9110 Sections 5.1 and
5.5), and httpDateWrite writes an instant as an IMF-fixdate (Section 5.6.7).
A name is held to lowercase, as HTTP/2 and HTTP/3 send it.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

The module holds what the HTTP code of `nish/net` shares. This profile covers its two field checkers and its date writer. Python's
`email.utils.formatdate` and a transcription of the RFC's ABNF, both in
`specs/rfc9110-http-fields.ref.py`, are the second source of the vectors the
RFC does not print.

# Interface

~~~ ts-interface
// module: nish/net/http-fields
export const httpFieldNameValid = (name: u8[]): boolean
export const httpFieldValueValid = (value: u8[]): boolean
export const httpDateWrite = (out: u8[] /* out 29 */, seconds: i64): u8[] | null
~~~

httpDateWrite writes its date into a buffer the caller hands it; null here is
the -1 it returns when it wrote nothing.

# Field Names

Definition: a field name is a token, and a token is one or more of the
letters, the digits and the fifteen marks of `tchar` (RFC 9110 Sections 5.1
and 5.6.2).
{: #R-TOKEN}

> Delimiters are chosen from the set of US-ASCII visual characters not allowed in a token (DQUOTE and "(),/:;<=>?@[\\]{}").
> {{Section 5.6.2 of RFC9110}}
{: #R-DELIMITERS gi="blockquote"}

~~~ ts-property
// P-DELIMITER covers R-DELIMITERS, R-NAME-BAD — a delimiter anywhere in a name makes it invalid
forall (a: string /* 0..8 "abcxyz019-" */, c: string /* 1..1 "\"(),/:;<=>?@[\\]{}" */, b: string /* 0..8 "abcxyz019-" */) => httpFieldNameValid(utf8(a + c + b)) === false
~~~

## Names a Program May Send {#name-ok}

httpFieldNameValid MUST return true for one or more `tchar` octets whose
letters are all lowercase.
{: #R-NAME-OK}

~~~ ts-property
// P-NAME-OK covers R-TOKEN, R-NAME-OK — every string of lowercase tchar is a valid name
forall (n: string /* 1..40 "!#$%&'*+-.^_`|~0123456789abcdefghijklmnopqrstuvwxyz" */) => httpFieldNameValid(utf8(n)) === true
~~~

## Names It Refuses {#name-bad}

> Field names are case-insensitive and ought to be registered within the "Hypertext Transfer Protocol (HTTP) Field Name Registry"; see Section 16.3.1.
> {{Section 5.1 of RFC9110}}
{: #R-NAME-CASE gi="blockquote"}

httpFieldNameValid MUST return false for an empty name, for an octet outside
`tchar`, and for an uppercase letter.
{: #R-NAME-BAD}

Note: a token may hold an uppercase letter by RFC 9110. HTTP/2 and HTTP/3
carry names in lowercase (RFC 9113 Section 8.2.1, RFC 9114 Section 4.2), and
because names are case-insensitive a program loses nothing by writing them so.

~~~ ts-property
// P-UPPER covers R-NAME-CASE, R-NAME-BAD — a name is valid in lowercase and invalid with an uppercase letter in it
forall (a: string /* 0..8 "abcxyz019-" */, c: string /* 1..1 "ABCDEFGHIJKLMNOPQRSTUVWXYZ" */) => httpFieldNameValid(utf8(a + c)) === false && httpFieldNameValid(utf8(a + c.toLowerCase())) === true
~~~

# Field Values

## Values a Program May Send {#value-ok}

httpFieldValueValid MUST return true for an empty value, and for one that is
free of CR, LF and NUL and whose first and last octets are both something
else than SP or HTAB.
{: #R-VALUE-OK}

Note: this accepts more than the `field-value` rule of RFC 9110 Section 5.5.
That section calls a value with any control octet but an inner HTAB invalid.
httpFieldValueValid applies the narrower check of RFC 9113 Section 8.2.1 and
RFC 9114 Section 4.2, which refuses CR, LF, NUL and whitespace at an edge, and
lets the other control octets pass.

~~~ ts-property
// P-VALUE-OK covers R-VALUE-OK — printable octets with any spaces and tabs between them are a valid value
forall (a: string /* 1..8 "!az09~:;\"" */, m: string /* 0..24 " \tabc,=/" */, b: string /* 1..8 "!az09~:;\"" */) => httpFieldValueValid(utf8(a + m + b)) === true
~~~

## Values It Refuses {#value-bad}

> A field value does not include leading or trailing whitespace.
> {{Section 5.5 of RFC9110}}
{: #R-VALUE-EDGE gi="blockquote"}

The RFC also has a parser of received messages drop that whitespace first.
httpFieldValueValid checks a value a program is about to send, so that rule is
outside this profile.

> Field values containing CR, LF, or NUL characters are invalid and dangerous, due to the varying ways that implementations might parse and interpret those characters; a recipient of CR, LF, or NUL within a field value MUST either reject the message or replace each of those characters with SP before further processing or forwarding of that message.
> {{Section 5.5 of RFC9110}}
{: #R-VALUE-CONTROL gi="blockquote"}

httpFieldValueValid MUST return false for a value that holds CR, LF or NUL,
and for one that starts or ends with SP or HTAB.
{: #R-VALUE-BAD}

~~~ ts-property
// P-VALUE-CONTROL covers R-VALUE-CONTROL, R-VALUE-BAD — CR, LF or NUL anywhere makes a value invalid
forall (a: u8[] /* 0..16 */, b: u8[] /* 0..16 */) => httpFieldValueValid(concat(a, concat([0d], b))) === false && httpFieldValueValid(concat(a, concat([0a], b))) === false && httpFieldValueValid(concat(a, concat([00], b))) === false
~~~

~~~ ts-property
// P-VALUE-EDGE covers R-VALUE-EDGE, R-VALUE-BAD — a space or tab at either edge makes a value invalid
forall (v: u8[] /* 0..16 */, s: string /* 1..1 " \t" */) => httpFieldValueValid(concat(utf8(s), v)) === false && httpFieldValueValid(concat(v, utf8(s))) === false
~~~

# Dates

> When a sender generates a field that contains one or more timestamps defined as HTTP-date, the sender MUST generate those timestamps in the IMF-fixdate format.
> {{Section 5.6.7 of RFC9110}}
{: #R-DATE gi="blockquote"}

The RFC also has a recipient accept two obsolete formats. httpDateWrite only
writes, so that rule is outside this profile.

> An HTTP-date value represents time as an instance of Coordinated Universal Time (UTC).
> {{Section 5.6.7 of RFC9110}}
{: #R-DATE-UTC gi="blockquote"}

> HTTP-date is case sensitive.
> {{Section 5.6.7 of RFC9110}}
{: #R-DATE-CASE gi="blockquote"}

> A sender MUST NOT generate additional whitespace in an HTTP-date beyond that specifically included as SP in the grammar.
> {{Section 5.6.7 of RFC9110}}
{: #R-DATE-SPACE gi="blockquote"}

~~~ ts-property
// P-DATE-SIZE covers R-DATE, R-DATE-SPACE — every date is the 29 octets of an IMF-fixdate, with its separators in place
forall (n: i64 /* 0..253402300799 */) => unwrap(httpDateWrite(n)).length === 29 && unwrap(httpDateWrite(n)).slice(3, 5) === utf8(", ") && unwrap(httpDateWrite(n)).slice(25, 29) === utf8(" GMT")
~~~

~~~ ts-property
// P-DATE-DAY covers R-DATE-UTC — a UTC day is 86400 seconds, so the date is the day's and the time is the second's
forall (d: i64 /* 0..2932896 */, s: i64 /* 0..86399 */) => unwrap(httpDateWrite(d * 86400 + s)).slice(0, 17) === unwrap(httpDateWrite(d * 86400)).slice(0, 17) && unwrap(httpDateWrite(d * 86400 + s)).slice(17, 29) === unwrap(httpDateWrite(s)).slice(17, 29)
~~~

~~~ ts-property
// P-DATE-ERA covers R-DATE — the calendar repeats every 400 years, 146097 days, weekday included
forall (n: i64 /* 0..240779519999 */) => unwrap(httpDateWrite(n + 12622780800)).slice(0, 12) === unwrap(httpDateWrite(n)).slice(0, 12) && unwrap(httpDateWrite(n + 12622780800)).slice(16, 29) === unwrap(httpDateWrite(n)).slice(16, 29)
~~~

## Seconds Without a Date {#date-bad}

httpDateWrite MUST return null for a second before 1970 and for one after
9999-12-31T23:59:59Z, 253402300799, the last whose year has the four digits
of the `year` rule.
{: #R-DATE-RANGE}

~~~ ts-property
// P-DATE-BEFORE covers R-DATE-RANGE — no second before 1970 has a date
forall (n: i64 /* -9007199254740991..-1 */) => httpDateWrite(n) === null
~~~

~~~ ts-property
// P-DATE-AFTER covers R-DATE-RANGE — no second after the year 9999 has a date
forall (n: i64 /* 253402300800..9007199254740991 */) => httpDateWrite(n) === null
~~~

# Test Vectors

| Id | Call | Expected | Covers | Source | Title |
| --- | --- | --- | --- | --- | --- |
| V-NAME | `httpFieldNameValid("content-type")` | `true` | R-TOKEN, R-NAME-OK | `python3 -I ../specs/rfc9110-http-fields.ref.py name "636f6e74656e742d74797065"` | an ordinary field name |
| V-NAME-MARKS | `httpFieldNameValid([78 2d 61 21 23 24 25 26 27 2a 2b 2d 2e 5e 5f 7c 7e 60])` | `true` | R-TOKEN, R-NAME-OK | `python3 -I ../specs/rfc9110-http-fields.ref.py name "782d612123242526272a2b2d2e5e5f7c7e60"` | every mark of tchar |
| V-NAME-RANGES | `httpFieldNameValid("az09")` | `true` | R-TOKEN, R-NAME-OK | `python3 -I ../specs/rfc9110-http-fields.ref.py name "617a3039"` | the first and last letter and digit |
| V-NAME-ONE | `httpFieldNameValid("a")` | `true` | R-TOKEN, R-NAME-OK | `python3 -I ../specs/rfc9110-http-fields.ref.py name "61"` | a name of one octet |
| V-NAME-EMPTY | `httpFieldNameValid([])` | `false` | R-TOKEN, R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name ""` | a token has at least one octet |
| V-NAME-UPPER | `httpFieldNameValid("Content-type")` | `false` | R-NAME-CASE, R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "436f6e74656e742d74797065"` | an uppercase first letter |
| V-NAME-UPPER-A | `httpFieldNameValid("xA")` | `false` | R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "7841"` | the first uppercase letter |
| V-NAME-UPPER-Z | `httpFieldNameValid("xZ")` | `false` | R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "785a"` | the last uppercase letter |
| V-NAME-SPACE | `httpFieldNameValid("content type")` | `false` | R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "636f6e74656e742074797065"` | a space inside a name |
| V-NAME-COLON | `httpFieldNameValid("content-type:")` | `false` | R-DELIMITERS, R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "636f6e74656e742d747970653a"` | a colon, just past the digits, would end the name |
| V-NAME-PSEUDO | `httpFieldNameValid(":path")` | `false` | R-DELIMITERS, R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "3a70617468"` | a pseudo-header's name is not a token |
| V-NAME-NUL | `httpFieldNameValid([61 00])` | `false` | R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "6100"` | NUL |
| V-NAME-LF | `httpFieldNameValid([61 0a])` | `false` | R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "610a"` | LF |
| V-NAME-CR | `httpFieldNameValid([61 0d])` | `false` | R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "610d"` | CR |
| V-NAME-DEL | `httpFieldNameValid([61 7f])` | `false` | R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "617f"` | 0x7f, just past the last mark |
| V-NAME-OBS | `httpFieldNameValid([61 80])` | `false` | R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "6180"` | 0x80, the first octet past US-ASCII |
| V-NAME-FF | `httpFieldNameValid([61 ff])` | `false` | R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "61ff"` | 0xff, the last octet |
| V-NAME-OBS-LETTER | `httpFieldNameValid([61 e1])` | `false` | R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "61e1"` | 0xe1, a lowercase letter with its top bit set |
| V-NAME-SLASH | `httpFieldNameValid("a/")` | `false` | R-DELIMITERS, R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "612f"` | 0x2f, just before the digits |
| V-NAME-AT | `httpFieldNameValid("a@")` | `false` | R-DELIMITERS, R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "6140"` | 0x40, just before the uppercase letters |
| V-NAME-BRACKET | `httpFieldNameValid("a[")` | `false` | R-DELIMITERS, R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "615b"` | 0x5b, just past the uppercase letters |
| V-NAME-BRACE | `httpFieldNameValid("a{")` | `false` | R-DELIMITERS, R-NAME-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py name "617b"` | 0x7b, just past the lowercase letters |
| V-VALUE | `httpFieldValueValid("text/html; charset=utf-8")` | `true` | R-VALUE-OK | `python3 -I ../specs/rfc9110-http-fields.ref.py value "746578742f68746d6c3b20636861727365743d7574662d38"` | an ordinary field value with an inner space |
| V-VALUE-EMPTY | `httpFieldValueValid([])` | `true` | R-VALUE-OK | `python3 -I ../specs/rfc9110-http-fields.ref.py value ""` | field-value may be empty |
| V-VALUE-ONE | `httpFieldValueValid("a")` | `true` | R-VALUE-OK | `python3 -I ../specs/rfc9110-http-fields.ref.py value "61"` | a value of one octet |
| V-VALUE-INNER | `httpFieldValueValid([61 20 09 20 62])` | `true` | R-VALUE-OK | `python3 -I ../specs/rfc9110-http-fields.ref.py value "6120092062"` | spaces and a tab between two octets |
| V-VALUE-OBS | `httpFieldValueValid([80 ff])` | `true` | R-VALUE-OK | `python3 -I ../specs/rfc9110-http-fields.ref.py value "80ff"` | obs-text, from its first octet to its last |
| V-VALUE-VCHAR | `httpFieldValueValid("!~")` | `true` | R-VALUE-OK | `python3 -I ../specs/rfc9110-http-fields.ref.py value "217e"` | the first and last VCHAR |
| V-VALUE-CTL | `httpFieldValueValid([61 01 09 0b 0c 0e 1f 7f 62])` | `true` | R-VALUE-OK | {{value-ok}} | control octets other than CR, LF and NUL pass, those beside LF and CR among them |
| V-VALUE-CTL-EDGE | `httpFieldValueValid([01])` | `true` | R-VALUE-OK | {{value-ok}} | a control octet other than SP and HTAB passes at an edge |
| V-VALUE-FIFTEEN | `httpFieldValueValid([61 61 61 61 61 61 61 61 61 61 61 61 61 61 61])` | `true` | R-VALUE-OK | `python3 -I ../specs/rfc9110-http-fields.ref.py value "616161616161616161616161616161"` | a value of 15 octets |
| V-VALUE-SIXTEEN | `httpFieldValueValid([61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61])` | `true` | R-VALUE-OK | `python3 -I ../specs/rfc9110-http-fields.ref.py value "61616161616161616161616161616161"` | a value of 16 octets |
| V-VALUE-NUL | `httpFieldValueValid([61 00 62])` | `false` | R-VALUE-CONTROL, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "610062"` | NUL inside a value |
| V-VALUE-NUL-FIRST | `httpFieldValueValid([00 61])` | `false` | R-VALUE-CONTROL, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "0061"` | NUL first |
| V-VALUE-NUL-LAST | `httpFieldValueValid([61 00])` | `false` | R-VALUE-CONTROL, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "6100"` | NUL last |
| V-VALUE-LF | `httpFieldValueValid([61 0a 62])` | `false` | R-VALUE-CONTROL, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "610a62"` | LF inside a value |
| V-VALUE-LF-FIRST | `httpFieldValueValid([0a 61])` | `false` | R-VALUE-CONTROL, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "0a61"` | LF first |
| V-VALUE-LF-LAST | `httpFieldValueValid([61 0a])` | `false` | R-VALUE-CONTROL, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "610a"` | LF last |
| V-VALUE-CR | `httpFieldValueValid([61 0d 62])` | `false` | R-VALUE-CONTROL, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "610d62"` | CR inside a value |
| V-VALUE-CR-FIRST | `httpFieldValueValid([0d 61])` | `false` | R-VALUE-CONTROL, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "0d61"` | CR first |
| V-VALUE-CR-LAST | `httpFieldValueValid([61 0d])` | `false` | R-VALUE-CONTROL, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "610d"` | CR last |
| V-VALUE-SPLIT | `httpFieldValueValid([61 0d 0a 73 65 74 2d 63 6f 6f 6b 69 65 3a 20 62 3d 63])` | `false` | R-VALUE-CONTROL, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "610d0a7365742d636f6f6b69653a20623d63"` | a value that would start a second field line |
| V-VALUE-LONG-FIRST | `httpFieldValueValid([0a 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61])` | `false` | R-VALUE-CONTROL, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "0a6161616161616161616161616161616161616161616161616161616161616161"` | LF first in a value of 33 octets |
| V-VALUE-LONG-MIDDLE | `httpFieldValueValid([61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 0d 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61 61])` | `false` | R-VALUE-CONTROL, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "616161616161616161616161616161610d61616161616161616161616161616161"` | CR as the middle octet of a value of 33 |
| V-VALUE-LEAD-SP | `httpFieldValueValid(" a")` | `false` | R-VALUE-EDGE, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "2061"` | a leading SP |
| V-VALUE-TRAIL-SP | `httpFieldValueValid("a ")` | `false` | R-VALUE-EDGE, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "6120"` | a trailing SP |
| V-VALUE-ONLY-SP | `httpFieldValueValid([20])` | `false` | R-VALUE-EDGE, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "20"` | a lone SP |
| V-VALUE-LEAD-HTAB | `httpFieldValueValid([09 61])` | `false` | R-VALUE-EDGE, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "0961"` | a leading HTAB |
| V-VALUE-TRAIL-HTAB | `httpFieldValueValid([61 09])` | `false` | R-VALUE-EDGE, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "6109"` | a trailing HTAB |
| V-VALUE-ONLY-HTAB | `httpFieldValueValid([09])` | `false` | R-VALUE-EDGE, R-VALUE-BAD | `python3 -I ../specs/rfc9110-http-fields.ref.py value "09"` | a lone HTAB |
| V-DATE-RFC | `httpDateWrite(784111777)` | `"Sun, 06 Nov 1994 08:49:37 GMT"` | R-DATE, R-DATE-CASE | `python3 -I ../specs/rfc9110-http-fields.ref.py printed 784111777` | RFC 9110 §5.6.7's IMF-fixdate, read from the RFC |
| V-DATE-EPOCH | `httpDateWrite(0)` | `"Thu, 01 Jan 1970 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 0` | the epoch |
| V-DATE-LAST | `httpDateWrite(253402300799)` | `"Fri, 31 Dec 9999 23:59:59 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 253402300799` | the last second with a four-digit year |
| V-DATE-ONE | `httpDateWrite(1)` | `"Thu, 01 Jan 1970 00:00:01 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1` | one second after the epoch |
| V-DATE-MINUTE | `httpDateWrite(60)` | `"Thu, 01 Jan 1970 00:01:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 60` | the first minute |
| V-DATE-HOUR | `httpDateWrite(3600)` | `"Thu, 01 Jan 1970 01:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 3600` | the first hour |
| V-DATE-DAY-END | `httpDateWrite(86399)` | `"Thu, 01 Jan 1970 23:59:59 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 86399` | the last second of a day |
| V-DATE-DAY-2 | `httpDateWrite(86400)` | `"Fri, 02 Jan 1970 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 86400` | the first second of the next day |
| V-DATE-M01-FIRST | `httpDateWrite(1672531200)` | `"Sun, 01 Jan 2023 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1672531200` | the first day of January |
| V-DATE-M01-LAST | `httpDateWrite(1675168496)` | `"Tue, 31 Jan 2023 12:34:56 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1675168496` | the last day of January in a common year |
| V-DATE-M02-FIRST | `httpDateWrite(1675209600)` | `"Wed, 01 Feb 2023 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1675209600` | the first day of February |
| V-DATE-M02-LAST | `httpDateWrite(1677587696)` | `"Tue, 28 Feb 2023 12:34:56 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1677587696` | the last day of February in a common year |
| V-DATE-M03-FIRST | `httpDateWrite(1677628800)` | `"Wed, 01 Mar 2023 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1677628800` | the first day of March |
| V-DATE-M03-LAST | `httpDateWrite(1680266096)` | `"Fri, 31 Mar 2023 12:34:56 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1680266096` | the last day of March in a common year |
| V-DATE-M04-FIRST | `httpDateWrite(1680307200)` | `"Sat, 01 Apr 2023 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1680307200` | the first day of April |
| V-DATE-M04-LAST | `httpDateWrite(1682858096)` | `"Sun, 30 Apr 2023 12:34:56 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1682858096` | the last day of April in a common year |
| V-DATE-M05-FIRST | `httpDateWrite(1682899200)` | `"Mon, 01 May 2023 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1682899200` | the first day of May |
| V-DATE-M05-LAST | `httpDateWrite(1685536496)` | `"Wed, 31 May 2023 12:34:56 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1685536496` | the last day of May in a common year |
| V-DATE-M06-FIRST | `httpDateWrite(1685577600)` | `"Thu, 01 Jun 2023 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1685577600` | the first day of June |
| V-DATE-M06-LAST | `httpDateWrite(1688128496)` | `"Fri, 30 Jun 2023 12:34:56 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1688128496` | the last day of June in a common year |
| V-DATE-M07-FIRST | `httpDateWrite(1688169600)` | `"Sat, 01 Jul 2023 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1688169600` | the first day of July |
| V-DATE-M07-LAST | `httpDateWrite(1690806896)` | `"Mon, 31 Jul 2023 12:34:56 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1690806896` | the last day of July in a common year |
| V-DATE-M08-FIRST | `httpDateWrite(1690848000)` | `"Tue, 01 Aug 2023 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1690848000` | the first day of August |
| V-DATE-M08-LAST | `httpDateWrite(1693485296)` | `"Thu, 31 Aug 2023 12:34:56 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1693485296` | the last day of August in a common year |
| V-DATE-M09-FIRST | `httpDateWrite(1693526400)` | `"Fri, 01 Sep 2023 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1693526400` | the first day of September |
| V-DATE-M09-LAST | `httpDateWrite(1696077296)` | `"Sat, 30 Sep 2023 12:34:56 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1696077296` | the last day of September in a common year |
| V-DATE-M10-FIRST | `httpDateWrite(1696118400)` | `"Sun, 01 Oct 2023 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1696118400` | the first day of October |
| V-DATE-M10-LAST | `httpDateWrite(1698755696)` | `"Tue, 31 Oct 2023 12:34:56 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1698755696` | the last day of October in a common year |
| V-DATE-M11-FIRST | `httpDateWrite(1698796800)` | `"Wed, 01 Nov 2023 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1698796800` | the first day of November |
| V-DATE-M11-LAST | `httpDateWrite(1701347696)` | `"Thu, 30 Nov 2023 12:34:56 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1701347696` | the last day of November in a common year |
| V-DATE-M12-FIRST | `httpDateWrite(1701388800)` | `"Fri, 01 Dec 2023 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1701388800` | the first day of December |
| V-DATE-M12-LAST | `httpDateWrite(1704026096)` | `"Sun, 31 Dec 2023 12:34:56 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1704026096` | the last day of December in a common year |
| V-DATE-LEAP | `httpDateWrite(1709164800)` | `"Thu, 29 Feb 2024 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1709164800` | the leap day of a year divisible by 4 |
| V-DATE-LEAP-NEXT | `httpDateWrite(1709251200)` | `"Fri, 01 Mar 2024 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 1709251200` | the day after a leap day |
| V-DATE-1972 | `httpDateWrite(68169600)` | `"Tue, 29 Feb 1972 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 68169600` | the first leap day after the epoch |
| V-DATE-2000-LEAP | `httpDateWrite(951782400)` | `"Tue, 29 Feb 2000 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 951782400` | a year divisible by 400 has a leap day |
| V-DATE-2000-MAR | `httpDateWrite(951868800)` | `"Wed, 01 Mar 2000 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 951868800` | the first day of a 400-year era that starts in March |
| V-DATE-2000-END | `httpDateWrite(978307199)` | `"Sun, 31 Dec 2000 23:59:59 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 978307199` | the last day of a leap year |
| V-DATE-2100-FEB | `httpDateWrite(4107456000)` | `"Sun, 28 Feb 2100 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 4107456000` | the last day of February in a year divisible by 100 and not by 400 |
| V-DATE-2100-MAR | `httpDateWrite(4107542400)` | `"Mon, 01 Mar 2100 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 4107542400` | that year has no leap day |
| V-DATE-2400-LEAP | `httpDateWrite(13574563200)` | `"Tue, 29 Feb 2400 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 13574563200` | the next leap day of a year divisible by 400 |
| V-DATE-2400-MAR | `httpDateWrite(13574649600)` | `"Wed, 01 Mar 2400 00:00:00 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 13574649600` | the day after it |
| V-DATE-2038 | `httpDateWrite(2147483648)` | `"Tue, 19 Jan 2038 03:14:08 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 2147483648` | the first second past a signed 32-bit count |
| V-DATE-2106 | `httpDateWrite(4294967296)` | `"Sun, 07 Feb 2106 06:28:16 GMT"` | R-DATE, R-DATE-UTC | `python3 -I ../specs/rfc9110-http-fields.ref.py date 4294967296` | the first second past an unsigned 32-bit count |
| V-DATE-BEFORE | `httpDateWrite(-1)` | `null` | R-DATE-RANGE | {{date-bad}} | the second before the epoch |
| V-DATE-AFTER | `httpDateWrite(253402300800)` | `null` | R-DATE-RANGE | {{date-bad}} | the second after the last |
| V-DATE-MIN | `httpDateWrite(-9223372036854775808)` | `null` | R-DATE-RANGE | {{date-bad}} | the least i64 |
| V-DATE-MAX | `httpDateWrite(9223372036854775807)` | `null` | R-DATE-RANGE | {{date-bad}} | the greatest i64 |

# Out of Scope

Out of scope: HTTP_FIELDS_OK, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: HTTP_FIELDS_BAD_NAME, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: HTTP_FIELDS_BAD_VALUE, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: HTTP_FIELDS_CONNECTION_SPECIFIC, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: HTTP_FIELDS_PSEUDO_UNKNOWN, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: HTTP_FIELDS_PSEUDO_REPEATED, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: HTTP_FIELDS_PSEUDO_AFTER_FIELD, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: HTTP_FIELDS_PSEUDO_MISSING, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: HTTP_FIELDS_PSEUDO_FORBIDDEN, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: HTTP_FIELDS_BAD_PSEUDO_VALUE, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: HTTP_FIELDS_AUTHORITY_MISMATCH, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: HTTP_FIELDS_BAD_CONTENT_LENGTH, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: HTTP_FIELDS_DATE_REPEATED, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: HTTP_FIELDS_NO_LENGTH, a code httpFieldsCheckOutgoing and HttpFields answer with.

Out of scope: httpFieldIs, it compares a name with a string and RFC 9110 gives it no rule.

Out of scope: httpFieldBytes, it copies a string's octets.

Out of scope: httpFieldConnectionSpecific, it is RFC 9113 Section 8.2.2's list of names.

Out of scope: httpFieldSensitive, it is RFC 7541 Section 7.1.3's advice on what to index.

Out of scope: httpFieldsCheckOutgoing, it takes a list of octet strings, which the interface block has no type for.

Out of scope: HttpFields, a class that holds received fields, which RFC 9113 and RFC 9114 rule.

Out of scope: HTTP_DATE_SIZE, the length P-DATE-SIZE holds httpDateWrite to.

Out of scope: HTTP_DATE_LAST_SECOND, the second V-DATE-LAST and V-DATE-AFTER bound.

Out of scope: MediaType, a class that holds a parsed media type.

Out of scope: mediaTypeParse, it parses a received Content-Type into a class.

Out of scope: formDataDispositionParse, it parses RFC 7578's Content-Disposition into a class.

Out of scope: mediaTypeParam, it reads a parameter of the class mediaTypeParse returns.
