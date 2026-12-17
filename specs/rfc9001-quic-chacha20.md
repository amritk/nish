---
title: "nish/crypto/chacha20poly1305 — QUIC packet and header protection with ChaCha20"
abbrev: nish/crypto/chacha20poly1305
docname: draft-rfc9001-quic-chacha20-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-17
author:
  - name: Nish Authors
    org: nish
normative:
  RFC9001:
--- abstract

Status: proposed. Module: std/crypto/chacha20poly1305.ts
(nish/crypto/chacha20poly1305). What RFC 9001 asks of ChaCha20 when QUIC
protects a packet under AEAD_CHACHA20_POLY1305: the AEAD seal of the payload
(Section 5.3) and the header protection mask (Section 5.4.4).
`rfc8439-chacha20-poly1305` holds the ChaCha20 and AEAD functions themselves
to RFC 8439.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

RFC 9001 Appendix A.5 protects a minimal short-header packet with
AEAD_CHACHA20_POLY1305: it prints the key and the nonce, the unprotected
header that is the associated data, the one-byte payload and the
ciphertext; then the sample taken from that ciphertext, the header
protection key and the mask. Each vector below is one of those steps.

# Interface

~~~ ts-interface
// module: nish/crypto/chacha20poly1305
export const chacha20HeaderMask = (hpKey: u8[], sample: u8[]): u8[] | null
export const chacha20Poly1305Seal = (key: u8[], nonce: u8[], aad: u8[], plaintext: u8[]): u8[] | null
export const chacha20 = (key: u8[], counter: u32, nonce: u8[], data: u8[]): u8[] | null
~~~

`chacha20` is a reference here: the property below reads the header mask as
Section 5.4.4 defines it, the raw ChaCha20 function over five zero bytes.

# AEAD Usage

