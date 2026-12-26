---
title: "nish/net/websocket — whether a window of bytes is UTF-8"
abbrev: nish/net/websocket
docname: draft-rfc3629-websocket-utf8-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-26
author:
  - name: Nish Authors
    org: nish
normative:
  RFC3629:
--- abstract

Status: proposed. Module: std/net/websocket.ts (nish/net/websocket). The
check a text message's payload and a Close frame's reason must pass: whether
the bytes of a window of a buffer are UTF-8, by the syntax of RFC 3629
Section 4.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

`websocketIsUtf8(buf, off, len)` answers whether the len bytes of buf from
off are UTF-8 as RFC 3629 Section 4 defines it. A receiver of WebSocket
frames asks it of bytes a peer sent, so every ill-formed sequence RFC 3629
names is a row that must answer false.

Each expected value comes from specs/rfc3629-websocket-utf8.ref.py, which
matches the bytes against the ABNF of Section 4 and fails unless Python's
strict UTF-8 decoder agrees.

The property language runs no command, so no property compares random bytes
with that decoder. P-ONE, P-TWO, P-THREE and P-FOUR state the ABNF itself for
sequences of one to four octets, over octets drawn on both sides of each
bound. P-JOIN and P-BLOCKS say that text around such a sequence never changes
the answer, wherever the sequence falls in a longer text.

# Interface

~~~ ts-interface
// module: nish/net/websocket
export const websocketIsUtf8 = (buf: u8[] /* window */): boolean
~~~

The parameter is a window: the function takes the array, an offset and a
length. Every row and every sample passes its bytes at offset 3 with three
octets A5 before them and three octets 5A after them, so an answer that read
an octet before the window would be false. Octets 5A are ASCII: a read past
the window's end can leave the answer as it was. tests/link/net_websocket has
the window with an octet FF just past it.

# The Encoding {#encoding}

