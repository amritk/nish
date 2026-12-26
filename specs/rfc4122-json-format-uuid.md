---
title: "UUID Strings for nish/json-format"
abbrev: nish/json-format
docname: draft-rfc4122-json-format-uuid-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-26
keyword:
  - UUID
  - JSON Schema
author:
  - name: Nish Authors
    org: nish
normative:
  RFC4122:

--- abstract

A profile of RFC 4122 for nish/json-format (std/json-format.ts): `isUuid`, which answers whether a whole string is the string representation of a UUID.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

`isUuid` is the check behind JSON Schema's `uuid` format. It reads the string
representation of {{Section 3 of RFC4122}} and nothing else: it answers no field
of the UUID and does not judge its version or variant.

# Interface

~~~ ts-interface
// module: nish/json-format
export const isUuid = (s: string): boolean
~~~

# The String Representation

> UUID = time-low "-" time-mid "-" time-high-and-version "-" clock-seq-and-reserved clock-seq-low "-" node
> {{Section 3 of RFC4122}}
{: #R-UUID gi="blockquote"}

> time-low = 4hexOctet
> {{Section 3 of RFC4122}}
{: #R-TIME-LOW gi="blockquote"}

> time-mid = 2hexOctet
> {{Section 3 of RFC4122}}
{: #R-TIME-MID gi="blockquote"}

> time-high-and-version = 2hexOctet
> {{Section 3 of RFC4122}}
{: #R-TIME-HIGH gi="blockquote"}

> clock-seq-and-reserved = hexOctet
> {{Section 3 of RFC4122}}
{: #R-CLOCK-HIGH gi="blockquote"}

> clock-seq-low = hexOctet
> {{Section 3 of RFC4122}}
{: #R-CLOCK-LOW gi="blockquote"}

> node = 6hexOctet
> {{Section 3 of RFC4122}}
{: #R-NODE gi="blockquote"}

> hexOctet = hexDigit hexDigit
> {{Section 3 of RFC4122}}
{: #R-OCTET gi="blockquote"}

> hexDigit = "0" / "1" / "2" / "3" / "4" / "5" / "6" / "7" / "8" / "9" / "a" / "b" / "c" / "d" / "e" / "f" / "A" / "B" / "C" / "D" / "E" / "F"
> {{Section 3 of RFC4122}}
{: #R-DIGIT gi="blockquote"}

> The hexadecimal values "a" through "f" are output as lower case characters and are case insensitive on input.
> {{Section 3 of RFC4122}}
{: #R-CASE gi="blockquote"}

# The Answer

isUuid MUST answer true when the whole string matches the `UUID` rule, and false
for every other string.
{: #R-ANSWER}

isUuid MUST NOT read the version or the variant: a UUID of any version, the nil
UUID and one of a reserved variant are all answered true.
{: #R-ANY-VERSION}

~~~ ts-property
// P-SHAPE covers R-UUID, R-OCTET, R-ANSWER — hexadecimal digits in the five groups of the grammar are a UUID
forall (a: string /* 8..8 "0123456789abcdefABCDEF" */, b: string /* 4..4 "0123456789abcdefABCDEF" */, c: string /* 4..4 "0123456789abcdefABCDEF" */, d: string /* 4..4 "0123456789abcdefABCDEF" */, e: string /* 12..12 "0123456789abcdefABCDEF" */) => isUuid(a + "-" + b + "-" + c + "-" + d + "-" + e)
~~~

~~~ ts-property
// P-WRONG-LOW covers R-DIGIT, R-ANSWER — a character that is no hexadecimal digit, in any place of the first group, is refused
// samples: 200
forall (a: string /* 0..7 "0123456789abcdefABCDEF" */, b: string /* 0..7 "0123456789abcdefABCDEF" */, c: string /* 1..1 " !/:;@G`gz{~_." */) => !isUuid(a + c + b + "-7dec-11d0-a765-00a0c91e6bf6") where a.length + b.length == 7
~~~

~~~ ts-property
// P-WRONG-MID covers R-DIGIT, R-ANSWER — a character that is no hexadecimal digit, in any place of the three groups of four, is refused
// samples: 200
forall (a: string /* 0..3 "0123456789abcdefABCDEF" */, b: string /* 0..3 "0123456789abcdefABCDEF" */, c: string /* 1..1 " !/:;@G`gz{~_." */) => !isUuid("f81d4fae-" + a + c + b + "-11d0-a765-00a0c91e6bf6") && !isUuid("f81d4fae-7dec-" + a + c + b + "-a765-00a0c91e6bf6") && !isUuid("f81d4fae-7dec-11d0-" + a + c + b + "-00a0c91e6bf6") where a.length + b.length == 3
~~~

~~~ ts-property
// P-WRONG-NODE covers R-DIGIT, R-ANSWER — a character that is no hexadecimal digit, in any place of the last group, is refused
// samples: 200
forall (a: string /* 0..11 "0123456789abcdefABCDEF" */, b: string /* 0..11 "0123456789abcdefABCDEF" */, c: string /* 1..1 " !/:;@G`gz{~_." */) => !isUuid("f81d4fae-7dec-11d0-a765-" + a + c + b) where a.length + b.length == 11
~~~

~~~ ts-property
// P-LENGTH covers R-ANSWER — any text before or after a UUID is refused
forall (a: string /* 1..4 ascii-printable */) => !isUuid(a + "f81d4fae-7dec-11d0-a765-00a0c91e6bf6") && !isUuid("f81d4fae-7dec-11d0-a765-00a0c91e6bf6" + a)
~~~

~~~ ts-property
// P-CASE covers R-CASE — the case of the digits does not change the answer
forall (a: string /* 8..8 "0189abcdefABCDEFgG-" */) => isUuid(a + "-7dec-11d0-a765-00a0c91e6bf6") == isUuid(a.toLowerCase() + "-7dec-11d0-a765-00a0c91e6bf6")
~~~

# Test Vectors

The valid UUIDs are the ones RFC 4122 prints. Every row's source is a reference
written from the grammar, which also checks that Python's `uuid` module reads
each accepted string as the same UUID.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| U-EXAMPLE | `isUuid("f81d4fae-7dec-11d0-a765-00a0c91e6bf6")` | `true` | R-UUID, R-TIME-LOW, R-TIME-MID, R-TIME-HIGH, R-CLOCK-HIGH, R-CLOCK-LOW, R-NODE, R-OCTET, R-ANSWER | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"f81d4fae-7dec-11d0-a765-00a0c91e6bf6"'` | the UUID of Section 3's example |
| U-UPPER | `isUuid("F81D4FAE-7DEC-11D0-A765-00A0C91E6BF6")` | `true` | R-CASE, R-DIGIT | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"F81D4FAE-7DEC-11D0-A765-00A0C91E6BF6"'` | the same in upper case |
| U-MIXED | `isUuid("F81d4FAE-7dEC-11d0-A765-00a0C91e6bF6")` | `true` | R-CASE, R-DIGIT | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"F81d4FAE-7dEC-11d0-A765-00a0C91e6bF6"'` | the same in mixed case |
| U-NIL | `isUuid("00000000-0000-0000-0000-000000000000")` | `true` | R-ANY-VERSION | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"00000000-0000-0000-0000-000000000000"'` | the nil UUID of Section 4.1.7 |
| U-DNS | `isUuid("6ba7b810-9dad-11d1-80b4-00c04fd430c8")` | `true` | R-UUID, R-ANSWER | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"6ba7b810-9dad-11d1-80b4-00c04fd430c8"'` | NameSpace_DNS of Appendix C |
| U-URL | `isUuid("6ba7b811-9dad-11d1-80b4-00c04fd430c8")` | `true` | R-UUID, R-ANSWER | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"6ba7b811-9dad-11d1-80b4-00c04fd430c8"'` | NameSpace_URL of Appendix C |
| U-ALL-F | `isUuid("ffffffff-ffff-ffff-ffff-ffffffffffff")` | `true` | R-ANY-VERSION, R-DIGIT | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"ffffffff-ffff-ffff-ffff-ffffffffffff"'` | every bit set: version 15 and the variant reserved for future definition |
| U-DIGITS | `isUuid("01234567-89ab-cdef-ABCD-EF0123456789")` | `true` | R-DIGIT | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"01234567-89ab-cdef-ABCD-EF0123456789"'` | every hexadecimal digit, in both cases |
| U-URN | `isUuid("urn:uuid:f81d4fae-7dec-11d0-a765-00a0c91e6bf6")` | `false` | R-ANSWER | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"urn:uuid:f81d4fae-7dec-11d0-a765-00a0c91e6bf6"'` | Section 3's example URN, which is a URI and not a UUID |
| U-BRACES | `isUuid("{f81d4fae-7dec-11d0-a765-00a0c91e6bf6}")` | `false` | R-ANSWER | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"{f81d4fae-7dec-11d0-a765-00a0c91e6bf6}"'` | in braces |
| U-EMPTY | `isUuid("")` | `false` | R-ANSWER | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '""'` | the empty string |
| U-NO-DASH | `isUuid("f81d4fae7dec11d0a76500a0c91e6bf6")` | `false` | R-UUID | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"f81d4fae7dec11d0a76500a0c91e6bf6"'` | 32 digits and no hyphen |
| U-36-HEX | `isUuid("f81d4fae07dec011d00a765000a0c91e6bf6")` | `false` | R-UUID | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"f81d4fae07dec011d00a765000a0c91e6bf6"'` | 36 digits and no hyphen |
| U-DASH-1 | `isUuid("f81d4fae07dec-11d0-a765-00a0c91e6bf6")` | `false` | R-UUID | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"f81d4fae07dec-11d0-a765-00a0c91e6bf6"'` | a digit for the first hyphen |
| U-DASH-2 | `isUuid("f81d4fae-7dec011d0-a765-00a0c91e6bf6")` | `false` | R-UUID | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"f81d4fae-7dec011d0-a765-00a0c91e6bf6"'` | a digit for the second hyphen |
| U-DASH-3 | `isUuid("f81d4fae-7dec-11d00a765-00a0c91e6bf6")` | `false` | R-UUID | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"f81d4fae-7dec-11d00a765-00a0c91e6bf6"'` | a digit for the third hyphen |
| U-DASH-4 | `isUuid("f81d4fae-7dec-11d0-a765000a0c91e6bf6")` | `false` | R-UUID | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"f81d4fae-7dec-11d0-a765000a0c91e6bf6"'` | a digit for the fourth hyphen |
| U-DASH-MOVED | `isUuid("f81d4fa-e7dec-11d0-a765-00a0c91e6bf6")` | `false` | R-TIME-LOW, R-TIME-MID | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"f81d4fa-e7dec-11d0-a765-00a0c91e6bf6"'` | the first hyphen one place early |
| U-DASH-EXTRA | `isUuid("-81d4fae-7dec-11d0-a765-00a0c91e6bf6")` | `false` | R-DIGIT | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"-81d4fae-7dec-11d0-a765-00a0c91e6bf6"'` | a hyphen for the first digit |
| U-SHORT | `isUuid("f81d4fae-7dec-11d0-a765-00a0c91e6bf")` | `false` | R-NODE | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"f81d4fae-7dec-11d0-a765-00a0c91e6bf"'` | one digit short |
| U-LONG | `isUuid("f81d4fae-7dec-11d0-a765-00a0c91e6bf60")` | `false` | R-NODE | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"f81d4fae-7dec-11d0-a765-00a0c91e6bf60"'` | one digit more |
| U-G | `isUuid("g81d4fae-7dec-11d0-a765-00a0c91e6bf6")` | `false` | R-DIGIT | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"g81d4fae-7dec-11d0-a765-00a0c91e6bf6"'` | the letter after f |
| U-G-UPPER | `isUuid("F81D4FAE-7DEC-11D0-A765-00A0C91E6BFG")` | `false` | R-DIGIT | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"F81D4FAE-7DEC-11D0-A765-00A0C91E6BFG"'` | the letter after F, in the last place |
| U-FULLWIDTH | `isUuid("０81d4fae-7dec-11d0-a765-00a0c91e6bf6")` | `false` | R-DIGIT | `python3 -I ../specs/rfc4122-json-format-uuid.ref.py uuid '"０81d4fae-7dec-11d0-a765-00a0c91e6bf6"'` | a fullwidth digit zero, which is no digit of the grammar |

# Out of Scope

Out of scope: isDateTime, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isDate, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isTime, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isDuration, the grammar of RFC 3339's informational Appendix A, which no spec covers yet.

Out of scope: isIpv4, an RFC 2673 format.

Out of scope: isIpv6, an RFC 4291 format.

Out of scope: isHostname, an RFC 1123 format.

Out of scope: isEmail, an RFC 5321 format.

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
