---
title: "JavaScript Object Notation (JSON) Pointer: syntax and escaping"
abbrev: nish/json-pointer
docname: draft-rfc6901-json-pointer-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-25
keyword:
  - vector-main-RFC6901
author:
  - name: Nish Authors
    org: nish
normative:
  RFC6901:

--- abstract

A profile of RFC 6901 for nish/json-pointer (std/json-pointer.ts): which
strings `isJsonPointer` accepts as a JSON Pointer, and how
`jsonPointerEscape` writes one reference token. Every requirement quotes
RFC 6901; every binding sentence of RFC 6901 (MUST, MUST NOT, SHALL, SHALL
NOT, REQUIRED) is tested or excluded here.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

`isJsonPointer(s)` answers whether `s` is a JSON Pointer by the ABNF of RFC
6901 Section 3. The string is the pointer itself: neither the JSON string
of Section 5, whose backslash escapes are already decoded, nor the URI
fragment identifier of Section 6. `jsonPointerEscape(token)` writes one
reference token, such as an object's key, as it stands inside a pointer.

Each expected value comes from specs/rfc6901-json-pointer.ref.py, which
matches the pointer against that ABNF and escapes a token by Section 3's
rule, checking that Section 4's decoding gives the token back.

Every escape is decoded again by the reference, not by the module, because
the property language has no operation that replaces text, and the module's
own decoder, jsonPointerParse, returns an array of strings. The properties
state the round trip through what it needs instead. P-CONCAT, P-ONE-TILDE
and P-ONE-SLASH say that a token is escaped character by character: "~"
gives "~0", "/" gives "~1", and no other character changes. So two tokens
never share a written form. P-WRITTEN says that the written form is a
reference token.

The ABNF's unescaped takes U+0000, which Section 8 notes, and U+007F. No row
holds either: vector writes no control character but tab, LF and CR in a
string.

# Interface

~~~ ts-interface
// module: nish/json-pointer
export const isJsonPointer = (s: string): boolean
export const jsonPointerEscape = (token: string): string
~~~

# Pointer Syntax