> In UTF-8, characters from the U+0000..U+10FFFF range (the UTF-16 accessible range) are encoded using sequences of 1 to 4 octets.
>
> {{Section 3 of RFC3629}}
{: #R-LENGTHS gi="blockquote"}

> An octet sequence is valid UTF-8 only if it matches the following syntax, which is derived from the rules for encoding UTF-8 and is expressed in the ABNF of [RFC2234].
>
> {{Section 4 of RFC3629}}
{: #R-SYNTAX gi="blockquote"}

websocketIsUtf8 MUST return true when the whole window matches that syntax,
an empty window included, and false when it does not.
{: #R-ANSWER}

~~~ ts-property
// P-ONE covers R-SYNTAX, R-ANSWER — one octet is UTF-8 exactly when it is UTF8-1
// samples: 256
forall (a: i32 /* 0..255 */) => websocketIsUtf8(fill(a, 1)) === (a <= 127)
~~~

~~~ ts-property
// P-TWO covers R-SYNTAX, R-ANSWER — a lead and one octet are UTF-8 exactly when they are UTF8-2
// samples: 256
forall (a: i32 /* 190..255 */, b: i32 /* 112..207 */) =>
  {
    const x = fill(a, 1).concat(fill(b, 1))
    return websocketIsUtf8(x) === (a >= 194 && a <= 223 && b >= 128 && b <= 191)
  }
~~~

~~~ ts-property
// P-THREE covers R-SYNTAX, R-ONE-WAY, R-SURROGATE, R-ANSWER — a lead E0 to EF and two octets are UTF-8 exactly when they are UTF8-3
// samples: 256
forall (a: i32 /* 224..239 */, b: i32 /* 120..199 */, c: i32 /* 120..199 */) =>
  {
    const x = fill(a, 1).concat(fill(b, 1)).concat(fill(c, 1))
    const second = b >= 128 && b <= 191 && (a !== 224 || b >= 160) && (a !== 237 || b <= 159)
    return websocketIsUtf8(x) === (second && c >= 128 && c <= 191)
  }
~~~

~~~ ts-property
// P-FOUR covers R-SYNTAX, R-ONE-WAY, R-NEVER, R-ANSWER — a lead F0 to F7 and three octets are UTF-8 exactly when they are UTF8-4
// samples: 256
forall (a: i32 /* 240..247 */, b: i32 /* 124..195 */, c: i32 /* 124..195 */, d: i32 /* 124..195 */) =>
  {
    const x = fill(a, 1).concat(fill(b, 1)).concat(fill(c, 1)).concat(fill(d, 1))
    const second = b >= 128 && b <= 191 && (a !== 240 || b >= 144) && (a !== 244 || b <= 143)
    return websocketIsUtf8(x) === (a <= 244 && second && c >= 128 && c <= 191 && d >= 128 && d <= 191)
  }
~~~

~~~ ts-property
// P-JOIN covers R-SYNTAX, R-ANSWER — UTF-8 text before and after some octets leaves their answer as it was
// samples: 256
forall (t: string /* 0..60 ascii-printable */, x: u8[] /* 0..3 */, u: string /* 0..60 ascii-printable */) =>
  {
    const before = concat(utf8(t), [c3 a9 e2 82 ac f0 90 8d 88])
    const after = concat([f0 90 8d 88 e2 82 ac c3 a9], utf8(u))
    return websocketIsUtf8(before.concat(x).concat(after)) === websocketIsUtf8(x)
  }
~~~

~~~ ts-property
// P-BLOCKS covers R-SYNTAX, R-ANSWER — a three-octet sequence has one answer wherever it falls between runs of ASCII
// samples: 256
forall (n: i32 /* 0..140 */, a: i32 /* 224..239 */, b: i32 /* 128..191 */, m: i32 /* 0..140 */) =>
  {
    const x = fill(a, 1).concat(fill(b, 1)).concat([80])
    return websocketIsUtf8(fill(65, n).concat(x).concat(fill(65, m))) === ((a !== 224 || b >= 160) && (a !== 237 || b <= 159))
  }
~~~

~~~ ts-property
// P-CUT covers R-SYNTAX, R-ANSWER — text that ends inside a character is not UTF-8
forall (t: string /* 0..80 ascii-printable */, n: i32 /* 1..3 */) => !websocketIsUtf8(concat(utf8(t), [f0 90 8d 88].slice(0, n)))
~~~

# Sequences That Are Not UTF-8 {#ill-formed}

> Implementations of the decoding algorithm above MUST protect against decoding invalid sequences.
>
> {{Section 3 of RFC3629}}
{: #R-INVALID gi="blockquote"}

> It is important to note that the rows of the table are mutually exclusive, i.e., there is only one valid way to encode a given character.
>
> {{Section 3 of RFC3629}}
{: #R-ONE-WAY gi="blockquote"}

> The definition of UTF-8 prohibits encoding character numbers between U+D800 and U+DFFF, which are reserved for use with the UTF-16 encoding form (as surrogate pairs) and do not directly represent characters.
>
> {{Section 3 of RFC3629}}
{: #R-SURROGATE gi="blockquote"}

> The octet values C0, C1, F5 to FF never appear.
>
> {{Section 1 of RFC3629}}
{: #R-NEVER gi="blockquote"}

~~~ ts-property
// P-NEVER covers R-NEVER, R-ANSWER — text holding any of F5 to FF is not UTF-8, whatever follows it
// samples: 64
forall (t: string /* 0..40 ascii-printable */, a: i32 /* 245..255 */, n: i32 /* 0..5 */) => !websocketIsUtf8(utf8(t).concat(fill(a, 1)).concat(fill(128, n)))
~~~

# Out of Scope

This contract tests websocketIsUtf8 alone; every other function and class of
nish/net/websocket is declared out of scope below. websocketIsUtf8 also
answers false for a window that runs outside its buffer. That is the
function's own rule, not RFC 3629's, and no row can pass such a window.

Out of scope: websocketAcceptKey, the handshake's accept value, tested by the rfc6455-websocket-accept contract

Out of scope: websocketKeyIsValid, the server's check of the client's key, tested by the rfc6455-websocket-accept contract

Out of scope: websocketClientKey, the client's key from its nonce, tested by the rfc6455-websocket-accept contract

Out of scope: WsAcceptKey, a class that writes the accept value into a buffer it reuses, handshake after handshake; its value is the one websocketAcceptKey answers

Out of scope: WsDecoder, a class that reads frames from bytes as they arrive, the framing of RFC 6455 Section 5

Out of scope: WsHandshake, a class holding what websocketCheckResponse read from the server's response

Out of scope: websocketFrameSize, the size of a frame's header and payload, the framing of RFC 6455 Section 5.2

Out of scope: websocketWriteFrame, writes one frame into a caller's buffer, the framing of RFC 6455 Section 5.2

Out of scope: websocketFrame, one frame as new bytes, the framing of RFC 6455 Section 5.2

Out of scope: websocketClosePayload, a Close frame's code and reason, RFC 6455 Section 5.5.1

Out of scope: websocketRequestKeyField, reads the client's request from an Http1Parser, a class of nish/net/http1-codec

Out of scope: websocketRequestKey, reads the client's request from an Http1Parser, a class of nish/net/http1-codec

Out of scope: websocketWriteUpgradeResponse, writes the server's 101 response into a caller's buffer, an HTTP message

Out of scope: websocketUpgradeResponse, the server's 101 response as bytes, an HTTP message

Out of scope: websocketOfferedProtocols, reads the offered subprotocols from an Http1Parser, a class of nish/net/http1-codec

Out of scope: websocketOriginAllowed, reads the Origin field from an Http1Parser, a class of nish/net/http1-codec

Out of scope: websocketUpgradeRequest, the client's GET request as bytes, an HTTP message

Out of scope: websocketCheckResponse, reads the server's response from an Http1Parser, a class of nish/net/http1-codec

# Test Vectors

The rows longer than a few octets are built from these runs. A row writes a
run as its count and its octets.

~~~ text
empty (length 0 octets):

ascii16 = 41414141414141414141414141414141

ascii31 = 41414141414141414141414141414141414141414141414141414141414141

ascii63 =
4141414141414141414141414141414141414141414141414141414141414141
41414141414141414141414141414141414141414141414141414141414141

ascii64 =
4141414141414141414141414141414141414141414141414141414141414141
4141414141414141414141414141414141414141414141414141414141414141

euro22 =
e282ace282ace282ace282ace282ace282ace282ace282ace282ace282ace282
ace282ace282ace282ace282ace282ace282ace282ace282ace282ace282ace2
82ac
~~~

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| U-GLYPH | `websocketIsUtf8([41 e2 89 a2 ce 91 2e])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 41e289a2ce912e` | RFC 3629 §7: A, NOT IDENTICAL TO, ALPHA, full stop |
| U-KOREAN | `websocketIsUtf8([ed 95 9c ea b5 ad ec 96 b4])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py ed959ceab5adec96b4` | RFC 3629 §7: the Korean "hangugeo" |
| U-JAPANESE | `websocketIsUtf8([e6 97 a5 e6 9c ac e8 aa 9e])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py e697a5e69cace8aa9e` | RFC 3629 §7: the Japanese "nihongo" |
| U-BOM | `websocketIsUtf8([ef bb bf f0 a3 8e b4])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py efbbbff0a38eb4` | RFC 3629 §7: U+233B4 after a byte order mark |
| U-EMPTY | `websocketIsUtf8(empty (length 0 octets) = [])` | `true` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py` | no octets are zero characters |
| U-0000 | `websocketIsUtf8([00])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 00` | U+0000 in one octet |
| U-007F | `websocketIsUtf8([7f])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 7f` | U+007F, the last of one octet |
| U-0080 | `websocketIsUtf8([c2 80])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py c280` | U+0080, the first of two octets |
| U-07FF | `websocketIsUtf8([df bf])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py dfbf` | U+07FF, the last of two octets |
| U-0800 | `websocketIsUtf8([e0 a0 80])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py e0a080` | U+0800, the first of three octets |
| U-D7FF | `websocketIsUtf8([ed 9f bf])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py ed9fbf` | U+D7FF, the last before the surrogates |
| U-E000 | `websocketIsUtf8([ee 80 80])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py ee8080` | U+E000, the first after the surrogates |
| U-FFFF | `websocketIsUtf8([ef bf bf])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py efbfbf` | U+FFFF, the last of three octets |
| U-10000 | `websocketIsUtf8([f0 90 80 80])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py f0908080` | U+10000, the first of four octets |
| U-40000 | `websocketIsUtf8([f1 80 80 80])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py f1808080` | U+40000, the first the lead F1 encodes |
| U-FFFFF | `websocketIsUtf8([f3 bf bf bf])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py f3bfbfbf` | U+FFFFF, the last the lead F3 encodes |
| U-10FFFF | `websocketIsUtf8([f4 8f bf bf])` | `true` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py f48fbfbf` | U+10FFFF, the last character number |
| O-NUL | `websocketIsUtf8([c0 80])` | `false` | R-ONE-WAY, R-INVALID, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py c080` | overlong, RFC 3629 §3: U+0000 in two octets |
| O-C1 | `websocketIsUtf8([c1 bf])` | `false` | R-ONE-WAY, R-INVALID, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py c1bf` | overlong, U+007F in two octets |
| O-E0 | `websocketIsUtf8([e0 80 80])` | `false` | R-ONE-WAY, R-INVALID, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py e08080` | overlong, U+0000 in three octets |
| O-E0-LAST | `websocketIsUtf8([e0 9f bf])` | `false` | R-ONE-WAY, R-INVALID, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py e09fbf` | overlong, U+07FF in three octets |
| O-F0 | `websocketIsUtf8([f0 80 80 80])` | `false` | R-ONE-WAY, R-INVALID, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py f0808080` | overlong, U+0000 in four octets |
| O-F0-LAST | `websocketIsUtf8([f0 8f bf bf])` | `false` | R-ONE-WAY, R-INVALID, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py f08fbfbf` | overlong, U+FFFF in four octets |
| O-PATH | `websocketIsUtf8([2f c0 ae 2e 2f])` | `false` | R-ONE-WAY, R-INVALID, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 2fc0ae2e2f` | overlong, RFC 3629 §10: "/../" with a full stop in two octets |
| S-FIRST | `websocketIsUtf8([ed a0 80])` | `false` | R-SURROGATE, R-INVALID, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py eda080` | U+D800, the first surrogate |
| S-LAST | `websocketIsUtf8([ed bf bf])` | `false` | R-SURROGATE, R-INVALID, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py edbfbf` | U+DFFF, the last surrogate |
| S-PAIR | `websocketIsUtf8([ed a1 8c ed be b4])` | `false` | R-SURROGATE, R-INVALID, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py eda18cedbeb4` | RFC 3629 §3: the surrogate pair of U+233B4 |
| N-110000 | `websocketIsUtf8([f4 90 80 80])` | `false` | R-LENGTHS, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py f4908080` | U+110000, one past the last character number |
| N-F5 | `websocketIsUtf8([f5 80 80 80])` | `false` | R-NEVER, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py f5808080` | the lead F5, whose characters would start at U+140000 |
| N-FIVE | `websocketIsUtf8([f8 88 80 80 80])` | `false` | R-NEVER, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py f888808080` | RFC 3629 §10: a five-octet sequence |
| N-SIX | `websocketIsUtf8([fc 84 80 80 80 80])` | `false` | R-NEVER, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py fc8480808080` | RFC 3629 §10: a six-octet sequence |
| N-FE | `websocketIsUtf8([fe])` | `false` | R-NEVER, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py fe` | the octet FE |
| N-FF | `websocketIsUtf8([ff])` | `false` | R-NEVER, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py ff` | the octet FF |
| T-STRAY | `websocketIsUtf8([80])` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 80` | a continuation octet with no lead |
| T-STRAY-LAST | `websocketIsUtf8([bf])` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py bf` | the last continuation octet with no lead |
| T-EXTRA | `websocketIsUtf8([c3 a9 a9])` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py c3a9a9` | a continuation octet after a whole character |
| C-2 | `websocketIsUtf8([c2])` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py c2` | a sequence of two octets cut after 1 |
| C-3-1 | `websocketIsUtf8([e0])` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py e0` | a sequence of three octets cut after 1 |
| C-3-2 | `websocketIsUtf8([e2 82])` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py e282` | a sequence of three octets cut after 2 |
| C-4-1 | `websocketIsUtf8([f0])` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py f0` | a sequence of four octets cut after 1 |
| C-4-2 | `websocketIsUtf8([f0 90])` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py f090` | a sequence of four octets cut after 2 |
| C-4-3 | `websocketIsUtf8([f4 8f bf])` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py f48fbf` | a sequence of four octets cut after 3 |
| C-RESUMED | `websocketIsUtf8([e2 82 41])` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py e28241` | a sequence of three octets cut by an ASCII octet |
| C-LEAD | `websocketIsUtf8([c3 c3 a9])` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py c3c3a9` | a sequence of two octets cut by another lead |
| L-ASCII | `websocketIsUtf8(concat(ascii64 = 64 × 41, ascii64 = 64 × 41, ascii64 = 64 × 41))` | `true` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 64x41 64x41 64x41` | 192 ASCII octets |
| L-CROSS | `websocketIsUtf8(concat(ascii63 = 63 × 41, [f0 90 8d 88], ascii63 = 63 × 41))` | `true` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 63x41 f0908d88 63x41` | a character of four octets across octet 64 of the text |
| L-DENSE | `websocketIsUtf8(euro22 = 22 × e282ac)` | `true` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 22xe282ac` | 66 octets, no ASCII among them |
| L-BAD-0 | `websocketIsUtf8(concat([ff], ascii63 = 63 × 41))` | `false` | R-NEVER, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py ff 63x41` | the octet FF after 0 ASCII octets, and 63 more after it |
| L-BAD-16 | `websocketIsUtf8(concat(ascii16 = 16 × 41, [ff], ascii63 = 63 × 41))` | `false` | R-NEVER, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 16x41 ff 63x41` | the octet FF after 16 ASCII octets, and 63 more after it |
| L-BAD-31 | `websocketIsUtf8(concat(ascii31 = 31 × 41, [ff], ascii63 = 63 × 41))` | `false` | R-NEVER, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 31x41 ff 63x41` | the octet FF after 31 ASCII octets, and 63 more after it |
| L-BAD-32 | `websocketIsUtf8(concat(ascii16 = 16 × 41, ascii16 = 16 × 41, [ff], ascii63 = 63 × 41))` | `false` | R-NEVER, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 16x41 16x41 ff 63x41` | the octet FF after 32 ASCII octets, and 63 more after it |
| L-BAD-47 | `websocketIsUtf8(concat(ascii16 = 16 × 41, ascii31 = 31 × 41, [ff], ascii63 = 63 × 41))` | `false` | R-NEVER, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 16x41 31x41 ff 63x41` | the octet FF after 47 ASCII octets, and 63 more after it |
| L-BAD-48 | `websocketIsUtf8(concat(ascii16 = 16 × 41, ascii16 = 16 × 41, ascii16 = 16 × 41, [ff], ascii63 = 63 × 41))` | `false` | R-NEVER, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 16x41 16x41 16x41 ff 63x41` | the octet FF after 48 ASCII octets, and 63 more after it |
| L-BAD-64 | `websocketIsUtf8(concat(ascii64 = 64 × 41, [ff], ascii63 = 63 × 41))` | `false` | R-NEVER, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 64x41 ff 63x41` | the octet FF after 64 ASCII octets, and 63 more after it |
| L-BAD-80 | `websocketIsUtf8(concat(ascii64 = 64 × 41, ascii16 = 16 × 41, [ff], ascii63 = 63 × 41))` | `false` | R-NEVER, R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 64x41 16x41 ff 63x41` | the octet FF after 80 ASCII octets, and 63 more after it |
| L-CUT | `websocketIsUtf8(concat(ascii64 = 64 × 41, ascii64 = 64 × 41, [e2 82]))` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 64x41 64x41 e282` | a sequence cut short after 128 ASCII octets |
| L-OPEN | `websocketIsUtf8(concat(ascii31 = 31 × 41, ascii31 = 31 × 41, [e2 82], ascii16 = 16 × 41, [ac]))` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 31x41 31x41 e282 16x41 ac` | a sequence of three octets with 16 ASCII octets before its last |
| L-LAST | `websocketIsUtf8(concat(ascii64 = 64 × 41, [80]))` | `false` | R-SYNTAX, R-ANSWER | `python3 -I ../specs/rfc3629-websocket-utf8.ref.py 64x41 80` | a stray continuation octet after 64 ASCII octets |
