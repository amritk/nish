---
title: "nish/net/tls/prf12 — the TLS 1.2 PRF, extended master secret and verify_data"
abbrev: nish/net/tls/prf12
docname: draft-rfc5246-tls12-prf-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-26
author:
  - name: Nish Authors
    org: nish
normative:
  RFC5246:
  RFC7627:
--- abstract

Status: proposed. Module: std/net/tls/prf12.ts (nish/net/tls/prf12). The
pseudorandom function of TLS 1.2 (RFC 5246 Section 5) over HMAC-SHA-256 and
HMAC-SHA-384, and the two values a handshake takes straight from it: the
extended master secret (RFC 7627 Section 4) and the `verify_data` of a
Finished message (RFC 5246 Section 7.4.9).

--- middle

# Introduction

{::boilerplate bcp14-tagged}

Neither RFC prints a test vector. PRF-SHA256 and PRF-SHA384 are the inputs
and outputs published on the IETF TLS working group's mailing list for the
two hashes, which other implementations also test against. Every expected
value that is bytes, theirs included, is what `rfc5246-tls12-prf.ref.py`
prints: a second implementation, over Python's own HMAC, that shares no code
with the module. The rows that expect null come from {{refused-args}}, and the
script has none of those limits.

The PRF does not depend on that script alone: P-PRF-256 and P-PRF-384 write
the RFC's formula out over HMAC, which `rfc4231-hmac-sha2` holds to RFC 4231's
vectors. The properties of the master secret and of `verify_data` compare them
with tls12Prf, so what holds those two apart from the module is the MASTER and
FINISHED rows.

# Interface

~~~ ts-interface
// module: nish/net/tls/prf12
export const tls12Prf = (hashLength: i32, key: Secret<u8[]>, label: string, seed: u8[], length: i32): Secret<u8[]> | null
export const tls12ExtendedMasterSecret = (hashLength: i32, preMaster: Secret<u8[]>, sessionHash: u8[]): Secret<u8[]> | null
export const tls12VerifyData = (hashLength: i32, master: Secret<u8[]>, fromClient: boolean, transcriptHash: u8[]): u8[] | null
// module: nish/crypto/hmac
export const hmacSha256 = (key: u8[], data: u8[]): u8[]
export const hmacSha384 = (key: u8[], data: u8[]): u8[]
~~~

The hash is named by its length in bytes: 32 for SHA-256 and 48 for SHA-384.

Out of scope: tls12KeysInto, which writes the keys and IVs into four caller arrays and answers only whether it did; no vector or property reads four arrays a call wrote, so tests/link/net\_tls12\_prf holds the label, the order of the randoms, the bytes and the split

Out of scope: tls12SuiteHashLength, a table of the hash each cipher suite names, from RFC 5288, 5289 and 7905 and not from these two RFCs; tests/link/net\_tls12\_prf holds each entry

Out of scope: tls12SuiteKeyLength, a table of key lengths from the same RFCs, held by the same test

Out of scope: tls12SuiteIvLength, a table of IV lengths from the same RFCs, held by the same test

# The PRF

