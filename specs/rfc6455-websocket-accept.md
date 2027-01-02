---
title: "nish/net/websocket — the opening handshake's key and accept value"
abbrev: nish/net/websocket
docname: draft-rfc6455-websocket-accept-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-10
author:
  - name: Nish Authors
    org: nish
normative:
  RFC6455:
--- abstract

Status: proposed. Module: std/net/websocket.ts (nish/net/websocket). The
two values of the WebSocket opening handshake that are computed, not
parsed: the client's |Sec-WebSocket-Key|, 16 random bytes in base64 (RFC
6455 Section 4.1), and the server's |Sec-WebSocket-Accept|, the base64 of
the SHA-1 of that key and a fixed GUID (RFC 6455 Sections 1.3 and 4.2.2);
and the server's check that a key it receives is 16 bytes in base64
(Section 4.2.1).

--- middle

# Introduction

{::boilerplate bcp14-tagged}

The module writes and reads the handshake's HTTP messages too, and frames
messages after it; this profile holds only the three pure functions above.
The properties rebuild each from nish/crypto/sha1 and nish/crypto/base64url,
the SHA-1 and padded standard base64 that RFC 6455 names.

RFC 6455 prints one accept value, for the key `dGhlIHNhbXBsZSBub25jZQ==`
(the base64 of the 16 ASCII bytes "the sample nonce"), in Section 1.3 and
again in Section 4.2.2. The other accept vectors below take their expected
value from Python's hashlib and base64, which `spec check --run-sources`
runs.

Section 4.1 prints the key for the nonce 0x01 0x02 … 0x10 as
`AQIDBAUGBwgJCgsMDQ4PEC==`. That is not the base64 of those bytes (RFC
4648 Section 4): the last character before the padding carries nonzero
pad bits, and the encoding is `AQIDBAUGBwgJCgsMDQ4PEA==`. The vector for
that nonce takes its expected value from Python's base64, and
{{canonical-key}} says what the module does with the printed spelling.

# Interface

~~~ ts-interface
// module: nish/net/websocket
export const websocketAcceptKey = (key: string): string
export const websocketClientKey = (nonce: u8[]): string | null
export const websocketKeyIsValid = (key: string): boolean
// module: nish/crypto/sha1
export const sha1 = (data: u8[]): u8[]
// module: nish/crypto/base64url
export const base64StdPadEncode = (data: u8[]): string
~~~

# The Accept Value

