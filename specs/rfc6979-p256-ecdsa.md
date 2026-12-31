---
title: "Deterministic ECDSA on P-256 with SHA-256"
abbrev: nish/crypto/p256
docname: draft-rfc6979-p256-ecdsa-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-11-21
keyword:
  - vector-main-RFC6979
author:
  - name: Nish Authors
    org: nish
normative:
  RFC6979:

--- abstract

A profile of RFC 6979 for the ECDSA functions of nish/crypto/p256:
deterministic ECDSA on NIST P-256, with SHA-256 for the message and
HMAC-SHA-256 for the nonce, and the public key computed from the private key.
Every requirement quotes RFC 6979, the main source; every binding sentence of
RFC 6979 (MUST, MUST NOT, SHALL, SHALL NOT, REQUIRED) is tested or excluded
here.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

nish/crypto/p256 signs with ECDSA on P-256 (RFC 6979 Section A.2.5's curve)
and draws the nonce k by RFC 6979 Section 3.2 with HMAC-SHA-256. The private
key x is 32 big-endian octets, taken as a `Secret`; the properties see it as
bytes. The public key U = xG is the 65-octet uncompressed point, 04, then Ux
and Uy as 32 big-endian octets each. A signature is the 64 octets r, then s,
each 32 big-endian octets. `p256Sign` and `p256Verify` take the message's
hash; `p256SignSha256` and `p256VerifySha256` take the message and hash it
with SHA-256. Key generation and signing return `u8[] | null`, null for a
private key outside [1, q-1]; verification returns a boolean.

Out of scope: p256Ecdh, Diffie-Hellman on P-256 (SEC 1 Section 3.3.1), which RFC 6979 does not describe

Out of scope: p256SignSha256Into, the same signature as p256SignSha256 written into a caller's array through a P256SignScratch, held by tests/link/crypto\_p256; its first parameter is the class P256SignScratch, its second a Secret and its third a window, and vector 0.8.1 declares the class, but refuses to emit its test ("p256SignSha256Into: a class argument or result beside a Secret or a window is not emitted yet", amritk/vector#287); its `boolean` result beside the array it writes waits on amritk/vector#290

Out of scope: P256SignScratch, the class of reusable buffers that only p256SignSha256Into takes, itself out of scope here

Out of scope: P256\_SCALAR\_SIZE, an `i32` constant a vector or property cannot call (amritk/vector#291); every property draws a 32-octet private key

Out of scope: P256\_POINT\_SIZE, an `i32` constant a vector or property cannot call (amritk/vector#291); P-PUB-FORM holds the 65-octet public key

Out of scope: P256\_SIGNATURE\_SIZE, an `i32` constant a vector or property cannot call (amritk/vector#291); P-SIG-FORM holds the 64-octet signature

# Interface

~~~ ts-interface
// module: nish/crypto/p256
export const p256PublicKey = (priv: Secret<u8[]>): u8[] | null
export const p256Sign = (priv: Secret<u8[]>, digest: u8[]): u8[] | null
export const p256Verify = (pub: u8[], digest: u8[], sig: u8[]): boolean
export const p256SignSha256 = (priv: Secret<u8[]>, msg: u8[]): u8[] | null
export const p256VerifySha256 = (pub: u8[], msg: u8[], sig: u8[]): boolean
// module: nish/crypto/sha256
export const sha256 = (data: u8[]): u8[]
~~~

# Compatibility

> Produced signatures remain fully compatible with plain DSA and ECDSA.
> {{Section 1 of RFC6979}}
{: #R-COMPAT gi="blockquote"}

# Key Pairs

> The relevant standards prescribe that x shall not be 0; hence, x is an integer in the range [1, q-1].
> {{Section 2.2 of RFC6979}}
{: #R-PRIV-RANGE gi="blockquote"}

> For ECDSA, the public key is the curve point: U = xG
> {{Section 2.2 of RFC6979}}
{: #R-PUB gi="blockquote"}

# Bits and Integers

> if qlen < blen, then the qlen leftmost bits are kept, and subsequent bits are discarded;
> {{Section 2.3.2 of RFC6979}}
{: #R-TRUNCATE gi="blockquote"}

> otherwise, qlen-blen bits (of value zero) are added to the left of the sequence (i.e., before the input bits in the sequence order).
> {{Section 2.3.2 of RFC6979}}
{: #R-EXPAND gi="blockquote"}

> bits2int is used during signature generation and verification in standard DSA and ECDSA to transform a hash value (computed over the input message) into an integer modulo q.
> {{Section 2.3.5 of RFC6979}}
{: #R-BITS2INT gi="blockquote"}

# Signature Generation

> The message is first processed by H, yielding the value H(m), which is a sequence of bits of length hlen.
> {{Section 2.4 of RFC6979}}
{: #R-HASH gi="blockquote"}

> The pair (r, s) is the signature.
> {{Section 2.4 of RFC6979}}
{: #R-SIG-PAIR gi="blockquote"}

# Deterministic ECDSA

> Deterministic (EC)DSA is the process of generating an (EC)DSA signature over an input message m by using the standard (EC)DSA signature generation process (discussed in the previous section), except that the value k, instead of being randomly generated, is obtained through the process described in this section.
> {{Section 3 of RFC6979}}
{: #R-DETERMINISTIC gi="blockquote"}

> Here, we use HMAC with the same hash function H as the one used to process the input message prior to signature generation or verification.
> {{Section 3.1.1 of RFC6979}}
{: #R-HMAC-H gi="blockquote"}

> The entropy of that additional data SHALL be at least n bits, preferably n+64 bits or more, where n is the target security level.
> {{Section 3.6 of RFC6979}}
{: gi="blockquote"}

Untested: a variant nish does not implement: the nonce is drawn from the private key and the digest alone, with no additional secret data

# Sample Code

> The private key * MUST be set before generating the signature itself, but message * data can be input before setting the key.
> {{Section A.3 of RFC6979}}
{: gi="blockquote"}

Untested: a comment in the Java sample code, on the order of calls to its class; nish/crypto/p256 takes the private key and the message in one call

> {@link #setPrivateKey} MUST have * been called.
> {{Section A.3 of RFC6979}}
{: gi="blockquote"}

Untested: a comment on the sample code's sign(); nish/crypto/p256 takes the private key and the message in one call

> {@link #setPrivateKey} MUST * have been called.
> {{Section A.3 of RFC6979}}
{: gi="blockquote"}

Untested: a comment on the sample code's signHash(); nish/crypto/p256 takes the private key and the digest in one call

# Test Vectors

> The two input messages are the UTF-8 encoding of the strings "sample" and "test" (without the quotes), of length 48 and 32 bits, respectively.
> {{Section A.2 of RFC6979}}
{: #R-MESSAGES gi="blockquote"}

# Out of Scope

Section A.2.5 prints ten signatures under one key: the messages "sample"
and "test", each with SHA-1, SHA-224, SHA-256, SHA-384 and SHA-512. Only
the two SHA-256 signatures are signing vectors here. The other eight draw k
with HMAC over the same hash as the message (Section 3.1.1), and nish's nonce
is always HMAC-SHA-256 whatever the digest, so `p256Sign` cannot give them:
no export of nish/crypto/p256 signs with the nonce of SHA-1, SHA-224, SHA-384
or SHA-512. `p256Verify` needs no nonce, so the four over "sample" are
verification vectors, one for each digest length; the four over "test" have
the same lengths and add nothing.

`p256Sign` and `p256Verify` take H(m), which Section A.2.5 does not print.
A computed argument, `p256Sign(x = c9af…, sha256("sample"))`, would cite
the section all the same, but vector 0.8.1 refuses it here ("argument 2 of
p256Sign: sha256 is a reference function; a computed argument calls a
function of the module under test", amritk/vector#306): `sha256` is
nish/crypto/sha256's, and nish/crypto/p256 exports no hash. Those rows
therefore write the digest out and take their source from a command, which
signs or verifies that digest with an independent implementation; the
signatures are the ones Section A.2.5 prints. P-DIGEST holds `p256Sign`
over the SHA-256 digest equal to `p256SignSha256` over the message, for
every key and message.

DSA (Sections A.2.1 and A.2.2) and the other curves (Sections A.2.3,
A.2.4 and A.2.6 to A.2.17) are not implemented.

Three statements of RFC 6979 are not functional and hold no binding
keyword, so they are recorded here, not excluded:

- Section 3.2: the internal values V, K and k are not observable. The two
  SHA-256 vectors fix the signature, and so the nonce, for the printed key.
- Section 3.4: a k that gives r = 0 is unsuitable, and the generation loops.
  Finding a key and message that reach it is as hard as a preimage of the
  hash, so no vector or property can drive it. P-RETRY takes the same loop
  round again for a k above q.
- Section 4: implementations should use defensive measures against side
  channels. Timing is not observable by a functional test; the
  constant-time disassembly check holds the P-256 arithmetic through
  tests/cases/ct\_asm\_p256.ts, recorded in docs/security/crypto-ecc.md.

ECDSA is malleable: when (r, s) verifies, so does (r, q - s). RFC 6979 is
silent on it, so no clause here asks `p256Verify` to refuse the upper s.

# Properties

~~~ ts-property
// P-PUB-FORM covers R-PUB — the public key of any private key is 65 octets and starts with the uncompressed-point octet 04; P-ROUNDTRIP holds the point itself
forall (x: u8[] /* 32..32 */) =>
  { const pub = unwrap(p256PublicKey(x)); return pub.length === 65 && pub.slice(0, 1) === fill(4, 1); }
~~~

~~~ ts-property
// P-PRIV-RANGE covers R-PRIV-RANGE — a private key of 0, of q (as Section A.2.5 prints it) or of 2^256 - 1 is refused, and q - 1 is accepted
forall (d: u8[] /* 0..64 */) =>
  p256PublicKey(zeros(32)) === null && p256PublicKey(fill(255, 32)) === null && p256Sign(zeros(32), d) === null && p256Sign(fill(255, 32), d) === null && p256PublicKey([ff ff ff ff 00 00 00 00 ff ff ff ff ff ff ff ff bc e6 fa ad a7 17 9e 84 f3 b9 ca c2 fc 63 25 51]) === null && p256Sign([ff ff ff ff 00 00 00 00 ff ff ff ff ff ff ff ff bc e6 fa ad a7 17 9e 84 f3 b9 ca c2 fc 63 25 51], d) === null && p256PublicKey([ff ff ff ff 00 00 00 00 ff ff ff ff ff ff ff ff bc e6 fa ad a7 17 9e 84 f3 b9 ca c2 fc 63 25 50]) !== null && p256Sign([ff ff ff ff 00 00 00 00 ff ff ff ff ff ff ff ff bc e6 fa ad a7 17 9e 84 f3 b9 ca c2 fc 63 25 50], d) !== null
~~~

~~~ ts-property
// P-SIG-FORM covers R-SIG-PAIR — a signature is 64 octets, r then s
forall (x: u8[] /* 32..32 */, msg: u8[] /* 0..100 */) =>
  unwrap(p256SignSha256(x, msg)).length === 64
~~~

~~~ ts-property
// P-DIGEST covers R-HASH — signing a message is signing its SHA-256 hash
forall (x: u8[] /* 32..32 */, msg: u8[] /* 0..200 */) =>
  unwrap(p256Sign(x, sha256(msg))) === unwrap(p256SignSha256(x, msg))
~~~

~~~ ts-property
// P-TRUNCATE covers R-TRUNCATE, R-BITS2INT — only the leftmost 256 bits of a longer digest count, to sign and to verify
forall (x: u8[] /* 32..32 */, d: u8[] /* 33..64 */) =>
  { const sig = unwrap(p256Sign(x, d)); return sig === unwrap(p256Sign(x, d.slice(0, 32))) && p256Verify(unwrap(p256PublicKey(x)), d.slice(0, 32), sig) === true; }
~~~

~~~ ts-property
// P-EXPAND covers R-EXPAND, R-BITS2INT — a shorter digest counts as if zero octets were added to its left
forall (x: u8[] /* 32..32 */, d: u8[] /* 0..31 */) =>
  unwrap(p256Sign(x, d)) === unwrap(p256Sign(x, concat(zeros(32 - d.length), d)))
~~~

~~~ ts-property
// P-ROUNDTRIP covers R-COMPAT — a signature verifies under the private key's public key
forall (x: u8[] /* 32..32 */, msg: u8[] /* 0..200 */) =>
  p256VerifySha256(unwrap(p256PublicKey(x)), msg, unwrap(p256SignSha256(x, msg))) === true
~~~

~~~ ts-property
// P-ROUNDTRIP-DIGEST covers R-COMPAT — a signature over a digest verifies under the private key's public key
forall (x: u8[] /* 32..32 */, d: u8[] /* 32..32 */) =>
  p256Verify(unwrap(p256PublicKey(x)), d, unwrap(p256Sign(x, d))) === true
~~~

~~~ ts-property
// P-TAMPER-SIG covers R-COMPAT — flipping any one bit of the signature makes it invalid
forall (x: u8[] /* 32..32 */, msg: u8[] /* 0..100 */, bit: i32 /* 0..511 */) =>
  { const pub = unwrap(p256PublicKey(x)); const sig = unwrap(p256SignSha256(x, msg)); return p256VerifySha256(pub, msg, flipBit(sig, bit)) === false && p256Verify(pub, sha256(msg), flipBit(sig, bit)) === false; }
~~~

~~~ ts-property
// P-TAMPER-MSG covers R-COMPAT — flipping any one bit of the message makes the signature invalid
forall (x: u8[] /* 32..32 */, msg: u8[] /* 1..100 */, bit: i32 /* 0..799 */) =>
  p256VerifySha256(unwrap(p256PublicKey(x)), flipBit(msg, bit), unwrap(p256SignSha256(x, msg))) === false
where bit < 8 * msg.length
~~~

~~~ ts-property
// P-TAMPER-DIGEST covers R-COMPAT — flipping any one bit of the digest makes the signature invalid
forall (x: u8[] /* 32..32 */, d: u8[] /* 32..32 */, bit: i32 /* 0..255 */) =>
  p256Verify(unwrap(p256PublicKey(x)), flipBit(d, bit), unwrap(p256Sign(x, d))) === false
~~~

~~~ ts-property
// P-TAMPER-KEY covers R-COMPAT — a signature does not verify under another private key's public key
forall (x: u8[] /* 32..32 */, y: u8[] /* 32..32 */, msg: u8[] /* 0..100 */) =>
  p256VerifySha256(unwrap(p256PublicKey(y)), msg, unwrap(p256SignSha256(x, msg))) === false
where x !== y
~~~

~~~ ts-property
// P-SIZES covers R-COMPAT — a public key other than 65 octets or a signature other than 64 is invalid
forall (x: u8[] /* 32..32 */, msg: u8[] /* 0..40 */, cut: i32 /* 1..32 */) =>
  { const pub = unwrap(p256PublicKey(x)); const sig = unwrap(p256SignSha256(x, msg)); return p256VerifySha256(pub.slice(0, 65 - cut), msg, sig) === false && p256VerifySha256(pub, msg, sig.slice(0, 64 - cut)) === false && p256VerifySha256(pub, msg, sig.concat(zeros(cut))) === false; }
~~~

~~~ ts-property
// P-RANGE covers R-COMPAT — a signature with r or s of 0 is invalid
forall (x: u8[] /* 32..32 */, msg: u8[] /* 0..40 */) =>
  { const pub = unwrap(p256PublicKey(x)); const sig = unwrap(p256SignSha256(x, msg)); return p256VerifySha256(pub, msg, concat(zeros(32), sig.slice(32, 64))) === false && p256VerifySha256(pub, msg, concat(sig.slice(0, 32), zeros(32))) === false; }
~~~

~~~ ts-property
// P-REDUCE covers R-BITS2INT, R-TRUNCATE — a digest above q signs as its value mod q: 2^256 - 1 as 2^256 - 1 - q
forall (x: u8[] /* 32..32 */) =>
  unwrap(p256Sign(x, fill(255, 32))) === unwrap(p256Sign(x, [00 00 00 00 ff ff ff ff 00 00 00 00 00 00 00 00 43 19 05 52 58 e8 61 7b 0c 46 35 3d 03 9c da ae]))
~~~

~~~ ts-property
// P-EDGE-KEY covers R-COMPAT — two private keys that take the scalar arithmetic to within 2^192 below q, where only a borrow out of limb 6 tells a value from one above q, still sign and verify
forall (d: u8[] /* 32..32 */) =>
  p256Verify(unwrap(p256PublicKey([72 cf a9 e4 37 06 7e 38 19 f7 f9 b5 1e 60 77 25 b6 27 62 dd 8d b7 36 89 3e 8b 4b 35 aa 9b b1 95])), d, unwrap(p256Sign([72 cf a9 e4 37 06 7e 38 19 f7 f9 b5 1e 60 77 25 b6 27 62 dd 8d b7 36 89 3e 8b 4b 35 aa 9b b1 95], d))) === true && p256Verify(unwrap(p256PublicKey([ff ff fe ff 00 00 00 ff ff ff ff ff ff ff ff bc e6 fa ad a7 17 9e 84 f3 b9 ca c2 fc 63 25 51 02])), d, unwrap(p256Sign([ff ff fe ff 00 00 00 ff ff ff ff ff ff ff ff bc e6 fa ad a7 17 9e 84 f3 b9 ca c2 fc 63 25 51 02], d))) === true
~~~

~~~ ts-property
// P-EDGE-CARRY covers R-COMPAT — two valid signatures whose digest and s make the scalar multiply carry past 288 bits, and one whose s makes the inverse carry into its top limb, verify, and each is invalid once a bit of the digest flips
forall (bit: i32 /* 0..255 */) =>
  p256Verify([04 8d 0b 5c fe 67 54 20 7b ac 9b a2 7a d3 ae 33 8a b0 fc 4a ce b9 37 de 59 33 5f 0d 44 05 d4 fb a5 8b 6d 14 21 80 ff 6f 13 f5 09 94 ff 25 a2 d6 25 03 d3 a5 d4 28 8e 4e f8 30 5a 22 17 c1 01 a2 2d], [00 00 00 00 00 00 00 00 00 00 00 00 ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff], [8e 53 3b 6f a0 bf 7b 46 25 bb 30 66 7c 01 fb 60 7e f9 f8 b8 a8 0f ef 5b 30 06 28 70 31 87 b2 a3 5c f1 8f 95 38 28 42 8b 65 67 36 b2 7d 91 61 c5 16 1c 79 b1 01 76 46 0f 3e 3f 61 3f 0d 5f 2f 56]) === true && p256Verify([04 8d 0b 5c fe 67 54 20 7b ac 9b a2 7a d3 ae 33 8a b0 fc 4a ce b9 37 de 59 33 5f 0d 44 05 d4 fb a5 8b 6d 14 21 80 ff 6f 13 f5 09 94 ff 25 a2 d6 25 03 d3 a5 d4 28 8e 4e f8 30 5a 22 17 c1 01 a2 2d], flipBit([00 00 00 00 00 00 00 00 00 00 00 00 ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff], bit), [8e 53 3b 6f a0 bf 7b 46 25 bb 30 66 7c 01 fb 60 7e f9 f8 b8 a8 0f ef 5b 30 06 28 70 31 87 b2 a3 5c f1 8f 95 38 28 42 8b 65 67 36 b2 7d 91 61 c5 16 1c 79 b1 01 76 46 0f 3e 3f 61 3f 0d 5f 2f 56]) === false && p256Verify([04 62 fc e7 8b 34 8a 7e 0c 17 29 f1 8d eb 42 92 8e a4 0a f2 c0 88 ed 1b 86 57 e5 5d f1 8f eb 9d 7c aa 53 98 dd 31 18 69 22 1f e2 82 44 56 14 94 7d bf 81 86 d0 1b 50 30 c8 ef cf d7 e5 b3 e6 00 88], [00 00 00 00 ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff 00 00 00 00 00 00 00 00], [8e 53 3b 6f a0 bf 7b 46 25 bb 30 66 7c 01 fb 60 7e f9 f8 b8 a8 0f ef 5b 30 06 28 70 31 87 b2 a3 5c f1 8f 95 38 28 42 8b 65 67 36 b2 7d 91 61 c5 16 1c 79 b1 01 76 46 0f 3e 3f 61 3f 0d 5f 2f 56]) === true && p256Verify([04 62 fc e7 8b 34 8a 7e 0c 17 29 f1 8d eb 42 92 8e a4 0a f2 c0 88 ed 1b 86 57 e5 5d f1 8f eb 9d 7c aa 53 98 dd 31 18 69 22 1f e2 82 44 56 14 94 7d bf 81 86 d0 1b 50 30 c8 ef cf d7 e5 b3 e6 00 88], flipBit([00 00 00 00 ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff 00 00 00 00 00 00 00 00], bit), [8e 53 3b 6f a0 bf 7b 46 25 bb 30 66 7c 01 fb 60 7e f9 f8 b8 a8 0f ef 5b 30 06 28 70 31 87 b2 a3 5c f1 8f 95 38 28 42 8b 65 67 36 b2 7d 91 61 c5 16 1c 79 b1 01 76 46 0f 3e 3f 61 3f 0d 5f 2f 56]) === false && p256Verify([04 86 98 84 31 29 72 71 f2 56 c8 e0 2f 96 72 4a 32 dd 15 83 ee b5 18 5c ad 4c cd f3 e9 51 e4 72 6e 1b 72 0c 6f 8f 84 ee ac 3c ad 0a 1d 24 a2 08 a4 b0 ac 7c ac 95 9b 10 6a 6b 9c bf 6a 0d 62 42 8b], [af 2b db e1 aa 9b 6e c1 e2 ad e1 d6 94 f4 1f c7 1a 83 1d 02 68 e9 89 15 62 11 3d 8a 62 ad d1 bf], [8e 53 3b 6f a0 bf 7b 46 25 bb 30 66 7c 01 fb 60 7e f9 f8 b8 a8 0f ef 5b 30 06 28 70 31 87 b2 a3 0e 3f 74 2c a5 83 2e 29 e8 7f f6 d4 6f c1 4e 4e 50 b4 a6 ed c5 6e 40 57 3d 50 60 e6 e0 3d c4 21]) === true && p256Verify([04 86 98 84 31 29 72 71 f2 56 c8 e0 2f 96 72 4a 32 dd 15 83 ee b5 18 5c ad 4c cd f3 e9 51 e4 72 6e 1b 72 0c 6f 8f 84 ee ac 3c ad 0a 1d 24 a2 08 a4 b0 ac 7c ac 95 9b 10 6a 6b 9c bf 6a 0d 62 42 8b], flipBit([af 2b db e1 aa 9b 6e c1 e2 ad e1 d6 94 f4 1f c7 1a 83 1d 02 68 e9 89 15 62 11 3d 8a 62 ad d1 bf], bit), [8e 53 3b 6f a0 bf 7b 46 25 bb 30 66 7c 01 fb 60 7e f9 f8 b8 a8 0f ef 5b 30 06 28 70 31 87 b2 a3 0e 3f 74 2c a5 83 2e 29 e8 7f f6 d4 6f c1 4e 4e 50 b4 a6 ed c5 6e 40 57 3d 50 60 e6 e0 3d c4 21]) === false
~~~

~~~ ts-property
// P-EDGE-POINT covers R-COMPAT, R-PUB — a public key whose x is 5 or p - 3 verifies its valid signature, and the first is invalid once its x is written as p + 5
forall (bit: i32 /* 0..255 */) =>
  p256Verify([04 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 05 45 92 43 b9 aa 58 18 06 fe 91 3b ce 99 81 7a de 11 ca 50 3c 64 d9 a3 c5 33 41 5c 08 32 48 fb cc], [92 bc fd 10 bc 24 37 2f f0 bf a9 44 a7 0e 2c 1f fb 51 79 24 fb 75 8a 76 e9 c2 cb c3 70 d9 70 f2], [67 08 95 7e 3a 99 1a 0f 84 3f 86 93 50 47 0a 93 47 7c 12 21 83 9b 1c 0a e5 c6 65 c3 9f 6f 28 cc ea 25 cc 35 bf 3a 71 70 c9 bf ee a7 54 9c 6f 39 62 fc 47 2b eb 2a 67 4e f1 bb 97 c3 13 ae 01 3e]) === true && p256Verify([04 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 05 45 92 43 b9 aa 58 18 06 fe 91 3b ce 99 81 7a de 11 ca 50 3c 64 d9 a3 c5 33 41 5c 08 32 48 fb cc], flipBit([92 bc fd 10 bc 24 37 2f f0 bf a9 44 a7 0e 2c 1f fb 51 79 24 fb 75 8a 76 e9 c2 cb c3 70 d9 70 f2], bit), [67 08 95 7e 3a 99 1a 0f 84 3f 86 93 50 47 0a 93 47 7c 12 21 83 9b 1c 0a e5 c6 65 c3 9f 6f 28 cc ea 25 cc 35 bf 3a 71 70 c9 bf ee a7 54 9c 6f 39 62 fc 47 2b eb 2a 67 4e f1 bb 97 c3 13 ae 01 3e]) === false && p256Verify([04 ff ff ff ff 00 00 00 01 00 00 00 00 00 00 00 00 00 00 00 00 ff ff ff ff ff ff ff ff ff ff ff fc 19 71 9b eb f6 ae a1 3f 25 c9 6d fd 7c 71 f5 22 5d 4c 8f c0 9e b5 a0 ab 9f 39 e9 17 8e 55 c1 21], [63 b7 63 56 12 f9 d6 7d 60 0f 7c 2b a7 40 72 eb 8c f2 b7 72 69 f0 8d c9 01 87 8f c8 87 1a d1 b4], [f2 00 be 44 e7 5d c5 e3 20 15 ad d6 b6 f3 d4 16 77 49 cb 7f 3d 8d 6c 4e 96 d4 e7 33 88 80 67 b6 47 24 ad 77 6a 31 f7 b2 e0 03 18 d5 87 d9 b0 95 75 2b 8a 06 69 ce 6f 42 ca a6 ab b5 80 b2 cb 01]) === true && p256Verify([04 ff ff ff ff 00 00 00 01 00 00 00 00 00 00 00 00 00 00 00 00 ff ff ff ff ff ff ff ff ff ff ff fc 19 71 9b eb f6 ae a1 3f 25 c9 6d fd 7c 71 f5 22 5d 4c 8f c0 9e b5 a0 ab 9f 39 e9 17 8e 55 c1 21], flipBit([63 b7 63 56 12 f9 d6 7d 60 0f 7c 2b a7 40 72 eb 8c f2 b7 72 69 f0 8d c9 01 87 8f c8 87 1a d1 b4], bit), [f2 00 be 44 e7 5d c5 e3 20 15 ad d6 b6 f3 d4 16 77 49 cb 7f 3d 8d 6c 4e 96 d4 e7 33 88 80 67 b6 47 24 ad 77 6a 31 f7 b2 e0 03 18 d5 87 d9 b0 95 75 2b 8a 06 69 ce 6f 42 ca a6 ab b5 80 b2 cb 01]) === false && p256Verify([04 ff ff ff ff 00 00 00 01 00 00 00 00 00 00 00 00 00 00 00 01 00 00 00 00 00 00 00 00 00 00 00 04 45 92 43 b9 aa 58 18 06 fe 91 3b ce 99 81 7a de 11 ca 50 3c 64 d9 a3 c5 33 41 5c 08 32 48 fb cc], [92 bc fd 10 bc 24 37 2f f0 bf a9 44 a7 0e 2c 1f fb 51 79 24 fb 75 8a 76 e9 c2 cb c3 70 d9 70 f2], [67 08 95 7e 3a 99 1a 0f 84 3f 86 93 50 47 0a 93 47 7c 12 21 83 9b 1c 0a e5 c6 65 c3 9f 6f 28 cc ea 25 cc 35 bf 3a 71 70 c9 bf ee a7 54 9c 6f 39 62 fc 47 2b eb 2a 67 4e f1 bb 97 c3 13 ae 01 3e]) === false
~~~

~~~ ts-property
// P-EDGE-LIMB covers R-PRIV-RANGE, R-COMPAT — the private keys 2^0, 2^32, 2^64 and so on to 2^224, each with one nonzero 32-bit word, are in range, so each signs and verifies
forall (d: u8[] /* 32..32 */) =>
  p256Verify(unwrap(p256PublicKey(concat(zeros(31), concat(fill(1, 1), zeros(0))))), d, unwrap(p256Sign(concat(zeros(31), concat(fill(1, 1), zeros(0))), d))) === true && p256Verify(unwrap(p256PublicKey(concat(zeros(27), concat(fill(1, 1), zeros(4))))), d, unwrap(p256Sign(concat(zeros(27), concat(fill(1, 1), zeros(4))), d))) === true && p256Verify(unwrap(p256PublicKey(concat(zeros(23), concat(fill(1, 1), zeros(8))))), d, unwrap(p256Sign(concat(zeros(23), concat(fill(1, 1), zeros(8))), d))) === true && p256Verify(unwrap(p256PublicKey(concat(zeros(19), concat(fill(1, 1), zeros(12))))), d, unwrap(p256Sign(concat(zeros(19), concat(fill(1, 1), zeros(12))), d))) === true && p256Verify(unwrap(p256PublicKey(concat(zeros(15), concat(fill(1, 1), zeros(16))))), d, unwrap(p256Sign(concat(zeros(15), concat(fill(1, 1), zeros(16))), d))) === true && p256Verify(unwrap(p256PublicKey(concat(zeros(11), concat(fill(1, 1), zeros(20))))), d, unwrap(p256Sign(concat(zeros(11), concat(fill(1, 1), zeros(20))), d))) === true && p256Verify(unwrap(p256PublicKey(concat(zeros(7), concat(fill(1, 1), zeros(24))))), d, unwrap(p256Sign(concat(zeros(7), concat(fill(1, 1), zeros(24))), d))) === true && p256Verify(unwrap(p256PublicKey(concat(zeros(3), concat(fill(1, 1), zeros(28))))), d, unwrap(p256Sign(concat(zeros(3), concat(fill(1, 1), zeros(28))), d))) === true
~~~

~~~ ts-property
// P-EDGE-SUM covers R-COMPAT — over a digest of zeros, the signature whose r and s are both the public key's x verifies: the point the verifier computes is the key itself, here one whose y is 1 in Montgomery form; it is invalid once a bit of the digest flips
forall (bit: i32 /* 0..255 */) =>
  p256Verify([04 9c bc c8 ca c3 71 c3 e2 de ba 79 94 e4 43 d6 9d 4b 8d 33 fd e8 29 1f 7e 02 bf 2b 0b c5 56 0b d6 ff ff ff fe 00 00 00 03 ff ff ff fd 00 00 00 02 00 00 00 01 ff ff ff fe 00 00 00 03 00 00 00 00], [00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00], [9c bc c8 ca c3 71 c3 e2 de ba 79 94 e4 43 d6 9d 4b 8d 33 fd e8 29 1f 7e 02 bf 2b 0b c5 56 0b d6 9c bc c8 ca c3 71 c3 e2 de ba 79 94 e4 43 d6 9d 4b 8d 33 fd e8 29 1f 7e 02 bf 2b 0b c5 56 0b d6]) === true && p256Verify([04 9c bc c8 ca c3 71 c3 e2 de ba 79 94 e4 43 d6 9d 4b 8d 33 fd e8 29 1f 7e 02 bf 2b 0b c5 56 0b d6 ff ff ff fe 00 00 00 03 ff ff ff fd 00 00 00 02 00 00 00 01 ff ff ff fe 00 00 00 03 00 00 00 00], flipBit([00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00], bit), [9c bc c8 ca c3 71 c3 e2 de ba 79 94 e4 43 d6 9d 4b 8d 33 fd e8 29 1f 7e 02 bf 2b 0b c5 56 0b d6 9c bc c8 ca c3 71 c3 e2 de ba 79 94 e4 43 d6 9d 4b 8d 33 fd e8 29 1f 7e 02 bf 2b 0b c5 56 0b d6]) === false
~~~

~~~ ts-property
// P-PUB-OCTET covers R-PUB, R-COMPAT — a public key of 65 octets whose first octet is not 04 is invalid
forall (x: u8[] /* 32..32 */, msg: u8[] /* 0..40 */, bit: i32 /* 0..7 */) =>
  p256VerifySha256(flipBit(unwrap(p256PublicKey(x)), bit), msg, unwrap(p256SignSha256(x, msg))) === false
~~~

~~~ ts-property
// P-RANGE-HIGH covers R-COMPAT — a valid signature whose s is 1 is invalid once s is written as q + 1
forall (bit: i32 /* 0..255 */) =>
  p256Verify([04 1a 3b e6 ae 1b 3b ef 61 22 c5 c9 8c 16 ef 99 92 29 49 19 53 02 aa f2 e4 03 7c 3c 5f 4b 52 4a f2 bb 74 2d b2 ca b3 85 3a f4 7c a9 25 6b 01 b6 59 d6 29 7a 5a 9f db 9a 8e 2c 85 43 32 19 41 8d ad], [af 2b db e1 aa 9b 6e c1 e2 ad e1 d6 94 f4 1f c7 1a 83 1d 02 68 e9 89 15 62 11 3d 8a 62 ad d1 bf], [60 fe d4 ba 25 5a 9d 31 c9 61 eb 74 c6 35 6d 68 c0 49 b8 92 3b 61 fa 6c e6 69 62 2e 60 f2 9f b6 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 01]) === true && p256Verify([04 1a 3b e6 ae 1b 3b ef 61 22 c5 c9 8c 16 ef 99 92 29 49 19 53 02 aa f2 e4 03 7c 3c 5f 4b 52 4a f2 bb 74 2d b2 ca b3 85 3a f4 7c a9 25 6b 01 b6 59 d6 29 7a 5a 9f db 9a 8e 2c 85 43 32 19 41 8d ad], flipBit([af 2b db e1 aa 9b 6e c1 e2 ad e1 d6 94 f4 1f c7 1a 83 1d 02 68 e9 89 15 62 11 3d 8a 62 ad d1 bf], bit), [60 fe d4 ba 25 5a 9d 31 c9 61 eb 74 c6 35 6d 68 c0 49 b8 92 3b 61 fa 6c e6 69 62 2e 60 f2 9f b6 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 01]) === false && p256Verify([04 1a 3b e6 ae 1b 3b ef 61 22 c5 c9 8c 16 ef 99 92 29 49 19 53 02 aa f2 e4 03 7c 3c 5f 4b 52 4a f2 bb 74 2d b2 ca b3 85 3a f4 7c a9 25 6b 01 b6 59 d6 29 7a 5a 9f db 9a 8e 2c 85 43 32 19 41 8d ad], [af 2b db e1 aa 9b 6e c1 e2 ad e1 d6 94 f4 1f c7 1a 83 1d 02 68 e9 89 15 62 11 3d 8a 62 ad d1 bf], [60 fe d4 ba 25 5a 9d 31 c9 61 eb 74 c6 35 6d 68 c0 49 b8 92 3b 61 fa 6c e6 69 62 2e 60 f2 9f b6 ff ff ff ff 00 00 00 00 ff ff ff ff ff ff ff ff bc e6 fa ad a7 17 9e 84 f3 b9 ca c2 fc 63 25 52]) === false
~~~

~~~ ts-property
// P-RETRY covers R-DETERMINISTIC, R-HMAC-H — for the A.2.5 key and a digest whose first candidate k is above q, the signature is the one the next candidate gives, and no digest a bit away has it
forall (bit: i32 /* 0..255 */) =>
  unwrap(p256Sign([c9 af a9 d8 45 ba 75 16 6b 5c 21 57 67 b1 d6 93 4e 50 c3 db 36 e8 9b 12 7b 8a 62 2b 12 0f 67 21], [00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 03 ec 33 73 a6 93])) === [63 86 98 f0 1a 6b 94 d2 a0 62 ef fd 1e fd 40 11 9f 1c 2f 91 c9 2e bf 89 f5 ce 49 ea 7b 36 8d ff 14 95 a8 a0 a4 f1 58 f1 f7 ff 6e 52 32 75 4d 0d e1 01 ae 7d e0 06 1c 59 1b 02 da 70 49 11 bc 23] && p256Verify([04 60 fe d4 ba 25 5a 9d 31 c9 61 eb 74 c6 35 6d 68 c0 49 b8 92 3b 61 fa 6c e6 69 62 2e 60 f2 9f b6 79 03 fe 10 08 b8 bc 99 a4 1a e9 e9 56 28 bc 64 f2 f1 b2 0c 2d 7e 9f 51 77 a3 c2 94 d4 46 22 99], [00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 03 ec 33 73 a6 93], [63 86 98 f0 1a 6b 94 d2 a0 62 ef fd 1e fd 40 11 9f 1c 2f 91 c9 2e bf 89 f5 ce 49 ea 7b 36 8d ff 14 95 a8 a0 a4 f1 58 f1 f7 ff 6e 52 32 75 4d 0d e1 01 ae 7d e0 06 1c 59 1b 02 da 70 49 11 bc 23]) === true && p256Verify([04 60 fe d4 ba 25 5a 9d 31 c9 61 eb 74 c6 35 6d 68 c0 49 b8 92 3b 61 fa 6c e6 69 62 2e 60 f2 9f b6 79 03 fe 10 08 b8 bc 99 a4 1a e9 e9 56 28 bc 64 f2 f1 b2 0c 2d 7e 9f 51 77 a3 c2 94 d4 46 22 99], flipBit([00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 03 ec 33 73 a6 93], bit), [63 86 98 f0 1a 6b 94 d2 a0 62 ef fd 1e fd 40 11 9f 1c 2f 91 c9 2e bf 89 f5 ce 49 ea 7b 36 8d ff 14 95 a8 a0 a4 f1 58 f1 f7 ff 6e 52 32 75 4d 0d e1 01 ae 7d e0 06 1c 59 1b 02 da 70 49 11 bc 23]) === false
~~~

# Vectors

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| A.2.5-SHA256-SAMPLE | `p256SignSha256(x = c9afa9d845ba75166b5c215767b1d6934e50c3db36e89b127b8a622b120f6721, "sample")` | `concat(r = efd48b2aacb6a8fd1140dd9cd45e81d69d2c877b56aaf991c34d0ea84eaf3716, s = f7cb1c942d657c41d436c7a1b6e29f65f3e900dbb9aff4064dc4ab2f843acda8)` | R-DETERMINISTIC, R-HMAC-H, R-HASH, R-SIG-PAIR, R-MESSAGES | {{Section A.2.5 of RFC6979}} | RFC 6979 A.2.5: With SHA-256, message = "sample" |
| A.2.5-SHA256-TEST | `p256SignSha256(x = c9afa9d845ba75166b5c215767b1d6934e50c3db36e89b127b8a622b120f6721, "test")` | `concat(r = f1abb023518351cd71d881567b1ea663ed3efcf6c5132b354f28d3b0b7d38367, s = 019f4113742a2b14bd25926b49c649155f267e60d3814b4c0cc84250e46f0083)` | R-DETERMINISTIC, R-HMAC-H, R-HASH, R-SIG-PAIR, R-MESSAGES | {{Section A.2.5 of RFC6979}} | RFC 6979 A.2.5: With SHA-256, message = "test" |
| A.2.5-PUB | `p256PublicKey(x = c9afa9d845ba75166b5c215767b1d6934e50c3db36e89b127b8a622b120f6721)` | `concat([04], Ux = 60fed4ba255a9d31c961eb74c6356d68c049b8923b61fa6ce669622e60f29fb6, Uy = 7903fe1008b8bc99a41ae9e95628bc64f2f1b20c2d7e9f5177a3c294d4462299)` | R-PUB | {{Section A.2.5 of RFC6979}} | RFC 6979 A.2.5: the public key U = xG, uncompressed |
| VERIFY-SHA256-SAMPLE | `p256VerifySha256([04 60 fe d4 ba 25 5a 9d 31 c9 61 eb 74 c6 35 6d 68 c0 49 b8 92 3b 61 fa 6c e6 69 62 2e 60 f2 9f b6 79 03 fe 10 08 b8 bc 99 a4 1a e9 e9 56 28 bc 64 f2 f1 b2 0c 2d 7e 9f 51 77 a3 c2 94 d4 46 22 99], "sample", [ef d4 8b 2a ac b6 a8 fd 11 40 dd 9c d4 5e 81 d6 9d 2c 87 7b 56 aa f9 91 c3 4d 0e a8 4e af 37 16 f7 cb 1c 94 2d 65 7c 41 d4 36 c7 a1 b6 e2 9f 65 f3 e9 00 db b9 af f4 06 4d c4 ab 2f 84 3a cd a8])` | `true` | R-HASH, R-COMPAT, R-SIG-PAIR, R-MESSAGES | `python3 -I -c 'from cryptography.hazmat.primitives.asymmetric import ec, utils as u; from cryptography.hazmat.primitives import hashes as H; s = bytes.fromhex("efd48b2aacb6a8fd1140dd9cd45e81d69d2c877b56aaf991c34d0ea84eaf3716f7cb1c942d657c41d436c7a1b6e29f65f3e900dbb9aff4064dc4ab2f843acda8"); print(str(ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), bytes.fromhex("0460fed4ba255a9d31c961eb74c6356d68c049b8923b61fa6ce669622e60f29fb67903fe1008b8bc99a41ae9e95628bc64f2f1b20c2d7e9f5177a3c294d4462299")).verify(u.encode_dss_signature(int.from_bytes(s[:32]), int.from_bytes(s[32:])), b"sample", ec.ECDSA(H.SHA256())) is None).lower())'` | A.2.5's SHA-256 signature of "sample" verifies under its public key |
| VERIFY-SHA256-TEST | `p256VerifySha256([04 60 fe d4 ba 25 5a 9d 31 c9 61 eb 74 c6 35 6d 68 c0 49 b8 92 3b 61 fa 6c e6 69 62 2e 60 f2 9f b6 79 03 fe 10 08 b8 bc 99 a4 1a e9 e9 56 28 bc 64 f2 f1 b2 0c 2d 7e 9f 51 77 a3 c2 94 d4 46 22 99], "test", [f1 ab b0 23 51 83 51 cd 71 d8 81 56 7b 1e a6 63 ed 3e fc f6 c5 13 2b 35 4f 28 d3 b0 b7 d3 83 67 01 9f 41 13 74 2a 2b 14 bd 25 92 6b 49 c6 49 15 5f 26 7e 60 d3 81 4b 4c 0c c8 42 50 e4 6f 00 83])` | `true` | R-HASH, R-COMPAT, R-SIG-PAIR, R-MESSAGES | `python3 -I -c 'from cryptography.hazmat.primitives.asymmetric import ec, utils as u; from cryptography.hazmat.primitives import hashes as H; s = bytes.fromhex("f1abb023518351cd71d881567b1ea663ed3efcf6c5132b354f28d3b0b7d38367019f4113742a2b14bd25926b49c649155f267e60d3814b4c0cc84250e46f0083"); print(str(ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), bytes.fromhex("0460fed4ba255a9d31c961eb74c6356d68c049b8923b61fa6ce669622e60f29fb67903fe1008b8bc99a41ae9e95628bc64f2f1b20c2d7e9f5177a3c294d4462299")).verify(u.encode_dss_signature(int.from_bytes(s[:32]), int.from_bytes(s[32:])), b"test", ec.ECDSA(H.SHA256())) is None).lower())'` | A.2.5's SHA-256 signature of "test" verifies under its public key |
| DIGEST-SHA256-SAMPLE | `p256Sign([c9 af a9 d8 45 ba 75 16 6b 5c 21 57 67 b1 d6 93 4e 50 c3 db 36 e8 9b 12 7b 8a 62 2b 12 0f 67 21], [af 2b db e1 aa 9b 6e c1 e2 ad e1 d6 94 f4 1f c7 1a 83 1d 02 68 e9 89 15 62 11 3d 8a 62 ad d1 bf])` | `[ef d4 8b 2a ac b6 a8 fd 11 40 dd 9c d4 5e 81 d6 9d 2c 87 7b 56 aa f9 91 c3 4d 0e a8 4e af 37 16 f7 cb 1c 94 2d 65 7c 41 d4 36 c7 a1 b6 e2 9f 65 f3 e9 00 db b9 af f4 06 4d c4 ab 2f 84 3a cd a8]` | R-DETERMINISTIC, R-HMAC-H, R-SIG-PAIR | `python3 -I -c 'from cryptography.hazmat.primitives.asymmetric import ec, utils as u; from cryptography.hazmat.primitives import hashes as H; print("".join("%064x" % i for i in u.decode_dss_signature(ec.derive_private_key(int.from_bytes(bytes.fromhex("c9afa9d845ba75166b5c215767b1d6934e50c3db36e89b127b8a622b120f6721")), ec.SECP256R1()).sign(bytes.fromhex("af2bdbe1aa9b6ec1e2ade1d694f41fc71a831d0268e9891562113d8a62add1bf"), ec.ECDSA(u.Prehashed(H.SHA256()), deterministic_signing=True)))))'` | A.2.5's key signs the SHA-256 digest of "sample" |
| DIGEST-SHA256-TEST | `p256Sign([c9 af a9 d8 45 ba 75 16 6b 5c 21 57 67 b1 d6 93 4e 50 c3 db 36 e8 9b 12 7b 8a 62 2b 12 0f 67 21], [9f 86 d0 81 88 4c 7d 65 9a 2f ea a0 c5 5a d0 15 a3 bf 4f 1b 2b 0b 82 2c d1 5d 6c 15 b0 f0 0a 08])` | `[f1 ab b0 23 51 83 51 cd 71 d8 81 56 7b 1e a6 63 ed 3e fc f6 c5 13 2b 35 4f 28 d3 b0 b7 d3 83 67 01 9f 41 13 74 2a 2b 14 bd 25 92 6b 49 c6 49 15 5f 26 7e 60 d3 81 4b 4c 0c c8 42 50 e4 6f 00 83]` | R-DETERMINISTIC, R-HMAC-H, R-SIG-PAIR | `python3 -I -c 'from cryptography.hazmat.primitives.asymmetric import ec, utils as u; from cryptography.hazmat.primitives import hashes as H; print("".join("%064x" % i for i in u.decode_dss_signature(ec.derive_private_key(int.from_bytes(bytes.fromhex("c9afa9d845ba75166b5c215767b1d6934e50c3db36e89b127b8a622b120f6721")), ec.SECP256R1()).sign(bytes.fromhex("9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"), ec.ECDSA(u.Prehashed(H.SHA256()), deterministic_signing=True)))))'` | A.2.5's key signs the SHA-256 digest of "test" |
| DIGEST-SHA1-VERIFY | `p256Verify([04 60 fe d4 ba 25 5a 9d 31 c9 61 eb 74 c6 35 6d 68 c0 49 b8 92 3b 61 fa 6c e6 69 62 2e 60 f2 9f b6 79 03 fe 10 08 b8 bc 99 a4 1a e9 e9 56 28 bc 64 f2 f1 b2 0c 2d 7e 9f 51 77 a3 c2 94 d4 46 22 99], [81 51 32 5d cd ba e9 e0 ff 95 f9 f9 65 84 32 db ed fd b2 09], [61 34 0c 88 c3 aa eb eb 4f 6d 66 7f 67 2c a9 75 9a 6c ca a9 fa 88 11 31 30 39 ee 4a 35 47 1d 32 6d 7f 14 7d ac 08 94 41 bb 2e 2f e8 f7 a3 fa 26 4b 9c 47 50 98 fd cf 6e 00 d7 c9 96 e1 b8 b7 eb])` | `true` | R-EXPAND, R-BITS2INT, R-COMPAT | `python3 -I -c 'from cryptography.hazmat.primitives.asymmetric import ec, utils as u; from cryptography.hazmat.primitives import hashes as H; s = bytes.fromhex("61340c88c3aaebeb4f6d667f672ca9759a6ccaa9fa8811313039ee4a35471d326d7f147dac089441bb2e2fe8f7a3fa264b9c475098fdcf6e00d7c996e1b8b7eb"); print(str(ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), bytes.fromhex("0460fed4ba255a9d31c961eb74c6356d68c049b8923b61fa6ce669622e60f29fb67903fe1008b8bc99a41ae9e95628bc64f2f1b20c2d7e9f5177a3c294d4462299")).verify(u.encode_dss_signature(int.from_bytes(s[:32]), int.from_bytes(s[32:])), bytes.fromhex("8151325dcdbae9e0ff95f9f9658432dbedfdb209"), ec.ECDSA(u.Prehashed(H.SHA1()))) is None).lower())'` | A.2.5's SHA-1 signature of "sample" verifies over its 20-octet digest |
| DIGEST-SHA224-VERIFY | `p256Verify([04 60 fe d4 ba 25 5a 9d 31 c9 61 eb 74 c6 35 6d 68 c0 49 b8 92 3b 61 fa 6c e6 69 62 2e 60 f2 9f b6 79 03 fe 10 08 b8 bc 99 a4 1a e9 e9 56 28 bc 64 f2 f1 b2 0c 2d 7e 9f 51 77 a3 c2 94 d4 46 22 99], [90 03 e3 74 bc 72 65 50 c2 c2 89 44 7f d0 53 31 60 f8 75 70 93 86 df a3 77 bf d4 1c], [53 b2 ff f5 d1 75 2b 2c 68 9d f2 57 c0 4c 40 a5 87 fa ba bb 3f 6f c2 70 2f 13 43 af 7c a9 aa 3f b9 af b6 4f dc 03 dc 1a 13 1c 7d 23 86 d1 1e 34 9f 07 0a a4 32 a4 ac c9 18 be a9 88 bf 75 c7 4c])` | `true` | R-EXPAND, R-BITS2INT, R-COMPAT | `python3 -I -c 'from cryptography.hazmat.primitives.asymmetric import ec, utils as u; from cryptography.hazmat.primitives import hashes as H; s = bytes.fromhex("53b2fff5d1752b2c689df257c04c40a587fababb3f6fc2702f1343af7ca9aa3fb9afb64fdc03dc1a131c7d2386d11e349f070aa432a4acc918bea988bf75c74c"); print(str(ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), bytes.fromhex("0460fed4ba255a9d31c961eb74c6356d68c049b8923b61fa6ce669622e60f29fb67903fe1008b8bc99a41ae9e95628bc64f2f1b20c2d7e9f5177a3c294d4462299")).verify(u.encode_dss_signature(int.from_bytes(s[:32]), int.from_bytes(s[32:])), bytes.fromhex("9003e374bc726550c2c289447fd0533160f875709386dfa377bfd41c"), ec.ECDSA(u.Prehashed(H.SHA224()))) is None).lower())'` | A.2.5's SHA-224 signature of "sample" verifies over its 28-octet digest |
| DIGEST-SHA256-VERIFY | `p256Verify([04 60 fe d4 ba 25 5a 9d 31 c9 61 eb 74 c6 35 6d 68 c0 49 b8 92 3b 61 fa 6c e6 69 62 2e 60 f2 9f b6 79 03 fe 10 08 b8 bc 99 a4 1a e9 e9 56 28 bc 64 f2 f1 b2 0c 2d 7e 9f 51 77 a3 c2 94 d4 46 22 99], [af 2b db e1 aa 9b 6e c1 e2 ad e1 d6 94 f4 1f c7 1a 83 1d 02 68 e9 89 15 62 11 3d 8a 62 ad d1 bf], [ef d4 8b 2a ac b6 a8 fd 11 40 dd 9c d4 5e 81 d6 9d 2c 87 7b 56 aa f9 91 c3 4d 0e a8 4e af 37 16 f7 cb 1c 94 2d 65 7c 41 d4 36 c7 a1 b6 e2 9f 65 f3 e9 00 db b9 af f4 06 4d c4 ab 2f 84 3a cd a8])` | `true` | R-BITS2INT, R-COMPAT | `python3 -I -c 'from cryptography.hazmat.primitives.asymmetric import ec, utils as u; from cryptography.hazmat.primitives import hashes as H; s = bytes.fromhex("efd48b2aacb6a8fd1140dd9cd45e81d69d2c877b56aaf991c34d0ea84eaf3716f7cb1c942d657c41d436c7a1b6e29f65f3e900dbb9aff4064dc4ab2f843acda8"); print(str(ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), bytes.fromhex("0460fed4ba255a9d31c961eb74c6356d68c049b8923b61fa6ce669622e60f29fb67903fe1008b8bc99a41ae9e95628bc64f2f1b20c2d7e9f5177a3c294d4462299")).verify(u.encode_dss_signature(int.from_bytes(s[:32]), int.from_bytes(s[32:])), bytes.fromhex("af2bdbe1aa9b6ec1e2ade1d694f41fc71a831d0268e9891562113d8a62add1bf"), ec.ECDSA(u.Prehashed(H.SHA256()))) is None).lower())'` | A.2.5's SHA-256 signature of "sample" verifies over its 32-octet digest |
| DIGEST-SHA384-VERIFY | `p256Verify([04 60 fe d4 ba 25 5a 9d 31 c9 61 eb 74 c6 35 6d 68 c0 49 b8 92 3b 61 fa 6c e6 69 62 2e 60 f2 9f b6 79 03 fe 10 08 b8 bc 99 a4 1a e9 e9 56 28 bc 64 f2 f1 b2 0c 2d 7e 9f 51 77 a3 c2 94 d4 46 22 99], [9a 90 83 50 5b c9 22 76 ae c4 be 31 26 96 ef 7b f3 bf 60 3f 4b bd 38 11 96 a0 29 f3 40 58 53 12 31 3b ca 4a 9b 5b 89 0e fe e4 2c 77 b1 ee 25 fe], [0e af ea 03 9b 20 e9 b4 23 09 fb 1d 89 e2 13 05 7c bf 97 3d c0 cf c8 f1 29 ed dd c8 00 ef 77 19 48 61 f0 49 1e 69 98 b9 45 51 93 e3 4e 7b 0d 28 4d dd 71 49 a7 4b 95 b9 26 1f 13 ab de 94 09 54])` | `true` | R-TRUNCATE, R-BITS2INT, R-COMPAT | `python3 -I -c 'from cryptography.hazmat.primitives.asymmetric import ec, utils as u; from cryptography.hazmat.primitives import hashes as H; s = bytes.fromhex("0eafea039b20e9b42309fb1d89e213057cbf973dc0cfc8f129edddc800ef77194861f0491e6998b9455193e34e7b0d284ddd7149a74b95b9261f13abde940954"); print(str(ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), bytes.fromhex("0460fed4ba255a9d31c961eb74c6356d68c049b8923b61fa6ce669622e60f29fb67903fe1008b8bc99a41ae9e95628bc64f2f1b20c2d7e9f5177a3c294d4462299")).verify(u.encode_dss_signature(int.from_bytes(s[:32]), int.from_bytes(s[32:])), bytes.fromhex("9a9083505bc92276aec4be312696ef7bf3bf603f4bbd381196a029f340585312313bca4a9b5b890efee42c77b1ee25fe"), ec.ECDSA(u.Prehashed(H.SHA384()))) is None).lower())'` | A.2.5's SHA-384 signature of "sample" verifies over its 48-octet digest |
| DIGEST-SHA512-VERIFY | `p256Verify([04 60 fe d4 ba 25 5a 9d 31 c9 61 eb 74 c6 35 6d 68 c0 49 b8 92 3b 61 fa 6c e6 69 62 2e 60 f2 9f b6 79 03 fe 10 08 b8 bc 99 a4 1a e9 e9 56 28 bc 64 f2 f1 b2 0c 2d 7e 9f 51 77 a3 c2 94 d4 46 22 99], [39 a5 e0 4a af f7 45 5d 98 50 c6 05 36 4f 51 4c 11 32 4c e6 40 16 96 0d 23 d5 dc 57 d3 ff d8 f4 9a 73 94 68 ab 80 49 bf 18 ee f8 20 cd b1 ad 6c 90 15 f8 38 55 6b c7 fa d4 13 8b 23 fd f9 86 c7], [84 96 a6 0b 5e 9b 47 c8 25 48 88 27 e0 49 5b 0e 3f a1 09 ec 45 68 fd 3f 8d 10 97 67 8e b9 7f 00 23 62 ab 1a db e2 b8 ad f9 cb 9e da b7 40 ea 60 49 c0 28 11 4f 24 60 f9 65 54 f6 1f ae 33 02 fe])` | `true` | R-TRUNCATE, R-BITS2INT, R-COMPAT | `python3 -I -c 'from cryptography.hazmat.primitives.asymmetric import ec, utils as u; from cryptography.hazmat.primitives import hashes as H; s = bytes.fromhex("8496a60b5e9b47c825488827e0495b0e3fa109ec4568fd3f8d1097678eb97f002362ab1adbe2b8adf9cb9edab740ea6049c028114f2460f96554f61fae3302fe"); print(str(ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), bytes.fromhex("0460fed4ba255a9d31c961eb74c6356d68c049b8923b61fa6ce669622e60f29fb67903fe1008b8bc99a41ae9e95628bc64f2f1b20c2d7e9f5177a3c294d4462299")).verify(u.encode_dss_signature(int.from_bytes(s[:32]), int.from_bytes(s[32:])), bytes.fromhex("39a5e04aaff7455d9850c605364f514c11324ce64016960d23d5dc57d3ffd8f49a739468ab8049bf18eef820cdb1ad6c9015f838556bc7fad4138b23fdf986c7"), ec.ECDSA(u.Prehashed(H.SHA512()))) is None).lower())'` | A.2.5's SHA-512 signature of "sample" verifies over its 64-octet digest |

Format: A.2.5-PUB expect.concat[0] is 04, SEC 1 Section 2.3.3 puts 04 before an uncompressed point