> json-pointer = *( "/" reference-token )
> {{Section 3 of RFC6901}}
{: #R-POINTER gi="blockquote"}

> reference-token = *( unescaped / escaped )
> {{Section 3 of RFC6901}}
{: #R-TOKEN gi="blockquote"}

> unescaped = %x00-2E / %x30-7D / %x7F-10FFFF
> {{Section 3 of RFC6901}}
{: #R-UNESCAPED gi="blockquote"}

> escaped = "~" ( "0" / "1" )
> {{Section 3 of RFC6901}}
{: #R-ESCAPED gi="blockquote"}

> It is an error condition if a JSON Pointer value does not conform to this syntax (see Section 7).
> {{Section 3 of RFC6901}}
{: #R-ERROR gi="blockquote"}

isJsonPointer reports that error condition as false.

~~~ ts-property
// P-TOKENS covers R-POINTER, R-TOKEN, R-UNESCAPED — tokens without "~", each led by "/", are a pointer
forall (a: string /* 0..24 "/ !\"#$&'()*+,-.0123456789:;<=>?@AZ[\\]^_`az{|}" */) => isJsonPointer("/" + a)
~~~

~~~ ts-property
// P-NO-SLASH covers R-POINTER, R-ERROR — text whose first character is not "/" is no pointer
forall (c: string /* 1..1 " !\"#$%&'()*+,-.0123456789:;<=>?@AZ[\\]^_`az{|}~" */, t: string /* 0..24 "/ab01" */) => !isJsonPointer(c + t)
~~~

~~~ ts-property
// P-BAD-ESCAPE covers R-ESCAPED, R-UNESCAPED, R-ERROR — "~" is followed by "0" or "1" and nothing else
forall (a: string /* 0..12 "/ab01" */, c: string /* 0..1 " !\"#$%&'()*+,-./23456789:;<=>?@AZ[\\]^_`az{|}~" */, b: string /* 0..12 "/ab" */) => !isJsonPointer("/" + a + "~" + c + b)
~~~

~~~ ts-property
// P-GOOD-ESCAPE covers R-ESCAPED — "~0" and "~1" stand anywhere in a token
forall (a: string /* 0..12 "/ab01" */, d: string /* 1..1 "01" */, b: string /* 0..12 "/ab01" */) => isJsonPointer("/" + a + "~" + d + b)
~~~

# Writing a Reference Token

> Because the characters '~' (%x7E) and '/' (%x2F) have special meanings in JSON Pointer, '~' needs to be encoded as '~0' and '/' needs to be encoded as '~1' when these characters appear in a reference token.
> {{Section 3 of RFC6901}}
{: #R-ENCODE gi="blockquote"}

> By performing the substitutions in this order, an implementation avoids the error of turning '~01' first into '~1' and then into '/', which would be incorrect (the string '~01' correctly becomes '~1' after transformation).
> {{Section 4 of RFC6901}}
{: #R-ORDER gi="blockquote"}

~~~ ts-property
// P-CONCAT covers R-ENCODE — a token is escaped piece by piece
forall (a: string /* 0..16 "~/01ab" */, b: string /* 0..16 "~/01ab" */) => jsonPointerEscape(a + b) === jsonPointerEscape(a) + jsonPointerEscape(b)
~~~

~~~ ts-property
// P-ONE-TILDE covers R-ENCODE, R-UNESCAPED — "~" becomes "~0" and the text around it is copied
forall (a: string /* 0..16 " !\"#$%&'()*+,-.0123456789:;<=>?@AZ[\\]^_`az{|}" */, b: string /* 0..16 " .01ab}" */) => jsonPointerEscape(a + "~" + b) === a + "~0" + b
~~~

~~~ ts-property
// P-ONE-SLASH covers R-ENCODE, R-UNESCAPED — "/" becomes "~1" and the text around it is copied
forall (a: string /* 0..16 " !\"#$%&'()*+,-.0123456789:;<=>?@AZ[\\]^_`az{|}" */, b: string /* 0..16 " .01ab}" */) => jsonPointerEscape(a + "/" + b) === a + "~1" + b
~~~

~~~ ts-property
// P-WRITTEN covers R-ENCODE, R-TOKEN, R-ESCAPED — "/" and any token as it is written are a pointer
forall (t: string /* 0..24 "~/01ab" */) => isJsonPointer("/" + jsonPointerEscape(t))
~~~

~~~ ts-property
// P-SPACE covers R-POINTER, R-UNESCAPED, R-ERROR — RFC 6901 §5's "/ ", and other whitespace: a token like any other, and no pointer before the "/"
forall (w: string /* 1..4 " \t\n\r" */) => isJsonPointer("/ ") && isJsonPointer("/" + w) && !isJsonPointer(w + "/foo")
~~~

~~~ ts-property
// P-SPACE-KEY covers R-ENCODE, R-UNESCAPED — RFC 6901 §5's key " ", and other whitespace, is copied
forall (w: string /* 1..4 " \t\n\r" */) => jsonPointerEscape(" ") === " " && jsonPointerEscape(w) === w
~~~

# Binding Sentences Not Tested

> If the currently referenced value is a JSON array, the reference token MUST contain either: * characters comprised of digits (see ABNF below; note that leading zeros are not allowed) that represent an unsigned base-10 integer value, making the new referenced value the array element with the zero-based index identified by the token, or * exactly the single character "-", making the new referenced value the (nonexistent) member after the last array element.
> {{Section 4 of RFC6901}}
{: gi="blockquote"}

Untested: binds evaluation against a document, jsonPointerResolve, which is out of scope below; the repository's `tests/link/std_json_pointer` tests its array indices

> Per [RFC4627], Section 2.5, all instances of quotation mark '"' (%x22), reverse solidus '\\' (%x5C), and control (%x00-1F) characters MUST be escaped.
> {{Section 5 of RFC6901}}
{: gi="blockquote"}

Untested: binds whoever writes a pointer into a JSON string; the functions here take and give the pointer itself

# Test Vectors

A Source's command takes its string as the JSON string the Call writes. Three
of Section 5's pointers read differently that way:

~~~
"/g|h"
"/i\j"
"/k"l"
~~~

and so do their keys:

~~~
"g|h"
"i\j"
"k"l"
~~~

Section 5's `/ ` is in P-SPACE and its key in P-SPACE-KEY instead, because
vector matches no value that begins or ends with whitespace against a Source.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| P-WHOLE | `isJsonPointer("")` | `true` | R-POINTER | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '""'` | RFC 6901 §5's pointer to the whole document: zero reference tokens |
| P-FOO | `isJsonPointer("/foo")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/foo"'` | RFC 6901 §5's pointer to the member "foo" |
| P-FOO-0 | `isJsonPointer("/foo/0")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/foo/0"'` | RFC 6901 §5's pointer to an array's first element: two reference tokens |
| P-EMPTY-KEY | `isJsonPointer("/")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/"'` | RFC 6901 §5's pointer to the member "": one empty reference token |
| P-SLASH | `isJsonPointer("/a~1b")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED, R-ESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/a~1b"'` | RFC 6901 §5's pointer to the member "a/b", its slash escaped |
| P-PERCENT | `isJsonPointer("/c%d")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/c%d"'` | RFC 6901 §5's pointer to the member "c%d"; a "%" is unescaped |
| P-CARET | `isJsonPointer("/e^f")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/e^f"'` | RFC 6901 §5's pointer to the member "e^f" |
| P-BAR | `isJsonPointer("/g\u007ch")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/g\u007ch"'` | RFC 6901 §5's pointer to the member "g", a vertical bar, "h" |
| P-BACKSLASH | `isJsonPointer("/i\\j")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/i\\j"'` | RFC 6901 §5's pointer to the member "i\j", the JSON string already decoded |
| P-QUOTE | `isJsonPointer("/k\"l")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/k\"l"'` | RFC 6901 §5's pointer to the member 'k"l', the JSON string already decoded |
| P-TILDE | `isJsonPointer("/m~0n")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED, R-ESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/m~0n"'` | RFC 6901 §5's pointer to the member "m~n", its tilde escaped |
| P-DASH | `isJsonPointer("/foo/-")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/foo/-"'` | a "-" token is well formed; that it names no element is for evaluation |
| P-LEADING-ZERO | `isJsonPointer("/foo/01")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/foo/01"'` | an index with a leading zero is well formed; that it names no element is for evaluation |
| P-EMPTY-TOKENS | `isJsonPointer("//a//")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"//a//"'` | empty reference tokens first, between others and last |
| P-TILDE-0-1 | `isJsonPointer("/~01")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED, R-ESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/~01"'` | "~0" and then an unescaped "1" |
| P-EDGES | `isJsonPointer("/.0}~0~1")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED, R-ESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/.0}~0~1"'` | the characters on either side of "/" and "~" that are unescaped |
| P-NOT-ASCII | `isJsonPointer("/é日😀")` | `true` | R-POINTER, R-TOKEN, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/é日😀"'` | characters of two, three and four octets of UTF-8 are unescaped |
| N-NO-SLASH | `isJsonPointer("foo")` | `false` | R-ERROR, R-POINTER | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"foo"'` | a first token with no "/" before it |
| N-LATE-SLASH | `isJsonPointer("a/b")` | `false` | R-ERROR, R-POINTER | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"a/b"'` | a "/" later in the text does not make up for the first |
| N-ONE | `isJsonPointer("a")` | `false` | R-ERROR, R-POINTER | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"a"'` | one character that is not "/" |
| N-FRAGMENT | `isJsonPointer("#/foo")` | `false` | R-ERROR, R-POINTER | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"#/foo"'` | a URI fragment identifier (§6) is not the pointer it encodes |
| N-LEAD-ESCAPE | `isJsonPointer("~1foo")` | `false` | R-ERROR, R-POINTER | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"~1foo"'` | an escaped "/" is no "/" |
| N-TILDE-2 | `isJsonPointer("/~2")` | `false` | R-ERROR, R-ESCAPED, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/~2"'` | "~" and a digit past "1" |
| N-TILDE-3 | `isJsonPointer("/~3")` | `false` | R-ERROR, R-ESCAPED, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/~3"'` | "~" and another digit |
| N-TILDE-DOT | `isJsonPointer("/~.")` | `false` | R-ERROR, R-ESCAPED, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/~."'` | "~" and a character below "0" |
| N-TILDE-END | `isJsonPointer("/~")` | `false` | R-ERROR, R-ESCAPED, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/~"'` | "~" at the end of the pointer |
| N-TILDE-LATE-END | `isJsonPointer("/foo~")` | `false` | R-ERROR, R-ESCAPED, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/foo~"'` | "~" at the end of a longer token |
| N-TILDE-NEXT-TOKEN | `isJsonPointer("/~/1")` | `false` | R-ERROR, R-ESCAPED, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/~/1"'` | "~" at the end of a token, with another token after it |
| N-TILDE-TILDE | `isJsonPointer("/~~0")` | `false` | R-ERROR, R-ESCAPED, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/~~0"'` | a "~" does not escape the "~" of an escape |
| N-TILDE-LATER | `isJsonPointer("/a~0/b~1/c~x")` | `false` | R-ERROR, R-ESCAPED, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/a~0/b~1/c~x"'` | a bad escape after good ones |
| N-TILDE-WIDE | `isJsonPointer("/~١")` | `false` | R-ERROR, R-ESCAPED, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py pointer '"/~١"'` | "~" and U+0661, a digit one that is not ASCII |
| E-TILDE | `jsonPointerEscape("~")` | `"~0"` | R-ENCODE | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"~"'` | RFC 6901 §3: "~" is written "~0" |
| E-SLASH | `jsonPointerEscape("/")` | `"~1"` | R-ENCODE | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"/"'` | RFC 6901 §3: "/" is written "~1" |
| E-TILDE-1 | `jsonPointerEscape("~1")` | `"~01"` | R-ENCODE, R-ORDER | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"~1"'` | RFC 6901 §4: "~01" decodes to "~1", so "~1" is written "~01", not "~1" nor "~001" |
| E-TILDE-0 | `jsonPointerEscape("~0")` | `"~00"` | R-ENCODE, R-ORDER | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"~0"'` | text that reads as an escape is escaped again |
| E-A-B | `jsonPointerEscape("a/b")` | `"a~1b"` | R-ENCODE | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"a/b"'` | RFC 6901 §5's key "a/b" |
| E-M-N | `jsonPointerEscape("m~n")` | `"m~0n"` | R-ENCODE | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"m~n"'` | RFC 6901 §5's key "m~n" |
| E-BOTH | `jsonPointerEscape("~/")` | `"~0~1"` | R-ENCODE | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"~/"'` | both characters, side by side |
| E-BOTH-2 | `jsonPointerEscape("/~")` | `"~1~0"` | R-ENCODE | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"/~"'` | both characters, the other way round |
| E-RUN | `jsonPointerEscape("a//b~~c")` | `"a~1~1b~0~0c"` | R-ENCODE | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"a//b~~c"'` | runs of each, with text before, between and after |
| E-EMPTY | `jsonPointerEscape("")` | `""` | R-ENCODE, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '""'` | the empty token |
| E-FOO | `jsonPointerEscape("foo")` | `"foo"` | R-ENCODE, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"foo"'` | RFC 6901 §5's key "foo", with nothing to escape |
| E-PERCENT | `jsonPointerEscape("c%d")` | `"c%d"` | R-ENCODE, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"c%d"'` | RFC 6901 §5's key "c%d": no percent-encoding |
| E-CARET | `jsonPointerEscape("e^f")` | `"e^f"` | R-ENCODE, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"e^f"'` | RFC 6901 §5's key "e^f" |
| E-BAR | `jsonPointerEscape("g\u007ch")` | `"g\u007ch"` | R-ENCODE, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"g\u007ch"'` | RFC 6901 §5's key "g", a vertical bar, "h" |
| E-BACKSLASH | `jsonPointerEscape("i\\j")` | `"i\\j"` | R-ENCODE, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"i\\j"'` | RFC 6901 §5's key "i\j": no JSON string escape |
| E-QUOTE | `jsonPointerEscape("k\"l")` | `"k\"l"` | R-ENCODE, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"k\"l"'` | RFC 6901 §5's key 'k"l': no JSON string escape |
| E-EDGES | `jsonPointerEscape(".0}")` | `".0}"` | R-ENCODE, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '".0}"'` | the characters on either side of "/" and "~" |
| E-NOT-ASCII | `jsonPointerEscape("é/日~😀")` | `"é~1日~0😀"` | R-ENCODE, R-UNESCAPED | `python3 -I ../specs/rfc6901-json-pointer.ref.py escape '"é/日~😀"'` | characters of two, three and four octets of UTF-8 are copied whole |

# Out of Scope

Out of scope: jsonPointerResolve, takes a JsonDocument, a class whose constructor takes another class, JsonLimits, and which holds no text until its parseText runs. vector builds a class argument only from plain values, and refuses the constructor: "in /* make */, `limits` is a class, JsonLimits: these parameters are plain values". The repository's `tests/link/std_json_pointer` resolves Section 5's pointers

Out of scope: jsonPointerParse, returns an array of strings, which no ts-interface type declares

Out of scope: isRelativeJsonPointer, checks the relative JSON Pointer of draft-bhutton-relative-json-pointer-00, which RFC 6901 does not define

Out of scope: JSON_POINTER_NONE, a constant that only jsonPointerResolve answers

Out of scope: JSON_POINTER_ERR_SYNTAX, a constant that only jsonPointerResolve answers
