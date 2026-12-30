---
title: "Dotted-Quad IPv4 Addresses for nish/json-format"
abbrev: nish/json-format
docname: draft-rfc2673-json-format-ipv4-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-29
keyword:
  - IPv4
  - JSON Schema
author:
  - name: Nish Authors
    org: nish
normative:
  RFC2673:

--- abstract

A profile of RFC 2673 for nish/json-format (std/json-format.ts): `isIpv4`, which answers whether a whole string is a dotted-quad IPv4 address.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

`isIpv4` is the check behind JSON Schema's `ipv4` format. It reads the
`dotted-quad` rule of {{Section 3.2 of RFC2673}}, with one narrowing that
{{leading-zeros}} states. It takes no other part of that RFC: not the bit-string
labels around the rule, and not the prefix length that may follow it there.

# Interface

~~~ ts-interface
// module: nish/json-format
export const isIpv4 = (s: string): boolean
~~~

# The Dotted Quad

> dotted-quad = decbyte "." decbyte "." decbyte "." decbyte
> {{Section 3.2 of RFC2673}}
{: #R-QUAD gi="blockquote"}

> decbyte = 1\*3DIGIT
> {{Section 3.2 of RFC2673}}
{: #R-DECBYTE gi="blockquote"}

> Each number represented by a \<decbyte\> must be between 0 and 255, inclusive.
> {{Section 3.2 of RFC2673}}
{: #R-RANGE gi="blockquote"}

> A \<dotted-quad\> always has all four parts
> {{Section 3.2 of RFC2673}}
{: #R-FOUR gi="blockquote"}

isIpv4 MUST answer true when the whole string is a `dotted-quad` with every part
in range and no leading zero, and false for every other string.
{: #R-ANSWER}

# Leading Zeros {#leading-zeros}

isIpv4 MUST answer false when a part of more than one digit starts with `0`.
{: #R-LEADING-ZERO}

This is narrower than the RFC, whose `1*3DIGIT` admits `010`. Programs disagree
about such a part: some read it as decimal ten and others as octal eight. The
rule is this module's, and Python's `ipaddress` has the same one.

~~~ ts-property
// P-QUAD covers R-QUAD, R-RANGE, R-ANSWER — four parts without a leading zero are an address up to 255 each
forall (a: string /* 1..1 "123456789" */, b: string /* 0..1 digit */, c: string /* 1..1 "01" */, d: string /* 2..2 digit */) => isIpv4(a + b + ".0." + "1" + d + "." + a) && isIpv4("1.2.3." + a + b) && isIpv4(a + "." + a + b + ".1" + d + ".25" + c)
~~~

~~~ ts-property
// P-ZERO covers R-LEADING-ZERO — a zero before one or two digits is refused in any part
forall (a: string /* 1..2 digit */) => !isIpv4("0" + a + ".2.3.4") && !isIpv4("1.0" + a + ".3.4") && !isIpv4("1.2.0" + a + ".4") && !isIpv4("1.2.3.0" + a)
~~~

~~~ ts-property
// P-OVER covers R-RANGE — three digits from 300 up are refused
forall (a: string /* 1..1 "3456789" */, b: string /* 2..2 digit */) => !isIpv4(a + b + ".2.3.4") && !isIpv4("1.2.3." + a + b)
~~~

~~~ ts-property
// P-AROUND covers R-ANSWER — a character that is no digit, before or after an address, is refused
forall (a: string /* 1..4 " .-+:/;@aAxX%" */) => !isIpv4(a + "1.2.3.4") && !isIpv4("1.2.3.4" + a)
~~~

# Test Vectors

RFC 2673 prints no table of valid and invalid dotted quads, so every row's
source is a reference written from its grammar, which also stops unless Python's
`ipaddress` module gives the same answer.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| Q-DOC | `isIpv4("192.168.0.1")` | `true` | R-QUAD, R-ANSWER | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"192.168.0.1"'` | four parts |
| Q-ZEROS | `isIpv4("0.0.0.0")` | `true` | R-RANGE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"0.0.0.0"'` | every part at its least value |
| Q-ONES | `isIpv4("255.255.255.255")` | `true` | R-RANGE, R-DECBYTE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"255.255.255.255"'` | every part at its greatest value |
| Q-WIDTHS | `isIpv4("1.20.199.249")` | `true` | R-DECBYTE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.20.199.249"'` | parts of one, two and three digits |
| Q-TENS | `isIpv4("10.90.100.109")` | `true` | R-DECBYTE, R-LEADING-ZERO | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"10.90.100.109"'` | a zero that is not the first digit |
| Q-256-FIRST | `isIpv4("256.0.0.1")` | `false` | R-RANGE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"256.0.0.1"'` | 256 in the first part |
| Q-256-LAST | `isIpv4("1.0.0.256")` | `false` | R-RANGE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.0.0.256"'` | 256 in the last part |
| Q-999 | `isIpv4("1.999.0.1")` | `false` | R-RANGE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.999.0.1"'` | three nines |
| Q-FOUR-DIGITS | `isIpv4("1.1000.0.1")` | `false` | R-DECBYTE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.1000.0.1"'` | a part of four digits |
| Q-FOUR-LAST | `isIpv4("1.0.0.1000")` | `false` | R-DECBYTE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.0.0.1000"'` | a last part of four digits |
| Q-WRAP | `isIpv4("1.4294967297.0.1")` | `false` | R-DECBYTE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.4294967297.0.1"'` | a part that is 1 in 32 bits |
| Q-LEAD-FIRST | `isIpv4("01.2.3.4")` | `false` | R-LEADING-ZERO | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"01.2.3.4"'` | a leading zero in the first part |
| Q-LEAD-LAST | `isIpv4("1.2.3.04")` | `false` | R-LEADING-ZERO | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.2.3.04"'` | a leading zero in the last part |
| Q-LEAD-THREE | `isIpv4("1.2.034.4")` | `false` | R-LEADING-ZERO | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.2.034.4"'` | a leading zero before two digits |
| Q-ZERO-ZERO | `isIpv4("1.00.3.4")` | `false` | R-LEADING-ZERO | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.00.3.4"'` | two zeros |
| Q-THREE | `isIpv4("1.2.3")` | `false` | R-FOUR | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.2.3"'` | three parts |
| Q-FIVE | `isIpv4("1.2.3.4.5")` | `false` | R-FOUR | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.2.3.4.5"'` | five parts |
| Q-ONE | `isIpv4("16909060")` | `false` | R-FOUR | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"16909060"'` | one number |
| Q-EMPTY | `isIpv4("")` | `false` | R-ANSWER | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '""'` | the empty string |
| Q-DOT-FIRST | `isIpv4(".1.2.3")` | `false` | R-DECBYTE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '".1.2.3"'` | an empty first part |
| Q-DOT-TWICE | `isIpv4("1..2.3")` | `false` | R-DECBYTE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1..2.3"'` | an empty second part |
| Q-DOT-LAST | `isIpv4("1.2.3.")` | `false` | R-DECBYTE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.2.3."'` | an empty last part |
| Q-DOT-AFTER | `isIpv4("1.2.3.4.")` | `false` | R-ANSWER | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.2.3.4."'` | a dot after the fourth part |
| Q-COMMA | `isIpv4("1,2,3,4")` | `false` | R-QUAD | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1,2,3,4"'` | commas for the dots |
| Q-SLASH | `isIpv4("1.2.3./")` | `false` | R-DECBYTE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.2.3./"'` | the character before 0 |
| Q-COLON | `isIpv4("1.2.3.:")` | `false` | R-DECBYTE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"1.2.3.:"'` | the character after 9 |
| Q-HEX | `isIpv4("0x1.2.3.4")` | `false` | R-DECBYTE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"0x1.2.3.4"'` | a hexadecimal part |
| Q-SIGN | `isIpv4("+1.2.3.4")` | `false` | R-DECBYTE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"+1.2.3.4"'` | a sign |
| Q-PREFIX | `isIpv4("10.0.0.0/8")` | `false` | R-ANSWER | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"10.0.0.0/8"'` | a prefix length after |
| Q-FULLWIDTH | `isIpv4("１.2.3.4")` | `false` | R-DECBYTE | `python3 -I ../specs/rfc2673-json-format-ipv4.ref.py ipv4 '"１.2.3.4"'` | a fullwidth digit one, which is no digit of the grammar |

# Out of Scope

Out of scope: isDateTime, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isDate, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isTime, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isDuration, the grammar of RFC 3339's informational Appendix A, which no spec covers yet.

Out of scope: isIpv6, an RFC 4291 format; see specs/rfc4291-json-format-ipv6.md.

Out of scope: isHostname, an RFC 1123 format; see specs/rfc1123-json-format-hostname.md.

Out of scope: isEmail, an RFC 5321 and RFC 5322 format; see specs/rfc5321-json-format-email.md and specs/rfc5322-json-format-email.md.

Out of scope: isUuid, an RFC 4122 format; see specs/rfc4122-json-format-uuid.md.

Out of scope: isRegex, nish/regex's own grammar.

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