> The value of this header field is constructed by concatenating /key/, defined above in step 4 in Section 4.2.2, with the string "258EAFA5- E914-47DA-95CA-C5AB0DC85B11", taking the SHA-1 hash of this concatenated value to obtain a 20-byte value and base64- encoding (see Section 4 of [RFC4648]) this 20-byte hash.
> {{Section 4.2.2 of RFC6455}}
{: #R-ACCEPT gi="blockquote"}

> For this header field, the server has to take the value (as present in the header field, e.g., the base64-encoded [RFC4648] version minus any leading and trailing whitespace) and concatenate this with the Globally Unique Identifier (GUID, [RFC4122]) "258EAFA5-E914-47DA- 95CA-C5AB0DC85B11" in string form, which is unlikely to be used by network endpoints that do not understand the WebSocket Protocol.
> {{Section 1.3 of RFC6455}}
{: #R-ACCEPT-STRING gi="blockquote"}

~~~ ts-property
// P-ACCEPT covers R-ACCEPT, R-ACCEPT-STRING — the accept value is the padded base64 of the SHA-1 of the key, as a string, and the GUID
forall (k: string /* 0..64 ascii-printable */) => websocketAcceptKey(k) === base64StdPadEncode(sha1(utf8(k + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")))
~~~

~~~ ts-property
// P-ACCEPT-LEN covers R-ACCEPT — the base64 of a 20-byte hash is 28 characters
forall (k: string /* 0..64 ascii-printable */) => websocketAcceptKey(k).length === 28
~~~

# The Client's Key

> The value of this header field MUST be a nonce consisting of a randomly selected 16-byte value that has been base64-encoded (see Section 4 of [RFC4648]).
> {{Section 4.1 of RFC6455}}
{: #R-CLIENT-KEY gi="blockquote"}

Section 4.1 also has the nonce drawn at random for each connection. That
is the caller's part: websocketClientKey takes the 16 bytes and draws no
randomness, so no call of it can see whether they were random or fresh,
and this profile does not test it.

# A Nonce of Another Length {#wrong-nonce}

websocketClientKey MUST return null when the nonce is shorter or longer than 16 bytes.
{: #R-NONCE-LEN}

~~~ ts-property
// P-CLIENT-KEY covers R-CLIENT-KEY, R-NONCE-LEN — a 16-byte nonce gives its padded base64, and any other length null
forall (n: u8[] /* 0..40 */) =>
  implies(n.length === 16, websocketClientKey(n) !== null && unwrap(websocketClientKey(n)) === base64StdPadEncode(n)) &&
  implies(n.length !== 16, websocketClientKey(n) === null)
~~~

# The Server's Check of the Key

> A |Sec-WebSocket-Key| header field with a base64-encoded (see Section 4 of [RFC4648]) value that, when decoded, is 16 bytes in length.
> {{Section 4.2.1 of RFC6455}}
{: #R-KEY-VALID gi="blockquote"}

~~~ ts-property
// P-KEY-VALID covers R-KEY-VALID — the padded base64 of some bytes is a valid key exactly when they are 16
forall (n: u8[] /* 0..40 */) => websocketKeyIsValid(base64StdPadEncode(n)) === (n.length === 16)
~~~

~~~ ts-property
// P-KEY-ROUND covers R-CLIENT-KEY, R-KEY-VALID — every key websocketClientKey writes is one websocketKeyIsValid accepts
forall (n: u8[] /* 16..16 */) => websocketKeyIsValid(unwrap(websocketClientKey(n)))
~~~

# The Canonical Spelling {#canonical-key}

websocketKeyIsValid MUST return false for a key whose last character before
the padding has nonzero pad bits, as `AQIDBAUGBwgJCgsMDQ4PEC==` has.
{: #R-KEY-CANONICAL}

Note: a lenient decoder reads that key as 16 bytes, so RFC 6455 Section
4.2.1 does not settle it. nish/net/websocket accepts only the one spelling
base64 gives for 16 bytes; a client that encodes its nonce, as
websocketClientKey does, writes that spelling.

# Out of Scope

This contract tests websocketAcceptKey, websocketClientKey and
websocketKeyIsValid; every other function and class of nish/net/websocket
is declared out of scope below.

Out of scope: WsAcceptKey, a class that writes the accept value into a buffer it reuses, handshake after handshake; its value is the one websocketAcceptKey answers

Out of scope: WsDecoder, a class that reads frames from bytes as they arrive, the framing of RFC 6455 Section 5, not the handshake values

Out of scope: WsHandshake, a class holding what websocketCheckResponse read from the server's response

Out of scope: websocketIsUtf8, whether a window of a buffer is well-formed UTF-8, the text-frame check of RFC 6455 Section 8.1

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

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| ACCEPT-RFC | `websocketAcceptKey("dGhlIHNhbXBsZSBub25jZQ==")` | `"s3pPLMBiTxaQ9kYGzzhZRbK+xOo="` | R-ACCEPT, R-ACCEPT-STRING | {{Section 4.2.2 of RFC6455}} | the RFC's own key gives the accept value it prints |
| ACCEPT-NONCE | `websocketAcceptKey("AQIDBAUGBwgJCgsMDQ4PEA==")` | `"C/0nmHhBztSRGR1CwL6Tf4ZjwpY="` | R-ACCEPT | `python3 -c 'import base64,hashlib; print(base64.b64encode(hashlib.sha1(b"AQIDBAUGBwgJCgsMDQ4PEA==258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest()).decode())'` | the key for the nonce 0x01 … 0x10 |
| ACCEPT-EMPTY | `websocketAcceptKey("")` | `"Kfh9QIsMVZcl6xEPYxPHzW8SZ8w="` | R-ACCEPT | `python3 -c 'import base64,hashlib; print(base64.b64encode(hashlib.sha1(b"258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest()).decode())'` | an empty key hashes the GUID alone |
| CLIENT-SAMPLE | `websocketClientKey("the sample nonce")` | `"dGhlIHNhbXBsZSBub25jZQ=="` | R-CLIENT-KEY | `python3 -c 'import base64; print(base64.b64encode(b"the sample nonce").decode())'` | the nonce of Section 1.3's key |
| CLIENT-NONCE | `websocketClientKey([01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10])` | `"AQIDBAUGBwgJCgsMDQ4PEA=="` | R-CLIENT-KEY | `python3 -c 'import base64; print(base64.b64encode(bytes(range(1, 17))).decode())'` | the nonce 0x01 … 0x10 of Section 4.1 |
| CLIENT-15 | `websocketClientKey([01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f])` | `null` | R-NONCE-LEN | {{wrong-nonce}} | a 15-byte nonce is refused |
| CLIENT-17 | `websocketClientKey([01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11])` | `null` | R-NONCE-LEN | {{wrong-nonce}} | a 17-byte nonce is refused |
| VALID-SAMPLE | `websocketKeyIsValid("dGhlIHNhbXBsZSBub25jZQ==")` | `true` | R-KEY-VALID | `python3 -c 'import base64; print(str(len(base64.b64decode("dGhlIHNhbXBsZSBub25jZQ==", validate=True)) == 16).lower())'` | Section 1.3's key decodes to 16 bytes |
| VALID-PRINTED | `websocketKeyIsValid("AQIDBAUGBwgJCgsMDQ4PEC==")` | `false` | R-KEY-CANONICAL | {{canonical-key}} | Section 4.1's printed key has nonzero pad bits |
| VALID-25 | `websocketKeyIsValid("dGhlIHNhbXBsZSBub25jZQ==A")` | `false` | R-KEY-VALID | `python3 -c 'import base64; k = "dGhlIHNhbXBsZSBub25jZQ==A"; print(str(base64.b64encode(base64.b64decode(k[:24])).decode() == k).lower())'` | a 25-character key is refused, though its first 24 are a valid key |
