---
title: "nish/net/url — percent-decoding a string"
abbrev: nish/net/url
docname: draft-rfc3986-percent-decode-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-11
author:
  - name: Nish Authors
    org: nish
normative:
  RFC3986:
--- abstract

Status: proposed. Module: std/net/url.ts (nish/net/url). urlDecode with
flags 0, its strict mode: each `%` followed by two hex digits is the
octet they spell (RFC 3986 Section 2.1), every other character is copied
as it stands, `%25` decodes once to `%` (Section 2.4), and the octets it
gives are read as UTF-8 (Section 2.5). A `%` not followed by two hex
digits, `%00`, and octets that are not UTF-8 give null.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

The module parses and resolves whole URLs too; this profile holds only
urlDecode with flags 0. The flags URL_DECODE_FORM, URL_DECODE_LENIENT and
URL_DECODE_ALLOW_NUL widen what it accepts, and are not tested here.

Decoding what an encoder writes gives its input back, so the vectors below whose source runs Python's
`urllib.parse.quote` check that by hand: each one's input is what quote
writes for the expected string, and its source asserts that before it prints
the string. The other Python vectors print what `urllib.parse.unquote` makes
of their input. Those rows stand in for a round-trip property because a
property cannot write the encoding itself: vector's property language has no
operation that turns a character or an octet into its two hex digits, and the
module's own encoder, percentEncode, works on byte arrays where urlDecode
takes a string. The repository's `tests/link/net_url_encode` runs that round
trip on every octet instead.
Several of those strings are not ASCII, so they check the UTF-8 decoding of
Section 2.5 as well. Python's `unquote` copies a malformed escape as it
stands rather than refusing it, so the vectors that expect null cite this
profile instead.

# Interface

~~~ ts-interface
// module: nish/net/url
export const urlDecode = (s: string, flags: i32): string | null
~~~

# Percent-Encoded Octets