> The associated data, A, for the AEAD is the contents of the QUIC header, starting from the first byte of either the short or long header, up to and including the unprotected packet number.
> {{Section 5.3 of RFC9001}}
{: #R-AAD gi="blockquote"}

> The output ciphertext, C, of the AEAD is transmitted in place of P.
> {{Section 5.3 of RFC9001}}
{: #R-CIPHERTEXT gi="blockquote"}

> These cipher suites have a 16-byte authentication tag and produce an output 16 bytes larger than their input.
> {{Section 5.3 of RFC9001}}
{: #R-TAG gi="blockquote"}

~~~ ts-property
// P-SEAL-LENGTH covers R-TAG — the sealed payload is 16 bytes longer than the plaintext
forall (key: u8[] /* 32..32 */, nonce: u8[] /* 12..12 */, aad: u8[] /* 0..40 */, p: u8[] /* 0..200 */) => unwrap(chacha20Poly1305Seal(key, nonce, aad, p)).length === p.length + 16
~~~

chacha20Poly1305Seal MUST return null for a key other than 32 bytes or a nonce other than 12 bytes.
{: #R-SEAL-SIZES}

~~~ ts-property
// P-SEAL-SIZES covers R-SEAL-SIZES — a key or a nonce of another length seals nothing
forall (key: u8[] /* 0..40 */, nonce: u8[] /* 0..20 */, p: u8[] /* 0..40 */) => chacha20Poly1305Seal(key, nonce, [], p) === null
where key.length !== 32 || nonce.length !== 12
~~~

# ChaCha20-Based Header Protection

> When AEAD_CHACHA20_POLY1305 is in use, header protection uses the raw ChaCha20 function as defined in Section 2.4 of [CHACHA].
> {{Section 5.4.4 of RFC9001}}
{: #R-RAW gi="blockquote"}

> This uses a 256-bit key and 16 bytes sampled from the packet protection output.
> {{Section 5.4.4 of RFC9001}}
{: #R-SIZES gi="blockquote"}

> The first 4 bytes of the sampled ciphertext are the block counter.
> {{Section 5.4.4 of RFC9001}}
{: #R-COUNTER gi="blockquote"}

> A ChaCha20 implementation could take a 32-bit integer in place of a byte sequence, in which case, the byte sequence is interpreted as a little-endian value.
> {{Section 5.4.4 of RFC9001}}
{: #R-COUNTER-LE gi="blockquote"}

> The remaining 12 bytes are used as the nonce.
> {{Section 5.4.4 of RFC9001}}
{: #R-NONCE gi="blockquote"}

> The encryption mask is produced by invoking ChaCha20 to protect 5 zero bytes.
> {{Section 5.4.4 of RFC9001}}
{: #R-MASK gi="blockquote"}

~~~ ts-property
// P-MASK covers R-RAW, R-COUNTER, R-COUNTER-LE, R-NONCE, R-MASK — the mask is ChaCha20 under the hp key, counter the sample's first 4 bytes little-endian, nonce its other 12, over 5 zero bytes
forall (hp: u8[] /* 32..32 */, sample: u8[] /* 16..16 */) => unwrap(chacha20HeaderMask(hp, sample)) === unwrap(chacha20(hp, leU32(sample.slice(0, 4)), sample.slice(4, 16), zeros(5)))
~~~

chacha20HeaderMask MUST return null for a key other than 32 bytes or a sample other than 16 bytes.
{: #R-MASK-SIZES}

~~~ ts-property
// P-MASK-SIZES covers R-SIZES, R-MASK-SIZES — a key or a sample of another length has no mask
forall (hp: u8[] /* 0..40 */, sample: u8[] /* 0..24 */) => chacha20HeaderMask(hp, sample) === null
where hp.length !== 32 || sample.length !== 16
~~~

# Test Vectors

A5-SEAL and A5-MASK are RFC 9001 Appendix A.5's own values: its key and header protection key, the nonce, unprotected header and payload of its PING packet, and the ciphertext and mask it prints. Their Source is a command, the `cryptography` package's ChaCha20-Poly1305 and raw ChaCha20 (whose 16-byte nonce is RFC 7539's 4-byte little-endian counter followed by its 12-byte nonce, as RFC 9001 Section 5.4.4 lays out the sample), because Appendix A.5 prints the nonce, the plaintext and the mask with their labels padded into a column (`nonce              = …`), which vector does not read as a labelled value. SEAL-EMPTY seals an empty payload under A.5's key, nonce and header, so the sealed form is the tag alone.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| A5-SEAL | `chacha20Poly1305Seal([c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 6d 41 7e b0], [42 00 bf f4], [01])` | `[65 5e 5c d5 5c 41 f6 90 80 57 5d 79 99 c2 5a 5b fb]` | R-AAD, R-CIPHERTEXT, R-TAG | `python3 -I -c 'from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305 as C; print(C(bytes.fromhex("c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8")).encrypt(bytes.fromhex("e0459b3474bdd0e46d417eb0"), b"\x01", bytes.fromhex("4200bff4")).hex())'` | RFC 9001 A.5: the PING payload sealed under the header as associated data |
| SEAL-EMPTY | `chacha20Poly1305Seal([c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 6d 41 7e b0], [42 00 bf f4], [])` | `[01 8f f1 94 d1 58 89 12 70 61 70 f4 1c 62 a7 b0]` | R-AAD, R-TAG | `python3 -I -c 'from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305 as C; print(C(bytes.fromhex("c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8")).encrypt(bytes.fromhex("e0459b3474bdd0e46d417eb0"), b"", bytes.fromhex("4200bff4")).hex())'` | An empty payload under A.5's key, nonce and header: the tag alone |
| A5-MASK | `chacha20HeaderMask([25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [5e 5c d5 5c 41 f6 90 80 57 5d 79 99 c2 5a 5b fb])` | `[ae fe fe 7d 03]` | R-RAW, R-SIZES, R-COUNTER, R-COUNTER-LE, R-NONCE, R-MASK | `python3 -I -c 'from cryptography.hazmat.primitives.ciphers import Cipher, algorithms as A; print(Cipher(A.ChaCha20(bytes.fromhex("25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4"), bytes.fromhex("5e5cd55c41f69080575d7999c25a5bfb")), None).encryptor().update(bytes(5)).hex())'` | RFC 9001 A.5: the header protection mask |
