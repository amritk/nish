---
title: "Host Names for nish/json-format"
abbrev: nish/json-format
docname: draft-rfc1123-json-format-hostname-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-29
keyword:
  - host name
  - JSON Schema
author:
  - name: Nish Authors
    org: nish
normative:
  RFC1123:

--- abstract

A profile of RFC 1123 for nish/json-format (std/json-format.ts): `isHostname`, which answers whether a whole string has the syntax of an Internet host name.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

`isHostname` is the check behind JSON Schema's `hostname` format. The syntax is
RFC 952's, letters, digits and hyphens in labels joined by dots, with the first
character relaxed by Section 2.1 of RFC 1123, inside {{Section 2 of RFC1123}}. The name is not looked up.

This spec claims what its rules and rows show. A rule that says when the answer
is false makes no promise about every other string.

# Interface

~~~ ts-interface
// module: nish/json-format
export const isHostname = (s: string): boolean
~~~

# Labels

> the restriction on the first character is relaxed to allow either a letter or a digit.
> {{Section 2 of RFC1123}}
{: #R-FIRST gi="blockquote"}

> Host software MUST support this more liberal syntax.
> {{Section 2 of RFC1123}}
{: #R-LIBERAL gi="blockquote"}

> a segment of a host domain name is now allowed to begin with a digit and could legally be entirely numeric
> {{Section 2 of RFC1123}}
{: #R-NUMERIC gi="blockquote"}

isHostname MUST answer false unless the string is one or more labels joined by
single dots, each of ASCII letters, digits and hyphens, with no hyphen first or
last in a label.
{: #R-SYNTAX}

isHostname MUST answer true for labels of that syntax that start with a letter,
are inside the limits of {{lengths}} and pass the rule of {{reserved}}, in either
case of the letters.
{: #R-ANSWER}

RFC 952 also refuses a name of a single character. This module does not: `a` is a
host name here.

# Lengths {#lengths}

> handle host names of up to 63 characters
> {{Section 2 of RFC1123}}
{: #R-63 gi="blockquote"}

The RFC requires it of host software, and means a whole name. One label may have
63 characters, the most a label of the DNS can hold, so a name of one label meets
it.

isHostname MUST answer false when a label is longer than 63 characters.
{: #R-LABEL-LENGTH}

isHostname MUST answer false when the name is longer than 253 characters.
{: #R-NAME-LENGTH}

The DNS holds a name in 255 octets, one of them before each label and one for
the root, so 253 characters is the longest name it can carry. A name of 254 or
255 characters, which RFC 1123 asks software to handle where it can, is refused
for that reason.

# The Last Label

> a valid host name can never have the dotted-decimal form #.#.#.#, since at least the highest-level component label will be alphabetic.
> {{Section 2 of RFC1123}}
{: #R-ALPHABETIC gi="blockquote"}

isHostname MUST answer false when the last label is all digits, whether or not a
label comes before it.
{: #R-LAST-LABEL}

The rule takes the RFC's reason, not only its example: `a.1` and `123` do not have
the form #.#.#.#, and their highest-level label is not alphabetic either. A last
label that has a digit beside a letter or a hyphen is allowed, since `xn--`
labels do.

# Reserved Labels {#reserved}

isHostname MUST answer false when a label starts with `xn--`, in either case, and
does not have two characters or more after its last hyphen.
{: #R-RESERVED}

This is stricter than {{Section 2 of RFC1123}}, which allows such a label. The
rule is this module's, for the labels that claim to be Punycode, and not a reading
of that RFC. The Punycode after `xn--` is not decoded.

isHostname MUST answer true for a label with hyphens third and fourth that starts
with two other characters, when the rest of this document allows it.
{: #R-OTHER-RESERVED}

IDNA reserves those labels too, but the DNS holds them and names in use have them.

~~~ ts-property
// P-LABEL covers R-FIRST, R-LIBERAL, R-NUMERIC — a label of letters and digits, whichever comes first, is part of a host name
forall (a: string /* 1..63 alpha digit */) => isHostname(a + ".example") && isHostname("www." + a + ".example")
~~~

~~~ ts-property
// P-HYPHEN covers R-SYNTAX — a hyphen is refused at either end of a label and allowed inside
forall (a: string /* 1..20 alpha digit */) => !isHostname("-" + a + ".example") && !isHostname(a + "-.example") && isHostname(a + "-" + a + ".example")
~~~

~~~ ts-property
// P-WRONG covers R-SYNTAX — a character outside letters, digits, hyphens and dots is refused in any place
// samples: 200
forall (a: string /* 0..8 alpha digit */, b: string /* 0..8 alpha digit */, c: string /* 1..1 " !#$%&'()+,/:;<=>?@[]^_`{|}~" */) => !isHostname(a + c + b) && !isHostname("www." + a + c + b + ".example")
~~~

~~~ ts-property
// P-LONG covers R-LABEL-LENGTH — a label of 64 characters or more is refused
forall (a: string /* 64..80 alpha digit */) => !isHostname(a + ".example") && !isHostname("www." + a)
~~~

~~~ ts-property
// P-RESERVED covers R-RESERVED, R-OTHER-RESERVED — after hyphens third and fourth, one character is enough unless the label starts with `xn`
forall (a: string /* 2..2 "abcmXyz019" */, b: string /* 1..1 alpha digit */) => isHostname(a + "--" + b + ".example") && !isHostname("xn--" + b + ".example") && isHostname("xn--" + b + b + ".example")
~~~

~~~ ts-property
// P-LAST covers R-LAST-LABEL — a last label of digits is refused alone and after any label, and allowed before one or beside a letter
forall (a: string /* 1..20 alpha digit */, d: string /* 1..20 digit */) => !isHostname(d) && !isHostname(a + "." + d) && isHostname(d + ".example") && isHostname(a + ".x" + d) && isHostname(a + "." + d + "x")
~~~

# Test Vectors

{{Section 2 of RFC1123}} prints no host name. Every row's source is a
reference written from the rules above.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| H-DOMAIN | `isHostname("www.example.com")` | `true` | R-LIBERAL, R-ANSWER | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"www.example.com"'` | three labels |
| H-ONE | `isHostname("localhost")` | `true` | R-ANSWER | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"localhost"'` | one label |
| H-LETTER | `isHostname("a")` | `true` | R-ANSWER | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a"'` | one letter |
| H-UPPER | `isHostname("WWW.EXAMPLE.COM")` | `true` | R-ANSWER | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"WWW.EXAMPLE.COM"'` | upper case |
| H-DIGIT-FIRST | `isHostname("3com.example")` | `true` | R-FIRST, R-LIBERAL | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"3com.example"'` | a label that starts with a digit |
| H-DIGIT-LABEL | `isHostname("411.example")` | `true` | R-NUMERIC | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"411.example"'` | a label that is all digits |
| H-DIGIT-LAST | `isHostname("example9")` | `true` | R-ANSWER | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"example9"'` | a label that ends with a digit |
| H-HYPHEN | `isHostname("a-b.c-d-e.example")` | `true` | R-ANSWER | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a-b.c-d-e.example"'` | hyphens inside labels |
| H-HYPHENS | `isHostname("a---b.example")` | `true` | R-OTHER-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a---b.example"'` | hyphens third and fourth, with one before them |
| H-HYPHENS-LATER | `isHostname("abc--d.example")` | `true` | R-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"abc--d.example"'` | hyphens fourth and fifth |
| H-HYPHEN-THIRD | `isHostname("ab-c.example")` | `true` | R-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"ab-c.example"'` | a hyphen third alone |
| H-HYPHEN-FOURTH | `isHostname("abc-d.example")` | `true` | R-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"abc-d.example"'` | a hyphen fourth alone |
| H-63 | `isHostname("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.example")` | `true` | R-63 | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.example"'` | a label of 63 characters |
| H-63-ONE | `isHostname("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa")` | `true` | R-63 | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"'` | a name of one label, of 63 characters |
| H-64 | `isHostname("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.example")` | `false` | R-LABEL-LENGTH | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.example"'` | a label of 64 characters |
| H-64-LAST | `isHostname("example.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa")` | `false` | R-LABEL-LENGTH | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"example.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"'` | a last label of 64 characters |
| H-253 | `isHostname("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb")` | `true` | R-63, R-NAME-LENGTH | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"'` | a name of 253 characters |
| H-254 | `isHostname("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb")` | `false` | R-NAME-LENGTH | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"'` | a name of 254 characters |
| H-EMPTY | `isHostname("")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '""'` | the empty string |
| H-DOT | `isHostname(".")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"."'` | a dot |
| H-DOT-FIRST | `isHostname(".example")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '".example"'` | an empty first label |
| H-DOT-LAST | `isHostname("example.")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"example."'` | a dot after the last label, which the root's name has |
| H-DOT-TWICE | `isHostname("a..example")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a..example"'` | an empty label |
| H-HYPHEN-FIRST | `isHostname("-a.example")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"-a.example"'` | a hyphen first |
| H-HYPHEN-LAST | `isHostname("a-.example")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a-.example"'` | a hyphen last |
| H-HYPHEN-END | `isHostname("example.a-")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"example.a-"'` | a hyphen last in the name |
| H-HYPHEN-TOP | `isHostname("example.-a")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"example.-a"'` | a hyphen first in the last label |
| H-UNDERSCORE | `isHostname("a_b.example")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a_b.example"'` | an underscore |
| H-SPACE | `isHostname("a b.example")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a b.example"'` | a space |
| H-PORT | `isHostname("example:80")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"example:80"'` | a port |
| H-SLASH | `isHostname("a/b.example")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a/b.example"'` | the character before 0 |
| H-AT | `isHostname("a@example")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a@example"'` | the character before A |
| H-SQUARE | `isHostname("a[b.example")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a[b.example"'` | the character after Z |
| H-BRACE | `isHostname("a{b.example")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a{b.example"'` | the character after z |
| H-COMMA | `isHostname("a,b.example")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a,b.example"'` | a comma |
| H-UMLAUT | `isHostname("bücher.example")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"bücher.example"'` | a letter outside ASCII |
| H-XN | `isHostname("xn--9n2bp8q.example")` | `true` | R-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"xn--9n2bp8q.example"'` | a label with the `xn--` prefix |
| H-XN-UPPER | `isHostname("XN--9N2BP8Q.example")` | `true` | R-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"XN--9N2BP8Q.example"'` | the same in upper case |
| H-XN-MIXED | `isHostname("xN--bcher-kva.example")` | `true` | R-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"xN--bcher-kva.example"'` | the prefix in mixed case |
| H-XN-TWO | `isHostname("xn--a-ab.example")` | `true` | R-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"xn--a-ab.example"'` | two characters after the last hyphen |
| H-XN-ONE | `isHostname("xn--ab-a.example")` | `false` | R-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"xn--ab-a.example"'` | one character after the last hyphen |
| H-XN-ONE-ONLY | `isHostname("xn--a.example")` | `false` | R-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"xn--a.example"'` | the prefix and one character |
| H-XN-SHORT | `isHostname("xn--ab.example")` | `true` | R-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"xn--ab.example"'` | the prefix and two characters |
| H-XN-BARE | `isHostname("xn--.example")` | `false` | R-SYNTAX | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"xn--.example"'` | the prefix alone, which ends in a hyphen |
| H-AB | `isHostname("ab--cd.example")` | `true` | R-OTHER-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"ab--cd.example"'` | another reserved label |
| H-XM | `isHostname("xm--cd.example")` | `true` | R-OTHER-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"xm--cd.example"'` | a reserved label with the right first letter |
| H-YN | `isHostname("yn--cd.example")` | `true` | R-OTHER-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"yn--cd.example"'` | a reserved label with the right second letter |
| H-RESERVED-LAST | `isHostname("example.ab--cd")` | `true` | R-OTHER-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"example.ab--cd"'` | a reserved last label |
| H-QUAD | `isHostname("1.2.3.4")` | `false` | R-ALPHABETIC, R-LAST-LABEL | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"1.2.3.4"'` | the dotted-decimal form |
| H-QUAD-BIG | `isHostname("999.999.999.999")` | `false` | R-ALPHABETIC, R-LAST-LABEL | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"999.999.999.999"'` | the dotted-decimal form, of no IPv4 address |
| H-LAST-DIGIT | `isHostname("a.1")` | `false` | R-LAST-LABEL | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a.1"'` | a last label of one digit |
| H-LAST-DIGITS | `isHostname("www.example.0129")` | `false` | R-LAST-LABEL | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"www.example.0129"'` | a last label of digits after two labels of letters |
| H-ALL-DIGITS | `isHostname("123")` | `false` | R-LAST-LABEL | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"123"'` | one label, of digits alone |
| H-ONE-DIGIT | `isHostname("1")` | `false` | R-LAST-LABEL | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"1"'` | one digit |
| H-LAST-LETTER-END | `isHostname("a.1b")` | `true` | R-LAST-LABEL | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a.1b"'` | a last label that starts with a digit |
| H-LAST-LETTER | `isHostname("1.2.3.b4")` | `true` | R-LAST-LABEL | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"1.2.3.b4"'` | a last label that ends with a digit, after labels of digits |
| H-LAST-HYPHEN | `isHostname("a.1-2")` | `true` | R-LAST-LABEL | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"a.1-2"'` | a last label of digits and a hyphen |
| H-LAST-XN | `isHostname("example.xn--9n2bp8q")` | `true` | R-LAST-LABEL, R-RESERVED | `python3 -I ../specs/rfc1123-json-format-hostname.ref.py hostname '"example.xn--9n2bp8q"'` | a last label with the `xn--` prefix |

# Out of Scope

Out of scope: isDateTime, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isDate, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isTime, an RFC 3339 format; see specs/rfc3339-json-format-date-time.md.

Out of scope: isDuration, the grammar of RFC 3339's informational Appendix A, which no spec covers yet.

Out of scope: isIpv4, an RFC 2673 format; see specs/rfc2673-json-format-ipv4.md.

Out of scope: isIpv6, an RFC 4291 format; see specs/rfc4291-json-format-ipv6.md.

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