> A percent-encoded octet is encoded as a character triplet, consisting of the percent character "%" followed by the two hexadecimal digits representing that octet's numeric value.
> {{Section 2.1 of RFC3986}}
{: #R-TRIPLET gi="blockquote"}

> The uppercase hexadecimal digits 'A' through 'F' are equivalent to the lowercase digits 'a' through 'f', respectively.
> {{Section 2.1 of RFC3986}}
{: #R-CASE gi="blockquote"}

~~~ ts-property
// P-CASE covers R-CASE — an escape of an ASCII octet from 0x20 to 0x7F written with a lowercase letter decodes, and as the same escape in uppercase does
forall (d: string /* 1..1 "234567" */, x: string /* 1..1 "abcdef" */) => urlDecode("%" + d + x, 0) !== null && urlDecode("%" + d + x, 0) === urlDecode("%" + d + x.toUpperCase(), 0)
~~~

# Other Characters {#plain}

urlDecode MUST return its input unchanged when the input has no `%`, at
flags 0; a `+` stays a `+`.
{: #R-PLAIN}

~~~ ts-property
// P-PLAIN covers R-PLAIN — printable ASCII without a percent sign decodes to itself
forall (t: string /* 0..24 " !\"#$&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~" */) => urlDecode(t, 0) === t
~~~

# Decoding Once

> Because the percent ("%") character serves as the indicator for percent-encoded octets, it must be percent-encoded as "%25" for that octet to be used as data within a URI.
> {{Section 2.4 of RFC3986}}
{: #R-PCT25 gi="blockquote"}

> Implementations must not percent-encode or decode the same string more than once, as decoding an already decoded string might lead to misinterpreting a percent data octet as the beginning of a percent-encoding, or vice versa in the case of percent-encoding an already percent-encoded string.
> {{Section 2.4 of RFC3986}}
{: #R-ONCE gi="blockquote"}

~~~ ts-property
// P-ONCE covers R-PCT25, R-ONCE — "%25" decodes to one "%", and what follows it is not decoded again
forall (t: string /* 0..24 "0123456789abcdefABCDEF-._~" */) => urlDecode("%25" + t, 0) === "%" + t
~~~

# Malformed Escapes {#bad-escape}

urlDecode MUST return null for a `%` with fewer than two hex digits
directly after it, at flags 0: `%zz`, `%4g`, or `%4` or `%` at the end of
the input.
{: #R-BAD-ESCAPE}

~~~ ts-property
// P-TRUNCATED covers R-BAD-ESCAPE — a "%" with fewer than two characters after it at the end of the input gives null
forall (t: string /* 0..12 "abc~-._+ 0123456789ABCDEF" */, h: string /* 0..1 hexdigit */) => urlDecode(t + "%" + h, 0) === null
~~~

~~~ ts-property
// P-NOT-HEX covers R-BAD-ESCAPE — a "%" followed by a character that is not a hex digit, in either place, gives null
forall (c: string /* 1..1 "ghijklmnopqrstuvwxyzGHIJKLMNOPQRSTUVWXYZ -._~!+%" */, h: string /* 1..1 hexdigit */) => urlDecode("%" + c + h, 0) === null && urlDecode("%" + h + c, 0) === null
~~~

~~~ ts-property
// P-HEX-EDGES covers R-BAD-ESCAPE — the characters on either side of each range of hex digits are not hex digits
forall (c: string /* 1..1 "/:@G`g" */, h: string /* 1..1 hexdigit */) => urlDecode("%" + c + h, 0) === null && urlDecode("%" + h + c, 0) === null
~~~

# The Zero Octet {#nul}

urlDecode MUST return null for input that holds `%00`, at flags 0.
{: #R-NUL}

Note: a 0 octet ends a string in C, so text that holds one can be read as
shorter than it is; URL_DECODE_ALLOW_NUL lets a caller that expects it
through.

# Octets That Are Not UTF-8 {#not-utf8}

> When a new URI scheme defines a component that represents textual data consisting of characters from the Universal Character Set [UCS], the data should first be encoded as octets according to the UTF-8 character encoding [STD63]; then only those octets that do not correspond to characters in the unreserved set should be percent- encoded.
> {{Section 2.5 of RFC3986}}
{: #R-UTF8 gi="blockquote"}

urlDecode MUST return null when the octets it decodes are malformed
UTF-8: the octet 0xFF or any lead octet from 0xF5 up, a stray continuation
octet, a sequence cut short or broken by an octet outside 0x80 to 0xBF, a
surrogate, an overlong form, or a code point past
U+10FFFF.
{: #R-NOT-UTF8}

# Test Vectors

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| V-SPACE | `urlDecode("a%20b", 0)` | `"a b"` | R-TRIPLET | `python3 -c 'from urllib.parse import unquote; print(unquote("a" + "%20b"))'` | RFC 3986 §2.1: "%20" is the octet 0x20, the space |
| V-TILDE | `urlDecode("%7E", 0)` | `"~"` | R-TRIPLET | {{Section 2.4 of RFC3986}} | RFC 3986 §2.4: "%7E" can be replaced by "~" |
| V-LAGUNA | `urlDecode("Laguna%20Beach", 0)` | `"Laguna Beach"` | R-TRIPLET, R-PLAIN | `python3 -c 'from urllib.parse import unquote; print(unquote("Laguna" + "%20Beach"))'` | RFC 3986 §2.5's example of a file name with a space |
| V-A-GRAVE | `urlDecode("%C3%80", 0)` | `"À"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%C3" + "%80", errors="strict"))'` | RFC 3986 §2.5: LATIN CAPITAL LETTER A WITH GRAVE, two octets of UTF-8 |
| V-KATAKANA | `urlDecode("%E3%82%A2", 0)` | `"ア"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%E3%82" + "%A2", errors="strict"))'` | RFC 3986 §2.5: KATAKANA LETTER A, three octets of UTF-8 |
| V-LOWER | `urlDecode("%7e", 0)` | `"~"` | R-CASE | `python3 -c 'from urllib.parse import unquote; print(unquote("%7E".lower()))'` | lowercase hex decodes as uppercase does |
| V-MIXED | `urlDecode("%c3%A0%C3%a0", 0)` | `"àà"` | R-CASE, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%c3%A0" + "%C3%a0", errors="strict"))'` | hex digits of either case, within one escape and across two |
| V-PCT25 | `urlDecode("%25", 0)` | `"%"` | R-PCT25 | `python3 -c 'from urllib.parse import unquote; print(unquote("%" + "25"))'` | RFC 3986 §2.4: "%" as data is written "%25" |
| V-ONCE | `urlDecode("%2541", 0)` | `"%41"` | R-PCT25, R-ONCE | `python3 -c 'from urllib.parse import unquote; print(unquote("%25" + "41"))'` | the escape for "%" decodes to "%", and the "41" after it is left as it stands |
| V-PLUS | `urlDecode("a+b%21", 0)` | `"a+b!"` | R-PLAIN, R-TRIPLET | `python3 -c 'from urllib.parse import unquote; print(unquote("a+b" + "%21"))'` | a "+" stays a "+" in strict mode |
| V-QUOTE-ASCII | `urlDecode("a%20b%26c%3Dd%2Fe%25f%3F", 0)` | `"a b&c=d/e%f?"` | R-TRIPLET, R-PCT25 | `python3 -c 'from urllib.parse import quote; s = "a b&c=d/e%f?"; assert quote(s, safe="") == "a%20b%26c%3Dd%2Fe%25f%3F"; print(s)'` | decoding Python's quote of reserved characters gives them back |
| V-UNRESERVED | `urlDecode("AZaz09-._~%21", 0)` | `"AZaz09-._~!"` | R-PLAIN, R-TRIPLET | `python3 -c 'from urllib.parse import unquote; print(unquote("AZaz09" + "-._~%21"))'` | the unreserved characters pass through as they are |
| V-RAW-UTF8-2 | `urlDecode("\u00e9", 0)` | `"é"` | R-PLAIN | `python3 -c 'from urllib.parse import unquote; print(unquote("\u00e9", errors="strict"))'` | raw two-octet UTF-8 that ends the input passes through |
| V-RAW-UTF8-3 | `urlDecode("a\u65e5", 0)` | `"a日"` | R-PLAIN | `python3 -c 'from urllib.parse import unquote; print(unquote("a" + "\u65e5", errors="strict"))'` | raw three-octet UTF-8 that ends the input passes through |
| V-RAW-UTF8-4 | `urlDecode("\ud83d\ude00", 0)` | `"😀"` | R-PLAIN | `python3 -c 'from urllib.parse import unquote; print(unquote("\U0001F600", errors="strict"))'` | raw four-octet UTF-8 that ends the input passes through |
| V-QUOTE-JA | `urlDecode("%E6%97%A5%E6%9C%AC%E8%AA%9E", 0)` | `"日本語"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import quote; s = "日本語"; assert quote(s, safe="") == "%E6%97%A5%E6%9C%AC%E8%AA%9E"; print(s)'` | decoding Python's quote of three-octet UTF-8 gives it back |
| V-QUOTE-DE | `urlDecode("%C3%BCber%20Stra%C3%9Fe", 0)` | `"über Straße"` | R-TRIPLET, R-UTF8, R-PLAIN | `python3 -c 'from urllib.parse import quote; s = "über Straße"; assert quote(s, safe="") == "%C3%BCber%20Stra%C3%9Fe"; print(s)'` | two-octet UTF-8 between plain letters |
| V-QUOTE-EMOJI | `urlDecode("%F0%9F%98%80%21", 0)` | `"😀!"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import quote; s = "😀!"; assert quote(s, safe="") == "%F0%9F%98%80%21"; print(s)'` | four-octet UTF-8, a character outside the Basic Multilingual Plane |
| V-LOWER-F | `urlDecode("%6f", 0)` | `"o"` | R-CASE | `python3 -c 'from urllib.parse import unquote; print(unquote("%6" + "f", errors="strict"))'` | the lowercase digit "f", the last of its range |
| V-ZERO-DIGIT | `urlDecode("a%09b", 0)` | `"a\tb"` | R-TRIPLET | `python3 -c 'from urllib.parse import unquote; print(unquote("a%09" + "b", errors="strict"))'` | an escape whose first digit is 0, the tab |
| V-UTF8-C2 | `urlDecode("%C2%BF", 0)` | `"¿"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%C2" + "%BF", errors="strict"))'` | the lowest two-octet lead, with the highest continuation octet |
| V-UTF8-DF | `urlDecode("%DF%BF", 0)` | `"\u07ff"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%DF" + "%BF", errors="strict"))'` | the highest two-octet lead, U+07FF |
| V-UTF8-E0 | `urlDecode("%E0%A0%80", 0)` | `"\u0800"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%E0%A0" + "%80", errors="strict"))'` | the lead 0xE0 with its lowest second octet, U+0800 |
| V-UTF8-E1 | `urlDecode("%E1%80%80", 0)` | `"က"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%E1%80" + "%80", errors="strict"))'` | the lead 0xE1, U+1000 |
| V-UTF8-E2BF | `urlDecode("%E2%82%BF", 0)` | `"₿"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%E2%82" + "%BF", errors="strict"))'` | a three-octet character whose last octet is 0xBF |
| V-UTF8-ED | `urlDecode("%ED%9F%BB", 0)` | `"\ud7fb"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%ED%9F" + "%BB", errors="strict"))'` | the lead 0xED with its highest second octet, just below the surrogates |
| V-UTF8-EF | `urlDecode("%EF%BC%81", 0)` | `"！"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%EF%BC" + "%81", errors="strict"))'` | the highest three-octet lead, U+FF01 |
| V-UTF8-F0 | `urlDecode("%F0%90%80%80", 0)` | `"\ud800\udc00"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%F0%90%80" + "%80", errors="strict"))'` | the lead 0xF0 with its lowest second octet, U+10000 |
| V-UTF8-F1 | `urlDecode("%F1%80%80%80", 0)` | `"\ud8c0\udc00"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%F1%80%80" + "%80", errors="strict"))'` | the lead 0xF1, U+40000 |
| V-UTF8-F3 | `urlDecode("%F3%BF%BF%BF", 0)` | `"\udbbf\udfff"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%F3%BF%BF" + "%BF", errors="strict"))'` | the lead 0xF3, U+FFFFF |
| V-UTF8-F4 | `urlDecode("%F4%8F%BF%BF", 0)` | `"\udbff\udfff"` | R-TRIPLET, R-UTF8 | `python3 -c 'from urllib.parse import unquote; print(unquote("%F4%8F%BF" + "%BF", errors="strict"))'` | the last code point, U+10FFFF |
| V-END | `urlDecode("a%", 0)` | `null` | R-BAD-ESCAPE | {{bad-escape}} | a "%" at the end of the input |
| V-END-ONE | `urlDecode("%4", 0)` | `null` | R-BAD-ESCAPE | {{bad-escape}} | a "%" with one hex digit at the end of the input |
| V-NOT-HEX | `urlDecode("a%zzb", 0)` | `null` | R-BAD-ESCAPE | {{bad-escape}} | a "%" followed by two letters that are not hex digits |
| V-NOT-HEX-2 | `urlDecode("%4g", 0)` | `null` | R-BAD-ESCAPE | {{bad-escape}} | a "%" whose second character is not a hex digit |
| V-NUL | `urlDecode("a%00b", 0)` | `null` | R-NUL | {{nul}} | the escape of the zero octet gives null in strict mode |
| V-NOT-UTF8-FF | `urlDecode("%FF", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | the octet 0xFF is never UTF-8 |
| V-NOT-UTF8-LEAD | `urlDecode("%C3%28", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | a two-octet lead followed by an octet that does not continue it |
| V-NOT-UTF8-CUT | `urlDecode("%E6%97", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | a three-octet character cut after two |
| V-NOT-UTF8-SURROGATE | `urlDecode("%ED%A0%80", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | a surrogate, U+D800, which UTF-8 does not encode |
| V-NOT-UTF8-OVERLONG | `urlDecode("%C0%AF", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | "/" written in two octets, an overlong form |
| V-NUL-ALONE | `urlDecode("%00", 0)` | `null` | R-NUL | {{nul}} | the zero octet alone |
| V-NUL-START | `urlDecode("%00a", 0)` | `null` | R-NUL | {{nul}} | the zero octet first |
| V-NUL-END | `urlDecode("a%00", 0)` | `null` | R-NUL | {{nul}} | the zero octet last |
| V-NOT-UTF8-CONT | `urlDecode("%80", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | a continuation octet with no lead |
| V-NOT-UTF8-CONT-2 | `urlDecode("a%80", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | a continuation octet after an ASCII character |
| V-NOT-UTF8-TRAIL-2 | `urlDecode("%C3%A9%80", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | a continuation octet after a whole two-octet character |
| V-NOT-UTF8-TRAIL-3 | `urlDecode("%E2%82%AC%FF", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | the octet 0xFF after a whole three-octet character |
| V-NOT-UTF8-TRAIL-4 | `urlDecode("%F0%9F%98%80%FF", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | the octet 0xFF after a whole four-octet character |
| V-NOT-UTF8-THIRD | `urlDecode("%E2%82A", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | a three-octet character whose third octet is an ASCII letter |
| V-NOT-UTF8-FOURTH | `urlDecode("%F0%9F%98A", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | a four-octet character whose fourth octet is an ASCII letter |
| V-NOT-UTF8-OVERLONG-3 | `urlDecode("%E0%80%80", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | the zero code point in three octets, an overlong form |
| V-NOT-UTF8-OVERLONG-4 | `urlDecode("%F0%80%80%80", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | the zero code point in four octets, an overlong form |
| V-NOT-UTF8-PAST | `urlDecode("%F4%90%80%80", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | U+110000, past the last code point |
| V-NOT-UTF8-F5 | `urlDecode("%F5%80%80%80", 0)` | `null` | R-NOT-UTF8 | {{not-utf8}} | the lead octet 0xF5, which UTF-8 never uses |

# Out of Scope

This contract tests urlDecode at flags 0; every other function and class
of nish/net/url is declared out of scope below.

Out of scope: percentEncodedLength, how many bytes percentEncode writes; encoding, not decoding

Out of scope: percentEncode, encodes a window of bytes into a caller's buffer, with the WHATWG URL Standard's encode sets

Out of scope: FormWriter, a class that writes name and value pairs as an application/x-www-form-urlencoded body

Out of scope: urlQueryStart, where the query of a request target starts, the syntax of RFC 3986 Section 3.4, not its decoding

Out of scope: percentDecode, decodes a window of bytes into a caller's buffer; urlDecode calls it, and its error codes are what urlDecode answers null for

Out of scope: tryPercentDecode, percentDecode with its window checked first; its value is percentDecode's

Out of scope: percentDecodeErrorAt, where in a window percentDecode stops; a diagnostic, not a value of the decoding

Out of scope: percentDecodePathSegment, decodes one path segment of a window, the path syntax of RFC 3986 Section 3.3

Out of scope: UrlPathSegments, a class that walks the segments of a path

Out of scope: UrlQueryLimits, a class holding how many pairs a query may have

Out of scope: UrlQuery, a class that walks the pairs of a query, form-decoding each

Out of scope: urlQueryFind, finds a key in a UrlQuery

Out of scope: urlQueryGet, the first value for a key in a request target's query, form-decoded

Out of scope: Url, a class holding the components of a parsed URL

Out of scope: urlIsHostPort, whether a window of bytes is a host and port

Out of scope: urlParse, splits a URL into its components, the syntax of RFC 3986 Section 3

Out of scope: urlResolve, resolves a reference against a base, the algorithm of RFC 3986 Section 5

Out of scope: urlSerialize, writes a Url back as text, the recomposition of RFC 3986 Section 5.3

Out of scope: urlDefaultPort, the port a scheme uses by default

Out of scope: urlOrigin, the origin of a Url, a WHATWG notion
