---
title: "nish/net/websocket — the opening handshake's key and accept value, and the close codes"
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
(Section 4.2.1). And the status codes a close frame may carry (Section
7.4).

--- middle

# Introduction

{::boilerplate bcp14-tagged}

The module writes and reads the handshake's HTTP messages too, and frames
messages after it; this profile holds only the four pure functions above.
The properties rebuild the handshake values from nish/crypto/sha1 and nish/crypto/base64url,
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
export const websocketIsSendableCode = (code: i32): boolean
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

# The Close Codes

> 1005 is a reserved value and MUST NOT be set as a status code in a Close control frame by an endpoint.
> {{Section 7.4.1 of RFC6455}}
{: #R-CODE-NO-STATUS gi="blockquote"}

> 1006 is a reserved value and MUST NOT be set as a status code in a Close control frame by an endpoint.
> {{Section 7.4.1 of RFC6455}}
{: #R-CODE-ABNORMAL gi="blockquote"}

> 1015 is a reserved value and MUST NOT be set as a status code in a Close control frame by an endpoint.
> {{Section 7.4.1 of RFC6455}}
{: #R-CODE-TLS gi="blockquote"}

> Status codes in the range 0-999 are not used.
> {{Section 7.4.2 of RFC6455}}
{: #R-CODE-UNUSED gi="blockquote"}

> Status codes in the range 3000-3999 are reserved for use by libraries, frameworks, and applications.
> {{Section 7.4.2 of RFC6455}}
{: #R-CODE-LIBRARY gi="blockquote"}

> Status codes in the range 4000-4999 are reserved for private use and thus can't be registered.
> {{Section 7.4.2 of RFC6455}}
{: #R-CODE-PRIVATE gi="blockquote"}

~~~ ts-property
// P-CODE-LOW covers R-CODE-UNUSED — no code below 1000 may be sent, and no negative one
forall (c: i32 /* -70000..999 */) => websocketIsSendableCode(c) === false
~~~

~~~ ts-property
// P-CODE-OPEN covers R-CODE-SEND, R-CODE-LIBRARY, R-CODE-PRIVATE — every code from 3000 to 4999 may be sent
forall (c: i32 /* 3000..4999 */) => websocketIsSendableCode(c)
~~~

# The Codes That May Be Sent {#sendable-codes}

websocketIsSendableCode MUST return true for 1000 to 1003, 1007 to 1014 and
3000 to 4999.
{: #R-CODE-SEND}

websocketIsSendableCode MUST return false for every other code.
{: #R-CODE-REFUSE}

Note: Section 7.4.1 defines 1000 to 1003 and 1007 to 1011 for the wire and
reserves 1004. IANA's WebSocket Close Code Number Registry has added 1012,
1013 and 1014 since. Section 7.4.2 keeps the rest of 1000 to 2999 for later
specifications, so a code nobody has registered there is refused, and it
names no range above 4999, though the two bytes of a close code hold up to
65535.

~~~ ts-property
// P-CODE-PROTOCOL covers R-CODE-SEND, R-CODE-REFUSE — of the codes from 1000 to 2999, those up to 1014 but for 1004, 1005 and 1006 may be sent
forall (c: i32 /* 1000..2999 */) => websocketIsSendableCode(c) === (c < 1015 && c !== 1004 && c !== 1005 && c !== 1006)
~~~

~~~ ts-property
// P-CODE-HIGH covers R-CODE-REFUSE — no code of 5000 or more may be sent
forall (c: i32 /* 5000..70000 */) => websocketIsSendableCode(c) === false
~~~

# Out of Scope

This contract tests websocketAcceptKey, websocketClientKey,
websocketKeyIsValid and websocketIsSendableCode; every other function and class of nish/net/websocket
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
| CODE-NEGATIVE | `websocketIsSendableCode(-1)` | `false` | R-CODE-REFUSE, R-CODE-UNUSED | {{sendable-codes}} | a negative number is no code |
| CODE-0 | `websocketIsSendableCode(0)` | `false` | R-CODE-REFUSE, R-CODE-UNUSED | {{sendable-codes}} | the first unused code |
| CODE-999 | `websocketIsSendableCode(999)` | `false` | R-CODE-REFUSE, R-CODE-UNUSED | {{sendable-codes}} | the last unused code |
| CODE-1000 | `websocketIsSendableCode(1000)` | `true` | R-CODE-SEND | {{sendable-codes}} | a normal closure |
| CODE-1003 | `websocketIsSendableCode(1003)` | `true` | R-CODE-SEND | {{sendable-codes}} | the last code before the reserved ones |
| CODE-1004 | `websocketIsSendableCode(1004)` | `false` | R-CODE-REFUSE | {{sendable-codes}} | 1004 is reserved with no meaning |
| CODE-1005 | `websocketIsSendableCode(1005)` | `false` | R-CODE-REFUSE, R-CODE-NO-STATUS | {{sendable-codes}} | no status is only reported |
| CODE-1006 | `websocketIsSendableCode(1006)` | `false` | R-CODE-REFUSE, R-CODE-ABNORMAL | {{sendable-codes}} | an abnormal closure is only reported |
| CODE-1007 | `websocketIsSendableCode(1007)` | `true` | R-CODE-SEND | {{sendable-codes}} | the first code after the reserved ones |
| CODE-1014 | `websocketIsSendableCode(1014)` | `true` | R-CODE-SEND | {{sendable-codes}} | the last registered code |
| CODE-1015 | `websocketIsSendableCode(1015)` | `false` | R-CODE-REFUSE, R-CODE-TLS | {{sendable-codes}} | a failed TLS handshake is only reported |
| CODE-1016 | `websocketIsSendableCode(1016)` | `false` | R-CODE-REFUSE | {{sendable-codes}} | the first unregistered code |
| CODE-2999 | `websocketIsSendableCode(2999)` | `false` | R-CODE-REFUSE | {{sendable-codes}} | the last code of the protocol range |
| CODE-3000 | `websocketIsSendableCode(3000)` | `true` | R-CODE-SEND, R-CODE-LIBRARY | {{sendable-codes}} | the first library code |
| CODE-3999 | `websocketIsSendableCode(3999)` | `true` | R-CODE-SEND, R-CODE-LIBRARY | {{sendable-codes}} | the last library code |
| CODE-4000 | `websocketIsSendableCode(4000)` | `true` | R-CODE-SEND, R-CODE-PRIVATE | {{sendable-codes}} | the first private code |
| CODE-4999 | `websocketIsSendableCode(4999)` | `true` | R-CODE-SEND, R-CODE-PRIVATE | {{sendable-codes}} | the last private code |
| CODE-5000 | `websocketIsSendableCode(5000)` | `false` | R-CODE-REFUSE | {{sendable-codes}} | the first code past every range |
| CODE-65535 | `websocketIsSendableCode(65535)` | `false` | R-CODE-REFUSE | {{sendable-codes}} | the largest code two bytes hold |
