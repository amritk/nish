---
title: "IPv6 Addresses in Text for nish/json-format"
abbrev: nish/json-format
docname: draft-rfc4291-json-format-ipv6-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-29
keyword:
  - IPv6
  - JSON Schema
author:
  - name: Nish Authors
    org: nish
normative:
  RFC4291:

--- abstract

A profile of RFC 4291 for nish/json-format (std/json-format.ts): `isIpv6`, which answers whether a whole string is the text representation of an IPv6 address.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

`isIpv6` is the check behind JSON Schema's `ipv6` format. It reads the three
text forms of {{Section 2.2 of RFC4291}} and nothing else: a prefix of
{{Section 2.3 of RFC4291}} is not an address, and a zone is no part of that RFC.
It judges no address by its type.

# Interface

~~~ ts-interface
// module: nish/json-format
export const isIpv6 = (s: string): boolean
~~~

# The Three Forms

> The preferred form is x:x:x:x:x:x:x:x, where the 'x's are one to four hexadecimal digits of the eight 16-bit pieces of the address.
> {{Section 2.2 of RFC4291}}
{: #R-PREFERRED gi="blockquote"}

> Note that it is not necessary to write the leading zeros in an individual field, but there must be at least one numeral in every field (except for the case described in 2.).
> {{Section 2.2 of RFC4291}}
{: #R-NUMERAL gi="blockquote"}

> The use of "::" indicates one or more groups of 16 bits of zeros.
> {{Section 2.2 of RFC4291}}
{: #R-COMPRESSED gi="blockquote"}

> The "::" can only appear once in an address.
> {{Section 2.2 of RFC4291}}
{: #R-ONCE gi="blockquote"}

> The "::" can also be used to compress leading or trailing zeros in an address.
> {{Section 2.2 of RFC4291}}
{: #R-LEADING-TRAILING gi="blockquote"}

> x:x:x:x:x:x:d.d.d.d, where the 'x's are the hexadecimal values of the six high-order 16-bit pieces of the address, and the 'd's are the decimal values of the four low-order 8-bit pieces of the address (standard IPv4 representation).
> {{Section 2.2 of RFC4291}}
{: #R-MIXED gi="blockquote"}

# The Answer

isIpv6 MUST answer true when the whole string is one of the three forms, and
false for every other string.
{: #R-ANSWER}

isIpv6 MUST answer false when a decimal value of more than one digit starts with
`0`.
{: #R-QUAD-ZERO}

The RFC points at the "standard IPv4 representation" and prints no grammar for
it. Programs disagree about whether `010` there is ten or eight, so the rule is
this module's, the one `isIpv4` has.

~~~ ts-property
// P-FULL covers R-PREFERRED, R-ANSWER — eight fields of one to four digits are an address, and seven or nine are not
// samples: 100
forall (a: string /* 1..4 hexdigit HEXDIGIT */, b: string /* 1..4 hexdigit HEXDIGIT */) => isIpv6(a + ":" + b + ":" + a + ":" + b + ":" + a + ":" + b + ":" + a + ":" + b) && !isIpv6(a + ":" + b + ":" + a + ":" + b + ":" + a + ":" + b + ":" + a) && !isIpv6(a + ":" + b + ":" + a + ":" + b + ":" + a + ":" + b + ":" + a + ":" + b + ":" + a)
~~~

~~~ ts-property
// P-ELIDED covers R-COMPRESSED, R-LEADING-TRAILING — `::` may stand before, between and after fields
forall (a: string /* 1..4 hexdigit HEXDIGIT */, b: string /* 1..4 hexdigit HEXDIGIT */) => isIpv6(a + "::" + b) && isIpv6("::" + a + ":" + b) && isIpv6(a + ":" + b + "::")
~~~

~~~ ts-property
// P-TWICE covers R-ONCE — a second `::` is refused
forall (a: string /* 1..4 hexdigit HEXDIGIT */, b: string /* 1..4 hexdigit HEXDIGIT */) => !isIpv6(a + "::" + b + "::") && !isIpv6("::" + a + "::" + b) && !isIpv6(a + "::" + b + "::" + a)
~~~

~~~ ts-property
// P-LONG-FIELD covers R-PREFERRED — a field of five digits or more is refused
forall (a: string /* 5..9 hexdigit HEXDIGIT */) => !isIpv6("::" + a) && !isIpv6(a + "::") && !isIpv6("1:2:3:" + a + ":5:6:7:8")
~~~

~~~ ts-property
// P-NO-DIGIT covers R-PREFERRED — a character that is no hexadecimal digit is refused in a field
// samples: 200
forall (a: string /* 0..3 hexdigit */, c: string /* 1..1 " !/;@G`gz{~_-" */) => !isIpv6("::" + a + c) && !isIpv6(c + a + "::") && !isIpv6("1:2:3:4:" + a + c + ":6:7:8")
~~~

~~~ ts-property
// P-CASE covers R-ANSWER — the case of the digits does not change the answer
forall (a: string /* 1..12 "0189abcfABCF:" */) => isIpv6("::" + a) === isIpv6("::" + a.toLowerCase())
~~~

# Test Vectors

The first rows are the addresses {{Section 2.2 of RFC4291}} prints. Every row's
source is a reference written from that section, which also stops unless Python's
`ipaddress` module gives the same answer, the zone apart.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| A-FULL | `isIpv6("ABCD:EF01:2345:6789:ABCD:EF01:2345:6789")` | `true` | R-PREFERRED, R-ANSWER | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"ABCD:EF01:2345:6789:ABCD:EF01:2345:6789"'` | the first example of the preferred form |
| A-SHORT-FIELDS | `isIpv6("2001:DB8:0:0:8:800:200C:417A")` | `true` | R-PREFERRED, R-NUMERAL | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"2001:DB8:0:0:8:800:200C:417A"'` | the second, with no leading zeros |
| A-MULTICAST | `isIpv6("FF01:0:0:0:0:0:0:101")` | `true` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"FF01:0:0:0:0:0:0:101"'` | the multicast address in full |
| A-LOOPBACK-FULL | `isIpv6("0:0:0:0:0:0:0:1")` | `true` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"0:0:0:0:0:0:0:1"'` | the loopback address in full |
| A-UNSPECIFIED-FULL | `isIpv6("0:0:0:0:0:0:0:0")` | `true` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"0:0:0:0:0:0:0:0"'` | the unspecified address in full |
| A-UNICAST | `isIpv6("2001:DB8::8:800:200C:417A")` | `true` | R-COMPRESSED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"2001:DB8::8:800:200C:417A"'` | the unicast address compressed |
| A-MULTICAST-SHORT | `isIpv6("FF01::101")` | `true` | R-COMPRESSED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"FF01::101"'` | the multicast address compressed |
| A-LOOPBACK | `isIpv6("::1")` | `true` | R-LEADING-TRAILING | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1"'` | the loopback address compressed |
| A-UNSPECIFIED | `isIpv6("::")` | `true` | R-LEADING-TRAILING, R-COMPRESSED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::"'` | the unspecified address compressed |
| A-MIXED | `isIpv6("0:0:0:0:0:0:13.1.68.3")` | `true` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"0:0:0:0:0:0:13.1.68.3"'` | the first example of the mixed form |
| A-MIXED-FFFF | `isIpv6("0:0:0:0:0:FFFF:129.144.52.38")` | `true` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"0:0:0:0:0:FFFF:129.144.52.38"'` | the second |
| A-MIXED-SHORT | `isIpv6("::13.1.68.3")` | `true` | R-MIXED, R-COMPRESSED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::13.1.68.3"'` | the first, compressed |
| A-MIXED-FFFF-SHORT | `isIpv6("::FFFF:129.144.52.38")` | `true` | R-MIXED, R-COMPRESSED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::FFFF:129.144.52.38"'` | the second, compressed |
| A-LOWER | `isIpv6("2001:db8::8:800:200c:417a")` | `true` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"2001:db8::8:800:200c:417a"'` | lower-case digits |
| A-LEADING-ZEROS | `isIpv6("2001:0db8:0000:0000:0008:0800:200c:417a")` | `true` | R-NUMERAL | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"2001:0db8:0000:0000:0008:0800:200c:417a"'` | four digits in every field |
| A-TRAILING | `isIpv6("2001:db8::")` | `true` | R-LEADING-TRAILING | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"2001:db8::"'` | trailing zeros compressed |
| A-ONE-LAST | `isIpv6("1:2:3:4:5:6:7::")` | `true` | R-COMPRESSED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:2:3:4:5:6:7::"'` | `::` for one group at the end |
| A-ONE-FIRST | `isIpv6("::2:3:4:5:6:7:8")` | `true` | R-COMPRESSED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::2:3:4:5:6:7:8"'` | `::` for one group at the start |
| A-ONE-MIDDLE | `isIpv6("1:2:3::5:6:7:8")` | `true` | R-COMPRESSED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:2:3::5:6:7:8"'` | `::` for one group in the middle |
| A-MIXED-ONE | `isIpv6("1:2:3:4:5::1.2.3.4")` | `true` | R-MIXED, R-COMPRESSED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:2:3:4:5::1.2.3.4"'` | `::` for one group before four decimal bytes |
| A-SEVEN | `isIpv6("1:2:3:4:5:6:7")` | `false` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:2:3:4:5:6:7"'` | seven groups |
| A-NINE | `isIpv6("1:2:3:4:5:6:7:8:9")` | `false` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:2:3:4:5:6:7:8:9"'` | nine groups |
| A-TEN | `isIpv6("1:2:3:4:5:6:7:8:9:a")` | `false` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:2:3:4:5:6:7:8:9:a"'` | ten groups |
| A-EIGHT-AND | `isIpv6("1:2:3:4:5:6:7:8::")` | `false` | R-COMPRESSED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:2:3:4:5:6:7:8::"'` | eight groups and `::`, which must stand for one or more |
| A-EIGHT-MIDDLE | `isIpv6("1:2:3:4::5:6:7:8")` | `false` | R-COMPRESSED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:2:3:4::5:6:7:8"'` | eight groups around `::` |
| A-EIGHT-FIRST | `isIpv6("::1:2:3:4:5:6:7:8")` | `false` | R-COMPRESSED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1:2:3:4:5:6:7:8"'` | eight groups after `::` |
| A-TWICE | `isIpv6("1::2::3")` | `false` | R-ONCE | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1::2::3"'` | `::` twice |
| A-TWICE-ENDS | `isIpv6("::1::")` | `false` | R-ONCE | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1::"'` | `::` at both ends |
| A-TRIPLE | `isIpv6(":::1")` | `false` | R-ONCE | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '":::1"'` | three colons |
| A-TRIPLE-END | `isIpv6("1:::")` | `false` | R-ONCE | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:::"'` | three colons at the end |
| A-COLON | `isIpv6(":")` | `false` | R-NUMERAL | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '":"'` | one colon |
| A-COLON-GROUP | `isIpv6(":1")` | `false` | R-NUMERAL | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '":1"'` | one colon before a last group |
| A-COLON-FIRST | `isIpv6(":1:2:3:4:5:6:7")` | `false` | R-NUMERAL | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '":1:2:3:4:5:6:7"'` | an empty first field |
| A-COLON-LAST | `isIpv6("1:2:3:4:5:6:7:")` | `false` | R-NUMERAL | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:2:3:4:5:6:7:"'` | an empty last field |
| A-COLON-NINTH | `isIpv6("1:2:3:4:5:6:7:8:")` | `false` | R-NUMERAL | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:2:3:4:5:6:7:8:"'` | a colon after eight groups |
| A-COLON-AFTER | `isIpv6("1::2:")` | `false` | R-NUMERAL | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1::2:"'` | an empty last field after `::` |
| A-FIVE-DIGITS | `isIpv6("12345::")` | `false` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"12345::"'` | a field of five digits |
| A-FIVE-LAST | `isIpv6("::12345")` | `false` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::12345"'` | a last field of five digits |
| A-FIVE-ZERO | `isIpv6("::00001")` | `false` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::00001"'` | five digits whose value fits |
| A-G | `isIpv6("::g")` | `false` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::g"'` | the letter after f |
| A-G-UPPER | `isIpv6("::G")` | `false` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::G"'` | the letter after F |
| A-AT | `isIpv6("::@")` | `false` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::@"'` | the character before A |
| A-SLASH | `isIpv6("::/")` | `false` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::/"'` | the character before 0 |
| A-SEMICOLON | `isIpv6("1;2:3:4:5:6:7:8")` | `false` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1;2:3:4:5:6:7:8"'` | a semicolon for a colon |
| A-EMPTY | `isIpv6("")` | `false` | R-ANSWER | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '""'` | the empty string |
| A-ONE-FIELD | `isIpv6("1")` | `false` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1"'` | one field |
| A-QUAD-ALONE | `isIpv6("1.2.3.4")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1.2.3.4"'` | four decimal bytes and no group |
| A-QUAD-SEVEN | `isIpv6("1:2:3:4:5:6:7:1.2.3.4")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:2:3:4:5:6:7:1.2.3.4"'` | seven groups and four decimal bytes |
| A-QUAD-FIVE | `isIpv6("1:2:3:4:5:1.2.3.4")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:2:3:4:5:1.2.3.4"'` | five groups and four decimal bytes |
| A-QUAD-SIX-AND | `isIpv6("1:2:3:4:5:6::1.2.3.4")` | `false` | R-MIXED, R-COMPRESSED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1:2:3:4:5:6::1.2.3.4"'` | six groups, `::` and four decimal bytes |
| A-QUAD-FIRST | `isIpv6("1.2.3.4::")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"1.2.3.4::"'` | decimal bytes that are not the low-order ones |
| A-QUAD-MIDDLE | `isIpv6("::1.2.3.4:5")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1.2.3.4:5"'` | decimal bytes before a group |
| A-QUAD-256 | `isIpv6("::1.2.3.256")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1.2.3.256"'` | a decimal value of more than 8 bits |
| A-QUAD-256-FIRST | `isIpv6("::256.2.3.4")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::256.2.3.4"'` | the same in the first |
| A-QUAD-THREE | `isIpv6("::1.2.3")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1.2.3"'` | three decimal bytes |
| A-QUAD-FIVE-BYTES | `isIpv6("::1.2.3.4.5")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1.2.3.4.5"'` | five decimal bytes |
| A-QUAD-ZERO | `isIpv6("::01.2.3.4")` | `false` | R-QUAD-ZERO | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::01.2.3.4"'` | a leading zero in a decimal byte |
| A-QUAD-ZERO-LAST | `isIpv6("::1.2.3.04")` | `false` | R-QUAD-ZERO | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1.2.3.04"'` | a leading zero in the last decimal byte |
| A-QUAD-HEX | `isIpv6("::a.2.3.4")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::a.2.3.4"'` | a hexadecimal digit in a decimal byte |
| A-QUAD-DOTS | `isIpv6("::1..3.4")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1..3.4"'` | an empty decimal byte |
| A-QUAD-LONG | `isIpv6("::1.2.3.1000")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1.2.3.1000"'` | a decimal byte of four digits |
| A-QUAD-COMMA | `isIpv6("::1.2,3.4")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1.2,3.4"'` | a comma for a dot between decimal bytes |
| A-QUAD-SLASH-AFTER | `isIpv6("::1.2.3.1/")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1.2.3.1/"'` | the character before 0 after a digit of a decimal byte |
| A-QUAD-WRAP | `isIpv6("::1.2.3.4294967297")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1.2.3.4294967297"'` | a decimal byte that is 1 in 32 bits |
| A-QUAD-ZEROS | `isIpv6("::0.0.0.0")` | `true` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::0.0.0.0"'` | decimal bytes of zero |
| A-QUAD-ONES | `isIpv6("::255.255.255.255")` | `true` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::255.255.255.255"'` | decimal bytes at their greatest value |
| A-QUAD-NO-BYTE | `isIpv6("::1.2.3.:")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1.2.3.:"'` | the character after 9 for a decimal byte |
| A-QUAD-SLASH | `isIpv6("::1.2.3./")` | `false` | R-MIXED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::1.2.3./"'` | the character before 0 for a decimal byte |
| A-ZONE | `isIpv6("fe80::1%eth0")` | `false` | R-ANSWER | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"fe80::1%eth0"'` | a zone, which RFC 4291 does not have |
| A-PREFIX | `isIpv6("2001:db8::/32")` | `false` | R-ANSWER | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"2001:db8::/32"'` | a prefix of Section 2.3, which is no address |
| A-BRACKETS | `isIpv6("[::1]")` | `false` | R-ANSWER | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"[::1]"'` | in the brackets of a URI |
| A-FULLWIDTH | `isIpv6("::１")` | `false` | R-PREFERRED | `python3 -I ../specs/rfc4291-json-format-ipv6.ref.py ipv6 '"::１"'` | a fullwidth digit one, which is no digit of the grammar |

# Out of Scope

Out of scope: isDateTime, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isDate, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isTime, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isDuration, the grammar of RFC 3339's informational Appendix A, which no spec covers yet.

Out of scope: isIpv4, an RFC 2673 format; see specs/rfc2673-json-format-ipv4.md.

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
