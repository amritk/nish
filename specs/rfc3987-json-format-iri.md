---
title: "RFC 3987 IRIs and IRI References for nish/json-format"
abbrev: nish/json-format
docname: draft-rfc3987-json-format-iri-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-26
keyword:
  - IRI
  - IRI reference
  - JSON Schema
author:
  - name: Nish Authors
    org: nish
normative:
  RFC3987:

--- abstract

A profile of RFC 3987 for nish/json-format (std/json-format.ts): `isIri` and `isIriReference`, which answer whether a whole string is an `IRI` or an `IRI-reference`.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

These are the checks behind JSON Schema's `iri` and `iri-reference` formats.
Each walks the grammar of RFC 3987, Section 2.2 over the whole string, which is
RFC 3986's with more unreserved characters. Neither maps an IRI to a URI, nor
applies the bidirectional rules of Section 4, nor looks at a registry's.

# Interface

~~~ ts-interface
// module: nish/json-format
export const isIri = (s: string): boolean
export const isIriReference = (s: string): boolean
~~~

# The Whole String

> IRI = scheme ":" ihier-part [ "?" iquery ] [ "#" ifragment ]
> {{Section 2.2 of RFC3987}}
{: #R-IRI gi="blockquote"}

> IRI-reference = IRI / irelative-ref
> {{Section 2.2 of RFC3987}}
{: #R-REFERENCE gi="blockquote"}

> irelative-ref = irelative-part [ "?" iquery ] [ "#" ifragment ]
> {{Section 2.2 of RFC3987}}
{: #R-RELATIVE gi="blockquote"}


isIri MUST answer true when the whole string matches the `IRI` rule, and false
for every other string.
{: #R-IRI-ANSWER}

isIriReference MUST answer true when the whole string matches the
`IRI-reference` rule, and false for every other string.
{: #R-REFERENCE-ANSWER}

# Characters

> iunreserved = ALPHA / DIGIT / "-" / "." / "_" / "~" / ucschar
> {{Section 2.2 of RFC3987}}
{: #R-UNRESERVED gi="blockquote"}

> ucschar = %xA0-D7FF / %xF900-FDCF / %xFDF0-FFEF / %x10000-1FFFD / %x20000-2FFFD / %x30000-3FFFD / %x40000-4FFFD / %x50000-5FFFD / %x60000-6FFFD / %x70000-7FFFD / %x80000-8FFFD / %x90000-9FFFD / %xA0000-AFFFD / %xB0000-BFFFD / %xC0000-CFFFD / %xD0000-DFFFD / %xE1000-EFFFD
> {{Section 2.2 of RFC3987}}
{: #R-UCSCHAR gi="blockquote"}

> iprivate = %xE000-F8FF / %xF0000-FFFFD / %x100000-10FFFD
> {{Section 2.2 of RFC3987}}
{: #R-IPRIVATE gi="blockquote"}

> ipchar = iunreserved / pct-encoded / sub-delims / ":" / "@"
> {{Section 2.2 of RFC3987}}
{: #R-PCHAR gi="blockquote"}


# Components

> iauthority = [ iuserinfo "@" ] ihost [ ":" port ]
> {{Section 2.2 of RFC3987}}
{: #R-AUTHORITY gi="blockquote"}

> iuserinfo = \*( iunreserved / pct-encoded / sub-delims / ":" )
> {{Section 2.2 of RFC3987}}
{: #R-USERINFO gi="blockquote"}

> ihost = IP-literal / IPv4address / ireg-name
> {{Section 2.2 of RFC3987}}
{: #R-HOST gi="blockquote"}

> ireg-name = \*( iunreserved / pct-encoded / sub-delims )
> {{Section 2.2 of RFC3987}}
{: #R-REG-NAME gi="blockquote"}

> ipath-noscheme = isegment-nz-nc \*( "/" isegment )
> {{Section 2.2 of RFC3987}}
{: #R-NOSCHEME gi="blockquote"}

> iquery = \*( ipchar / iprivate / "/" / "?" )
> {{Section 2.2 of RFC3987}}
{: #R-QUERY gi="blockquote"}

> ifragment = \*( ipchar / "/" / "?" )
> {{Section 2.2 of RFC3987}}
{: #R-FRAGMENT gi="blockquote"}


A scheme, a port and an IP literal have no character past ASCII: such a
character there MUST be answered false.
{: #R-ASCII-PARTS}

~~~ ts-property
// P-IRI-IS-REFERENCE covers R-REFERENCE — every IRI is an IRI reference
// samples: 200
forall (a: string /* 0..8 "ab1:/?#[]@%.v" */) => implies(isIri("s:" + a), isIriReference("s:" + a)) && implies(isIri(a), isIriReference(a))
~~~

~~~ ts-property
// P-UNRESERVED covers R-UNRESERVED, R-USERINFO, R-REG-NAME, R-PCHAR, R-QUERY, R-FRAGMENT — the ASCII half of iunreserved in every component
forall (a: string /* 0..20 "abyzABYZ0189-._~" */) => isIri("s://" + a + "@" + a + "/" + a + "?" + a + "#" + a) && isIriReference(a)
~~~

# Test Vectors

The rows marked with a section are RFC 3987's own examples, whose `&#x…;`
stands for one character. The rows of ranges are the two ends of each range and
the characters next to them, but for U+007F to U+009F: a contract cannot write a
control character. Every row's source is a reference written from
Section 2.2, which also maps each accepted string to a URI as Section 3.1 does and
checks that RFC 3986's grammar accepts it.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| I-EXAMPLE-RESUME | `isIri("http://résumé.example.org")` | `true` | R-IRI, R-IRI-ANSWER, R-REG-NAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://résumé.example.org"'` | §3.1: résumé in the host |
| R-EXAMPLE-RESUME | `isIriReference("http://résumé.example.org")` | `true` | R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"http://résumé.example.org"'` | §3.1: résumé in the host, as a reference |
| I-EXAMPLE-PUNYCODE | `isIri("http://xn--rsum-bpad.example.org")` | `true` | R-IRI, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://xn--rsum-bpad.example.org"'` | §3.1: the same host in punycode |
| I-EXAMPLE-PCT-HOST | `isIri("http://r%C3%A9sum%C3%A9.example.org")` | `true` | R-IRI, R-IRI-ANSWER, R-REG-NAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://r%C3%A9sum%C3%A9.example.org"'` | §3.1: the same host percent-encoded |
| I-EXAMPLE-VIETNAM | `isIri("s:Việt%20Nam")` | `true` | R-UCSCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:Việt%20Nam"'` | §3.1: Việt Nam's precomposed letter |
| I-EXAMPLE-COMBINING | `isIri("s:Việt%20Nam")` | `true` | R-UCSCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:Việt%20Nam"'` | §3.1: the same letter with a combining dot below |
| I-EXAMPLE-VALIDATOR | `isIri("http://validator.w3.org/check?uri=http%3A%2F%2Frésumé.example.org")` | `true` | R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://validator.w3.org/check?uri=http%3A%2F%2Frésumé.example.org"'` | §3.1: résumé in the query |
| I-EXAMPLE-RED | `isIri("http://www.example.org/red%09rosé#red")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://www.example.org/red%09rosé#red"'` | §3.1: rosé in the path |
| I-EXAMPLE-OLD-ITALIC | `isIri("http://example.com/𐌀𐌁𐌂")` | `true` | R-UCSCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://example.com/𐌀𐌁𐌂"'` | §3.1: three Old Italic letters |
| I-EXAMPLE-DURST | `isIri("http://www.example.org/Dürst")` | `true` | R-IRI, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://www.example.org/Dürst"'` | §3.2.1: Dürst |
| I-EXAMPLE-DURST-PCT | `isIri("http://www.example.org/D%FCrst")` | `true` | R-IRI, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://www.example.org/D%FCrst"'` | §3.2.1: a percent-encoded octet that is no UTF-8 |
| I-EXAMPLE-NATTO | `isIri("http://納豆.example.org/%E2%80%AE")` | `true` | R-REG-NAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://納豆.example.org/%E2%80%AE"'` | §3.2.1: a Japanese host |
| I-EXAMPLE-SCHEME | `isIri("example://a/b/c/%7Bfoo%7D/rosé")` | `true` | R-IRI, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"example://a/b/c/%7Bfoo%7D/rosé"'` | §5.3.2: rosé in the last segment |
| I-EXCLUDED-SPACE | `isIri("s:a b")` | `false` | R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a b"'` | §3.1: an ASCII character URIs do not allow |
| I-EXCLUDED-LT | `isIri("s:<")` | `false` | R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:<"'` | §3.1: an ASCII character URIs do not allow |
| I-EXCLUDED-GT | `isIri("s:>")` | `false` | R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:>"'` | §3.1: an ASCII character URIs do not allow |
| I-EXCLUDED-QUOTE | `isIri("s:\"")` | `false` | R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:\""'` | §3.1: an ASCII character URIs do not allow |
| I-EXCLUDED-OPEN | `isIri("s:{")` | `false` | R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:{"'` | §3.1: an ASCII character URIs do not allow |
| I-EXCLUDED-CLOSE | `isIri("s:}")` | `false` | R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:}"'` | §3.1: an ASCII character URIs do not allow |
| I-EXCLUDED-PIPE | `isIri("s:\u007c")` | `false` | R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:\u007c"'` | §3.1: an ASCII character URIs do not allow |
| I-EXCLUDED-BACKSLASH | `isIri("s:\\")` | `false` | R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:\\"'` | §3.1: an ASCII character URIs do not allow |
| I-EXCLUDED-CARET | `isIri("s:^")` | `false` | R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:^"'` | §3.1: an ASCII character URIs do not allow |
| I-EXCLUDED-GRAVE | `isIri("s:\u0060")` | `false` | R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:\u0060"'` | §3.1: an ASCII character URIs do not allow |
| R-EMPTY | `isIriReference("")` | `true` | R-REFERENCE, R-RELATIVE | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '""'` | the empty reference |
| I-EMPTY | `isIri("")` | `false` | R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '""'` | the empty string |
| I-RELATIVE | `isIri("é")` | `false` | R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"é"'` | a relative reference is no IRI |
| R-RELATIVE | `isIriReference("é/é?é#é")` | `true` | R-RELATIVE, R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"é/é?é#é"'` | a letter past ASCII in each part of a relative reference |
| R-NETWORK | `isIriReference("//é@é:1/")` | `true` | R-RELATIVE, R-AUTHORITY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"//é@é:1/"'` | a letter past ASCII in a relative authority |
| R-COLON | `isIriReference("é:a")` | `false` | R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"é:a"'` | a colon in the first segment, after a letter no scheme has |
| R-COLON-LATER | `isIriReference("a/é:a")` | `true` | R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"a/é:a"'` | a colon in the second segment |
| R-COLON-SCHEME | `isIriReference("aé:a")` | `false` | R-NOSCHEME, R-ASCII-PARTS | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"aé:a"'` | a letter past ASCII in what would be a scheme |
| R-COLON-DOT | `isIriReference("./é:a")` | `true` | R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"./é:a"'` | the same after a dot segment |
| I-AUTHORITY | `isIri("http://üser:päss@höst:80/")` | `true` | R-AUTHORITY, R-USERINFO, R-REG-NAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://üser:päss@höst:80/"'` | a userinfo, a host and a port |
| I-TWO-AT | `isIri("s://é@é@h")` | `false` | R-AUTHORITY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://é@é@h"'` | two at signs in the authority |
| I-LITERAL | `isIri("s://é@[2001:db8::7]:80/é")` | `true` | R-HOST | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://é@[2001:db8::7]:80/é"'` | an IPv6 literal |
| I-LITERAL-FUTURE | `isIri("s://[v1.a:b]/")` | `true` | R-HOST | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1.a:b]/"'` | an IPvFuture literal |
| I-LITERAL-BAD | `isIri("s://[2001:db8::7::]/")` | `false` | R-HOST | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[2001:db8::7::]/"'` | a bad IPv6 literal |
| I-LITERAL-IPV6-LETTER | `isIri("s://[::é]")` | `false` | R-ASCII-PARTS | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::é]"'` | a letter past ASCII in an IPv6 address |
| I-LITERAL-FUTURE-LETTER | `isIri("s://[v1.é]")` | `false` | R-ASCII-PARTS | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1.é]"'` | a letter past ASCII in an IPvFuture |
| I-PORT-LETTER | `isIri("s://h:١")` | `false` | R-ASCII-PARTS | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://h:١"'` | an Arabic digit in the port |
| I-SCHEME-LETTER | `isIri("é:a")` | `false` | R-ASCII-PARTS | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"é:a"'` | a scheme of a letter past ASCII |
| I-SCHEME-LETTER-LATER | `isIri("aé:a")` | `false` | R-ASCII-PARTS | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"aé:a"'` | a letter past ASCII inside the scheme |
| I-PCT-CUT | `isIri("s:é%2")` | `false` | R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:é%2"'` | a percent-encoding cut by the end |
| I-PCT-LETTER | `isIri("s:%éé")` | `false` | R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%éé"'` | letters past ASCII after a percent sign |
| I-PCT-LETTER-2 | `isIri("s:%2é")` | `false` | R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%2é"'` | a letter past ASCII as the second digit |
| I-BRACKET | `isIri("s:é[")` | `false` | R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:é["'` | a bracket in the path |
| I-FRAGMENT-TWICE | `isIri("s:#é#")` | `false` | R-FRAGMENT | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:#é#"'` | a second number sign |
| I-PATH-A0 | `isIri("s:a\u00a0b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a\u00a0b"'` | U+00A0, a character of ucschar, in the path |
| I-QUERY-A0 | `isIri("s:?a\u00a0b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a\u00a0b"'` | U+00A0, a character of ucschar, in the query |
| I-PATH-7FF | `isIri("s:a߿b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a߿b"'` | U+07FF, a character of ucschar, in the path |
| I-QUERY-7FF | `isIri("s:?a߿b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a߿b"'` | U+07FF, a character of ucschar, in the query |
| I-PATH-800 | `isIri("s:aࠀb")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:aࠀb"'` | U+0800, a character of ucschar, in the path |
| I-QUERY-800 | `isIri("s:?aࠀb")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?aࠀb"'` | U+0800, a character of ucschar, in the query |
| I-PATH-FFF | `isIri("s:a࿿b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a࿿b"'` | U+0FFF, a character of ucschar, in the path |
| I-QUERY-FFF | `isIri("s:?a࿿b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a࿿b"'` | U+0FFF, a character of ucschar, in the query |
| I-PATH-1000 | `isIri("s:aကb")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:aကb"'` | U+1000, a character of ucschar, in the path |
| I-QUERY-1000 | `isIri("s:?aကb")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?aကb"'` | U+1000, a character of ucschar, in the query |
| I-PATH-CFFF | `isIri("s:a쿿b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a쿿b"'` | U+CFFF, a character of ucschar, in the path |
| I-QUERY-CFFF | `isIri("s:?a쿿b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a쿿b"'` | U+CFFF, a character of ucschar, in the query |
| I-PATH-D000 | `isIri("s:a퀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a퀀b"'` | U+D000, a character of ucschar, in the path |
| I-QUERY-D000 | `isIri("s:?a퀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a퀀b"'` | U+D000, a character of ucschar, in the query |
| I-PATH-D7FF | `isIri("s:a\ud7ffb")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a\ud7ffb"'` | U+D7FF, a character of ucschar, in the path |
| I-QUERY-D7FF | `isIri("s:?a\ud7ffb")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a\ud7ffb"'` | U+D7FF, a character of ucschar, in the query |
| I-PATH-E000 | `isIri("s:a\ue000b")` | `false` | R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a\ue000b"'` | U+E000, a character of iprivate, in the path |
| I-QUERY-E000 | `isIri("s:?a\ue000b")` | `true` | R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a\ue000b"'` | U+E000, a character of iprivate, in the query |
| I-PATH-F8FF | `isIri("s:a\uf8ffb")` | `false` | R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a\uf8ffb"'` | U+F8FF, a character of iprivate, in the path |
| I-QUERY-F8FF | `isIri("s:?a\uf8ffb")` | `true` | R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a\uf8ffb"'` | U+F8FF, a character of iprivate, in the query |
| I-PATH-F900 | `isIri("s:a豈b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a豈b"'` | U+F900, a character of ucschar, in the path |
| I-QUERY-F900 | `isIri("s:?a豈b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a豈b"'` | U+F900, a character of ucschar, in the query |
| I-PATH-FDCF | `isIri("s:a﷏b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a﷏b"'` | U+FDCF, a character of ucschar, in the path |
| I-QUERY-FDCF | `isIri("s:?a﷏b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a﷏b"'` | U+FDCF, a character of ucschar, in the query |
| I-PATH-FDD0 | `isIri("s:a\ufdd0b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a\ufdd0b"'` | U+FDD0, a character of neither range, in the path |
| I-QUERY-FDD0 | `isIri("s:?a\ufdd0b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a\ufdd0b"'` | U+FDD0, a character of neither range, in the query |
| I-PATH-FDEF | `isIri("s:a\ufdefb")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a\ufdefb"'` | U+FDEF, a character of neither range, in the path |
| I-QUERY-FDEF | `isIri("s:?a\ufdefb")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a\ufdefb"'` | U+FDEF, a character of neither range, in the query |
| I-PATH-FDF0 | `isIri("s:aﷰb")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:aﷰb"'` | U+FDF0, a character of ucschar, in the path |
| I-QUERY-FDF0 | `isIri("s:?aﷰb")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?aﷰb"'` | U+FDF0, a character of ucschar, in the query |
| I-PATH-FFEF | `isIri("s:a￯b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a￯b"'` | U+FFEF, a character of ucschar, in the path |
| I-QUERY-FFEF | `isIri("s:?a￯b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a￯b"'` | U+FFEF, a character of ucschar, in the query |
| I-PATH-FFF0 | `isIri("s:a\ufff0b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a\ufff0b"'` | U+FFF0, a character of neither range, in the path |
| I-QUERY-FFF0 | `isIri("s:?a\ufff0b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a\ufff0b"'` | U+FFF0, a character of neither range, in the query |
| I-PATH-FFFD | `isIri("s:a\ufffdb")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a\ufffdb"'` | U+FFFD, a character of neither range, in the path |
| I-QUERY-FFFD | `isIri("s:?a\ufffdb")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a\ufffdb"'` | U+FFFD, a character of neither range, in the query |
| I-PATH-10000 | `isIri("s:a𐀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a𐀀b"'` | U+10000, a character of ucschar, in the path |
| I-QUERY-10000 | `isIri("s:?a𐀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a𐀀b"'` | U+10000, a character of ucschar, in the query |
| I-PATH-1FFFD | `isIri("s:a🿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a🿽b"'` | U+1FFFD, a character of ucschar, in the path |
| I-QUERY-1FFFD | `isIri("s:?a🿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a🿽b"'` | U+1FFFD, a character of ucschar, in the query |
| I-PATH-1FFFE | `isIri("s:a🿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a🿾b"'` | U+1FFFE, a character of neither range, in the path |
| I-QUERY-1FFFE | `isIri("s:?a🿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a🿾b"'` | U+1FFFE, a character of neither range, in the query |
| I-PATH-1FFFF | `isIri("s:a🿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a🿿b"'` | U+1FFFF, a character of neither range, in the path |
| I-QUERY-1FFFF | `isIri("s:?a🿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a🿿b"'` | U+1FFFF, a character of neither range, in the query |
| I-PATH-20000 | `isIri("s:a𠀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a𠀀b"'` | U+20000, a character of ucschar, in the path |
| I-QUERY-20000 | `isIri("s:?a𠀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a𠀀b"'` | U+20000, a character of ucschar, in the query |
| I-PATH-2FFFD | `isIri("s:a𯿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a𯿽b"'` | U+2FFFD, a character of ucschar, in the path |
| I-QUERY-2FFFD | `isIri("s:?a𯿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a𯿽b"'` | U+2FFFD, a character of ucschar, in the query |
| I-PATH-2FFFE | `isIri("s:a𯿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a𯿾b"'` | U+2FFFE, a character of neither range, in the path |
| I-QUERY-2FFFE | `isIri("s:?a𯿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a𯿾b"'` | U+2FFFE, a character of neither range, in the query |
| I-PATH-2FFFF | `isIri("s:a𯿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a𯿿b"'` | U+2FFFF, a character of neither range, in the path |
| I-QUERY-2FFFF | `isIri("s:?a𯿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a𯿿b"'` | U+2FFFF, a character of neither range, in the query |
| I-PATH-30000 | `isIri("s:a𰀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a𰀀b"'` | U+30000, a character of ucschar, in the path |
| I-QUERY-30000 | `isIri("s:?a𰀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a𰀀b"'` | U+30000, a character of ucschar, in the query |
| I-PATH-3FFFD | `isIri("s:a𿿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a𿿽b"'` | U+3FFFD, a character of ucschar, in the path |
| I-QUERY-3FFFD | `isIri("s:?a𿿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a𿿽b"'` | U+3FFFD, a character of ucschar, in the query |
| I-PATH-3FFFE | `isIri("s:a𿿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a𿿾b"'` | U+3FFFE, a character of neither range, in the path |
| I-QUERY-3FFFE | `isIri("s:?a𿿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a𿿾b"'` | U+3FFFE, a character of neither range, in the query |
| I-PATH-3FFFF | `isIri("s:a𿿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a𿿿b"'` | U+3FFFF, a character of neither range, in the path |
| I-QUERY-3FFFF | `isIri("s:?a𿿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a𿿿b"'` | U+3FFFF, a character of neither range, in the query |
| I-PATH-40000 | `isIri("s:a񀀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񀀀b"'` | U+40000, a character of ucschar, in the path |
| I-QUERY-40000 | `isIri("s:?a񀀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񀀀b"'` | U+40000, a character of ucschar, in the query |
| I-PATH-4FFFD | `isIri("s:a񏿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񏿽b"'` | U+4FFFD, a character of ucschar, in the path |
| I-QUERY-4FFFD | `isIri("s:?a񏿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񏿽b"'` | U+4FFFD, a character of ucschar, in the query |
| I-PATH-4FFFE | `isIri("s:a񏿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񏿾b"'` | U+4FFFE, a character of neither range, in the path |
| I-QUERY-4FFFE | `isIri("s:?a񏿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񏿾b"'` | U+4FFFE, a character of neither range, in the query |
| I-PATH-4FFFF | `isIri("s:a񏿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񏿿b"'` | U+4FFFF, a character of neither range, in the path |
| I-QUERY-4FFFF | `isIri("s:?a񏿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񏿿b"'` | U+4FFFF, a character of neither range, in the query |
| I-PATH-50000 | `isIri("s:a񐀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񐀀b"'` | U+50000, a character of ucschar, in the path |
| I-QUERY-50000 | `isIri("s:?a񐀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񐀀b"'` | U+50000, a character of ucschar, in the query |
| I-PATH-5FFFD | `isIri("s:a񟿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񟿽b"'` | U+5FFFD, a character of ucschar, in the path |
| I-QUERY-5FFFD | `isIri("s:?a񟿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񟿽b"'` | U+5FFFD, a character of ucschar, in the query |
| I-PATH-5FFFE | `isIri("s:a񟿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񟿾b"'` | U+5FFFE, a character of neither range, in the path |
| I-QUERY-5FFFE | `isIri("s:?a񟿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񟿾b"'` | U+5FFFE, a character of neither range, in the query |
| I-PATH-5FFFF | `isIri("s:a񟿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񟿿b"'` | U+5FFFF, a character of neither range, in the path |
| I-QUERY-5FFFF | `isIri("s:?a񟿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񟿿b"'` | U+5FFFF, a character of neither range, in the query |
| I-PATH-60000 | `isIri("s:a񠀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񠀀b"'` | U+60000, a character of ucschar, in the path |
| I-QUERY-60000 | `isIri("s:?a񠀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񠀀b"'` | U+60000, a character of ucschar, in the query |
| I-PATH-6FFFD | `isIri("s:a񯿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񯿽b"'` | U+6FFFD, a character of ucschar, in the path |
| I-QUERY-6FFFD | `isIri("s:?a񯿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񯿽b"'` | U+6FFFD, a character of ucschar, in the query |
| I-PATH-6FFFE | `isIri("s:a񯿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񯿾b"'` | U+6FFFE, a character of neither range, in the path |
| I-QUERY-6FFFE | `isIri("s:?a񯿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񯿾b"'` | U+6FFFE, a character of neither range, in the query |
| I-PATH-6FFFF | `isIri("s:a񯿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񯿿b"'` | U+6FFFF, a character of neither range, in the path |
| I-QUERY-6FFFF | `isIri("s:?a񯿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񯿿b"'` | U+6FFFF, a character of neither range, in the query |
| I-PATH-70000 | `isIri("s:a񰀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񰀀b"'` | U+70000, a character of ucschar, in the path |
| I-QUERY-70000 | `isIri("s:?a񰀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񰀀b"'` | U+70000, a character of ucschar, in the query |
| I-PATH-7FFFD | `isIri("s:a񿿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񿿽b"'` | U+7FFFD, a character of ucschar, in the path |
| I-QUERY-7FFFD | `isIri("s:?a񿿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񿿽b"'` | U+7FFFD, a character of ucschar, in the query |
| I-PATH-7FFFE | `isIri("s:a񿿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񿿾b"'` | U+7FFFE, a character of neither range, in the path |
| I-QUERY-7FFFE | `isIri("s:?a񿿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񿿾b"'` | U+7FFFE, a character of neither range, in the query |
| I-PATH-7FFFF | `isIri("s:a񿿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a񿿿b"'` | U+7FFFF, a character of neither range, in the path |
| I-QUERY-7FFFF | `isIri("s:?a񿿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a񿿿b"'` | U+7FFFF, a character of neither range, in the query |
| I-PATH-80000 | `isIri("s:a򀀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򀀀b"'` | U+80000, a character of ucschar, in the path |
| I-QUERY-80000 | `isIri("s:?a򀀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򀀀b"'` | U+80000, a character of ucschar, in the query |
| I-PATH-8FFFD | `isIri("s:a򏿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򏿽b"'` | U+8FFFD, a character of ucschar, in the path |
| I-QUERY-8FFFD | `isIri("s:?a򏿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򏿽b"'` | U+8FFFD, a character of ucschar, in the query |
| I-PATH-8FFFE | `isIri("s:a򏿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򏿾b"'` | U+8FFFE, a character of neither range, in the path |
| I-QUERY-8FFFE | `isIri("s:?a򏿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򏿾b"'` | U+8FFFE, a character of neither range, in the query |
| I-PATH-8FFFF | `isIri("s:a򏿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򏿿b"'` | U+8FFFF, a character of neither range, in the path |
| I-QUERY-8FFFF | `isIri("s:?a򏿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򏿿b"'` | U+8FFFF, a character of neither range, in the query |
| I-PATH-90000 | `isIri("s:a򐀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򐀀b"'` | U+90000, a character of ucschar, in the path |
| I-QUERY-90000 | `isIri("s:?a򐀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򐀀b"'` | U+90000, a character of ucschar, in the query |
| I-PATH-9FFFD | `isIri("s:a򟿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򟿽b"'` | U+9FFFD, a character of ucschar, in the path |
| I-QUERY-9FFFD | `isIri("s:?a򟿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򟿽b"'` | U+9FFFD, a character of ucschar, in the query |
| I-PATH-9FFFE | `isIri("s:a򟿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򟿾b"'` | U+9FFFE, a character of neither range, in the path |
| I-QUERY-9FFFE | `isIri("s:?a򟿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򟿾b"'` | U+9FFFE, a character of neither range, in the query |
| I-PATH-9FFFF | `isIri("s:a򟿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򟿿b"'` | U+9FFFF, a character of neither range, in the path |
| I-QUERY-9FFFF | `isIri("s:?a򟿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򟿿b"'` | U+9FFFF, a character of neither range, in the query |
| I-PATH-A0000 | `isIri("s:a򠀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򠀀b"'` | U+A0000, a character of ucschar, in the path |
| I-QUERY-A0000 | `isIri("s:?a򠀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򠀀b"'` | U+A0000, a character of ucschar, in the query |
| I-PATH-AFFFD | `isIri("s:a򯿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򯿽b"'` | U+AFFFD, a character of ucschar, in the path |
| I-QUERY-AFFFD | `isIri("s:?a򯿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򯿽b"'` | U+AFFFD, a character of ucschar, in the query |
| I-PATH-AFFFE | `isIri("s:a򯿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򯿾b"'` | U+AFFFE, a character of neither range, in the path |
| I-QUERY-AFFFE | `isIri("s:?a򯿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򯿾b"'` | U+AFFFE, a character of neither range, in the query |
| I-PATH-AFFFF | `isIri("s:a򯿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򯿿b"'` | U+AFFFF, a character of neither range, in the path |
| I-QUERY-AFFFF | `isIri("s:?a򯿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򯿿b"'` | U+AFFFF, a character of neither range, in the query |
| I-PATH-B0000 | `isIri("s:a򰀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򰀀b"'` | U+B0000, a character of ucschar, in the path |
| I-QUERY-B0000 | `isIri("s:?a򰀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򰀀b"'` | U+B0000, a character of ucschar, in the query |
| I-PATH-BFFFD | `isIri("s:a򿿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򿿽b"'` | U+BFFFD, a character of ucschar, in the path |
| I-QUERY-BFFFD | `isIri("s:?a򿿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򿿽b"'` | U+BFFFD, a character of ucschar, in the query |
| I-PATH-BFFFE | `isIri("s:a򿿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򿿾b"'` | U+BFFFE, a character of neither range, in the path |
| I-QUERY-BFFFE | `isIri("s:?a򿿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򿿾b"'` | U+BFFFE, a character of neither range, in the query |
| I-PATH-BFFFF | `isIri("s:a򿿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a򿿿b"'` | U+BFFFF, a character of neither range, in the path |
| I-QUERY-BFFFF | `isIri("s:?a򿿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a򿿿b"'` | U+BFFFF, a character of neither range, in the query |
| I-PATH-C0000 | `isIri("s:a󀀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󀀀b"'` | U+C0000, a character of ucschar, in the path |
| I-QUERY-C0000 | `isIri("s:?a󀀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󀀀b"'` | U+C0000, a character of ucschar, in the query |
| I-PATH-CFFFD | `isIri("s:a󏿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󏿽b"'` | U+CFFFD, a character of ucschar, in the path |
| I-QUERY-CFFFD | `isIri("s:?a󏿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󏿽b"'` | U+CFFFD, a character of ucschar, in the query |
| I-PATH-CFFFE | `isIri("s:a󏿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󏿾b"'` | U+CFFFE, a character of neither range, in the path |
| I-QUERY-CFFFE | `isIri("s:?a󏿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󏿾b"'` | U+CFFFE, a character of neither range, in the query |
| I-PATH-CFFFF | `isIri("s:a󏿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󏿿b"'` | U+CFFFF, a character of neither range, in the path |
| I-QUERY-CFFFF | `isIri("s:?a󏿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󏿿b"'` | U+CFFFF, a character of neither range, in the query |
| I-PATH-D0000 | `isIri("s:a󐀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󐀀b"'` | U+D0000, a character of ucschar, in the path |
| I-QUERY-D0000 | `isIri("s:?a󐀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󐀀b"'` | U+D0000, a character of ucschar, in the query |
| I-PATH-DFFFD | `isIri("s:a󟿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󟿽b"'` | U+DFFFD, a character of ucschar, in the path |
| I-QUERY-DFFFD | `isIri("s:?a󟿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󟿽b"'` | U+DFFFD, a character of ucschar, in the query |
| I-PATH-DFFFE | `isIri("s:a󟿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󟿾b"'` | U+DFFFE, a character of neither range, in the path |
| I-QUERY-DFFFE | `isIri("s:?a󟿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󟿾b"'` | U+DFFFE, a character of neither range, in the query |
| I-PATH-DFFFF | `isIri("s:a󟿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󟿿b"'` | U+DFFFF, a character of neither range, in the path |
| I-QUERY-DFFFF | `isIri("s:?a󟿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󟿿b"'` | U+DFFFF, a character of neither range, in the query |
| I-PATH-E0000 | `isIri("s:a󠀀b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󠀀b"'` | U+E0000, a character of neither range, in the path |
| I-QUERY-E0000 | `isIri("s:?a󠀀b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󠀀b"'` | U+E0000, a character of neither range, in the query |
| I-PATH-E0FFF | `isIri("s:a󠿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󠿿b"'` | U+E0FFF, a character of neither range, in the path |
| I-QUERY-E0FFF | `isIri("s:?a󠿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󠿿b"'` | U+E0FFF, a character of neither range, in the query |
| I-PATH-E1000 | `isIri("s:a󡀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󡀀b"'` | U+E1000, a character of ucschar, in the path |
| I-QUERY-E1000 | `isIri("s:?a󡀀b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󡀀b"'` | U+E1000, a character of ucschar, in the query |
| I-PATH-EFFFD | `isIri("s:a󯿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󯿽b"'` | U+EFFFD, a character of ucschar, in the path |
| I-QUERY-EFFFD | `isIri("s:?a󯿽b")` | `true` | R-UCSCHAR, R-UNRESERVED, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󯿽b"'` | U+EFFFD, a character of ucschar, in the query |
| I-PATH-EFFFE | `isIri("s:a󯿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󯿾b"'` | U+EFFFE, a character of neither range, in the path |
| I-QUERY-EFFFE | `isIri("s:?a󯿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󯿾b"'` | U+EFFFE, a character of neither range, in the query |
| I-PATH-EFFFF | `isIri("s:a󯿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󯿿b"'` | U+EFFFF, a character of neither range, in the path |
| I-QUERY-EFFFF | `isIri("s:?a󯿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󯿿b"'` | U+EFFFF, a character of neither range, in the query |
| I-PATH-F0000 | `isIri("s:a󰀀b")` | `false` | R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󰀀b"'` | U+F0000, a character of iprivate, in the path |
| I-QUERY-F0000 | `isIri("s:?a󰀀b")` | `true` | R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󰀀b"'` | U+F0000, a character of iprivate, in the query |
| I-PATH-FFFFD | `isIri("s:a󿿽b")` | `false` | R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󿿽b"'` | U+FFFFD, a character of iprivate, in the path |
| I-QUERY-FFFFD | `isIri("s:?a󿿽b")` | `true` | R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󿿽b"'` | U+FFFFD, a character of iprivate, in the query |
| I-PATH-FFFFE | `isIri("s:a󿿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󿿾b"'` | U+FFFFE, a character of neither range, in the path |
| I-QUERY-FFFFE | `isIri("s:?a󿿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󿿾b"'` | U+FFFFE, a character of neither range, in the query |
| I-PATH-FFFFF | `isIri("s:a󿿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a󿿿b"'` | U+FFFFF, a character of neither range, in the path |
| I-QUERY-FFFFF | `isIri("s:?a󿿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a󿿿b"'` | U+FFFFF, a character of neither range, in the query |
| I-PATH-100000 | `isIri("s:a􀀀b")` | `false` | R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a􀀀b"'` | U+100000, a character of iprivate, in the path |
| I-QUERY-100000 | `isIri("s:?a􀀀b")` | `true` | R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a􀀀b"'` | U+100000, a character of iprivate, in the query |
| I-PATH-10FFFD | `isIri("s:a􏿽b")` | `false` | R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a􏿽b"'` | U+10FFFD, a character of iprivate, in the path |
| I-QUERY-10FFFD | `isIri("s:?a􏿽b")` | `true` | R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a􏿽b"'` | U+10FFFD, a character of iprivate, in the query |
| I-PATH-10FFFE | `isIri("s:a􏿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a􏿾b"'` | U+10FFFE, a character of neither range, in the path |
| I-QUERY-10FFFE | `isIri("s:?a􏿾b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a􏿾b"'` | U+10FFFE, a character of neither range, in the query |
| I-PATH-10FFFF | `isIri("s:a􏿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a􏿿b"'` | U+10FFFF, a character of neither range, in the path |
| I-QUERY-10FFFF | `isIri("s:?a􏿿b")` | `false` | R-UCSCHAR, R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a􏿿b"'` | U+10FFFF, a character of neither range, in the query |
| I-FRAGMENT-E000 | `isIri("s:?#a\ue000b")` | `false` | R-IPRIVATE, R-FRAGMENT | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?#a\ue000b"'` | U+E000 in the fragment |
| I-HOST-E000 | `isIri("s://a\ue000b")` | `false` | R-IPRIVATE, R-REG-NAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a\ue000b"'` | U+E000 in the host |
| I-USER-E000 | `isIri("s://a\ue000b@h")` | `false` | R-IPRIVATE, R-USERINFO | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a\ue000b@h"'` | U+E000 in the userinfo |
| R-QUERY-E000 | `isIriReference("?a\ue000b")` | `true` | R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"?a\ue000b"'` | U+E000 in a relative reference's query |
| R-PATH-E000 | `isIriReference("a\ue000b")` | `false` | R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"a\ue000b"'` | U+E000 in a relative path |
| I-FRAGMENT-F0000 | `isIri("s:?#a󰀀b")` | `false` | R-IPRIVATE, R-FRAGMENT | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?#a󰀀b"'` | U+F0000 in the fragment |
| I-HOST-F0000 | `isIri("s://a󰀀b")` | `false` | R-IPRIVATE, R-REG-NAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a󰀀b"'` | U+F0000 in the host |
| I-USER-F0000 | `isIri("s://a󰀀b@h")` | `false` | R-IPRIVATE, R-USERINFO | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a󰀀b@h"'` | U+F0000 in the userinfo |
| R-QUERY-F0000 | `isIriReference("?a󰀀b")` | `true` | R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"?a󰀀b"'` | U+F0000 in a relative reference's query |
| R-PATH-F0000 | `isIriReference("a󰀀b")` | `false` | R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"a󰀀b"'` | U+F0000 in a relative path |
| I-FRAGMENT-10FFFD | `isIri("s:?#a􏿽b")` | `false` | R-IPRIVATE, R-FRAGMENT | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?#a􏿽b"'` | U+10FFFD in the fragment |
| I-HOST-10FFFD | `isIri("s://a􏿽b")` | `false` | R-IPRIVATE, R-REG-NAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a􏿽b"'` | U+10FFFD in the host |
| I-USER-10FFFD | `isIri("s://a􏿽b@h")` | `false` | R-IPRIVATE, R-USERINFO | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a􏿽b@h"'` | U+10FFFD in the userinfo |
| R-QUERY-10FFFD | `isIriReference("?a􏿽b")` | `true` | R-IPRIVATE, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"?a􏿽b"'` | U+10FFFD in a relative reference's query |
| R-PATH-10FFFD | `isIriReference("a􏿽b")` | `false` | R-IPRIVATE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"a􏿽b"'` | U+10FFFD in a relative path |

The strings the table writes with an escape, each as it is on a line of its own:

~~~
s:"
s:|
s:\
s:`
s:a b
s:?a b
s:a퟿b
s:?a퟿b
s:ab
s:?ab
s:ab
s:?ab
s:a﷐b
s:?a﷐b
s:a﷯b
s:?a﷯b
s:a￰b
s:?a￰b
s:a�b
s:?a�b
s:?#ab
s://ab
s://ab@h
?ab
ab
~~~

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

Out of scope: isUuid, an RFC 4122 format; see specs/rfc4122-json-format-uuid.md.

Out of scope: isUri, an RFC 3986 format; see specs/rfc3986-json-format-uri.md.

Out of scope: isUriReference, an RFC 3986 format; see specs/rfc3986-json-format-uri.md.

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
