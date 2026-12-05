---
title: "SHA-3 and SHAKE"
abbrev: nish/crypto/sha3
docname: draft-fips202-sha3-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-05
author:
  - name: Nish Authors
    org: nish
--- abstract

Status: proposed. Module: std/crypto/sha3.ts (nish/crypto/sha3). The SHA-3
hash functions SHA3-256 and SHA3-512 and the extendable-output functions
SHAKE128 and SHAKE256 of NIST FIPS 202, over Keccak-f[1600].

--- middle

# Introduction

{::boilerplate bcp14-tagged}

The post-quantum schemes nish is adding, ML-KEM (FIPS 203) and ML-DSA
(FIPS 204), are built on SHA3-256, SHA3-512, SHAKE128 and SHAKE256. This
spec states what nish/crypto/sha3 gives for each.

FIPS 202 is a NIST standard, not an RFC, so this spec has no main source
and states its requirements in its own words, with the FIPS 202 section
each restates. Each vector takes its expected value from Python's hashlib
(OpenSSL's SHA-3), as a command `spec check --run-sources` runs. The
messages sit on each side of every rate boundary, where the padding's
domain bits and final bit share a byte or spill into a block of their own.
Rows chosen from NIST's CAVP files (SHA3\_256ShortMsg, LongMsg and Monte,
SHA3\_512ShortMsg and LongMsg, and the SHAKE ShortMsg and VariableOut files)
are run by nish's own tests (tests/link/crypto\_sha3), on each side of
each rate boundary, as the files are too many rows for this table.

Out of scope: Shake128, the streaming form of shake128; a vector row and a property here call only functions, so the class's absorb, squeezeInto and reset are left to nish's own tests (tests/link/crypto\_sha3), which hold a squeeze split across calls to the one-shot output

Out of scope: Shake256, the streaming form of shake256, left to nish's own tests for the same reason

Out of scope: SHA3\_256\_SIZE, a constant, not a function; P-LEN-256 tests the digest length it names

Out of scope: SHA3\_512\_SIZE, a constant, not a function; P-LEN-512 tests the digest length it names

# Interface

~~~ ts-interface
// module: nish/crypto/sha3
export const sha3_256 = (message: u8[]): u8[]
export const sha3_512 = (message: u8[]): u8[]
export const shake128 = (message: u8[], length: i32): u8[]
export const shake256 = (message: u8[], length: i32): u8[]
~~~

# The Functions

