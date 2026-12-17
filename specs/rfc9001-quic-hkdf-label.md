---
title: "nish/crypto/hkdf — HKDF-Expand-Label for QUIC's packet protection keys"
abbrev: nish/crypto/hkdf
docname: draft-rfc9001-quic-hkdf-label-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-17
author:
  - name: Nish Authors
    org: nish
normative:
  RFC8446:
  RFC9001:
--- abstract

Status: proposed. Module: std/crypto/hkdf.ts (nish/crypto/hkdf). TLS 1.3's
HKDF-Expand-Label with SHA-256 (RFC 8446 Section 7.1), as QUIC derives its
Initial secrets and its packet protection keys with it (RFC 9001 Sections
5.1 and 5.2). nish/net/quic-packet and nish/net/tls13 call it.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

RFC 9001 Appendix A prints every value HKDF-Expand-Label gives along QUIC's
Initial key schedule: the client's and the server's Initial secrets from the
common `initial_secret` (Appendix A.1), the AEAD key, IV and header
protection key each of those expands to, and, for a ChaCha20-Poly1305
application secret, the key, IV, header protection key and next
generation's secret (Appendix A.5). Each vector below is one of those lines:
the secret it names, the label, the empty context every QUIC use passes
(RFC 9001 Section 5.1), and the length.

HKDF-Extract under the version 1 salt, the step before Appendix A.1, is
RFC 5869's construction, which `rfc5869-hkdf-sha256` holds; RFC 9001 prints
its salt in Section 5.2 and the connection ID in the Appendix A preamble,
apart from the `initial_secret` it gives, so no one section prints a whole
case of it.

# Interface

~~~ ts-interface
// module: nish/crypto/hkdf
export const hkdfExpandLabelSha256 = (prk: u8[], label: string, context: u8[], length: i32): u8[] | null
export const hkdfExpandSha256 = (prk: u8[], info: u8[], length: i32): u8[] | null
~~~

HKDF-Expand is a reference here: `rfc5869-hkdf-sha256` holds it to RFC 5869's
own vectors, and the property below reads HKDF-Expand-Label as RFC 8446
Section 7.1 defines it, HKDF-Expand over the encoded `HkdfLabel`.

Out of scope: hkdfExpandLabelSha384, HKDF-Expand-Label with SHA-384, the hash of an AES-256-GCM suite, whose keys no QUIC example of RFC 9001 prints

# HKDF-Expand-Label