> P\_hash(secret, seed) = HMAC\_hash(secret, A(1) + seed) +
>                        HMAC\_hash(secret, A(2) + seed) +
>                        HMAC\_hash(secret, A(3) + seed) + ...
> {{Section 5 of RFC5246}}
{: #R-P-HASH gi="blockquote"}

> A(0) = seed
> A(i) = HMAC\_hash(secret, A(i-1))
> {{Section 5 of RFC5246}}
{: #R-A gi="blockquote"}

> PRF(secret, label, seed) = P\_\<hash>(secret, label + seed)
> {{Section 5 of RFC5246}}
{: #R-PRF gi="blockquote"}

> P\_hash can be iterated as many times as necessary to produce the required quantity of data.
> {{Section 5 of RFC5246}}
{: #R-ITERATE gi="blockquote"}

> The label is an ASCII string.  It should be included in the exact form it is given without a length byte or trailing null character.
> {{Section 5 of RFC5246}}
{: #R-LABEL gi="blockquote"}

~~~ ts-property
// P-PRF-256 covers R-P-HASH, R-A, R-PRF, R-LABEL — under SHA-256, the first two blocks are HMAC over A(1) and A(2), each followed by the label's bytes and the seed
forall (k: u8[] /* 0..80 */, label: string /* 0..30 alpha space */, seed: u8[] /* 0..80 */, n: i32 /* 1..64 */) =>
  unwrap(tls12Prf(32, k, label, seed, n)) === hmacSha256(k, hmacSha256(k, utf8(label).concat(seed)).concat(utf8(label)).concat(seed)).concat(hmacSha256(k, hmacSha256(k, hmacSha256(k, utf8(label).concat(seed))).concat(utf8(label)).concat(seed))).slice(0, n)
~~~

~~~ ts-property
// P-PRF-384 covers R-P-HASH, R-A, R-PRF, R-LABEL — under SHA-384, the first two blocks are HMAC over A(1) and A(2), each followed by the label's bytes and the seed
forall (k: u8[] /* 0..150 */, label: string /* 0..30 alpha space */, seed: u8[] /* 0..80 */, n: i32 /* 1..96 */) =>
  unwrap(tls12Prf(48, k, label, seed, n)) === hmacSha384(k, hmacSha384(k, utf8(label).concat(seed)).concat(utf8(label)).concat(seed)).concat(hmacSha384(k, hmacSha384(k, hmacSha384(k, utf8(label).concat(seed))).concat(utf8(label)).concat(seed))).slice(0, n)
~~~

~~~ ts-property
// P-PREFIX covers R-ITERATE — a shorter output is the start of the longest one, under either hash
// samples: 32
forall (k: u8[] /* 1..48 */, seed: u8[] /* 0..64 */, n: i32 /* 1..1024 */) =>
  unwrap(tls12Prf(32, k, "key expansion", seed, n)) === unwrap(tls12Prf(32, k, "key expansion", seed, 1024)).slice(0, n) &&
  unwrap(tls12Prf(48, k, "key expansion", seed, n)) === unwrap(tls12Prf(48, k, "key expansion", seed, 1024)).slice(0, n)
~~~

# Key Expansion

> key\_block = PRF(SecurityParameters.master\_secret,
>                 "key expansion",
>                 SecurityParameters.server\_random +
>                 SecurityParameters.client\_random);
> {{Section 6.3 of RFC5246}}
{: #R-KEY-BLOCK gi="blockquote"}

Note: The KEY-BLOCK rows hold tls12Prf to this formula, with the label and the server's random first written in the row. They do not call tls12KeysInto, which puts the two together itself: tests/link/net\_tls12\_prf holds that. An AEAD suite has no MAC key, so its block is two write keys and then two write IVs: 40 bytes for AES-128-GCM, 72 for AES-256-GCM and 88 for ChaCha20-Poly1305.

# The Extended Master Secret

> master\_secret = PRF(pre\_master\_secret, "extended master secret",
>                     session\_hash)
>                     [0..47];
> {{Section 4 of RFC7627}}
{: #R-EMS gi="blockquote"}

> The master secret is always exactly 48 bytes in length.
> {{Section 8.1 of RFC5246}}
{: #R-MASTER-48 gi="blockquote"}

~~~ ts-property
// P-EMS-256 covers R-EMS, R-MASTER-48 — under SHA-256, the master secret is the first 48 bytes of the PRF over the session hash
forall (pre: u8[] /* 1..80 */, h: u8[] /* 32..32 */) =>
  unwrap(tls12ExtendedMasterSecret(32, pre, h)) === unwrap(tls12Prf(32, pre, "extended master secret", h, 48))
~~~

~~~ ts-property
// P-EMS-384 covers R-EMS, R-MASTER-48 — under SHA-384, the master secret is the first 48 bytes of the PRF over the session hash
forall (pre: u8[] /* 1..80 */, h: u8[] /* 48..48 */) =>
  unwrap(tls12ExtendedMasterSecret(48, pre, h)) === unwrap(tls12Prf(48, pre, "extended master secret", h, 48))
~~~

# Finished

> For Finished messages sent by the client, the string "client finished".  For Finished messages sent by the server, the string "server finished".
> {{Section 7.4.9 of RFC5246}}
{: #R-FIN-LABEL gi="blockquote"}

> For the PRF defined in Section 5, the Hash MUST be the Hash used as the basis for the PRF.
> {{Section 7.4.9 of RFC5246}}
{: #R-FIN-HASH gi="blockquote"}

> Any cipher suite which does not explicitly specify verify\_data\_length has a verify\_data\_length equal to 12.
> {{Section 7.4.9 of RFC5246}}
{: #R-FIN-LENGTH gi="blockquote"}

~~~ ts-property
// P-FINISHED-256 covers R-FIN-LABEL, R-FIN-HASH, R-FIN-LENGTH — under SHA-256, verify_data is 12 bytes of the PRF under the sender's label
forall (m: u8[] /* 48..48 */, h: u8[] /* 32..32 */) =>
  unwrap(tls12VerifyData(32, m, true, h)) === unwrap(tls12Prf(32, m, "client finished", h, 12)) &&
  unwrap(tls12VerifyData(32, m, false, h)) === unwrap(tls12Prf(32, m, "server finished", h, 12))
~~~

~~~ ts-property
// P-FINISHED-384 covers R-FIN-LABEL, R-FIN-HASH, R-FIN-LENGTH — under SHA-384, verify_data is 12 bytes of the PRF under the sender's label
forall (m: u8[] /* 48..48 */, h: u8[] /* 48..48 */) =>
  unwrap(tls12VerifyData(48, m, true, h)) === unwrap(tls12Prf(48, m, "client finished", h, 12)) &&
  unwrap(tls12VerifyData(48, m, false, h)) === unwrap(tls12Prf(48, m, "server finished", h, 12))
~~~

# Refused Arguments {#refused-args}

tls12Prf MUST return null for a hash length other than 32 and 48, a length below 1 or above 1024, a label or a seed longer than 1024 bytes, or a label holding a character outside ASCII.
{: #R-PRF-NULL}

Note: RFC 5246 bounds none of these but the label's characters. 1024 is nish/net/tls/prf12's own limit, over ten times the 88-byte key block and the 64-byte seed that are the longest its suites ask for.

~~~ ts-property
// P-PRF-HASH covers R-PRF-NULL — a hash length other than 32 and 48 is refused, and those two are taken
// samples: 256
forall (k: u8[] /* 0..48 */, seed: u8[] /* 0..64 */, h: i32 /* -8..72 */) =>
  implies(h !== 32 && h !== 48, tls12Prf(h, k, "test label", seed, 32) === null) &&
  tls12Prf(32, k, "test label", seed, 32) !== null &&
  tls12Prf(48, k, "test label", seed, 32) !== null
~~~

~~~ ts-property
// P-PRF-LENGTH covers R-PRF-NULL — a length outside 1 to 1024 is refused, and one inside gives that many bytes
forall (k: u8[] /* 0..48 */, n: i32 /* -100..1200 */) =>
  implies(n < 1 || n > 1024, tls12Prf(32, k, "test label", [], n) === null) &&
  implies(n >= 1 && n <= 1024, tls12Prf(32, k, "test label", [], n) !== null && unwrap(tls12Prf(32, k, "test label", [], n)).length === n)
~~~

~~~ ts-property
// P-PRF-LABEL-LONG covers R-PRF-NULL — a label longer than 1024 bytes is refused, and one of 1024 is not
forall (k: u8[] /* 0..48 */, label: string /* 1023..1026 alpha */) =>
  implies(label.length > 1024, tls12Prf(32, k, label, [], 32) === null) &&
  implies(label.length <= 1024, tls12Prf(32, k, label, [], 32) !== null)
~~~

~~~ ts-property
// P-PRF-SEED-LONG covers R-PRF-NULL — a seed longer than 1024 bytes is refused, and one of 1024 is not
forall (k: u8[] /* 0..48 */, seed: u8[] /* 1023..1026 */) =>
  implies(seed.length > 1024, tls12Prf(32, k, "test label", seed, 32) === null) &&
  implies(seed.length <= 1024, tls12Prf(32, k, "test label", seed, 32) !== null)
~~~

tls12ExtendedMasterSecret MUST return null for a hash length other than 32 and 48, a session hash shorter or longer than the hash length, or an empty pre-master secret.
{: #R-EMS-NULL}

~~~ ts-property
// P-EMS-HASH covers R-EMS-NULL — a session hash of any length but the hash's own is refused
// samples: 256
forall (pre: u8[] /* 1..48 */, h: u8[] /* 0..64 */) =>
  implies(h.length !== 32, tls12ExtendedMasterSecret(32, pre, h) === null) &&
  implies(h.length !== 48, tls12ExtendedMasterSecret(48, pre, h) === null)
~~~

~~~ ts-property
// P-EMS-HASH-LENGTH covers R-EMS-NULL — a hash length that names no hash is refused, with a session hash of that length
// samples: 256
forall (pre: u8[] /* 1..48 */, h: u8[] /* 0..72 */) =>
  tls12ExtendedMasterSecret(h.length, pre, h) === null
where h.length !== 32 && h.length !== 48
~~~

~~~ ts-property
// P-EMS-EMPTY covers R-EMS-NULL — an empty pre-master secret is refused under either hash
forall (h: u8[] /* 48..48 */) =>
  tls12ExtendedMasterSecret(32, [], h.slice(0, 32)) === null && tls12ExtendedMasterSecret(48, [], h) === null
~~~

tls12VerifyData MUST return null for a hash length other than 32 and 48, a master secret shorter or longer than 48 bytes, or a transcript hash shorter or longer than the hash length.
{: #R-FIN-NULL}

~~~ ts-property
// P-FIN-MASTER covers R-FIN-NULL — a master secret of any length but 48 is refused
// samples: 256
forall (m: u8[] /* 0..64 */, h: u8[] /* 48..48 */) =>
  tls12VerifyData(48, m, true, h) === null && tls12VerifyData(32, m, false, h.slice(0, 32)) === null
where m.length !== 48
~~~

~~~ ts-property
// P-FIN-HASH covers R-FIN-NULL — a transcript hash of any length but the hash's own is refused
// samples: 256
forall (m: u8[] /* 48..48 */, h: u8[] /* 0..64 */) =>
  implies(h.length !== 32, tls12VerifyData(32, m, true, h) === null) &&
  implies(h.length !== 48, tls12VerifyData(48, m, false, h) === null)
~~~

~~~ ts-property
// P-FIN-HASH-LENGTH covers R-FIN-NULL — a hash length that names no hash is refused, with a transcript hash of that length
// samples: 256
forall (m: u8[] /* 48..48 */, h: u8[] /* 0..72 */) =>
  tls12VerifyData(h.length, m, true, h) === null
where h.length !== 32 && h.length !== 48
~~~

# Test Vectors

A string is its UTF-8 bytes. PRF-NONASCII-FIRST passes the label "éab" and
PRF-NONASCII-LAST the label "abé", whose é is the bytes c3 a9.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| PRF-SHA256 | `tls12Prf(32, [9b be 43 6b a9 40 f0 17 b1 76 52 84 9a 71 db 35], "test label", [a0 ba 9f 93 6c da 31 18 27 a6 f7 96 ff d5 19 8c], 100)` | `[e3 f2 29 ba 72 7b e1 7b 8d 12 26 20 55 7c d4 53 c2 aa b2 1d 07 c3 d4 95 32 9b 52 d4 e6 1e db 5a 6b 30 17 91 e9 0d 35 c9 c9 a4 6b 4e 14 ba f9 af 0f a0 22 f7 07 7d ef 17 ab fd 37 97 c0 56 4b ab 4f bc 91 66 6e 9d ef 9b 97 fc e3 4f 79 67 89 ba a4 80 82 d1 22 ee 42 c5 a7 2e 5a 51 10 ff f7 01 87 34 7b 66]` | R-P-HASH, R-A, R-PRF, R-LABEL, R-ITERATE | `python3 -I ../specs/rfc5246-tls12-prf.ref.py prf sha256 9bbe436ba940f017b17652849a71db35 "test label" a0ba9f936cda311827a6f796ffd5198c 100` | the SHA-256 vector published on the IETF TLS list in 2009: four blocks, the last cut to 4 bytes |
| PRF-SHA384 | `tls12Prf(48, [b8 0b 73 3d 6c ee fc dc 71 56 6e a4 8e 55 67 df], "test label", [cd 66 5c f6 a8 44 7d d6 ff 8b 27 55 5e db 74 65], 148)` | `[7b 0c 18 e9 ce d4 10 ed 18 04 f2 cf a3 4a 33 6a 1c 14 df fb 49 00 bb 5f d7 94 21 07 e8 1c 83 cd e9 ca 0f aa 60 be 9f e3 4f 82 b1 23 3c 91 46 a0 e5 34 cb 40 0f ed 27 00 88 4f 9d c2 36 f8 0e dd 8b fa 96 11 44 c9 e8 d7 92 ec a7 22 a7 b3 2f c3 d4 16 d4 73 eb c2 c5 fd 4a bf da d0 5d 91 84 25 9b 5b f8 cd 4d 90 fa 0d 31 e2 de c4 79 e4 f1 a2 60 66 f2 ee a9 a6 92 36 a3 e5 26 55 c9 e9 ae e6 91 c8 f3 a2 68 54 30 8d 5e aa 3b e8 5e 09 90 70 3d 73 e5 6f]` | R-P-HASH, R-A, R-PRF, R-LABEL, R-ITERATE | `python3 -I ../specs/rfc5246-tls12-prf.ref.py prf sha384 b80b733d6ceefcdc71566ea48e5567df "test label" cd665cf6a8447dd6ff8b27555edb7465 148` | the SHA-384 vector published with it: four blocks, the last cut to 4 bytes |
| PRF-80 | `tls12Prf(32, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f], "slithy toves", [40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 58 59 5a 5b 5c 5d 5e 5f], 80)` | `[69 ed d2 7e c7 4c a3 c1 5b df 43 49 3e f1 5e 8c ba c9 8c 40 11 a7 8a cf 5e e2 8f 9e df c4 02 fd 9f e8 69 e6 83 b3 c4 89 cf da 30 c5 19 84 c2 a2 97 2d ab 80 fe d3 b2 6a fc 58 17 5a 10 a7 2d 0c 97 a5 d0 11 62 e5 43 58 b2 2f f7 24 1e f6 12 e6]` | R-P-HASH, R-A, R-PRF, R-LABEL, R-ITERATE | `python3 -I ../specs/rfc5246-tls12-prf.ref.py prf sha256 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f "slithy toves" 404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f 80` | the 80 bytes and the label of Section 5's own examples |
| PRF-NO-SEED | `tls12Prf(32, [01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20], "x", [], 32)` | `[53 9a c6 8b b4 61 ba 10 f9 45 31 df b0 8e bc 9a ca af c0 31 d3 20 7b 9d 5b bd 9c 06 52 e5 f2 04]` | R-P-HASH, R-A, R-PRF, R-LABEL, R-ITERATE | `python3 -I ../specs/rfc5246-tls12-prf.ref.py prf sha256 0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20 x "" 32` | an empty seed, and exactly one block |
| PRF-NO-LABEL | `tls12Prf(48, [01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f 30], "", [40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 58 59 5a 5b 5c 5d 5e 5f 60 61 62 63 64 65 66 67 68 69 6a 6b 6c 6d 6e 6f], 1)` | `[fe]` | R-P-HASH, R-A, R-PRF, R-LABEL, R-ITERATE | `python3 -I ../specs/rfc5246-tls12-prf.ref.py prf sha384 0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f30 "" 404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f606162636465666768696a6b6c6d6e6f 1` | an empty label, and one byte |
| PRF-LABEL-TILDE | `tls12Prf(32, [01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20], "~", [40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 58 59 5a 5b 5c 5d 5e 5f], 33)` | `[de 90 ca 9d e6 5b e2 05 de 0a 01 db 01 a8 32 73 37 ea a4 9c c2 c0 26 cb c3 9a a0 3d d7 53 41 cb a6]` | R-P-HASH, R-A, R-PRF, R-LABEL, R-ITERATE | `python3 -I ../specs/rfc5246-tls12-prf.ref.py prf sha256 0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20 "~" 404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f 33` | a label of ~, the last printable ASCII character, and one byte more than a block |
| MASTER-SHA256 | `tls12ExtendedMasterSecret(32, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f], [40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 58 59 5a 5b 5c 5d 5e 5f])` | `[61 27 21 3a 64 51 c1 77 36 a6 81 d3 c9 4e ec 6a 43 4a 24 e5 5c 9e d0 33 27 64 1a ab b0 28 08 c8 d2 d6 d9 d5 7b b4 da 8a 14 dd 05 c5 69 3d e2 96]` | R-EMS, R-MASTER-48 | `python3 -I ../specs/rfc5246-tls12-prf.ref.py master sha256 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f 404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f` | the extended master secret of a SHA-256 suite |
| MASTER-SHA384 | `tls12ExtendedMasterSecret(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f], [40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 58 59 5a 5b 5c 5d 5e 5f 60 61 62 63 64 65 66 67 68 69 6a 6b 6c 6d 6e 6f])` | `[61 81 e0 cd 93 fa a1 54 fc 22 30 a7 d7 e4 bc 47 92 c9 3d 69 81 fd e1 5f f8 46 52 9b 64 1e 73 00 a6 1d 37 42 68 2d 48 d9 88 6f ff 82 fb cc a6 68]` | R-EMS, R-MASTER-48 | `python3 -I ../specs/rfc5246-tls12-prf.ref.py master sha384 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f 404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f606162636465666768696a6b6c6d6e6f` | the extended master secret of a SHA-384 suite |
| KEY-BLOCK-AES128 | `tls12Prf(32, [61 27 21 3a 64 51 c1 77 36 a6 81 d3 c9 4e ec 6a 43 4a 24 e5 5c 9e d0 33 27 64 1a ab b0 28 08 c8 d2 d6 d9 d5 7b b4 da 8a 14 dd 05 c5 69 3d e2 96], "key expansion", [c0 c1 c2 c3 c4 c5 c6 c7 c8 c9 ca cb cc cd ce cf d0 d1 d2 d3 d4 d5 d6 d7 d8 d9 da db dc dd de df a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 aa ab ac ad ae af b0 b1 b2 b3 b4 b5 b6 b7 b8 b9 ba bb bc bd be bf], 40)` | `[83 3e 16 b9 e2 ec 0e 84 95 df c5 64 16 e5 a1 97 77 28 05 d2 7d 2a 48 3e 62 ba 5a 45 3c c5 98 43 d1 c6 2f 83 fc 83 a5 da]` | R-P-HASH, R-A, R-PRF, R-LABEL, R-ITERATE, R-KEY-BLOCK | `python3 -I ../specs/rfc5246-tls12-prf.ref.py prf sha256 6127213a6451c17736a681d3c94eec6a434a24e55c9ed03327641aabb02808c8d2d6d9d57bb4da8a14dd05c5693de296 "key expansion" c0c1c2c3c4c5c6c7c8c9cacbcccdcecfd0d1d2d3d4d5d6d7d8d9dadbdcdddedfa0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b7b8b9babbbcbdbebf 40` | the key block, two 16-byte keys and two 4-byte IVs |
| KEY-BLOCK-AES256 | `tls12Prf(48, [61 81 e0 cd 93 fa a1 54 fc 22 30 a7 d7 e4 bc 47 92 c9 3d 69 81 fd e1 5f f8 46 52 9b 64 1e 73 00 a6 1d 37 42 68 2d 48 d9 88 6f ff 82 fb cc a6 68], "key expansion", [c0 c1 c2 c3 c4 c5 c6 c7 c8 c9 ca cb cc cd ce cf d0 d1 d2 d3 d4 d5 d6 d7 d8 d9 da db dc dd de df a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 aa ab ac ad ae af b0 b1 b2 b3 b4 b5 b6 b7 b8 b9 ba bb bc bd be bf], 72)` | `[11 0c 42 41 be 1b 85 ee ce 84 80 ea f1 03 62 f1 c2 06 bf 2e e2 0f 19 43 35 a4 e9 e0 42 0c 82 e4 9d 90 e3 20 02 51 42 c9 8a 9a 99 d0 2a 94 83 4f 99 00 5d a8 58 86 17 f1 e0 52 ec ab fb 07 d3 a6 e9 4b e0 42 49 8b 3c 6d]` | R-P-HASH, R-A, R-PRF, R-LABEL, R-ITERATE, R-KEY-BLOCK | `python3 -I ../specs/rfc5246-tls12-prf.ref.py prf sha384 6181e0cd93faa154fc2230a7d7e4bc4792c93d6981fde15ff846529b641e7300a61d3742682d48d9886fff82fbcca668 "key expansion" c0c1c2c3c4c5c6c7c8c9cacbcccdcecfd0d1d2d3d4d5d6d7d8d9dadbdcdddedfa0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b7b8b9babbbcbdbebf 72` | the key block, two 32-byte keys and two 4-byte IVs |
| KEY-BLOCK-CHACHA20 | `tls12Prf(32, [61 27 21 3a 64 51 c1 77 36 a6 81 d3 c9 4e ec 6a 43 4a 24 e5 5c 9e d0 33 27 64 1a ab b0 28 08 c8 d2 d6 d9 d5 7b b4 da 8a 14 dd 05 c5 69 3d e2 96], "key expansion", [c0 c1 c2 c3 c4 c5 c6 c7 c8 c9 ca cb cc cd ce cf d0 d1 d2 d3 d4 d5 d6 d7 d8 d9 da db dc dd de df a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 aa ab ac ad ae af b0 b1 b2 b3 b4 b5 b6 b7 b8 b9 ba bb bc bd be bf], 88)` | `[83 3e 16 b9 e2 ec 0e 84 95 df c5 64 16 e5 a1 97 77 28 05 d2 7d 2a 48 3e 62 ba 5a 45 3c c5 98 43 d1 c6 2f 83 fc 83 a5 da 7d 18 1d 59 70 5b 5c 92 e3 c7 2d 5e 79 5e 90 e9 9d 55 49 67 b4 21 09 1a 6a f5 58 06 56 60 05 c6 67 13 a0 4c c7 b2 e2 fa bd ae 4f 18 23 df ca e0]` | R-P-HASH, R-A, R-PRF, R-LABEL, R-ITERATE, R-KEY-BLOCK | `python3 -I ../specs/rfc5246-tls12-prf.ref.py prf sha256 6127213a6451c17736a681d3c94eec6a434a24e55c9ed03327641aabb02808c8d2d6d9d57bb4da8a14dd05c5693de296 "key expansion" c0c1c2c3c4c5c6c7c8c9cacbcccdcecfd0d1d2d3d4d5d6d7d8d9dadbdcdddedfa0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b7b8b9babbbcbdbebf 88` | the key block, two 32-byte keys and two 12-byte IVs |
| FINISHED-CLIENT-SHA256 | `tls12VerifyData(32, [61 27 21 3a 64 51 c1 77 36 a6 81 d3 c9 4e ec 6a 43 4a 24 e5 5c 9e d0 33 27 64 1a ab b0 28 08 c8 d2 d6 d9 d5 7b b4 da 8a 14 dd 05 c5 69 3d e2 96], true, [80 81 82 83 84 85 86 87 88 89 8a 8b 8c 8d 8e 8f 90 91 92 93 94 95 96 97 98 99 9a 9b 9c 9d 9e 9f])` | `[4d 5c 12 f5 6f 38 9a b9 1f ae f2 1d]` | R-FIN-LABEL, R-FIN-LENGTH, R-FIN-HASH | `python3 -I ../specs/rfc5246-tls12-prf.ref.py finished sha256 6127213a6451c17736a681d3c94eec6a434a24e55c9ed03327641aabb02808c8d2d6d9d57bb4da8a14dd05c5693de296 client 808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9f` | the client's verify_data under SHA-256 |
| FINISHED-SERVER-SHA256 | `tls12VerifyData(32, [61 27 21 3a 64 51 c1 77 36 a6 81 d3 c9 4e ec 6a 43 4a 24 e5 5c 9e d0 33 27 64 1a ab b0 28 08 c8 d2 d6 d9 d5 7b b4 da 8a 14 dd 05 c5 69 3d e2 96], false, [80 81 82 83 84 85 86 87 88 89 8a 8b 8c 8d 8e 8f 90 91 92 93 94 95 96 97 98 99 9a 9b 9c 9d 9e 9f])` | `[87 8c e0 18 73 51 e1 cc 62 2d 79 44]` | R-FIN-LABEL, R-FIN-LENGTH, R-FIN-HASH | `python3 -I ../specs/rfc5246-tls12-prf.ref.py finished sha256 6127213a6451c17736a681d3c94eec6a434a24e55c9ed03327641aabb02808c8d2d6d9d57bb4da8a14dd05c5693de296 server 808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9f` | the server's verify_data under SHA-256 |
| FINISHED-CLIENT-SHA384 | `tls12VerifyData(48, [61 81 e0 cd 93 fa a1 54 fc 22 30 a7 d7 e4 bc 47 92 c9 3d 69 81 fd e1 5f f8 46 52 9b 64 1e 73 00 a6 1d 37 42 68 2d 48 d9 88 6f ff 82 fb cc a6 68], true, [80 81 82 83 84 85 86 87 88 89 8a 8b 8c 8d 8e 8f 90 91 92 93 94 95 96 97 98 99 9a 9b 9c 9d 9e 9f a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 aa ab ac ad ae af])` | `[3c 94 9d c8 e1 2f 87 28 4f f6 50 50]` | R-FIN-LABEL, R-FIN-LENGTH, R-FIN-HASH | `python3 -I ../specs/rfc5246-tls12-prf.ref.py finished sha384 6181e0cd93faa154fc2230a7d7e4bc4792c93d6981fde15ff846529b641e7300a61d3742682d48d9886fff82fbcca668 client 808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9fa0a1a2a3a4a5a6a7a8a9aaabacadaeaf` | the client's verify_data under SHA-384 |
| FINISHED-SERVER-SHA384 | `tls12VerifyData(48, [61 81 e0 cd 93 fa a1 54 fc 22 30 a7 d7 e4 bc 47 92 c9 3d 69 81 fd e1 5f f8 46 52 9b 64 1e 73 00 a6 1d 37 42 68 2d 48 d9 88 6f ff 82 fb cc a6 68], false, [80 81 82 83 84 85 86 87 88 89 8a 8b 8c 8d 8e 8f 90 91 92 93 94 95 96 97 98 99 9a 9b 9c 9d 9e 9f a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 aa ab ac ad ae af])` | `[a3 5d 96 3c 20 41 ac 18 33 f6 30 00]` | R-FIN-LABEL, R-FIN-LENGTH, R-FIN-HASH | `python3 -I ../specs/rfc5246-tls12-prf.ref.py finished sha384 6181e0cd93faa154fc2230a7d7e4bc4792c93d6981fde15ff846529b641e7300a61d3742682d48d9886fff82fbcca668 server 808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9fa0a1a2a3a4a5a6a7a8a9aaabacadaeaf` | the server's verify_data under SHA-384 |
| PRF-NONASCII-FIRST | `tls12Prf(32, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f], "\u00e9ab", [], 32)` | `null` | R-PRF-NULL | {{refused-args}} | a label whose first character is outside ASCII |
| PRF-NONASCII-LAST | `tls12Prf(32, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f], "ab\u00e9", [], 32)` | `null` | R-PRF-NULL | {{refused-args}} | a label whose last character is outside ASCII |
| PRF-LENGTH-0 | `tls12Prf(32, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f], "x", [], 0)` | `null` | R-PRF-NULL | {{refused-args}} | no bytes asked for |
| PRF-LENGTH-NEGATIVE | `tls12Prf(32, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f], "x", [], -1)` | `null` | R-PRF-NULL | {{refused-args}} | a negative length |
| PRF-LENGTH-1025 | `tls12Prf(32, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f], "x", [], 1025)` | `null` | R-PRF-NULL | {{refused-args}} | one byte past the longest output |
| MASTER-NO-PRE-MASTER | `tls12ExtendedMasterSecret(32, [], [40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 58 59 5a 5b 5c 5d 5e 5f])` | `null` | R-EMS-NULL | {{refused-args}} | an empty pre-master secret |
| MASTER-EMPTY-HASH | `tls12ExtendedMasterSecret(0, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f], [])` | `null` | R-EMS-NULL | {{refused-args}} | a hash length of 0, with a session hash of that length |