sha3\_256 MUST return the 32-byte SHA3-256 digest of its message, Keccak[512] over the message followed by the domain bits 01, cut to 256 bits (FIPS 202 Section 6.1).
{: #R-SHA3-256}

sha3\_512 MUST return the 64-byte SHA3-512 digest of its message, Keccak[1024] over the message followed by the domain bits 01, cut to 512 bits (FIPS 202 Section 6.1).
{: #R-SHA3-512}

shake128 MUST return the first length bytes of SHAKE128 of its message, Keccak[256] over the message followed by the domain bits 1111 (FIPS 202 Section 6.2).
{: #R-SHAKE128}

shake256 MUST return the first length bytes of SHAKE256 of its message, Keccak[512] over the message followed by the domain bits 1111 (FIPS 202 Section 6.2).
{: #R-SHAKE256}

Each function MUST pad with pad10\*1 after the domain bits, so a message one byte short of a whole block ends in a single padding byte that holds both the domain bits and the final 1 bit (FIPS 202 Sections 5.1 and B.2).
{: #R-PAD}

# Output Length {#shake-length}

shake128 and shake256 MUST return exactly length bytes for a length of zero or more, and an empty array for a negative length.
{: #R-SHAKE-LEN}

An output longer than the rate (168 bytes for SHAKE128, 136 for SHAKE256) MUST continue with further permutations of the same state, so that a shorter output is a prefix of a longer one (FIPS 202 Section 4, Algorithm 8, steps 7 to 10).
{: #R-SHAKE-RATE}

# Properties

~~~ ts-property
// P-LEN-256 covers R-SHA3-256 — sha3_256 gives 32 bytes for any message
forall (m: u8[] /* 0..300 */) => sha3_256(m).length === 32
~~~

~~~ ts-property
// P-LEN-512 covers R-SHA3-512 — sha3_512 gives 64 bytes for any message
forall (m: u8[] /* 0..300 */) => sha3_512(m).length === 64
~~~

~~~ ts-property
// P-CHUNK-256 covers R-SHA3-256, R-PAD — the digest depends on every byte: appending one byte changes it
forall (m: u8[] /* 0..300 */, b: u8[] /* 1..1 */) => sha3_256(m) !== sha3_256(m.concat(b))
~~~

~~~ ts-property
// P-CHUNK-512 covers R-SHA3-512, R-PAD — the digest depends on every byte: appending one byte changes it
forall (m: u8[] /* 0..300 */, b: u8[] /* 1..1 */) => sha3_512(m) !== sha3_512(m.concat(b))
~~~

~~~ ts-property
// P-SHAKE128-LEN covers R-SHAKE-LEN — shake128 gives exactly the bytes asked for
forall (m: u8[] /* 0..200 */, n: i32 /* 0..600 */) => shake128(m, n).length === n
~~~

~~~ ts-property
// P-SHAKE256-LEN covers R-SHAKE-LEN — shake256 gives exactly the bytes asked for
forall (m: u8[] /* 0..200 */, n: i32 /* 0..600 */) => shake256(m, n).length === n
~~~

~~~ ts-property
// P-SHAKE128-PREFIX covers R-SHAKE-RATE, R-SHAKE128 — a shorter output is a prefix of a longer one
forall (m: u8[] /* 0..200 */, n: i32 /* 0..400 */, k: i32 /* 0..400 */) => shake128(m, n + k).slice(0, n) === shake128(m, n)
~~~

~~~ ts-property
// P-SHAKE256-PREFIX covers R-SHAKE-RATE, R-SHAKE256 — a shorter output is a prefix of a longer one
forall (m: u8[] /* 0..200 */, n: i32 /* 0..400 */, k: i32 /* 0..400 */) => shake256(m, n + k).slice(0, n) === shake256(m, n)
~~~

# Security Considerations

The hashes take no secret key, but ML-KEM and ML-DSA pass secret seeds
through them.

The permutation and the absorbing and squeezing of bytes MUST NOT branch on, or index memory by, the value of a message byte, so that their running time depends only on the message's length and the output's.
{: #R-CT}

Untested: How the code runs, not what it returns: no functional test observes a branch, an address or a running time. The module's code is read for it in its security record, docs/security/crypto-sha3.md.

# Test Vectors

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| SHA3-256-0 | `sha3_256([])` | `[a7 ff c6 f8 bf 1e d7 66 51 c1 47 56 a0 61 d6 62 f5 80 ff 4d e4 3b 49 fa 82 d8 0a 4b 80 f8 43 4a]` | R-SHA3-256, R-PAD | `python3 -c 'import hashlib; print(hashlib.sha3_256(b"").hexdigest())'` | the empty message, one padded block |
| SHA3-256-ABC | `sha3_256("abc")` | `[3a 98 5d a7 4f e2 25 b2 04 5c 17 2d 6b d3 90 bd 85 5f 08 6e 3e 9d 52 5b 46 bf e2 45 11 43 15 32]` | R-SHA3-256, R-PAD | `python3 -c 'import hashlib; print(hashlib.sha3_256(b"abc").hexdigest())'` | "abc", one block |
| SHA3-256-135 | `sha3_256([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3])` | `[d5 19 27 26 5c a4 bf 0c c8 b4 45 33 87 70 09 18 c0 3f 88 94 e3 95 ad 43 7d 45 73 f3 be 4d 2c 34]` | R-SHA3-256, R-PAD | `python3 -c 'import hashlib; print(hashlib.sha3_256(bytes.fromhex("a3"*135)).hexdigest())'` | 135 bytes: the domain bits and the final bit share the block's last byte |
| SHA3-256-136 | `sha3_256([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3])` | `[0a df 6b fb 35 9a e4 00 19 b6 7d 8c 49 c3 61 57 4b 70 24 2a 6b 75 2d e6 f9 e0 d4 26 ca 17 7f 7a]` | R-SHA3-256, R-PAD | `python3 -c 'import hashlib; print(hashlib.sha3_256(bytes.fromhex("a3"*136)).hexdigest())'` | 136 bytes, one whole block of rate 136, padded into a second |
| SHA3-256-137 | `sha3_256([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3])` | `[e2 fa 06 ea a2 2f e6 01 06 af 67 d5 f6 ea 09 3f e5 8f 07 d2 dc fb 06 d5 10 57 95 3f 11 48 49 a7]` | R-SHA3-256, R-PAD | `python3 -c 'import hashlib; print(hashlib.sha3_256(bytes.fromhex("a3"*137)).hexdigest())'` | 137 bytes, one byte into the second block |
| SHA3-256-200 | `sha3_256([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3])` | `[79 f3 8a de c5 c2 03 07 a9 8e f7 6e 83 24 af bf d4 6c fd 81 b2 2e 39 73 c6 5f a1 bd 9d e3 17 87]` | R-SHA3-256, R-PAD | `python3 -c 'import hashlib; print(hashlib.sha3_256(bytes.fromhex("a3"*200)).hexdigest())'` | 200 bytes of a3, the 1600-bit message of NIST's SHA-3 examples |
| SHA3-512-0 | `sha3_512([])` | `[a6 9f 73 cc a2 3a 9a c5 c8 b5 67 dc 18 5a 75 6e 97 c9 82 16 4f e2 58 59 e0 d1 dc c1 47 5c 80 a6 15 b2 12 3a f1 f5 f9 4c 11 e3 e9 40 2c 3a c5 58 f5 00 19 9d 95 b6 d3 e3 01 75 85 86 28 1d cd 26]` | R-SHA3-512, R-PAD | `python3 -c 'import hashlib; print(hashlib.sha3_512(b"").hexdigest())'` | the empty message, one padded block |
| SHA3-512-ABC | `sha3_512("abc")` | `[b7 51 85 0b 1a 57 16 8a 56 93 cd 92 4b 6b 09 6e 08 f6 21 82 74 44 f7 0d 88 4f 5d 02 40 d2 71 2e 10 e1 16 e9 19 2a f3 c9 1a 7e c5 76 47 e3 93 40 57 34 0b 4c f4 08 d5 a5 65 92 f8 27 4e ec 53 f0]` | R-SHA3-512, R-PAD | `python3 -c 'import hashlib; print(hashlib.sha3_512(b"abc").hexdigest())'` | "abc", one block |
| SHA3-512-71 | `sha3_512([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3])` | `[31 79 c8 5b 18 c7 90 51 8b 1d db 02 e6 95 3b 01 b2 d0 1f f7 24 09 b1 ce 0b 38 82 8c 71 0a b7 c0 bd 98 f0 a5 c5 86 16 92 c3 95 4d 8c e4 fb 02 da 42 56 0b e1 29 c4 dd 5b 3e ad cb 02 90 86 76 e0]` | R-SHA3-512, R-PAD | `python3 -c 'import hashlib; print(hashlib.sha3_512(bytes.fromhex("a3"*71)).hexdigest())'` | 71 bytes: the domain bits and the final bit share the block's last byte |
| SHA3-512-72 | `sha3_512([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3])` | `[d2 4c e7 5b 87 c7 be 36 e3 fe db aa 28 5f 56 3d 3e fc c1 36 63 f5 eb 2f dd 0c 60 03 3d ab 04 e8 94 d3 43 b3 97 1b c0 c9 ba 30 e0 dd e1 81 06 cb aa a9 55 c8 c3 c0 bf 1e c3 49 0a af ca e1 57 88]` | R-SHA3-512, R-PAD | `python3 -c 'import hashlib; print(hashlib.sha3_512(bytes.fromhex("a3"*72)).hexdigest())'` | 72 bytes, one whole block of rate 72, padded into a second |
| SHA3-512-73 | `sha3_512([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3])` | `[b5 d2 e4 26 3c 9e e9 c6 69 93 a2 9d b8 8c 04 a4 79 df 53 ad 69 fb 67 42 df fb 07 89 a1 4e 35 fe 46 bc 0f 3a 8b ac 7a 2b 83 33 5b 9b 4e bb 05 b0 7f ce 29 60 a7 90 e6 28 a1 dd e0 8e b6 bb 22 e0]` | R-SHA3-512, R-PAD | `python3 -c 'import hashlib; print(hashlib.sha3_512(bytes.fromhex("a3"*73)).hexdigest())'` | 73 bytes, one byte into the second block |
| SHA3-512-200 | `sha3_512([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3])` | `[e7 6d fa d2 20 84 a8 b1 46 7f cf 2f fa 58 36 1b ec 76 28 ed f5 f3 fd c0 e4 80 5d c4 8c ae ec a8 1b 7c 13 c3 0a df 52 a3 65 95 84 73 9a 2d f4 6b e5 89 c5 1c a1 a4 a8 41 6d f6 54 5a 1c e8 ba 00]` | R-SHA3-512, R-PAD | `python3 -c 'import hashlib; print(hashlib.sha3_512(bytes.fromhex("a3"*200)).hexdigest())'` | 200 bytes of a3, three blocks and a partial one |
| SHAKE128-0 | `shake128([], length = 32)` | `[7f 9c 2b a4 e8 8f 82 7d 61 60 45 50 76 05 85 3e d7 3b 80 93 f6 ef bc 88 eb 1a 6e ac fa 66 ef 26]` | R-SHAKE128, R-PAD | `python3 -c 'import hashlib; print(hashlib.shake_128(b"").hexdigest(32))'` | the empty message, 32 bytes out |
| SHAKE128-ABC | `shake128([61 62 63], length = 32)` | `[58 81 09 2d d8 18 bf 5c f8 a3 dd b7 93 fb cb a7 40 97 d5 c5 26 a6 d3 5f 97 b8 33 51 94 0f 2c c8]` | R-SHAKE128, R-PAD | `python3 -c 'import hashlib; print(hashlib.shake_128(b"abc").hexdigest(32))'` | "abc", 32 bytes out |
| SHAKE128-167 | `shake128([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3], length = 32)` | `[e7 83 d7 70 f8 18 39 ef 4c 15 84 c2 52 75 d8 51 10 fa e5 d7 cb 94 ae 5d be eb ef b3 28 c8 03 4d]` | R-SHAKE128, R-PAD, R-SHAKE-RATE | `python3 -c 'import hashlib; print(hashlib.shake_128(bytes.fromhex("a3"*167)).hexdigest(32))'` | 167 bytes: the domain bits and the final bit share the block's last byte |
| SHAKE128-168 | `shake128([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3], length = 32)` | `[4d 24 ec 06 f7 d2 b3 a7 1c a0 a1 b0 f3 ac 5c e9 70 be eb d8 30 08 e7 49 7d d7 2c fc 34 c9 67 aa]` | R-SHAKE128, R-PAD, R-SHAKE-RATE | `python3 -c 'import hashlib; print(hashlib.shake_128(bytes.fromhex("a3"*168)).hexdigest(32))'` | 168 bytes, one whole block of rate 168 |
| SHAKE128-169 | `shake128([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3], length = 32)` | `[ce 80 28 3e d5 31 d1 b2 16 a2 42 bf 63 52 92 11 04 a4 b1 b5 e4 1c 25 ad f1 35 73 b1 06 14 60 45]` | R-SHAKE128, R-PAD, R-SHAKE-RATE | `python3 -c 'import hashlib; print(hashlib.shake_128(bytes.fromhex("a3"*169)).hexdigest(32))'` | 169 bytes, one byte into the second block |
| SHAKE128-OUT-0 | `shake128([], length = 0)` | `[]` | R-SHAKE128, R-PAD, R-SHAKE-LEN | `python3 -c 'import hashlib; print(hashlib.shake_128(b"").hexdigest(0))'` | no output asked, no bytes given |
| SHAKE128-OUT-400 | `shake128([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3], length = 400)` | `[13 1a b8 d2 b5 94 94 6b 9c 81 33 3f 9b b6 e0 ce 75 c3 b9 31 04 fa 34 69 d3 91 74 57 38 5d a0 37 cf 23 2e f7 16 4a 6d 1e b4 48 c8 90 81 86 ad 85 2d 3f 85 a5 cf 28 da 1a b6 fe 34 38 17 19 78 46 7f 1c 05 d5 8c 7e f3 8c 28 4c 41 f6 c2 22 1a 76 f1 2a b1 c0 40 82 66 02 50 80 22 94 fb 87 18 02 13 fd ef 5b 0e cb 7d f5 0c a1 f8 55 5b e1 4d 32 e1 0f 6e dc de 89 2c 09 42 4b 29 f5 97 af c2 70 c9 04 55 6b fc b4 7a 7d 40 77 8d 39 09 23 64 2b 3c bd 05 79 e6 09 08 d5 a0 00 c1 d0 8b 98 ef 93 3f 80 64 45 bf 87 f8 b0 09 ba 9e 94 f7 26 61 22 ed 7a c2 4e 5e 26 6c 42 a8 2f a1 bb ef b7 b8 db 00 66 e1 6a 85 e0 49 3f 07 df 48 09 ae c0 84 a5 93 74 8a c3 dd e5 a6 d7 aa e1 e8 b6 e5 35 2b 2d 71 ef bb 47 d4 ca ee d5 e6 d6 33 80 5d 2d 32 3e 6f d8 1b 46 84 b9 3a 26 77 d4 5e 74 21 c2 c6 ae a2 59 b8 55 a6 98 fd 7d 13 47 7a 1f e5 3e 5a 4a 61 97 db ec 5c e9 5f 50 5b 52 0b cd 95 70 c4 a8 26 5a 7e 01 f8 9c 0c 00 2c 59 bf ec 6c d4 a5 c1 09 25 89 53 ee 5e e7 0c d5 77 ee 21 7a f2 1f a7 01 78 f0 94 6c 9b f6 ca 87 51 79 34 79 f6 b5 37 73 7e 40 b6 ed 28 51 1d 8a 2d 7e 73 eb 75 f8 da ac 91 2f f9 06 e0 ab 95 5b 08 3b ac 45 a8 e5 e9 b7 44 c8 50 6f 37 e9 b4 e7 49 a1 84 b3 0f 43 eb 18 8d 85 5f 1b 70 d7 1f f3 e5 0c 53 7a c1 b0 f8]` | R-SHAKE128, R-PAD, R-SHAKE-LEN, R-SHAKE-RATE | `python3 -c 'import hashlib; print(hashlib.shake_128(bytes.fromhex("a3"*200)).hexdigest(400))'` | 400 bytes out, three squeezes of rate 168 |
| SHAKE256-0 | `shake256([], length = 64)` | `[46 b9 dd 2b 0b a8 8d 13 23 3b 3f eb 74 3e eb 24 3f cd 52 ea 62 b8 1b 82 b5 0c 27 64 6e d5 76 2f d7 5d c4 dd d8 c0 f2 00 cb 05 01 9d 67 b5 92 f6 fc 82 1c 49 47 9a b4 86 40 29 2e ac b3 b7 c4 be]` | R-SHAKE256, R-PAD | `python3 -c 'import hashlib; print(hashlib.shake_256(b"").hexdigest(64))'` | the empty message, 64 bytes out |
| SHAKE256-ABC | `shake256([61 62 63], length = 64)` | `[48 33 66 60 13 60 a8 77 1c 68 63 08 0c c4 11 4d 8d b4 45 30 f8 f1 e1 ee 4f 94 ea 37 e7 8b 57 39 d5 a1 5b ef 18 6a 53 86 c7 57 44 c0 52 7e 1f aa 9f 87 26 e4 62 a1 2a 4f eb 06 bd 88 01 e7 51 e4]` | R-SHAKE256, R-PAD | `python3 -c 'import hashlib; print(hashlib.shake_256(b"abc").hexdigest(64))'` | "abc", 64 bytes out |
| SHAKE256-135 | `shake256([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3], length = 64)` | `[36 ac dc 8e c0 9d ad 14 52 31 22 17 42 45 fb 10 f2 97 99 8e c0 8d 52 4d 65 c9 0f e5 7a c0 d0 06 62 59 f1 16 f9 d1 04 a4 f5 3e ae e2 f5 91 6b 92 0f ac 7a b1 38 16 d5 9d e6 d5 2e 6b 00 ff 19 4d]` | R-SHAKE256, R-PAD, R-SHAKE-RATE | `python3 -c 'import hashlib; print(hashlib.shake_256(bytes.fromhex("a3"*135)).hexdigest(64))'` | 135 bytes: the domain bits and the final bit share the block's last byte |
| SHAKE256-136 | `shake256([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3], length = 64)` | `[ed 6a 19 ae ee c3 d8 0f 58 8c c9 5d 70 5e 6c 32 44 a0 58 6d 2b 15 fb 0f 27 07 0f 30 02 e8 64 e0 a2 73 42 e8 67 2c 6f 90 0c a2 4c 26 71 8c 18 90 78 e5 d6 d5 e3 60 b1 ca 58 57 20 84 e5 7f 92 04]` | R-SHAKE256, R-PAD, R-SHAKE-RATE | `python3 -c 'import hashlib; print(hashlib.shake_256(bytes.fromhex("a3"*136)).hexdigest(64))'` | 136 bytes, one whole block of rate 136 |
| SHAKE256-137 | `shake256([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3], length = 64)` | `[fb 3c b4 ff 0b 11 6b be 00 04 06 73 d4 76 7e f5 17 98 ac af 30 c2 4f 66 c7 3a 79 42 19 54 d6 98 d1 38 4f 4f 53 52 5a ec 5b 65 86 21 5a 1f 9f 32 e4 9f e6 bb 29 47 29 8e a2 e1 f5 98 b9 cb 73 df]` | R-SHAKE256, R-PAD, R-SHAKE-RATE | `python3 -c 'import hashlib; print(hashlib.shake_256(bytes.fromhex("a3"*137)).hexdigest(64))'` | 137 bytes, one byte into the second block |
| SHAKE256-OUT-300 | `shake256([a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3 a3], length = 300)` | `[cd 8a 92 0e d1 41 aa 04 07 a2 2d 59 28 86 52 e9 d9 f1 a7 ee 0c 1e 7c 1c a6 99 42 4d a8 4a 90 4d 2d 70 0c aa e7 39 6e ce 96 60 44 40 57 7d a4 f3 aa 22 ae b8 85 7f 96 1c 4c d8 e0 6f 0a e6 61 0b 10 48 a7 f6 4e 10 74 cd 62 9e 85 ad 75 66 04 8e fc 4f b5 00 b4 86 a3 30 9a 8f 26 72 4c 0e d6 28 00 1a 10 99 42 24 68 de 72 6f 10 61 d9 9e b9 e9 36 04 d5 aa 74 67 d4 b1 bd 64 84 58 2a 38 43 17 d7 f4 7d 75 0b 8f 54 99 51 2b b8 5a 22 6c 42 43 55 6e 69 6f 6b d0 72 c5 aa 2d 9b 69 73 02 44 b5 68 53 d1 69 70 ad 81 7e 21 3e 47 06 18 17 80 01 c9 fb 56 c5 4f ef a5 fe e6 7d 2d a5 24 bb 3b 0b 61 ef 0e 91 14 a9 2c db b6 cc cb 98 61 5c fe 76 e3 51 0d d8 8d 1c c2 8f f9 92 87 51 2f 24 bf af a1 a7 68 77 b6 f3 71 98 e3 a6 41 c6 8a 7c 42 d4 5f a7 ac c1 0d ae 5f 3c ef b7 b7 35 f1 2d 4e 58 9f 7a 45 6e 78 c0 f5 e4 c4 47 1f ff a5 e4 fa 05 14 ae 97 4d 8c 26 48 51 3b 5d b4 94 ce a8 47 15 6d 27 7a d0 e1 41 c2 4c 78 39 06 4c]` | R-SHAKE256, R-PAD, R-SHAKE-LEN, R-SHAKE-RATE | `python3 -c 'import hashlib; print(hashlib.shake_256(bytes.fromhex("a3"*200)).hexdigest(300))'` | 300 bytes out, three squeezes of rate 136 |
| SHAKE128-NEG | `shake128([], length = -1)` | `[]` | R-SHAKE-LEN | `python3 -c 'import hashlib; print(hashlib.shake_128(b"").hexdigest(max(-1, 0)))'` | a negative length gives an empty array |
| SHAKE256-NEG | `shake256([61 62 63], length = -5)` | `[]` | R-SHAKE-LEN | `python3 -c 'import hashlib; print(hashlib.shake_256(b"abc").hexdigest(max(-5, 0)))'` | a negative length gives an empty array |
| SHA3-256-MONTE-0 | `sha3_256([aa 64 f7 24 5e 21 77 c6 54 eb 4d e3 60 da 87 61 a5 16 fd c7 57 8c 34 98 c5 e5 82 e0 96 b8 73 0c])` | `[22 5c ba c2 be 6f 32 9d 94 22 8c 53 60 a1 c1 77 bc 49 5a 76 1c 44 2a 17 71 b1 d1 85 55 c3 09 a5]` | R-SHA3-256 | `python3 -c 'import hashlib, functools; print(functools.reduce(lambda x, _: hashlib.sha3_256(x).digest(), range(1000), bytes.fromhex("aa64f7245e2177c654eb4de360da8761a516fdc7578c3498c5e582e096b8730c")).hex())'` | NIST CAVP SHA3\_256Monte, COUNT = 0: the seed hashed 1,000 times, each digest the next message |

Iterate: SHA3-256-MONTE-0 1,000 times, x <- sha3_256(x)