> The key derivation process makes use of the HKDF-Extract and HKDF-Expand functions as defined for HKDF [RFC5869], as well as the functions defined below:
> {{Section 7.1 of RFC8446}}
{: #R-EXPAND-LABEL gi="blockquote"}

> The labels specified in this document are all ASCII strings and do not include a trailing NUL byte.
> {{Section 7.1 of RFC8446}}
{: #R-ASCII gi="blockquote"}

~~~ ts-property
// P-HKDF-LABEL covers R-EXPAND-LABEL, R-ASCII — HKDF-Expand-Label is HKDF-Expand over HkdfLabel: the length as two bytes, "tls13 " and the label with a one-byte length, and the context with a one-byte length
forall (prk: u8[] /* 32..48 */, label: string /* 1..40 alpha space */, ctx: u8[] /* 0..64 */, n: i32 /* 0..255 */) =>
  unwrap(hkdfExpandLabelSha256(prk, label, ctx, n)) === unwrap(hkdfExpandSha256(prk, be32(n).slice(2, 4).concat(be32(6 + label.length).slice(3, 4)).concat(utf8("tls13 " + label)).concat(be32(ctx.length).slice(3, 4)).concat(ctx), n))
~~~

# Refused Arguments {#refused-args}

hkdfExpandLabelSha256 MUST return null for a length below 0 or above 255, an empty label, a label longer than 249 bytes, a context longer than 255 bytes, or a label holding a byte above 0x7F, which a label does when it holds a character outside ASCII.
{: #R-LABEL-NULL}

Note: RFC 8446 bounds the label to 255 bytes with its "tls13 " prefix and the context to 255; the length bound of 255 is nish/crypto/hkdf's own, enough for every QUIC and TLS 1.3 secret, key and IV.

~~~ ts-property
// P-LENGTH-NULL covers R-LABEL-NULL — a length outside 0 to 255 is refused
forall (prk: u8[] /* 32..48 */, label: string /* 1..40 alpha space */, n: i32 /* -300..600 */) =>
  hkdfExpandLabelSha256(prk, label, [], n) === null
where n < 0 || n > 255
~~~

~~~ ts-property
// P-LABEL-LONG covers R-LABEL-NULL — a label longer than 249 bytes is refused, and one of 249 is not
forall (prk: u8[] /* 32..48 */, label: string /* 249..260 alpha */, n: i32 /* 0..64 */) =>
  implies(label.length > 249, hkdfExpandLabelSha256(prk, label, [], n) === null) &&
  implies(label.length === 249, hkdfExpandLabelSha256(prk, label, [], n) !== null)
~~~

~~~ ts-property
// P-CONTEXT-LONG covers R-LABEL-NULL — a context longer than 255 bytes is refused, and one of 255 is not
forall (prk: u8[] /* 32..48 */, ctx: u8[] /* 255..300 */, n: i32 /* 0..64 */) =>
  implies(ctx.length > 255, hkdfExpandLabelSha256(prk, "quic key", ctx, n) === null) &&
  implies(ctx.length === 255, hkdfExpandLabelSha256(prk, "quic key", ctx, n) !== null)
~~~

~~~ ts-property
// P-LABEL-EMPTY covers R-LABEL-NULL — an empty label is refused
forall (prk: u8[] /* 32..48 */, ctx: u8[] /* 0..64 */, n: i32 /* 0..255 */) =>
  hkdfExpandLabelSha256(prk, "", ctx, n) === null
~~~

# Packet Protection Keys

> In TLS 1.3, the HKDF-Expand-Label function described in Section 7.1 of [TLS13] is used with the hash function from the negotiated cipher suite.
> {{Section 5.1 of RFC9001}}
{: #R-KDF gi="blockquote"}

> Note that labels, which are described using strings, are encoded as bytes using ASCII [ASCII] without quotes or any trailing NUL byte.
> {{Section 5.1 of RFC9001}}
{: #R-LABEL-ASCII gi="blockquote"}

> The current encryption level secret and the label "quic key" are input to the KDF to produce the AEAD key; the label "quic iv" is used to derive the Initialization Vector (IV); see Section 5.3.
> {{Section 5.1 of RFC9001}}
{: #R-KEY-IV gi="blockquote"}

> The header protection key uses the "quic hp" label; see Section 5.4.
> {{Section 5.1 of RFC9001}}
{: #R-HP gi="blockquote"}

# Initial Secrets

> The secret used by clients to construct Initial packets uses the PRK and the label "client in" as input to the HKDF-Expand-Label function from TLS [TLS13] to produce a 32-byte secret.
> {{Section 5.2 of RFC9001}}
{: #R-CLIENT-IN gi="blockquote"}

> Packets constructed by the server use the same process with the label "server in".
> {{Section 5.2 of RFC9001}}
{: #R-SERVER-IN gi="blockquote"}

> The HKDF-Expand-Label function defined in TLS 1.3 MUST be used for Initial packets even where the TLS versions offered do not include TLS 1.3.
> {{Section 5.2 of RFC9001}}
{: #R-INITIAL-TLS13 gi="blockquote"}

# Key Update

> This uses the KDF function provided by TLS with a label of "quic ku".
> {{Section 6.1 of RFC9001}}
{: #R-KU gi="blockquote"}

# Test Vectors

A string is its UTF-8 bytes. The rows REFUSE-NONASCII, REFUSE-LEADING and REFUSE-EMPTY pass a label that is refused: "quic kéy", whose é is the bytes c3 a9; "équic", whose first byte is c3; and the empty label. REFUSE-NEGATIVE asks for a length of -1. LONG-CONTEXT asks for the longest output, 255 bytes, over the context 01 02 03; its Source is a command, the `cryptography` package's HKDF-Expand over the HkdfLabel that RFC 8446 Section 7.1 encodes, because no RFC 9001 example prints a context or an output that long.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| A1-CLIENT-IN | `hkdfExpandLabelSha256(initial_secret = 7db5df06e7a69e432496adedb00851923595221596ae2ae9fb8115c1e9ed0a44, "client in", [], 32)` | `client_initial_secret = c00cf151ca5be075ed0ebfb5c80323c42d6b7db67881289af4008f1f6c357aea` | R-EXPAND-LABEL, R-ASCII, R-KDF, R-LABEL-ASCII, R-CLIENT-IN, R-INITIAL-TLS13 | {{Section A.1 of RFC9001}} | RFC 9001 A.1: the client's Initial secret |
| A1-SERVER-IN | `hkdfExpandLabelSha256(initial_secret = 7db5df06e7a69e432496adedb00851923595221596ae2ae9fb8115c1e9ed0a44, "server in", [], 32)` | `server_initial_secret = 3c199828fd139efd216c155ad844cc81fb82fa8d7446fa7d78be803acdda951b` | R-EXPAND-LABEL, R-KDF, R-LABEL-ASCII, R-SERVER-IN, R-INITIAL-TLS13 | {{Section A.1 of RFC9001}} | RFC 9001 A.1: the server's Initial secret |
| A1-CLIENT-KEY | `hkdfExpandLabelSha256(client_initial_secret = c00cf151ca5be075ed0ebfb5c80323c42d6b7db67881289af4008f1f6c357aea, "quic key", [], 16)` | `key = 1f369613dd76d5467730efcbe3b1a22d` | R-EXPAND-LABEL, R-KDF, R-LABEL-ASCII, R-KEY-IV | {{Section A.1 of RFC9001}} | RFC 9001 A.1: the client's Initial AEAD key |
| A1-CLIENT-IV | `hkdfExpandLabelSha256(client_initial_secret = c00cf151ca5be075ed0ebfb5c80323c42d6b7db67881289af4008f1f6c357aea, "quic iv", [], 12)` | `iv = fa044b2f42a3fd3b46fb255c` | R-EXPAND-LABEL, R-KDF, R-LABEL-ASCII, R-KEY-IV | {{Section A.1 of RFC9001}} | RFC 9001 A.1: the client's Initial IV |
| A1-CLIENT-HP | `hkdfExpandLabelSha256(client_initial_secret = c00cf151ca5be075ed0ebfb5c80323c42d6b7db67881289af4008f1f6c357aea, "quic hp", [], 16)` | `hp = 9f50449e04a0e810283a1e9933adedd2` | R-EXPAND-LABEL, R-KDF, R-LABEL-ASCII, R-HP | {{Section A.1 of RFC9001}} | RFC 9001 A.1: the client's Initial header protection key |
| A1-SERVER-KEY | `hkdfExpandLabelSha256(server_initial_secret = 3c199828fd139efd216c155ad844cc81fb82fa8d7446fa7d78be803acdda951b, "quic key", [], 16)` | `key = cf3a5331653c364c88f0f379b6067e37` | R-EXPAND-LABEL, R-KDF, R-LABEL-ASCII, R-KEY-IV | {{Section A.1 of RFC9001}} | RFC 9001 A.1: the server's Initial AEAD key |
| A1-SERVER-IV | `hkdfExpandLabelSha256(server_initial_secret = 3c199828fd139efd216c155ad844cc81fb82fa8d7446fa7d78be803acdda951b, "quic iv", [], 12)` | `iv = 0ac1493ca1905853b0bba03e` | R-EXPAND-LABEL, R-KDF, R-LABEL-ASCII, R-KEY-IV | {{Section A.1 of RFC9001}} | RFC 9001 A.1: the server's Initial IV |
| A1-SERVER-HP | `hkdfExpandLabelSha256(server_initial_secret = 3c199828fd139efd216c155ad844cc81fb82fa8d7446fa7d78be803acdda951b, "quic hp", [], 16)` | `hp = c206b8d9b9f0f37644430b490eeaa314` | R-EXPAND-LABEL, R-KDF, R-LABEL-ASCII, R-HP | {{Section A.1 of RFC9001}} | RFC 9001 A.1: the server's Initial header protection key |
| A5-KEY | `hkdfExpandLabelSha256(secret = 9ac312a7f877468ebe69422748ad00a15443f18203a07d6060f688f30f21632b, "quic key", [], 32)` | `key = c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8` | R-EXPAND-LABEL, R-KDF, R-LABEL-ASCII, R-KEY-IV | {{Section A.5 of RFC9001}} | RFC 9001 A.5: a ChaCha20-Poly1305 AEAD key |
| A5-IV | `hkdfExpandLabelSha256(secret = 9ac312a7f877468ebe69422748ad00a15443f18203a07d6060f688f30f21632b, "quic iv", [], 12)` | `iv = e0459b3474bdd0e44a41c144` | R-EXPAND-LABEL, R-KDF, R-LABEL-ASCII, R-KEY-IV | {{Section A.5 of RFC9001}} | RFC 9001 A.5: a ChaCha20-Poly1305 IV |
| A5-HP | `hkdfExpandLabelSha256(secret = 9ac312a7f877468ebe69422748ad00a15443f18203a07d6060f688f30f21632b, "quic hp", [], 32)` | `hp = 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4` | R-EXPAND-LABEL, R-KDF, R-LABEL-ASCII, R-HP | {{Section A.5 of RFC9001}} | RFC 9001 A.5: a ChaCha20 header protection key |
| A5-KU | `hkdfExpandLabelSha256(secret = 9ac312a7f877468ebe69422748ad00a15443f18203a07d6060f688f30f21632b, "quic ku", [], 32)` | `ku = 1223504755036d556342ee9361d253421a826c9ecdf3c7148684b36b714881f9` | R-EXPAND-LABEL, R-KDF, R-LABEL-ASCII, R-KU | {{Section A.5 of RFC9001}} | RFC 9001 A.5: the next generation's secret after a key update |
| LONG-CONTEXT | `hkdfExpandLabelSha256([9a c3 12 a7 f8 77 46 8e be 69 42 27 48 ad 00 a1 54 43 f1 82 03 a0 7d 60 60 f6 88 f3 0f 21 63 2b], "quic key", [01 02 03], 255)` | `[56 25 cf 8e 89 34 9f 66 11 bb b8 a8 cc f1 90 1c 0f 3b 73 71 71 c5 0e 87 e6 ea 78 bd 0a 92 2e 11 8a 92 83 96 c9 8c 4a b1 8f d5 67 39 cf c6 e9 2f 3a 07 93 5d 2a 40 86 62 58 f5 54 d6 b1 84 b6 5a fc 05 f5 0d 23 04 fa 70 c4 3e 9c 7a 72 6b d2 ef 11 28 8e 84 4a 28 e5 1e e7 22 07 f6 26 74 e3 64 64 86 4e 68 60 f6 f6 5e e2 19 bd d7 95 ff 9f 60 35 0f 55 7f 6e 5e 81 49 2b d9 75 21 50 87 2a 12 c9 84 57 9d e1 fb 46 7b 55 c7 d2 1a 57 b3 18 7d f2 6a 1a ae a4 58 2b bb 9e 60 03 b3 71 9e 1b d7 45 74 b3 45 0f de 9c 88 6e 51 26 5c 82 a4 31 9c 47 53 92 fa 07 d5 21 af 19 3a 76 fb 38 cd 72 c9 03 b7 72 e1 c3 95 9e d7 d8 ca 08 79 b5 53 89 bb 5e 6d d2 9c 13 64 d2 1f bd 42 07 0a a6 42 a5 6f 09 f3 9e 64 a8 69 37 1e bf 93 46 62 25 4b 4d 2b 0d fd 67 c1 32 f7 fd 93 2c d2 82 e3 8a d0 b8]` | R-EXPAND-LABEL, R-ASCII | `python3 -I -c 'from cryptography.hazmat.primitives.kdf.hkdf import HKDFExpand; from cryptography.hazmat.primitives import hashes; print(HKDFExpand(hashes.SHA256(), 255, bytes.fromhex("00ff0e") + b"tls13 quic key" + bytes.fromhex("03010203")).derive(bytes.fromhex("9ac312a7f877468ebe69422748ad00a15443f18203a07d6060f688f30f21632b")).hex())'` | The longest output, 255 bytes, over a three-byte context: HKDF-Expand with SHA-256 over the encoded HkdfLabel |
| REFUSE-NONASCII | `hkdfExpandLabelSha256([9a c3 12 a7 f8 77 46 8e be 69 42 27 48 ad 00 a1 54 43 f1 82 03 a0 7d 60 60 f6 88 f3 0f 21 63 2b], "quic k\u00e9y", [], 32)` | `null` | R-LABEL-NULL | {{refused-args}} | a label holding é, the bytes c3 a9, is refused |
| REFUSE-LEADING | `hkdfExpandLabelSha256([9a c3 12 a7 f8 77 46 8e be 69 42 27 48 ad 00 a1 54 43 f1 82 03 a0 7d 60 60 f6 88 f3 0f 21 63 2b], "\u00e9quic", [], 32)` | `null` | R-LABEL-NULL | {{refused-args}} | a label whose first character is outside ASCII is refused |
| REFUSE-EMPTY | `hkdfExpandLabelSha256([9a c3 12 a7 f8 77 46 8e be 69 42 27 48 ad 00 a1 54 43 f1 82 03 a0 7d 60 60 f6 88 f3 0f 21 63 2b], "", [], 32)` | `null` | R-LABEL-NULL | {{refused-args}} | an empty label is refused |
| REFUSE-NEGATIVE | `hkdfExpandLabelSha256([9a c3 12 a7 f8 77 46 8e be 69 42 27 48 ad 00 a1 54 43 f1 82 03 a0 7d 60 60 f6 88 f3 0f 21 63 2b], "quic key", [], -1)` | `null` | R-LABEL-NULL | {{refused-args}} | a length of -1 is refused |
