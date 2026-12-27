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


> The following rules are the same as those in [RFC3986]:
> {{Section 2.2 of RFC3987}}
{: #R-SAME gi="blockquote"}


Those rules are `scheme`, `port`, `IP-literal`, `IPvFuture`, `IPv6address`,
`h16`, `ls32`, `IPv4address`, `dec-octet`, `pct-encoded` and `sub-delims`, with
the sets built from them, so an ASCII string MUST be answered as the `URI` or
`URI-reference` rule of RFC 3986 answers it.
{: #R-ASCII-SAME}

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
control character. The rows named `SAME` are the ASCII rows of
rfc3986-json-format-uri.md, asked of these two functions. Every row's source is a reference written from
Section 2.2, which also maps each accepted string to a URI as Section 3.1 does and
checks that RFC 3986's grammar accepts it, and checks the range of each character
against Unicode's own data.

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
| I-SAME-EXAMPLE-1 | `isIri("ftp://ftp.is.co.za/rfc/rfc1808.txt")` | `true` | R-ASCII-SAME, R-IRI, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"ftp://ftp.is.co.za/rfc/rfc1808.txt"'` | RFC 3986 §1.1.2: the ftp example |
| R-SAME-EXAMPLE-1 | `isIriReference("ftp://ftp.is.co.za/rfc/rfc1808.txt")` | `true` | R-ASCII-SAME, R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"ftp://ftp.is.co.za/rfc/rfc1808.txt"'` | RFC 3986 §1.1.2: the ftp example as a reference |
| I-SAME-EXAMPLE-2 | `isIri("http://www.ietf.org/rfc/rfc2396.txt")` | `true` | R-ASCII-SAME, R-IRI, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://www.ietf.org/rfc/rfc2396.txt"'` | RFC 3986 §1.1.2: the http example |
| R-SAME-EXAMPLE-2 | `isIriReference("http://www.ietf.org/rfc/rfc2396.txt")` | `true` | R-ASCII-SAME, R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"http://www.ietf.org/rfc/rfc2396.txt"'` | RFC 3986 §1.1.2: the http example as a reference |
| I-SAME-EXAMPLE-3 | `isIri("ldap://[2001:db8::7]/c=GB?objectClass?one")` | `true` | R-ASCII-SAME, R-IRI, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"ldap://[2001:db8::7]/c=GB?objectClass?one"'` | RFC 3986 §1.1.2: the ldap example |
| R-SAME-EXAMPLE-3 | `isIriReference("ldap://[2001:db8::7]/c=GB?objectClass?one")` | `true` | R-ASCII-SAME, R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"ldap://[2001:db8::7]/c=GB?objectClass?one"'` | RFC 3986 §1.1.2: the ldap example as a reference |
| I-SAME-EXAMPLE-4 | `isIri("mailto:John.Doe@example.com")` | `true` | R-ASCII-SAME, R-IRI, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"mailto:John.Doe@example.com"'` | RFC 3986 §1.1.2: the mailto example |
| R-SAME-EXAMPLE-4 | `isIriReference("mailto:John.Doe@example.com")` | `true` | R-ASCII-SAME, R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"mailto:John.Doe@example.com"'` | RFC 3986 §1.1.2: the mailto example as a reference |
| I-SAME-EXAMPLE-5 | `isIri("news:comp.infosystems.www.servers.unix")` | `true` | R-ASCII-SAME, R-IRI, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"news:comp.infosystems.www.servers.unix"'` | RFC 3986 §1.1.2: the news example |
| R-SAME-EXAMPLE-5 | `isIriReference("news:comp.infosystems.www.servers.unix")` | `true` | R-ASCII-SAME, R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"news:comp.infosystems.www.servers.unix"'` | RFC 3986 §1.1.2: the news example as a reference |
| I-SAME-EXAMPLE-6 | `isIri("tel:+1-816-555-1212")` | `true` | R-ASCII-SAME, R-IRI, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"tel:+1-816-555-1212"'` | RFC 3986 §1.1.2: the tel example |
| R-SAME-EXAMPLE-6 | `isIriReference("tel:+1-816-555-1212")` | `true` | R-ASCII-SAME, R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"tel:+1-816-555-1212"'` | RFC 3986 §1.1.2: the tel example as a reference |
| I-SAME-EXAMPLE-7 | `isIri("telnet://192.0.2.16:80/")` | `true` | R-ASCII-SAME, R-IRI, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"telnet://192.0.2.16:80/"'` | RFC 3986 §1.1.2: the telnet example |
| R-SAME-EXAMPLE-7 | `isIriReference("telnet://192.0.2.16:80/")` | `true` | R-ASCII-SAME, R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"telnet://192.0.2.16:80/"'` | RFC 3986 §1.1.2: the telnet example as a reference |
| I-SAME-EXAMPLE-8 | `isIri("urn:oasis:names:specification:docbook:dtd:xml:4.1.2")` | `true` | R-ASCII-SAME, R-IRI, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"urn:oasis:names:specification:docbook:dtd:xml:4.1.2"'` | RFC 3986 §1.1.2: the urn example |
| R-SAME-EXAMPLE-8 | `isIriReference("urn:oasis:names:specification:docbook:dtd:xml:4.1.2")` | `true` | R-ASCII-SAME, R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"urn:oasis:names:specification:docbook:dtd:xml:4.1.2"'` | RFC 3986 §1.1.2: the urn example as a reference |
| I-SAME-SECTION-3 | `isIri("foo://example.com:8042/over/there?name=ferret#nose")` | `true` | R-ASCII-SAME, R-IRI, R-AUTHORITY, R-QUERY, R-FRAGMENT | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"foo://example.com:8042/over/there?name=ferret#nose"'` | RFC 3986 §3: every component |
| I-SAME-SECTION-3-URN | `isIri("urn:example:animal:ferret:nose")` | `true` | R-ASCII-SAME, R-IRI | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"urn:example:animal:ferret:nose"'` | RFC 3986 §3: a scheme and a path |
| R-SAME-RESOLVE-01 | `isIriReference("g")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"g"'` | RFC 3986 §5.4.1: a relative reference, number 2 of the list |
| I-SAME-RESOLVE-01 | `isIri("g")` | `false` | R-ASCII-SAME, R-IRI, R-SAME, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"g"'` | RFC 3986 §5.4.1: a relative reference is no IRI |
| R-SAME-RESOLVE-02 | `isIriReference("./g")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"./g"'` | RFC 3986 §5.4.1: a relative reference, number 3 of the list |
| R-SAME-RESOLVE-03 | `isIriReference("g/")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"g/"'` | RFC 3986 §5.4.1: a relative reference, number 4 of the list |
| R-SAME-RESOLVE-04 | `isIriReference("/g")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"/g"'` | RFC 3986 §5.4.1: a relative reference, number 5 of the list |
| I-SAME-RESOLVE-04 | `isIri("/g")` | `false` | R-ASCII-SAME, R-IRI, R-SAME, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"/g"'` | RFC 3986 §5.4.1: a relative reference is no IRI |
| R-SAME-RESOLVE-05 | `isIriReference("//g")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"//g"'` | RFC 3986 §5.4.1: a relative reference, number 6 of the list |
| I-SAME-RESOLVE-05 | `isIri("//g")` | `false` | R-ASCII-SAME, R-IRI, R-SAME, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"//g"'` | RFC 3986 §5.4.1: a relative reference is no IRI |
| R-SAME-RESOLVE-06 | `isIriReference("?y")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"?y"'` | RFC 3986 §5.4.1: a relative reference, number 7 of the list |
| I-SAME-RESOLVE-06 | `isIri("?y")` | `false` | R-ASCII-SAME, R-IRI, R-SAME, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"?y"'` | RFC 3986 §5.4.1: a relative reference is no IRI |
| R-SAME-RESOLVE-07 | `isIriReference("g?y")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"g?y"'` | RFC 3986 §5.4.1: a relative reference, number 8 of the list |
| R-SAME-RESOLVE-08 | `isIriReference("#s")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"#s"'` | RFC 3986 §5.4.1: a relative reference, number 9 of the list |
| I-SAME-RESOLVE-08 | `isIri("#s")` | `false` | R-ASCII-SAME, R-IRI, R-SAME, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"#s"'` | RFC 3986 §5.4.1: a relative reference is no IRI |
| R-SAME-RESOLVE-09 | `isIriReference("g#s")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"g#s"'` | RFC 3986 §5.4.1: a relative reference, number 10 of the list |
| R-SAME-RESOLVE-10 | `isIriReference("g?y#s")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"g?y#s"'` | RFC 3986 §5.4.1: a relative reference, number 11 of the list |
| R-SAME-RESOLVE-11 | `isIriReference(";x")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '";x"'` | RFC 3986 §5.4.1: a relative reference, number 12 of the list |
| R-SAME-RESOLVE-12 | `isIriReference("g;x")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"g;x"'` | RFC 3986 §5.4.1: a relative reference, number 13 of the list |
| R-SAME-RESOLVE-13 | `isIriReference("g;x?y#s")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"g;x?y#s"'` | RFC 3986 §5.4.1: a relative reference, number 14 of the list |
| R-SAME-RESOLVE-15 | `isIriReference(".")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"."'` | RFC 3986 §5.4.1: a relative reference, number 16 of the list |
| R-SAME-RESOLVE-16 | `isIriReference("./")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"./"'` | RFC 3986 §5.4.1: a relative reference, number 17 of the list |
| R-SAME-RESOLVE-17 | `isIriReference("..")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '".."'` | RFC 3986 §5.4.1: a relative reference, number 18 of the list |
| R-SAME-RESOLVE-18 | `isIriReference("../")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"../"'` | RFC 3986 §5.4.1: a relative reference, number 19 of the list |
| R-SAME-RESOLVE-19 | `isIriReference("../g")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"../g"'` | RFC 3986 §5.4.1: a relative reference, number 20 of the list |
| R-SAME-RESOLVE-20 | `isIriReference("../..")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"../.."'` | RFC 3986 §5.4.1: a relative reference, number 21 of the list |
| R-SAME-RESOLVE-21 | `isIriReference("../../")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"../../"'` | RFC 3986 §5.4.1: a relative reference, number 22 of the list |
| R-SAME-RESOLVE-22 | `isIriReference("../../g")` | `true` | R-ASCII-SAME, R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"../../g"'` | RFC 3986 §5.4.1: a relative reference, number 23 of the list |
| R-SAME-RESOLVE-GH | `isIriReference("g:h")` | `true` | R-ASCII-SAME, R-REFERENCE | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"g:h"'` | RFC 3986 §5.4.1: g:h, which is an IRI |
| I-SAME-SCHEME-1 | `isIri("a:")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"a:"'` | a scheme of one letter and an empty path |
| I-SAME-SCHEME-ALL | `isIri("aZz09+-.:")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"aZz09+-.:"'` | every kind of character a scheme has |
| I-SAME-SCHEME-UPPER | `isIri("HTTP://EXAMPLE.COM/")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"HTTP://EXAMPLE.COM/"'` | a scheme in upper case |
| I-SAME-SCHEME-DIGIT | `isIri("1a:b")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"1a:b"'` | a digit first |
| I-SAME-SCHEME-PLUS | `isIri("+a:b")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"+a:b"'` | a plus sign first |
| I-SAME-SCHEME-EMPTY | `isIri(":b")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '":b"'` | no scheme before the colon |
| I-SAME-SCHEME-UNDERSCORE | `isIri("a_b:c")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"a_b:c"'` | an underscore in the scheme |
| I-SAME-SCHEME-PCT | `isIri("a%41:c")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"a%41:c"'` | a percent-encoding in the scheme |
| I-SAME-SCHEME-SLASH | `isIri("a/b:c")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"a/b:c"'` | a slash before the colon |
| I-SAME-SCHEME-Q | `isIri("a?b:c")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"a?b:c"'` | a question mark before the colon |
| I-SAME-SCHEME-NONE | `isIri("abc")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"abc"'` | no colon |
| I-SAME-SCHEME-FIRST-AT | `isIri("@:x")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"@:x"'` | an at sign for the scheme |
| I-SAME-SCHEME-FIRST-BRACKET | `isIri("[:x")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"[:x"'` | a bracket for the scheme |
| I-SAME-SCHEME-FIRST-GRAVE | `isIri("\u0060:x")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"\u0060:x"'` | a grave accent for the scheme |
| I-SAME-SCHEME-FIRST-BRACE | `isIri("{:x")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"{:x"'` | a brace for the scheme |
| I-SAME-SCHEME-FIRST-SLASH | `isIri("/:x")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"/:x"'` | a slash for the scheme |
| I-SAME-SCHEME-FIRST-COMMA | `isIri(",:x")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '",:x"'` | a comma for the scheme |
| I-SAME-SCHEME-IN-AT | `isIri("a@:x")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"a@:x"'` | an at sign in the scheme |
| I-SAME-SCHEME-IN-BRACKET | `isIri("a[:x")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"a[:x"'` | a bracket in the scheme |
| I-SAME-SCHEME-IN-COMMA | `isIri("a,:x")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"a,:x"'` | a comma in the scheme |
| I-SAME-SCHEME-IN-ASTERISK | `isIri("a*:x")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"a*:x"'` | an asterisk in the scheme |
| R-SAME-COLON-DIGIT | `isIriReference("1a:b")` | `false` | R-ASCII-SAME, R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"1a:b"'` | a colon in the first segment, after no scheme |
| R-SAME-COLON-FIRST | `isIriReference(":b")` | `false` | R-ASCII-SAME, R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '":b"'` | a colon first |
| R-SAME-COLON-ZERO | `isIriReference("0:b")` | `false` | R-ASCII-SAME, R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"0:b"'` | a colon after a zero |
| R-SAME-COLON-AFTER-DOT | `isIriReference(".:b")` | `false` | R-ASCII-SAME, R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '".:b"'` | a colon after a dot |
| R-SAME-FIRST-NINE | `isIriReference("9a")` | `true` | R-ASCII-SAME, R-RELATIVE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"9a"'` | a digit first in a relative path |
| R-SAME-COLON-DOT | `isIriReference("./1a:b")` | `true` | R-ASCII-SAME, R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"./1a:b"'` | the same after a dot segment, as RFC 3986 §4.2 advises |
| R-SAME-COLON-SECOND | `isIriReference("a_b/c:d")` | `true` | R-ASCII-SAME, R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"a_b/c:d"'` | a colon in the second segment |
| R-SAME-COLON-QUERY | `isIriReference("a_b?c:d")` | `true` | R-ASCII-SAME, R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"a_b?c:d"'` | a colon in the query |
| R-SAME-COLON-FRAGMENT | `isIriReference("a_b#c:d")` | `true` | R-ASCII-SAME, R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"a_b#c:d"'` | a colon in the fragment |
| R-SAME-COLON-ABSOLUTE | `isIriReference("/a:b")` | `true` | R-ASCII-SAME, R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"/a:b"'` | a colon in the first segment of an absolute path |
| R-SAME-COLON-UNDERSCORE | `isIriReference("a_b:c")` | `false` | R-ASCII-SAME, R-NOSCHEME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"a_b:c"'` | a colon after a segment that is no scheme |
| R-SAME-COLON-AT | `isIriReference("a@b")` | `true` | R-ASCII-SAME, R-RELATIVE, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"a@b"'` | an at sign in the first segment |
| R-SAME-COLON-PCT | `isIriReference("a%3Ab")` | `true` | R-ASCII-SAME, R-RELATIVE, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"a%3Ab"'` | a percent-encoded colon in the first segment |
| I-SAME-PATH-SLASHES | `isIri("s:/a//b")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:/a//b"'` | an empty segment inside a path |
| I-SAME-PATH-ROOT | `isIri("s:/")` | `true` | R-ASCII-SAME, R-IRI, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:/"'` | a path of one slash |
| I-SAME-PATH-EMPTY-AUTHORITY | `isIri("s://")` | `true` | R-ASCII-SAME, R-AUTHORITY, R-REG-NAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://"'` | an empty authority |
| I-SAME-PATH-FILE | `isIri("file:///etc/hosts")` | `true` | R-ASCII-SAME, R-AUTHORITY, R-REG-NAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"file:///etc/hosts"'` | an empty host before a path |
| I-SAME-PATH-DOUBLE | `isIri("s:////a")` | `true` | R-ASCII-SAME, R-AUTHORITY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:////a"'` | an empty host before a path of two slashes |
| I-SAME-PATH-DOUBLE-BRACKET | `isIri("s://a[b")` | `false` | R-ASCII-SAME, R-IRI, R-AUTHORITY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a[b"'` | two slashes begin an authority, where a bracket is refused |
| R-SAME-PATH-DOUBLE-PORT | `isIriReference("//a:b")` | `false` | R-ASCII-SAME, R-IRI, R-AUTHORITY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"//a:b"'` | two slashes begin an authority, whose port is digits |
| I-SAME-PATH-BRACKET | `isIri("s:a[b]")` | `false` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a[b]"'` | brackets in a path |
| I-SAME-PATH-COLON | `isIri("s::")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s::"'` | a colon as the path |
| I-SAME-PATH-BACKSLASH | `isIri("s:\\a")` | `false` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:\\a"'` | a backslash in a path |
| R-SAME-PATH-BACKSLASH | `isIriReference("\\\\WINDOWS\\fileshare")` | `false` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"\\\\WINDOWS\\fileshare"'` | a Windows share |
| R-SAME-PATH-BRACKET | `isIriReference("a]")` | `false` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"a]"'` | a bracket in a relative path |
| I-SAME-QUERY-EMPTY | `isIri("s:?")` | `true` | R-ASCII-SAME, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?"'` | an empty query |
| I-SAME-QUERY-TWICE | `isIri("s:?a?b")` | `true` | R-ASCII-SAME, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a?b"'` | a question mark in the query |
| I-SAME-QUERY-QUOTE | `isIri("s:?\"")` | `false` | R-ASCII-SAME, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?\""'` | a quotation mark in the query |
| I-SAME-LITERAL-CARET | `isIri("s://[::1^")` | `false` | R-ASCII-SAME, R-SAME, R-AUTHORITY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1^"'` | a circumflex where the closing bracket belongs |
| I-SAME-LITERAL-BACKSLASH | `isIri("s://[::1\\")` | `false` | R-ASCII-SAME, R-SAME, R-AUTHORITY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1\\"'` | a backslash where the closing bracket belongs |
| I-SAME-QUERY-BRACKET | `isIri("s:?a[0]=1")` | `false` | R-ASCII-SAME, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a[0]=1"'` | brackets in the query |
| I-SAME-QUERY-DOLLAR | `isIri("s:?$[")` | `false` | R-ASCII-SAME, R-QUERY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?$["'` | a bracket after a dollar sign in the query |
| I-SAME-QUERY-FRAGMENT-BRACKET | `isIri("s:?a#[")` | `false` | R-ASCII-SAME, R-QUERY, R-FRAGMENT | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a#["'` | a bracket in the fragment after a query |
| I-SAME-QUERY-HOST | `isIri("http://a?b/c")` | `true` | R-ASCII-SAME, R-QUERY, R-AUTHORITY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://a?b/c"'` | a query right after the authority |
| I-SAME-FRAGMENT-EMPTY | `isIri("s:#")` | `true` | R-ASCII-SAME, R-FRAGMENT | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:#"'` | an empty fragment |
| I-SAME-FRAGMENT-QUERY | `isIri("s:#a?b/c")` | `true` | R-ASCII-SAME, R-FRAGMENT | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:#a?b/c"'` | a question mark and a slash in the fragment |
| I-SAME-FRAGMENT-TWICE | `isIri("s:#a#b")` | `false` | R-ASCII-SAME, R-FRAGMENT | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:#a#b"'` | a second number sign |
| I-SAME-FRAGMENT-BRACKET | `isIri("s:#[")` | `false` | R-ASCII-SAME, R-FRAGMENT | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:#["'` | a bracket in the fragment |
| I-SAME-FRAGMENT-HOST | `isIri("http://a#b")` | `true` | R-ASCII-SAME, R-FRAGMENT, R-AUTHORITY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://a#b"'` | a fragment right after the authority |
| R-SAME-FRAGMENT-TWICE | `isIriReference("a#b#c")` | `false` | R-ASCII-SAME, R-FRAGMENT | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"a#b#c"'` | a second number sign in a reference |
| R-SAME-FRAGMENT-BACKSLASH | `isIriReference("#a\\b")` | `false` | R-ASCII-SAME, R-FRAGMENT | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"#a\\b"'` | a backslash in the fragment |
| I-SAME-PCT | `isIri("s:%00%7E%fF")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%00%7E%fF"'` | percent-encodings in either case |
| I-SAME-PCT-A | `isIri("s:%aA%Aa")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%aA%Aa"'` | the first hexadecimal letter in either case |
| I-SAME-PCT-PATH | `isIri("s:a%2Fb")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a%2Fb"'` | a percent-encoding in the path |
| I-SAME-PCT-ONE-PATH | `isIri("s:a%2")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a%2"'` | one digit after the percent sign in the path |
| I-SAME-PCT-NONE-PATH | `isIri("s:%")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%"'` | a percent sign alone in the path |
| I-SAME-PCT-HOST | `isIri("s://a%2Fb")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a%2Fb"'` | a percent-encoding in the host |
| I-SAME-PCT-ONE-HOST | `isIri("s://a%2")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a%2"'` | one digit after the percent sign in the host |
| I-SAME-PCT-NONE-HOST | `isIri("s://%")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://%"'` | a percent sign alone in the host |
| I-SAME-PCT-USER | `isIri("s://a%2Fb@h")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a%2Fb@h"'` | a percent-encoding in the user |
| I-SAME-PCT-ONE-USER | `isIri("s://a%2@h")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a%2@h"'` | one digit after the percent sign in the user |
| I-SAME-PCT-NONE-USER | `isIri("s://%@h")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://%@h"'` | a percent sign alone in the user |
| I-SAME-PCT-QUERY | `isIri("s:?a%2Fb")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a%2Fb"'` | a percent-encoding in the query |
| I-SAME-PCT-ONE-QUERY | `isIri("s:?a%2")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?a%2"'` | one digit after the percent sign in the query |
| I-SAME-PCT-NONE-QUERY | `isIri("s:?%")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?%"'` | a percent sign alone in the query |
| I-SAME-PCT-FRAGMENT | `isIri("s:#a%2Fb")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:#a%2Fb"'` | a percent-encoding in the fragment |
| I-SAME-PCT-ONE-FRAGMENT | `isIri("s:#a%2")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:#a%2"'` | one digit after the percent sign in the fragment |
| I-SAME-PCT-NONE-FRAGMENT | `isIri("s:#%")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:#%"'` | a percent sign alone in the fragment |
| I-SAME-PCT-CUT-QUERY | `isIri("s:%2?a")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%2?a"'` | a percent-encoding cut by the query |
| I-SAME-PCT-CUT-FRAGMENT | `isIri("s:?%2#a")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:?%2#a"'` | a percent-encoding cut by the fragment |
| I-SAME-PCT-CUT-HOST | `isIri("s://%2/a")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://%2/a"'` | a percent-encoding cut by the path |
| I-SAME-PCT-3047 | `isIri("s:%0G")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%0G"'` | a character next to the hexadecimal digits in ASCII |
| I-SAME-PCT-4730 | `isIri("s:%G0")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%G0"'` | a character next to the hexadecimal digits in ASCII |
| I-SAME-PCT-2F30 | `isIri("s:%/0")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%/0"'` | a character next to the hexadecimal digits in ASCII |
| I-SAME-PCT-303A | `isIri("s:%0:")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%0:"'` | a character next to the hexadecimal digits in ASCII |
| I-SAME-PCT-3A30 | `isIri("s:%:0")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%:0"'` | a character next to the hexadecimal digits in ASCII |
| I-SAME-PCT-4030 | `isIri("s:%@0")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%@0"'` | a character next to the hexadecimal digits in ASCII |
| I-SAME-PCT-3040 | `isIri("s:%0@")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%0@"'` | a character next to the hexadecimal digits in ASCII |
| I-SAME-PCT-6030 | `isIri("s:%\u00600")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%\u00600"'` | a character next to the hexadecimal digits in ASCII |
| I-SAME-PCT-6730 | `isIri("s:%g0")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%g0"'` | a character next to the hexadecimal digits in ASCII |
| I-SAME-PCT-3067 | `isIri("s:%0g")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%0g"'` | a character next to the hexadecimal digits in ASCII |
| I-SAME-PCT-302F | `isIri("s:%0/")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:%0/"'` | a character next to the hexadecimal digits in ASCII |
| I-SAME-CHAR-21 | `isIri("s:a!")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a!"'` | character 0x21 in a path |
| I-SAME-CHAR-24 | `isIri("s:a$")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a$"'` | character 0x24 in a path |
| I-SAME-CHAR-26 | `isIri("s:a&")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a&"'` | character 0x26 in a path |
| I-SAME-CHAR-27 | `isIri("s:a\u0027")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a\u0027"'` | character 0x27 in a path |
| I-SAME-CHAR-28 | `isIri("s:a(")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a("'` | character 0x28 in a path |
| I-SAME-CHAR-29 | `isIri("s:a)")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a)"'` | character 0x29 in a path |
| I-SAME-CHAR-2A | `isIri("s:a*")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a*"'` | character 0x2a in a path |
| I-SAME-CHAR-2B | `isIri("s:a+")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a+"'` | character 0x2b in a path |
| I-SAME-CHAR-2C | `isIri("s:a,")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a,"'` | character 0x2c in a path |
| I-SAME-CHAR-3B | `isIri("s:a;")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a;"'` | character 0x3b in a path |
| I-SAME-CHAR-3D | `isIri("s:a=")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a="'` | character 0x3d in a path |
| I-SAME-CHAR-2D | `isIri("s:a-")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a-"'` | character 0x2d in a path |
| I-SAME-CHAR-2E | `isIri("s:a.")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a."'` | character 0x2e in a path |
| I-SAME-CHAR-5F | `isIri("s:a_")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a_"'` | character 0x5f in a path |
| I-SAME-CHAR-7E | `isIri("s:a~")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a~"'` | character 0x7e in a path |
| I-SAME-CHAR-3A | `isIri("s:a:")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a:"'` | character 0x3a in a path |
| I-SAME-CHAR-40 | `isIri("s:a@")` | `true` | R-ASCII-SAME, R-PCHAR | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a@"'` | character 0x40 in a path |
| I-SAME-CHAR-22 | `isIri("s:a\"")` | `false` | R-ASCII-SAME, R-PCHAR, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a\""'` | character 0x22 in a path |
| I-SAME-CHAR-3C | `isIri("s:a<")` | `false` | R-ASCII-SAME, R-PCHAR, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a<"'` | character 0x3c in a path |
| I-SAME-CHAR-3E | `isIri("s:a>")` | `false` | R-ASCII-SAME, R-PCHAR, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a>"'` | character 0x3e in a path |
| I-SAME-CHAR-5C | `isIri("s:a\\")` | `false` | R-ASCII-SAME, R-PCHAR, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a\\"'` | character 0x5c in a path |
| I-SAME-CHAR-5E | `isIri("s:a^")` | `false` | R-ASCII-SAME, R-PCHAR, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a^"'` | character 0x5e in a path |
| I-SAME-CHAR-60 | `isIri("s:a\u0060")` | `false` | R-ASCII-SAME, R-PCHAR, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a\u0060"'` | character 0x60 in a path |
| I-SAME-CHAR-7B | `isIri("s:a{")` | `false` | R-ASCII-SAME, R-PCHAR, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a{"'` | character 0x7b in a path |
| I-SAME-CHAR-7C | `isIri("s:a\u007c")` | `false` | R-ASCII-SAME, R-PCHAR, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a\u007c"'` | character 0x7c in a path |
| I-SAME-CHAR-7D | `isIri("s:a}")` | `false` | R-ASCII-SAME, R-PCHAR, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a}"'` | character 0x7d in a path |
| I-SAME-CHAR-5B | `isIri("s:a[")` | `false` | R-ASCII-SAME, R-PCHAR, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a["'` | character 0x5b in a path |
| I-SAME-CHAR-5D | `isIri("s:a]")` | `false` | R-ASCII-SAME, R-PCHAR, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s:a]"'` | character 0x5d in a path |
| I-SAME-SPACE | `isIri("http://a b/")` | `false` | R-ASCII-SAME, R-IRI-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://a b/"'` | a space in the host |
| R-SAME-SPACE | `isIriReference("a b")` | `false` | R-ASCII-SAME, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"a b"'` | a space in a reference |
| I-SAME-USER | `isIri("ftp://user:pass@h:21/")` | `true` | R-ASCII-SAME, R-AUTHORITY, R-USERINFO | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"ftp://user:pass@h:21/"'` | a userinfo with a colon, and a port |
| I-SAME-USER-EMPTY | `isIri("s://@h")` | `true` | R-ASCII-SAME, R-USERINFO | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://@h"'` | an empty userinfo |
| I-SAME-USER-COLONS | `isIri("s://a:b:c@h")` | `true` | R-ASCII-SAME, R-USERINFO | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a:b:c@h"'` | two colons in the userinfo |
| I-SAME-USER-SUB-DELIMS | `isIri("s://a!$&\u0027()*+,;=-._~@h")` | `true` | R-ASCII-SAME, R-USERINFO | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a!$&\u0027()*+,;=-._~@h"'` | every sub-delim in the userinfo |
| I-SAME-USER-TWO-AT | `isIri("s://a@b@h")` | `false` | R-ASCII-SAME, R-USERINFO | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a@b@h"'` | two at signs in the authority |
| I-SAME-USER-BRACKET | `isIri("s://a[@h")` | `false` | R-ASCII-SAME, R-USERINFO | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a[@h"'` | a bracket in the userinfo |
| I-SAME-USER-SLASH | `isIri("s://a/b@h")` | `true` | R-ASCII-SAME, R-AUTHORITY | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a/b@h"'` | an at sign after the authority, which is in the path |
| I-SAME-USER-LITERAL | `isIri("s://u@[::1]:80")` | `true` | R-ASCII-SAME, R-USERINFO, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://u@[::1]:80"'` | a userinfo before an IP literal |
| I-SAME-HOST-SUB-DELIMS | `isIri("s://a!$&\u0027()*+,;=-._~")` | `true` | R-ASCII-SAME, R-REG-NAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a!$&\u0027()*+,;=-._~"'` | every sub-delim in the host |
| I-SAME-HOST-256 | `isIri("http://256.1.1.1/")` | `true` | R-ASCII-SAME, R-HOST | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://256.1.1.1/"'` | an octet above 255, which is a reg-name |
| I-SAME-HOST-ZERO | `isIri("http://01.02.03.04/")` | `true` | R-ASCII-SAME, R-HOST | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://01.02.03.04/"'` | octets with a leading zero, which are a reg-name |
| I-SAME-PORT-EMPTY | `isIri("http://a:/")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://a:/"'` | an empty port |
| I-SAME-PORT-LARGE | `isIri("http://a:65536")` | `true` | R-ASCII-SAME, R-SAME, R-HOST | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://a:65536"'` | a port above 65535 |
| I-SAME-PORT-ALONE | `isIri("http://:80")` | `true` | R-ASCII-SAME, R-SAME, R-REG-NAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://:80"'` | a port after an empty host |
| I-SAME-PORT-LETTER | `isIri("http://a:8a")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://a:8a"'` | a letter in the port |
| I-SAME-PORT-TWICE | `isIri("http://a:80:80")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://a:80:80"'` | two ports |
| I-SAME-PORT-SLASH-NEXT | `isIri("http://a:8;")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://a:8;"'` | a semicolon in the port |
| I-SAME-PORT-MINUS | `isIri("http://a:-80")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://a:-80"'` | a negative port |
| I-SAME-PORT-PCT | `isIri("http://a:%38")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"http://a:%38"'` | a percent-encoded digit in the port |
| I-SAME-V6-FULL | `isIri("s://[1:2:3:4:5:6:7:8]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:2:3:4:5:6:7:8]"'` | eight pieces |
| I-SAME-V6-FULL-V4 | `isIri("s://[1:2:3:4:5:6:1.2.3.4]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:2:3:4:5:6:1.2.3.4]"'` | six pieces and an IPv4 address |
| I-SAME-V6-SEVEN | `isIri("s://[1:2:3:4:5:6:7]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:2:3:4:5:6:7]"'` | seven pieces |
| I-SAME-V6-NINE | `isIri("s://[1:2:3:4:5:6:7:8:9]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:2:3:4:5:6:7:8:9]"'` | nine pieces |
| I-SAME-V6-SEVEN-V4 | `isIri("s://[1:2:3:4:5:6:7:1.2.3.4]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:2:3:4:5:6:7:1.2.3.4]"'` | seven pieces and an IPv4 address |
| I-SAME-V6-FIVE-V4 | `isIri("s://[1:2:3:4:5:1.2.3.4]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:2:3:4:5:1.2.3.4]"'` | five pieces and an IPv4 address |
| I-SAME-V6-ANY | `isIri("s://[::]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::]"'` | the unspecified address |
| I-SAME-V6-LOOPBACK | `isIri("s://[::1]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1]"'` | the loopback address |
| I-SAME-V6-LEAD-7 | `isIri("s://[::2:3:4:5:6:7:8]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::2:3:4:5:6:7:8]"'` | a leading :: and seven pieces |
| I-SAME-V6-LEAD-8 | `isIri("s://[::1:2:3:4:5:6:7:8]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1:2:3:4:5:6:7:8]"'` | a leading :: and eight pieces |
| I-SAME-V6-TRAIL-7 | `isIri("s://[1:2:3:4:5:6:7::]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:2:3:4:5:6:7::]"'` | seven pieces and a trailing :: |
| I-SAME-V6-TRAIL-8 | `isIri("s://[1:2:3:4:5:6:7:8::]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:2:3:4:5:6:7:8::]"'` | eight pieces and a trailing :: |
| I-SAME-V6-MID-7 | `isIri("s://[1:2:3::5:6:7:8]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:2:3::5:6:7:8]"'` | seven pieces around :: |
| I-SAME-V6-MID-8 | `isIri("s://[1:2:3:4::5:6:7:8]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:2:3:4::5:6:7:8]"'` | eight pieces around :: |
| I-SAME-V6-V4-LEAD | `isIri("s://[::ffff:192.0.2.1]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::ffff:192.0.2.1]"'` | an IPv4-mapped address |
| I-SAME-V6-V4-ONLY | `isIri("s://[::1.2.3.4]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.4]"'` | :: and an IPv4 address |
| I-SAME-V6-V4-MID | `isIri("s://[1:2:3:4:5::1.2.3.4]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:2:3:4:5::1.2.3.4]"'` | five pieces, :: and an IPv4 address |
| I-SAME-V6-V4-MID-6 | `isIri("s://[1:2:3:4:5:6::1.2.3.4]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:2:3:4:5:6::1.2.3.4]"'` | six pieces, :: and an IPv4 address |
| I-SAME-V6-V4-ALONE | `isIri("s://[1.2.3.4]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1.2.3.4]"'` | an IPv4 address alone in brackets |
| I-SAME-V6-V4-NOT-LAST | `isIri("s://[::1.2.3.4:5]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.4:5]"'` | a piece after the IPv4 address |
| I-SAME-V6-TWO-GAPS | `isIri("s://[1::2::3]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1::2::3]"'` | two :: |
| I-SAME-V6-THREE-COLONS | `isIri("s://[1:::2]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:::2]"'` | three colons |
| I-SAME-V6-ONE-COLON | `isIri("s://[:]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[:]"'` | one colon |
| I-SAME-V6-LEAD-COLON | `isIri("s://[:1:2:3:4:5:6:7:8]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[:1:2:3:4:5:6:7:8]"'` | one leading colon |
| I-SAME-V6-LEAD-COLON-7 | `isIri("s://[:2:3:4:5:6:7:8]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[:2:3:4:5:6:7:8]"'` | one leading colon and seven pieces |
| I-SAME-V6-LEAD-COLON-ONE | `isIri("s://[:12]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[:12]"'` | one leading colon and one piece |
| I-SAME-V6-TRAIL-COLON | `isIri("s://[1:2:3:4:5:6:7:]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1:2:3:4:5:6:7:]"'` | one trailing colon |
| I-SAME-V6-TRAIL-COLON-GAP | `isIri("s://[1::2:]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[1::2:]"'` | one trailing colon after :: |
| I-SAME-V6-H16-4 | `isIri("s://[::ABCD:ef09]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::ABCD:ef09]"'` | pieces of four digits in either case |
| I-SAME-V6-H16-5 | `isIri("s://[::12345]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::12345]"'` | a piece of five digits |
| I-SAME-V6-H16-G | `isIri("s://[::g]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::g]"'` | a letter past f |
| I-SAME-V6-ZONE | `isIri("s://[fe80::1%25eth0]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[fe80::1%25eth0]"'` | a zone identifier, which RFC 3986 has no rule for |
| I-SAME-V6-EMPTY | `isIri("s://[]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[]"'` | nothing between the brackets |
| I-SAME-V6-SPACE | `isIri("s://[::1 ]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1 ]"'` | a space before the bracket |
| I-SAME-V6-OCTET-255 | `isIri("s://[::255.249.199.99]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::255.249.199.99]"'` | the largest octet of each kind |
| I-SAME-V6-OCTET-0 | `isIri("s://[::0.0.0.0]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::0.0.0.0]"'` | octets of zero |
| I-SAME-V6-OCTET-256 | `isIri("s://[::1.2.3.256]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.256]"'` | an octet of 256 |
| I-SAME-V6-OCTET-260 | `isIri("s://[::1.2.3.260]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.260]"'` | an octet of 260 |
| I-SAME-V6-OCTET-300 | `isIri("s://[::1.2.3.300]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.300]"'` | an octet of 300 |
| I-SAME-V6-OCTET-999 | `isIri("s://[::1.2.3.999]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.999]"'` | an octet of 999 |
| I-SAME-V6-OCTET-1000 | `isIri("s://[::1.2.3.1000]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.1000]"'` | an octet of 1000 |
| I-SAME-V6-OCTET-01 | `isIri("s://[::1.2.3.01]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.01]"'` | an octet of 01 |
| I-SAME-V6-OCTET-00 | `isIri("s://[::1.2.3.00]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.00]"'` | an octet of 00 |
| I-SAME-V6-OCTET-NONE | `isIri("s://[::1.2.3.]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.]"'` | no last octet |
| I-SAME-V6-OCTET-FIRST-256 | `isIri("s://[::256.2.3.4]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::256.2.3.4]"'` | a first octet of 256 |
| I-SAME-V6-OCTET-FIRST-01 | `isIri("s://[::01.2.3.4]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::01.2.3.4]"'` | a first octet with a leading zero |
| I-SAME-V6-OCTET-3 | `isIri("s://[::1.2.3]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3]"'` | three octets |
| I-SAME-V6-OCTET-5 | `isIri("s://[::1.2.3.4.5]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.4.5]"'` | five octets |
| I-SAME-V6-OCTET-HEX | `isIri("s://[::1.2.3.a]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.a]"'` | a hexadecimal octet |
| I-SAME-V6-OCTET-COLON | `isIri("s://[::1.2.3.4:]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.4:]"'` | a colon after the IPv4 address |
| I-SAME-V6-OCTET-LONG | `isIri("s://[::1.2.3.4294967297]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3.4294967297]"'` | an octet of 2^32 + 1 |
| I-SAME-V6-OCTET-HEX-FIRST | `isIri("s://[::a.2.3.4]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::a.2.3.4]"'` | a hexadecimal first octet |
| I-SAME-V6-OCTET-COLON-LAST | `isIri("s://[::1.2.3:4]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1.2.3:4]"'` | a colon where the last full stop belongs |
| I-SAME-V6-OCTET-DOTS | `isIri("s://[::1..3.4]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1..3.4]"'` | an empty octet |
| I-SAME-LITERAL-OPEN | `isIri("s://[::1")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1"'` | no closing bracket |
| I-SAME-LITERAL-CLOSE | `isIri("s://::1]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://::1]"'` | no opening bracket |
| I-SAME-LITERAL-BARE | `isIri("s://::1")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://::1"'` | an IPv6 address with no brackets |
| I-SAME-LITERAL-AFTER | `isIri("s://[::1]a")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1]a"'` | text after the bracket |
| I-SAME-LITERAL-BEFORE | `isIri("s://a[::1]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://a[::1]"'` | text before the bracket |
| I-SAME-LITERAL-PORT | `isIri("s://[::1]:8080/a")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1]:8080/a"'` | a port and a path after the literal |
| I-SAME-LITERAL-PORT-EMPTY | `isIri("s://[::1]:")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1]:"'` | an empty port after the literal |
| I-SAME-LITERAL-PORT-LETTER | `isIri("s://[::1]:a")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1]:a"'` | a letter in the port after the literal |
| I-SAME-LITERAL-TWICE | `isIri("s://[::1][::1]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1][::1]"'` | two literals |
| I-SAME-LITERAL-QUERY | `isIri("s://[::1]?q#f")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[::1]?q#f"'` | a query after the literal |
| R-SAME-LITERAL | `isIriReference("//[2001:db8::7]/a")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"//[2001:db8::7]/a"'` | a literal in a relative reference |
| R-SAME-LITERAL-BAD | `isIriReference("//[2001:db8::7::]/a")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"//[2001:db8::7::]/a"'` | a bad literal in a relative reference |
| I-SAME-FUTURE-MIN | `isIri("s://[v1.a]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1.a]"'` | the shortest IPvFuture |
| I-SAME-FUTURE-UPPER | `isIri("s://[V1.a]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[V1.a]"'` | V in upper case, as ABNF's strings are of either case |
| I-SAME-FUTURE-LONG | `isIri("s://[v1Af09.a:b-._~!$&\u0027()*+,;=]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1Af09.a:b-._~!$&\u0027()*+,;=]"'` | every kind of character after the point |
| I-SAME-FUTURE-NO-VERSION | `isIri("s://[v.a]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v.a]"'` | no version |
| I-SAME-FUTURE-BAD-VERSION | `isIri("s://[vg.a]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[vg.a]"'` | a version that is not hexadecimal |
| I-SAME-FUTURE-NO-POINT | `isIri("s://[v1]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1]"'` | no point |
| I-SAME-FUTURE-NO-ADDRESS | `isIri("s://[v1.]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1.]"'` | nothing after the point |
| I-SAME-FUTURE-AT-LETTER | `isIri("s://[w1.a]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[w1.a]"'` | another letter for v |
| I-SAME-FUTURE-COLON-VERSION | `isIri("s://[v1:a]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1:a]"'` | a colon for the point |
| I-SAME-FUTURE-BRACKET | `isIri("s://[v1.[]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1.[]"'` | a bracket after the point |
| I-SAME-FUTURE-SLASHLESS | `isIri("s://[v1.a@b]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1.a@b]"'` | an at sign after the point |
| I-SAME-FUTURE-PCT | `isIri("s://[v1.%41]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1.%41]"'` | a percent-encoded letter after the point |
| I-SAME-FUTURE-PCT-UPPER | `isIri("s://[v1.%C3a]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1.%C3a]"'` | a percent-encoded octet first, with an upper-case digit |
| I-SAME-FUTURE-PCT-LOWER | `isIri("s://[v1.a%c3b]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1.a%c3b]"'` | a percent-encoded octet in the middle, with a lower-case digit |
| I-SAME-FUTURE-PCT-LAST | `isIri("s://[v1.a:b%41]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1.a:b%41]"'` | a percent-encoded octet last |
| I-SAME-FUTURE-PCT-CUT | `isIri("s://[v1.a%4]")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1.a%4]"'` | a percent-encoding cut by the bracket |
| I-SAME-FUTURE-COLON | `isIri("s://[v1.a:b]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[v1.a:b]"'` | a colon after the point |
| I-SAME-FUTURE-SUB-DELIMS | `isIri("s://[vF.!$&]")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri '"s://[vF.!$&]"'` | sub-delims alone after the point |
| R-SAME-FUTURE-PCT | `isIriReference("//[v1.%41]/a")` | `false` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"//[v1.%41]/a"'` | a percent-encoded letter in the IPvFuture of a relative reference |
| R-SAME-FUTURE-COLON | `isIriReference("//[v1.a:b]/a")` | `true` | R-ASCII-SAME, R-SAME | `python3 -I ../specs/rfc3987-json-format-iri.ref.py iri-reference '"//[v1.a:b]/a"'` | an IPvFuture in a relative reference |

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
`:x
s:\a
\\WINDOWS\fileshare
s:?"
s://[::1\
#a\b
s:%`0
s:a'
s:a"
s:a\
s:a`
s:a|
s://a!$&'()*+,;=-._~@h
s://a!$&'()*+,;=-._~
s://[v1Af09.a:b-._~!$&'()*+,;=]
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
