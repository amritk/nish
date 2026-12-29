---
title: "RFC 3986 URIs and URI References for nish/json-format"
abbrev: nish/json-format
docname: draft-rfc3986-json-format-uri-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-26
keyword:
  - URI
  - URI reference
  - JSON Schema
author:
  - name: Nish Authors
    org: nish
normative:
  RFC3986:

--- abstract

A profile of RFC 3986 for nish/json-format (std/json-format.ts): `isUri` and `isUriReference`, which answer whether a whole string is a `URI` or a `URI-reference`.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

These are the checks behind JSON Schema's `uri` and `uri-reference` formats.
Each walks the grammar RFC 3986 collects in its Appendix A over the whole string.
Neither resolves, normalizes or fetches anything, and neither judges a scheme's
own rules.

# Interface

~~~ ts-interface
// module: nish/json-format
export const isUri = (s: string): boolean
export const isUriReference = (s: string): boolean
~~~

# The Whole String

> URI = scheme ":" hier-part [ "?" query ] [ "#" fragment ]
> {{Section 3 of RFC3986}}
{: #R-URI gi="blockquote"}

> URI-reference = URI / relative-ref
> {{Section 4.1 of RFC3986}}
{: #R-REFERENCE gi="blockquote"}

> relative-ref = relative-part [ "?" query ] [ "#" fragment ]
> {{Section 4.2 of RFC3986}}
{: #R-RELATIVE gi="blockquote"}


isUri MUST answer true when the whole string matches the `URI` rule, and false
for every other string.
{: #R-URI-ANSWER}

isUriReference MUST answer true when the whole string matches the
`URI-reference` rule, and false for every other string.
{: #R-REFERENCE-ANSWER}

A character past ASCII MUST be answered false by both, in every component.
{: #R-ASCII}

# Characters

> pct-encoded = "%" HEXDIG HEXDIG
> {{Section 2.1 of RFC3986}}
{: #R-PCT gi="blockquote"}

> unreserved = ALPHA / DIGIT / "-" / "." / "_" / "~"
> {{Section 2.3 of RFC3986}}
{: #R-UNRESERVED gi="blockquote"}

> sub-delims = "!" / "$" / "&" / "'" / "(" / ")" / "\*" / "+" / "," / ";" / "="
> {{Section 2.2 of RFC3986}}
{: #R-SUB-DELIMS gi="blockquote"}

> pchar = unreserved / pct-encoded / sub-delims / ":" / "@"
> {{Section 3.3 of RFC3986}}
{: #R-PCHAR gi="blockquote"}


# Components

> scheme = ALPHA \*( ALPHA / DIGIT / "+" / "-" / "." )
> {{Section 3.1 of RFC3986}}
{: #R-SCHEME gi="blockquote"}

> authority = [ userinfo "@" ] host [ ":" port ]
> {{Section 3.2 of RFC3986}}
{: #R-AUTHORITY gi="blockquote"}

> userinfo = \*( unreserved / pct-encoded / sub-delims / ":" )
> {{Section 3.2.1 of RFC3986}}
{: #R-USERINFO gi="blockquote"}

> host = IP-literal / IPv4address / reg-name
> {{Section 3.2.2 of RFC3986}}
{: #R-HOST gi="blockquote"}

> reg-name = \*( unreserved / pct-encoded / sub-delims )
> {{Section 3.2.2 of RFC3986}}
{: #R-REG-NAME gi="blockquote"}

> IP-literal = "[" ( IPv6address / IPvFuture ) "]"
> {{Section 3.2.2 of RFC3986}}
{: #R-IP-LITERAL gi="blockquote"}

> IPvFuture = "v" 1\*HEXDIG "." 1\*( unreserved / sub-delims / ":" )
> {{Section 3.2.2 of RFC3986}}
{: #R-IPVFUTURE gi="blockquote"}

> ls32 = ( h16 ":" h16 ) / IPv4address
> {{Section 3.2.2 of RFC3986}}
{: #R-LS32 gi="blockquote"}

> h16 = 1\*4HEXDIG
> {{Section 3.2.2 of RFC3986}}
{: #R-H16 gi="blockquote"}

> port = \*DIGIT
> {{Section 3.2.3 of RFC3986}}
{: #R-PORT gi="blockquote"}

> If a URI does not contain an authority component, then the path cannot begin with two slash characters ("//").
> {{Section 3.3 of RFC3986}}
{: #R-NO-DOUBLE-SLASH gi="blockquote"}

> a URI reference (Section 4.1) may be a relative-path reference, in which case the first path segment cannot contain a colon (":") character.
> {{Section 3.3 of RFC3986}}
{: #R-NO-COLON gi="blockquote"}

> query = \*( pchar / "/" / "?" )
> {{Section 3.4 of RFC3986}}
{: #R-QUERY gi="blockquote"}

> fragment = \*( pchar / "/" / "?" )
> {{Section 3.5 of RFC3986}}
{: #R-FRAGMENT gi="blockquote"}


An IPv6 address between the brackets MUST be one of the nine forms of the
`IPv6address` rule: eight 16-bit pieces, or up to seven with one "::" for the
rest, where an IPv4 address counts as the last two.
{: #R-IPV6}

A host of digits and dots that is no `IPv4address` MUST be answered true, since
it is a `reg-name`, and so MUST a port of any length: neither is a number here.
{: #R-NO-NUMBERS}

~~~ ts-property
// P-URI-IS-REFERENCE covers R-REFERENCE — every URI is a URI-reference
// samples: 200
forall (a: string /* 0..8 "ab1:/?#[]@%.v" */) => implies(isUri("s:" + a), isUriReference("s:" + a)) && implies(isUri(a), isUriReference(a))
~~~

~~~ ts-property
// P-PCHAR covers R-PCHAR, R-UNRESERVED, R-SUB-DELIMS, R-URI-ANSWER — a path of any characters of pchar is accepted
forall (a: string /* 0..24 "abyzABYZ0189-._~!$&'()*+,;=:@/" */) => isUri("s:/a" + a) && isUriReference("/a" + a) && isUri("s://h/" + a)
~~~

~~~ ts-property
// P-QUERY covers R-QUERY, R-FRAGMENT — a query and a fragment of pchar, slash and question mark are accepted
forall (a: string /* 0..24 "abyzABYZ0189-._~!$&'()*+,;=:@/?" */) => isUri("s:?" + a + "#" + a) && isUriReference("?" + a + "#" + a) && !isUriReference("#" + a + "#")
~~~

~~~ ts-property
// P-EXCLUDED covers R-URI-ANSWER, R-REFERENCE-ANSWER — a character of no rule is refused in every component
forall (a: string /* 0..3 alpha */, c: string /* 1..1 " \"<>\\^`{|}\t\n\r" */) => {
  const x = a + c + a;
  return !isUri("s" + x + ":a") && !isUri("s:" + x) && !isUri("s://" + x + "@h") && !isUri("s://" + x + "/") && !isUri("s://h:" + x) && !isUri("s://h/" + x) && !isUri("s:?" + x) && !isUri("s:#" + x) && !isUriReference(x) && !isUriReference("/" + x);
}
~~~

~~~ ts-property
// P-PCT covers R-PCT — a percent sign needs two hexadecimal digits after it
forall (a: string /* 2..2 "0123456789abcdefABCDEF" */, c: string /* 1..1 "/:@GZ`gz%" */) => isUri("s:%" + a) && isUriReference("%" + a) && !isUri("s:%" + a.charAt(0) + c) && !isUri("s:%" + c + a.charAt(0)) && !isUriReference("%" + a.charAt(0) + c) && !isUriReference("%" + c + a.charAt(0))
~~~

~~~ ts-property
// P-PORT covers R-PORT, R-NO-NUMBERS — a port is any run of digits
forall (p: string /* 0..40 digit */) => isUri("http://h:" + p) && isUriReference("//h:" + p + "/") && !isUri("http://h:" + p + "a")
~~~

# Test Vectors

The rows marked §1.1.2 and §5.4 are RFC 3986's own examples. Every row's source is
a reference written from Appendix A, which also checks each bracketed IPv6
address against Python's `ipaddress` and how `urllib.parse` splits each accepted
string.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| U-EXAMPLE-1 | `isUri("ftp://ftp.is.co.za/rfc/rfc1808.txt")` | `true` | R-URI, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"ftp://ftp.is.co.za/rfc/rfc1808.txt"'` | §1.1.2: the ftp example |
| R-EXAMPLE-1 | `isUriReference("ftp://ftp.is.co.za/rfc/rfc1808.txt")` | `true` | R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"ftp://ftp.is.co.za/rfc/rfc1808.txt"'` | §1.1.2: the ftp example as a reference |
| U-EXAMPLE-2 | `isUri("http://www.ietf.org/rfc/rfc2396.txt")` | `true` | R-URI, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://www.ietf.org/rfc/rfc2396.txt"'` | §1.1.2: the http example |
| R-EXAMPLE-2 | `isUriReference("http://www.ietf.org/rfc/rfc2396.txt")` | `true` | R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"http://www.ietf.org/rfc/rfc2396.txt"'` | §1.1.2: the http example as a reference |
| U-EXAMPLE-3 | `isUri("ldap://[2001:db8::7]/c=GB?objectClass?one")` | `true` | R-URI, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"ldap://[2001:db8::7]/c=GB?objectClass?one"'` | §1.1.2: the ldap example |
| R-EXAMPLE-3 | `isUriReference("ldap://[2001:db8::7]/c=GB?objectClass?one")` | `true` | R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"ldap://[2001:db8::7]/c=GB?objectClass?one"'` | §1.1.2: the ldap example as a reference |
| U-EXAMPLE-4 | `isUri("mailto:John.Doe@example.com")` | `true` | R-URI, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"mailto:John.Doe@example.com"'` | §1.1.2: the mailto example |
| R-EXAMPLE-4 | `isUriReference("mailto:John.Doe@example.com")` | `true` | R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"mailto:John.Doe@example.com"'` | §1.1.2: the mailto example as a reference |
| U-EXAMPLE-5 | `isUri("news:comp.infosystems.www.servers.unix")` | `true` | R-URI, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"news:comp.infosystems.www.servers.unix"'` | §1.1.2: the news example |
| R-EXAMPLE-5 | `isUriReference("news:comp.infosystems.www.servers.unix")` | `true` | R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"news:comp.infosystems.www.servers.unix"'` | §1.1.2: the news example as a reference |
| U-EXAMPLE-6 | `isUri("tel:+1-816-555-1212")` | `true` | R-URI, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"tel:+1-816-555-1212"'` | §1.1.2: the tel example |
| R-EXAMPLE-6 | `isUriReference("tel:+1-816-555-1212")` | `true` | R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"tel:+1-816-555-1212"'` | §1.1.2: the tel example as a reference |
| U-EXAMPLE-7 | `isUri("telnet://192.0.2.16:80/")` | `true` | R-URI, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"telnet://192.0.2.16:80/"'` | §1.1.2: the telnet example |
| R-EXAMPLE-7 | `isUriReference("telnet://192.0.2.16:80/")` | `true` | R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"telnet://192.0.2.16:80/"'` | §1.1.2: the telnet example as a reference |
| U-EXAMPLE-8 | `isUri("urn:oasis:names:specification:docbook:dtd:xml:4.1.2")` | `true` | R-URI, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"urn:oasis:names:specification:docbook:dtd:xml:4.1.2"'` | §1.1.2: the urn example |
| R-EXAMPLE-8 | `isUriReference("urn:oasis:names:specification:docbook:dtd:xml:4.1.2")` | `true` | R-REFERENCE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"urn:oasis:names:specification:docbook:dtd:xml:4.1.2"'` | §1.1.2: the urn example as a reference |
| U-SECTION-3 | `isUri("foo://example.com:8042/over/there?name=ferret#nose")` | `true` | R-URI, R-AUTHORITY, R-QUERY, R-FRAGMENT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"foo://example.com:8042/over/there?name=ferret#nose"'` | §3: every component |
| U-SECTION-3-URN | `isUri("urn:example:animal:ferret:nose")` | `true` | R-URI | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"urn:example:animal:ferret:nose"'` | §3: a scheme and a path |
| R-RESOLVE-01 | `isUriReference("g")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"g"'` | §5.4.1: a relative reference, number 2 of the list |
| U-RESOLVE-01 | `isUri("g")` | `false` | R-URI, R-SCHEME, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"g"'` | §5.4.1: a relative reference is no URI |
| R-RESOLVE-02 | `isUriReference("./g")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"./g"'` | §5.4.1: a relative reference, number 3 of the list |
| R-RESOLVE-03 | `isUriReference("g/")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"g/"'` | §5.4.1: a relative reference, number 4 of the list |
| R-RESOLVE-04 | `isUriReference("/g")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"/g"'` | §5.4.1: a relative reference, number 5 of the list |
| U-RESOLVE-04 | `isUri("/g")` | `false` | R-URI, R-SCHEME, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"/g"'` | §5.4.1: a relative reference is no URI |
| R-RESOLVE-05 | `isUriReference("//g")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"//g"'` | §5.4.1: a relative reference, number 6 of the list |
| U-RESOLVE-05 | `isUri("//g")` | `false` | R-URI, R-SCHEME, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"//g"'` | §5.4.1: a relative reference is no URI |
| R-RESOLVE-06 | `isUriReference("?y")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"?y"'` | §5.4.1: a relative reference, number 7 of the list |
| U-RESOLVE-06 | `isUri("?y")` | `false` | R-URI, R-SCHEME, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"?y"'` | §5.4.1: a relative reference is no URI |
| R-RESOLVE-07 | `isUriReference("g?y")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"g?y"'` | §5.4.1: a relative reference, number 8 of the list |
| R-RESOLVE-08 | `isUriReference("#s")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"#s"'` | §5.4.1: a relative reference, number 9 of the list |
| U-RESOLVE-08 | `isUri("#s")` | `false` | R-URI, R-SCHEME, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"#s"'` | §5.4.1: a relative reference is no URI |
| R-RESOLVE-09 | `isUriReference("g#s")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"g#s"'` | §5.4.1: a relative reference, number 10 of the list |
| R-RESOLVE-10 | `isUriReference("g?y#s")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"g?y#s"'` | §5.4.1: a relative reference, number 11 of the list |
| R-RESOLVE-11 | `isUriReference(";x")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '";x"'` | §5.4.1: a relative reference, number 12 of the list |
| R-RESOLVE-12 | `isUriReference("g;x")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"g;x"'` | §5.4.1: a relative reference, number 13 of the list |
| R-RESOLVE-13 | `isUriReference("g;x?y#s")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"g;x?y#s"'` | §5.4.1: a relative reference, number 14 of the list |
| R-RESOLVE-14 | `isUriReference("")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '""'` | §5.4.1: the empty reference, number 15 of the list |
| U-RESOLVE-14 | `isUri("")` | `false` | R-URI, R-SCHEME, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '""'` | §5.4.1: the empty string is no URI |
| R-RESOLVE-15 | `isUriReference(".")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"."'` | §5.4.1: a relative reference, number 16 of the list |
| R-RESOLVE-16 | `isUriReference("./")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"./"'` | §5.4.1: a relative reference, number 17 of the list |
| R-RESOLVE-17 | `isUriReference("..")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '".."'` | §5.4.1: a relative reference, number 18 of the list |
| R-RESOLVE-18 | `isUriReference("../")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"../"'` | §5.4.1: a relative reference, number 19 of the list |
| R-RESOLVE-19 | `isUriReference("../g")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"../g"'` | §5.4.1: a relative reference, number 20 of the list |
| R-RESOLVE-20 | `isUriReference("../..")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"../.."'` | §5.4.1: a relative reference, number 21 of the list |
| R-RESOLVE-21 | `isUriReference("../../")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"../../"'` | §5.4.1: a relative reference, number 22 of the list |
| R-RESOLVE-22 | `isUriReference("../../g")` | `true` | R-RELATIVE, R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"../../g"'` | §5.4.1: a relative reference, number 23 of the list |
| R-RESOLVE-GH | `isUriReference("g:h")` | `true` | R-REFERENCE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"g:h"'` | §5.4.1: g:h, which is a URI |
| U-SCHEME-1 | `isUri("a:")` | `true` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"a:"'` | a scheme of one letter and an empty path |
| U-SCHEME-ALL | `isUri("aZz09+-.:")` | `true` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"aZz09+-.:"'` | every kind of character a scheme has |
| U-SCHEME-UPPER | `isUri("HTTP://EXAMPLE.COM/")` | `true` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"HTTP://EXAMPLE.COM/"'` | a scheme in upper case |
| U-SCHEME-DIGIT | `isUri("1a:b")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"1a:b"'` | a digit first |
| U-SCHEME-PLUS | `isUri("+a:b")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"+a:b"'` | a plus sign first |
| U-SCHEME-EMPTY | `isUri(":b")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '":b"'` | no scheme before the colon |
| U-SCHEME-UNDERSCORE | `isUri("a_b:c")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"a_b:c"'` | an underscore in the scheme |
| U-SCHEME-PCT | `isUri("a%41:c")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"a%41:c"'` | a percent-encoding in the scheme |
| U-SCHEME-SLASH | `isUri("a/b:c")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"a/b:c"'` | a slash before the colon |
| U-SCHEME-Q | `isUri("a?b:c")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"a?b:c"'` | a question mark before the colon |
| U-SCHEME-NONE | `isUri("abc")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"abc"'` | no colon |
| U-SCHEME-FIRST-AT | `isUri("@:x")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"@:x"'` | an at sign for the scheme |
| U-SCHEME-FIRST-BRACKET | `isUri("[:x")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"[:x"'` | a bracket for the scheme |
| U-SCHEME-FIRST-GRAVE | `isUri("\u0060:x")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"\u0060:x"'` | a grave accent for the scheme |
| U-SCHEME-FIRST-BRACE | `isUri("{:x")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"{:x"'` | a brace for the scheme |
| U-SCHEME-FIRST-SLASH | `isUri("/:x")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"/:x"'` | a slash for the scheme |
| U-SCHEME-FIRST-COMMA | `isUri(",:x")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '",:x"'` | a comma for the scheme |
| U-SCHEME-IN-AT | `isUri("a@:x")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"a@:x"'` | an at sign in the scheme |
| U-SCHEME-IN-BRACKET | `isUri("a[:x")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"a[:x"'` | a bracket in the scheme |
| U-SCHEME-IN-COMMA | `isUri("a,:x")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"a,:x"'` | a comma in the scheme |
| U-SCHEME-IN-ASTERISK | `isUri("a*:x")` | `false` | R-SCHEME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"a*:x"'` | an asterisk in the scheme |
| R-COLON-DIGIT | `isUriReference("1a:b")` | `false` | R-NO-COLON | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"1a:b"'` | a colon in the first segment, after no scheme |
| R-COLON-FIRST | `isUriReference(":b")` | `false` | R-NO-COLON | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '":b"'` | a colon first |
| R-COLON-ZERO | `isUriReference("0:b")` | `false` | R-NO-COLON | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"0:b"'` | a colon after a zero |
| R-COLON-AFTER-DOT | `isUriReference(".:b")` | `false` | R-NO-COLON | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '".:b"'` | a colon after a dot |
| R-FIRST-NINE | `isUriReference("9a")` | `true` | R-RELATIVE, R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"9a"'` | a digit first in a relative path |
| R-COLON-DOT | `isUriReference("./1a:b")` | `true` | R-NO-COLON | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"./1a:b"'` | the same after a dot segment, as §4.2 advises |
| R-COLON-SECOND | `isUriReference("a_b/c:d")` | `true` | R-NO-COLON | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"a_b/c:d"'` | a colon in the second segment |
| R-COLON-QUERY | `isUriReference("a_b?c:d")` | `true` | R-NO-COLON | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"a_b?c:d"'` | a colon in the query |
| R-COLON-FRAGMENT | `isUriReference("a_b#c:d")` | `true` | R-NO-COLON | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"a_b#c:d"'` | a colon in the fragment |
| R-COLON-ABSOLUTE | `isUriReference("/a:b")` | `true` | R-NO-COLON | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"/a:b"'` | a colon in the first segment of an absolute path |
| R-COLON-UNDERSCORE | `isUriReference("a_b:c")` | `false` | R-NO-COLON | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"a_b:c"'` | a colon after a segment that is no scheme |
| R-COLON-AT | `isUriReference("a@b")` | `true` | R-RELATIVE, R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"a@b"'` | an at sign in the first segment |
| R-COLON-PCT | `isUriReference("a%3Ab")` | `true` | R-RELATIVE, R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"a%3Ab"'` | a percent-encoded colon in the first segment |
| U-PATH-SLASHES | `isUri("s:/a//b")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:/a//b"'` | an empty segment inside a path |
| U-PATH-ROOT | `isUri("s:/")` | `true` | R-URI, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:/"'` | a path of one slash |
| U-PATH-EMPTY-AUTHORITY | `isUri("s://")` | `true` | R-AUTHORITY, R-REG-NAME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://"'` | an empty authority |
| U-PATH-FILE | `isUri("file:///etc/hosts")` | `true` | R-AUTHORITY, R-REG-NAME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"file:///etc/hosts"'` | an empty host before a path |
| U-PATH-DOUBLE | `isUri("s:////a")` | `true` | R-AUTHORITY | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:////a"'` | an empty host before a path of two slashes |
| U-PATH-DOUBLE-BRACKET | `isUri("s://a[b")` | `false` | R-NO-DOUBLE-SLASH, R-AUTHORITY | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://a[b"'` | two slashes begin an authority, where a bracket is refused |
| R-PATH-DOUBLE-PORT | `isUriReference("//a:b")` | `false` | R-NO-DOUBLE-SLASH, R-AUTHORITY | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"//a:b"'` | two slashes begin an authority, whose port is digits |
| U-PATH-BRACKET | `isUri("s:a[b]")` | `false` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a[b]"'` | brackets in a path |
| U-PATH-COLON | `isUri("s::")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s::"'` | a colon as the path |
| U-PATH-BACKSLASH | `isUri("s:\\a")` | `false` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:\\a"'` | a backslash in a path |
| R-PATH-BACKSLASH | `isUriReference("\\\\WINDOWS\\fileshare")` | `false` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"\\\\WINDOWS\\fileshare"'` | a Windows share |
| R-PATH-BRACKET | `isUriReference("a]")` | `false` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"a]"'` | a bracket in a relative path |
| U-QUERY-EMPTY | `isUri("s:?")` | `true` | R-QUERY | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:?"'` | an empty query |
| U-QUERY-TWICE | `isUri("s:?a?b")` | `true` | R-QUERY | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:?a?b"'` | a question mark in the query |
| U-QUERY-QUOTE | `isUri("s:?\"")` | `false` | R-QUERY | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:?\""'` | a quotation mark in the query |
| U-LITERAL-CARET | `isUri("s://[::1^")` | `false` | R-IP-LITERAL, R-AUTHORITY | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1^"'` | a circumflex where the closing bracket belongs |
| U-LITERAL-BACKSLASH | `isUri("s://[::1\\")` | `false` | R-IP-LITERAL, R-AUTHORITY | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1\\"'` | a backslash where the closing bracket belongs |
| U-QUERY-BRACKET | `isUri("s:?a[0]=1")` | `false` | R-QUERY | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:?a[0]=1"'` | brackets in the query |
| U-QUERY-DOLLAR | `isUri("s:?$[")` | `false` | R-QUERY | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:?$["'` | a bracket after a dollar sign in the query |
| U-QUERY-FRAGMENT-BRACKET | `isUri("s:?a#[")` | `false` | R-QUERY, R-FRAGMENT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:?a#["'` | a bracket in the fragment after a query |
| U-QUERY-HOST | `isUri("http://a?b/c")` | `true` | R-QUERY, R-AUTHORITY | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://a?b/c"'` | a query right after the authority |
| U-FRAGMENT-EMPTY | `isUri("s:#")` | `true` | R-FRAGMENT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:#"'` | an empty fragment |
| U-FRAGMENT-QUERY | `isUri("s:#a?b/c")` | `true` | R-FRAGMENT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:#a?b/c"'` | a question mark and a slash in the fragment |
| U-FRAGMENT-TWICE | `isUri("s:#a#b")` | `false` | R-FRAGMENT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:#a#b"'` | a second number sign |
| U-FRAGMENT-BRACKET | `isUri("s:#[")` | `false` | R-FRAGMENT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:#["'` | a bracket in the fragment |
| U-FRAGMENT-HOST | `isUri("http://a#b")` | `true` | R-FRAGMENT, R-AUTHORITY | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://a#b"'` | a fragment right after the authority |
| R-FRAGMENT-TWICE | `isUriReference("a#b#c")` | `false` | R-FRAGMENT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"a#b#c"'` | a second number sign in a reference |
| R-FRAGMENT-BACKSLASH | `isUriReference("#a\\b")` | `false` | R-FRAGMENT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"#a\\b"'` | a backslash in the fragment |
| U-PCT | `isUri("s:%00%7E%fF")` | `true` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%00%7E%fF"'` | percent-encodings in either case |
| U-PCT-A | `isUri("s:%aA%Aa")` | `true` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%aA%Aa"'` | the first hexadecimal letter in either case |
| U-PCT-PATH | `isUri("s:a%2Fb")` | `true` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a%2Fb"'` | a percent-encoding in the path |
| U-PCT-ONE-PATH | `isUri("s:a%2")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a%2"'` | one digit after the percent sign in the path |
| U-PCT-NONE-PATH | `isUri("s:%")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%"'` | a percent sign alone in the path |
| U-PCT-HOST | `isUri("s://a%2Fb")` | `true` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://a%2Fb"'` | a percent-encoding in the host |
| U-PCT-ONE-HOST | `isUri("s://a%2")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://a%2"'` | one digit after the percent sign in the host |
| U-PCT-NONE-HOST | `isUri("s://%")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://%"'` | a percent sign alone in the host |
| U-PCT-USER | `isUri("s://a%2Fb@h")` | `true` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://a%2Fb@h"'` | a percent-encoding in the user |
| U-PCT-ONE-USER | `isUri("s://a%2@h")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://a%2@h"'` | one digit after the percent sign in the user |
| U-PCT-NONE-USER | `isUri("s://%@h")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://%@h"'` | a percent sign alone in the user |
| U-PCT-QUERY | `isUri("s:?a%2Fb")` | `true` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:?a%2Fb"'` | a percent-encoding in the query |
| U-PCT-ONE-QUERY | `isUri("s:?a%2")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:?a%2"'` | one digit after the percent sign in the query |
| U-PCT-NONE-QUERY | `isUri("s:?%")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:?%"'` | a percent sign alone in the query |
| U-PCT-FRAGMENT | `isUri("s:#a%2Fb")` | `true` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:#a%2Fb"'` | a percent-encoding in the fragment |
| U-PCT-ONE-FRAGMENT | `isUri("s:#a%2")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:#a%2"'` | one digit after the percent sign in the fragment |
| U-PCT-NONE-FRAGMENT | `isUri("s:#%")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:#%"'` | a percent sign alone in the fragment |
| U-PCT-CUT-QUERY | `isUri("s:%2?a")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%2?a"'` | a percent-encoding cut by the query |
| U-PCT-CUT-FRAGMENT | `isUri("s:?%2#a")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:?%2#a"'` | a percent-encoding cut by the fragment |
| U-PCT-CUT-HOST | `isUri("s://%2/a")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://%2/a"'` | a percent-encoding cut by the path |
| U-PCT-3047 | `isUri("s:%0G")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%0G"'` | a character next to the hexadecimal digits in ASCII |
| U-PCT-4730 | `isUri("s:%G0")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%G0"'` | a character next to the hexadecimal digits in ASCII |
| U-PCT-2F30 | `isUri("s:%/0")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%/0"'` | a character next to the hexadecimal digits in ASCII |
| U-PCT-303A | `isUri("s:%0:")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%0:"'` | a character next to the hexadecimal digits in ASCII |
| U-PCT-3A30 | `isUri("s:%:0")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%:0"'` | a character next to the hexadecimal digits in ASCII |
| U-PCT-4030 | `isUri("s:%@0")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%@0"'` | a character next to the hexadecimal digits in ASCII |
| U-PCT-3040 | `isUri("s:%0@")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%0@"'` | a character next to the hexadecimal digits in ASCII |
| U-PCT-6030 | `isUri("s:%\u00600")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%\u00600"'` | a character next to the hexadecimal digits in ASCII |
| U-PCT-6730 | `isUri("s:%g0")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%g0"'` | a character next to the hexadecimal digits in ASCII |
| U-PCT-3067 | `isUri("s:%0g")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%0g"'` | a character next to the hexadecimal digits in ASCII |
| U-PCT-302F | `isUri("s:%0/")` | `false` | R-PCT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:%0/"'` | a character next to the hexadecimal digits in ASCII |
| U-CHAR-21 | `isUri("s:a!")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a!"'` | character 0x21 in a path |
| U-CHAR-24 | `isUri("s:a$")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a$"'` | character 0x24 in a path |
| U-CHAR-26 | `isUri("s:a&")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a&"'` | character 0x26 in a path |
| U-CHAR-27 | `isUri("s:a\u0027")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a\u0027"'` | character 0x27 in a path |
| U-CHAR-28 | `isUri("s:a(")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a("'` | character 0x28 in a path |
| U-CHAR-29 | `isUri("s:a)")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a)"'` | character 0x29 in a path |
| U-CHAR-2A | `isUri("s:a*")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a*"'` | character 0x2a in a path |
| U-CHAR-2B | `isUri("s:a+")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a+"'` | character 0x2b in a path |
| U-CHAR-2C | `isUri("s:a,")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a,"'` | character 0x2c in a path |
| U-CHAR-3B | `isUri("s:a;")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a;"'` | character 0x3b in a path |
| U-CHAR-3D | `isUri("s:a=")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a="'` | character 0x3d in a path |
| U-CHAR-2D | `isUri("s:a-")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a-"'` | character 0x2d in a path |
| U-CHAR-2E | `isUri("s:a.")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a."'` | character 0x2e in a path |
| U-CHAR-5F | `isUri("s:a_")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a_"'` | character 0x5f in a path |
| U-CHAR-7E | `isUri("s:a~")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a~"'` | character 0x7e in a path |
| U-CHAR-3A | `isUri("s:a:")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a:"'` | character 0x3a in a path |
| U-CHAR-40 | `isUri("s:a@")` | `true` | R-PCHAR | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a@"'` | character 0x40 in a path |
| U-CHAR-22 | `isUri("s:a\"")` | `false` | R-PCHAR, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a\""'` | character 0x22 in a path |
| U-CHAR-3C | `isUri("s:a<")` | `false` | R-PCHAR, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a<"'` | character 0x3c in a path |
| U-CHAR-3E | `isUri("s:a>")` | `false` | R-PCHAR, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a>"'` | character 0x3e in a path |
| U-CHAR-5C | `isUri("s:a\\")` | `false` | R-PCHAR, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a\\"'` | character 0x5c in a path |
| U-CHAR-5E | `isUri("s:a^")` | `false` | R-PCHAR, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a^"'` | character 0x5e in a path |
| U-CHAR-60 | `isUri("s:a\u0060")` | `false` | R-PCHAR, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a\u0060"'` | character 0x60 in a path |
| U-CHAR-7B | `isUri("s:a{")` | `false` | R-PCHAR, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a{"'` | character 0x7b in a path |
| U-CHAR-7C | `isUri("s:a\u007c")` | `false` | R-PCHAR, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a\u007c"'` | character 0x7c in a path |
| U-CHAR-7D | `isUri("s:a}")` | `false` | R-PCHAR, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a}"'` | character 0x7d in a path |
| U-CHAR-5B | `isUri("s:a[")` | `false` | R-PCHAR, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a["'` | character 0x5b in a path |
| U-CHAR-5D | `isUri("s:a]")` | `false` | R-PCHAR, R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:a]"'` | character 0x5d in a path |
| U-SPACE | `isUri("http://a b/")` | `false` | R-URI-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://a b/"'` | a space in the host |
| R-SPACE | `isUriReference("a b")` | `false` | R-REFERENCE-ANSWER | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"a b"'` | a space in a reference |
| U-USER | `isUri("ftp://user:pass@h:21/")` | `true` | R-AUTHORITY, R-USERINFO | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"ftp://user:pass@h:21/"'` | a userinfo with a colon, and a port |
| U-USER-EMPTY | `isUri("s://@h")` | `true` | R-USERINFO | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://@h"'` | an empty userinfo |
| U-USER-COLONS | `isUri("s://a:b:c@h")` | `true` | R-USERINFO | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://a:b:c@h"'` | two colons in the userinfo |
| U-USER-SUB-DELIMS | `isUri("s://a!$&\u0027()*+,;=-._~@h")` | `true` | R-USERINFO | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://a!$&\u0027()*+,;=-._~@h"'` | every sub-delim in the userinfo |
| U-USER-TWO-AT | `isUri("s://a@b@h")` | `false` | R-USERINFO | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://a@b@h"'` | two at signs in the authority |
| U-USER-BRACKET | `isUri("s://a[@h")` | `false` | R-USERINFO | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://a[@h"'` | a bracket in the userinfo |
| U-USER-SLASH | `isUri("s://a/b@h")` | `true` | R-AUTHORITY | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://a/b@h"'` | an at sign after the authority, which is in the path |
| U-USER-LITERAL | `isUri("s://u@[::1]:80")` | `true` | R-USERINFO, R-IP-LITERAL | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://u@[::1]:80"'` | a userinfo before an IP literal |
| U-HOST-SUB-DELIMS | `isUri("s://a!$&\u0027()*+,;=-._~")` | `true` | R-REG-NAME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://a!$&\u0027()*+,;=-._~"'` | every sub-delim in the host |
| U-HOST-256 | `isUri("http://256.1.1.1/")` | `true` | R-HOST, R-NO-NUMBERS | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://256.1.1.1/"'` | an octet above 255, which is a reg-name |
| U-HOST-ZERO | `isUri("http://01.02.03.04/")` | `true` | R-HOST, R-NO-NUMBERS | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://01.02.03.04/"'` | octets with a leading zero, which are a reg-name |
| U-PORT-EMPTY | `isUri("http://a:/")` | `true` | R-PORT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://a:/"'` | an empty port |
| U-PORT-LARGE | `isUri("http://a:65536")` | `true` | R-PORT, R-NO-NUMBERS | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://a:65536"'` | a port above 65535 |
| U-PORT-ALONE | `isUri("http://:80")` | `true` | R-PORT, R-REG-NAME | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://:80"'` | a port after an empty host |
| U-PORT-LETTER | `isUri("http://a:8a")` | `false` | R-PORT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://a:8a"'` | a letter in the port |
| U-PORT-TWICE | `isUri("http://a:80:80")` | `false` | R-PORT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://a:80:80"'` | two ports |
| U-PORT-SLASH-NEXT | `isUri("http://a:8;")` | `false` | R-PORT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://a:8;"'` | a semicolon in the port |
| U-PORT-MINUS | `isUri("http://a:-80")` | `false` | R-PORT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://a:-80"'` | a negative port |
| U-PORT-PCT | `isUri("http://a:%38")` | `false` | R-PORT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"http://a:%38"'` | a percent-encoded digit in the port |
| U-V6-FULL | `isUri("s://[1:2:3:4:5:6:7:8]")` | `true` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:2:3:4:5:6:7:8]"'` | eight pieces |
| U-V6-FULL-V4 | `isUri("s://[1:2:3:4:5:6:1.2.3.4]")` | `true` | R-IPV6, R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:2:3:4:5:6:1.2.3.4]"'` | six pieces and an IPv4 address |
| U-V6-SEVEN | `isUri("s://[1:2:3:4:5:6:7]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:2:3:4:5:6:7]"'` | seven pieces |
| U-V6-NINE | `isUri("s://[1:2:3:4:5:6:7:8:9]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:2:3:4:5:6:7:8:9]"'` | nine pieces |
| U-V6-SEVEN-V4 | `isUri("s://[1:2:3:4:5:6:7:1.2.3.4]")` | `false` | R-IPV6, R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:2:3:4:5:6:7:1.2.3.4]"'` | seven pieces and an IPv4 address |
| U-V6-FIVE-V4 | `isUri("s://[1:2:3:4:5:1.2.3.4]")` | `false` | R-IPV6, R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:2:3:4:5:1.2.3.4]"'` | five pieces and an IPv4 address |
| U-V6-ANY | `isUri("s://[::]")` | `true` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::]"'` | the unspecified address |
| U-V6-LOOPBACK | `isUri("s://[::1]")` | `true` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1]"'` | the loopback address |
| U-V6-LEAD-7 | `isUri("s://[::2:3:4:5:6:7:8]")` | `true` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::2:3:4:5:6:7:8]"'` | a leading :: and seven pieces |
| U-V6-LEAD-8 | `isUri("s://[::1:2:3:4:5:6:7:8]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1:2:3:4:5:6:7:8]"'` | a leading :: and eight pieces |
| U-V6-TRAIL-7 | `isUri("s://[1:2:3:4:5:6:7::]")` | `true` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:2:3:4:5:6:7::]"'` | seven pieces and a trailing :: |
| U-V6-TRAIL-8 | `isUri("s://[1:2:3:4:5:6:7:8::]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:2:3:4:5:6:7:8::]"'` | eight pieces and a trailing :: |
| U-V6-MID-7 | `isUri("s://[1:2:3::5:6:7:8]")` | `true` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:2:3::5:6:7:8]"'` | seven pieces around :: |
| U-V6-MID-8 | `isUri("s://[1:2:3:4::5:6:7:8]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:2:3:4::5:6:7:8]"'` | eight pieces around :: |
| U-V6-V4-LEAD | `isUri("s://[::ffff:192.0.2.1]")` | `true` | R-IPV6, R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::ffff:192.0.2.1]"'` | an IPv4-mapped address |
| U-V6-V4-ONLY | `isUri("s://[::1.2.3.4]")` | `true` | R-IPV6, R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.4]"'` | :: and an IPv4 address |
| U-V6-V4-MID | `isUri("s://[1:2:3:4:5::1.2.3.4]")` | `true` | R-IPV6, R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:2:3:4:5::1.2.3.4]"'` | five pieces, :: and an IPv4 address |
| U-V6-V4-MID-6 | `isUri("s://[1:2:3:4:5:6::1.2.3.4]")` | `false` | R-IPV6, R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:2:3:4:5:6::1.2.3.4]"'` | six pieces, :: and an IPv4 address |
| U-V6-V4-ALONE | `isUri("s://[1.2.3.4]")` | `false` | R-IPV6, R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1.2.3.4]"'` | an IPv4 address alone in brackets |
| U-V6-V4-NOT-LAST | `isUri("s://[::1.2.3.4:5]")` | `false` | R-IPV6, R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.4:5]"'` | a piece after the IPv4 address |
| U-V6-TWO-GAPS | `isUri("s://[1::2::3]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1::2::3]"'` | two :: |
| U-V6-THREE-COLONS | `isUri("s://[1:::2]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:::2]"'` | three colons |
| U-V6-ONE-COLON | `isUri("s://[:]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[:]"'` | one colon |
| U-V6-LEAD-COLON | `isUri("s://[:1:2:3:4:5:6:7:8]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[:1:2:3:4:5:6:7:8]"'` | one leading colon |
| U-V6-LEAD-COLON-7 | `isUri("s://[:2:3:4:5:6:7:8]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[:2:3:4:5:6:7:8]"'` | one leading colon and seven pieces |
| U-V6-LEAD-COLON-ONE | `isUri("s://[:12]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[:12]"'` | one leading colon and one piece |
| U-V6-TRAIL-COLON | `isUri("s://[1:2:3:4:5:6:7:]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1:2:3:4:5:6:7:]"'` | one trailing colon |
| U-V6-TRAIL-COLON-GAP | `isUri("s://[1::2:]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[1::2:]"'` | one trailing colon after :: |
| U-V6-H16-4 | `isUri("s://[::ABCD:ef09]")` | `true` | R-H16 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::ABCD:ef09]"'` | pieces of four digits in either case |
| U-V6-H16-5 | `isUri("s://[::12345]")` | `false` | R-H16 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::12345]"'` | a piece of five digits |
| U-V6-H16-G | `isUri("s://[::g]")` | `false` | R-H16 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::g]"'` | a letter past f |
| U-V6-ZONE | `isUri("s://[fe80::1%25eth0]")` | `false` | R-IPV6 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[fe80::1%25eth0]"'` | a zone identifier, which RFC 3986 has no rule for |
| U-V6-EMPTY | `isUri("s://[]")` | `false` | R-IP-LITERAL | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[]"'` | nothing between the brackets |
| U-V6-SPACE | `isUri("s://[::1 ]")` | `false` | R-IP-LITERAL | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1 ]"'` | a space before the bracket |
| U-V6-OCTET-255 | `isUri("s://[::255.249.199.99]")` | `true` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::255.249.199.99]"'` | the largest octet of each kind |
| U-V6-OCTET-0 | `isUri("s://[::0.0.0.0]")` | `true` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::0.0.0.0]"'` | octets of zero |
| U-V6-OCTET-256 | `isUri("s://[::1.2.3.256]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.256]"'` | an octet of 256 |
| U-V6-OCTET-260 | `isUri("s://[::1.2.3.260]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.260]"'` | an octet of 260 |
| U-V6-OCTET-300 | `isUri("s://[::1.2.3.300]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.300]"'` | an octet of 300 |
| U-V6-OCTET-999 | `isUri("s://[::1.2.3.999]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.999]"'` | an octet of 999 |
| U-V6-OCTET-1000 | `isUri("s://[::1.2.3.1000]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.1000]"'` | an octet of 1000 |
| U-V6-OCTET-01 | `isUri("s://[::1.2.3.01]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.01]"'` | an octet of 01 |
| U-V6-OCTET-00 | `isUri("s://[::1.2.3.00]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.00]"'` | an octet of 00 |
| U-V6-OCTET-NONE | `isUri("s://[::1.2.3.]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.]"'` | no last octet |
| U-V6-OCTET-FIRST-256 | `isUri("s://[::256.2.3.4]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::256.2.3.4]"'` | a first octet of 256 |
| U-V6-OCTET-FIRST-01 | `isUri("s://[::01.2.3.4]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::01.2.3.4]"'` | a first octet with a leading zero |
| U-V6-OCTET-3 | `isUri("s://[::1.2.3]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3]"'` | three octets |
| U-V6-OCTET-5 | `isUri("s://[::1.2.3.4.5]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.4.5]"'` | five octets |
| U-V6-OCTET-HEX | `isUri("s://[::1.2.3.a]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.a]"'` | a hexadecimal octet |
| U-V6-OCTET-COLON | `isUri("s://[::1.2.3.4:]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.4:]"'` | a colon after the IPv4 address |
| U-V6-OCTET-LONG | `isUri("s://[::1.2.3.4294967297]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3.4294967297]"'` | an octet of 2^32 + 1 |
| U-V6-OCTET-HEX-FIRST | `isUri("s://[::a.2.3.4]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::a.2.3.4]"'` | a hexadecimal first octet |
| U-V6-OCTET-COLON-LAST | `isUri("s://[::1.2.3:4]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1.2.3:4]"'` | a colon where the last full stop belongs |
| U-V6-OCTET-DOTS | `isUri("s://[::1..3.4]")` | `false` | R-LS32 | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1..3.4]"'` | an empty octet |
| U-LITERAL-OPEN | `isUri("s://[::1")` | `false` | R-IP-LITERAL | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1"'` | no closing bracket |
| U-LITERAL-CLOSE | `isUri("s://::1]")` | `false` | R-IP-LITERAL | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://::1]"'` | no opening bracket |
| U-LITERAL-BARE | `isUri("s://::1")` | `false` | R-IP-LITERAL | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://::1"'` | an IPv6 address with no brackets |
| U-LITERAL-AFTER | `isUri("s://[::1]a")` | `false` | R-IP-LITERAL | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1]a"'` | text after the bracket |
| U-LITERAL-BEFORE | `isUri("s://a[::1]")` | `false` | R-IP-LITERAL | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://a[::1]"'` | text before the bracket |
| U-LITERAL-PORT | `isUri("s://[::1]:8080/a")` | `true` | R-IP-LITERAL, R-PORT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1]:8080/a"'` | a port and a path after the literal |
| U-LITERAL-PORT-EMPTY | `isUri("s://[::1]:")` | `true` | R-IP-LITERAL, R-PORT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1]:"'` | an empty port after the literal |
| U-LITERAL-PORT-LETTER | `isUri("s://[::1]:a")` | `false` | R-IP-LITERAL, R-PORT | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1]:a"'` | a letter in the port after the literal |
| U-LITERAL-TWICE | `isUri("s://[::1][::1]")` | `false` | R-IP-LITERAL | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1][::1]"'` | two literals |
| U-LITERAL-QUERY | `isUri("s://[::1]?q#f")` | `true` | R-IP-LITERAL | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[::1]?q#f"'` | a query after the literal |
| R-LITERAL | `isUriReference("//[2001:db8::7]/a")` | `true` | R-IP-LITERAL | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"//[2001:db8::7]/a"'` | a literal in a relative reference |
| R-LITERAL-BAD | `isUriReference("//[2001:db8::7::]/a")` | `false` | R-IP-LITERAL | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"//[2001:db8::7::]/a"'` | a bad literal in a relative reference |
| U-FUTURE-MIN | `isUri("s://[v1.a]")` | `true` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1.a]"'` | the shortest IPvFuture |
| U-FUTURE-UPPER | `isUri("s://[V1.a]")` | `true` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[V1.a]"'` | V in upper case, as ABNF's strings are of either case |
| U-FUTURE-LONG | `isUri("s://[v1Af09.a:b-._~!$&\u0027()*+,;=]")` | `true` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1Af09.a:b-._~!$&\u0027()*+,;=]"'` | every kind of character after the point |
| U-FUTURE-NO-VERSION | `isUri("s://[v.a]")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v.a]"'` | no version |
| U-FUTURE-BAD-VERSION | `isUri("s://[vg.a]")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[vg.a]"'` | a version that is not hexadecimal |
| U-FUTURE-NO-POINT | `isUri("s://[v1]")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1]"'` | no point |
| U-FUTURE-NO-ADDRESS | `isUri("s://[v1.]")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1.]"'` | nothing after the point |
| U-FUTURE-AT-LETTER | `isUri("s://[w1.a]")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[w1.a]"'` | another letter for v |
| U-FUTURE-COLON-VERSION | `isUri("s://[v1:a]")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1:a]"'` | a colon for the point |
| U-FUTURE-BRACKET | `isUri("s://[v1.[]")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1.[]"'` | a bracket after the point |
| U-FUTURE-SLASHLESS | `isUri("s://[v1.a@b]")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1.a@b]"'` | an at sign after the point |
| U-FUTURE-PCT | `isUri("s://[v1.%41]")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1.%41]"'` | a percent-encoded letter after the point |
| U-FUTURE-PCT-UPPER | `isUri("s://[v1.%C3a]")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1.%C3a]"'` | a percent-encoded octet first, with an upper-case digit |
| U-FUTURE-PCT-LOWER | `isUri("s://[v1.a%c3b]")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1.a%c3b]"'` | a percent-encoded octet in the middle, with a lower-case digit |
| U-FUTURE-PCT-LAST | `isUri("s://[v1.a:b%41]")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1.a:b%41]"'` | a percent-encoded octet last |
| U-FUTURE-PCT-CUT | `isUri("s://[v1.a%4]")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1.a%4]"'` | a percent-encoding cut by the bracket |
| U-FUTURE-COLON | `isUri("s://[v1.a:b]")` | `true` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1.a:b]"'` | a colon after the point |
| U-FUTURE-SUB-DELIMS | `isUri("s://[vF.!$&]")` | `true` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[vF.!$&]"'` | sub-delims alone after the point |
| R-FUTURE-PCT | `isUriReference("//[v1.%41]/a")` | `false` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"//[v1.%41]/a"'` | a percent-encoded letter in the IPvFuture of a relative reference |
| R-FUTURE-COLON | `isUriReference("//[v1.a:b]/a")` | `true` | R-IPVFUTURE | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"//[v1.a:b]/a"'` | an IPvFuture in a relative reference |
| U-ASCII-SCHEME | `isUri("sé:a")` | `false` | R-ASCII | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"sé:a"'` | a character past ASCII in the scheme |
| U-ASCII-USER | `isUri("s://é@h")` | `false` | R-ASCII | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://é@h"'` | a character past ASCII in the user |
| U-ASCII-HOST | `isUri("s://é")` | `false` | R-ASCII | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://é"'` | a character past ASCII in the host |
| U-ASCII-PORT | `isUri("s://h:١")` | `false` | R-ASCII | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://h:١"'` | a character past ASCII in the port |
| U-ASCII-PATH | `isUri("s:/é")` | `false` | R-ASCII | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:/é"'` | a character past ASCII in the path |
| U-ASCII-QUERY | `isUri("s:?é")` | `false` | R-ASCII | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:?é"'` | a character past ASCII in the query |
| U-ASCII-FRAGMENT | `isUri("s:#é")` | `false` | R-ASCII | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:#é"'` | a character past ASCII in the fragment |
| U-ASCII-FUTURE | `isUri("s://[v1.é]")` | `false` | R-ASCII | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s://[v1.é]"'` | a character past ASCII in an IPvFuture |
| U-ASCII-SUPPLEMENTARY | `isUri("s:/𠀀")` | `false` | R-ASCII | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri '"s:/𠀀"'` | a character past ASCII that is four octets of UTF-8 |
| R-ASCII-PATH | `isUriReference("é")` | `false` | R-ASCII | `python3 -I ../specs/rfc3986-json-format-uri.ref.py uri-reference '"é"'` | a character past ASCII in a reference |

The strings the table writes with an escape, each as it is on a line of its own:

~~~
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
