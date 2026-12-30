---
title: "PBKDF2-HMAC-SHA-256"
abbrev: nish/crypto/hmac
docname: draft-rfc7914-pbkdf2-sha256-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-11-18
author:
  - name: Nish Authors
    org: nish
normative:
  RFC7914:
  RFC8018:
--- abstract

A profile of RFC 7914's PBKDF2 test vectors for pbkdf2HmacSha256 in
nish/crypto/hmac (std/crypto/hmac.ts). RFC 7914 defines scrypt; its
Section 11 prints test vectors for PBKDF2-HMAC-SHA-256, the function scrypt
is built on, and every one of them is held here. The function itself is RFC
8018's, and the profile holds how its Section 5.2 builds the derived key.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

nish/crypto/hmac exports PBKDF2 with HMAC-SHA-256 as its pseudorandom
function, over a password held as a `Secret`, a salt, an iteration count
and a derived-key length. SCRAM-SHA-256's `Hi` is this function with a
32-byte output, which is how nish/net/postgres uses it.

Neither RFC 7914 nor RFC 8018 has a binding sentence in the sense of BCP 14
for PBKDF2, so the profile claims neither as its main source: there is no
completeness to check.

# Interface

~~~ ts-interface
// module: nish/crypto/hmac
export const hmacSha256 = (key: u8[], data: u8[]): u8[]
export const pbkdf2HmacSha256 = (password: Secret<u8[]>, salt: u8[], iterations: i32, length: i32): Secret<u8[]> | null
~~~

# The Function

> The test vectors below can be used to verify the PBKDF2-HMAC-SHA-256 [RFC2898] function.
> {{Section 11 of RFC7914}}
{: #R-PBKDF2 gi="blockquote"}

> The password and salt strings are passed as sequences of ASCII [RFC20] octets.
> {{Section 11 of RFC7914}}
{: #R-ASCII gi="blockquote"}

> the function F is defined as the exclusive-or sum of the first c iterates of the underlying pseudorandom function PRF applied to the password P and the concatenation of the salt S and the block index i
> {{Section 5.2 of RFC8018}}
{: #R-BLOCK gi="blockquote"}

> Concatenate the blocks and extract the first dkLen octets to produce a derived key DK
> {{Section 5.2 of RFC8018}}
{: #R-CONCAT gi="blockquote"}

## A refused input {#refused-input}

The iteration count and the derived-key length are positive integers
({{Section 5.2 of RFC8018}}), and RFC 8018 does not say what a function given
another value answers. This one refuses it.
pbkdf2HmacSha256 MUST return null when the iteration count or the
derived-key length is less than 1.
{: #R-REFUSE}

# Laws

PBKDF2 computes its output block by block, each block from the password,
the salt, the count and the block's index alone, so a shorter key is a
prefix of a longer one under the same inputs. RFC 7914's vectors hold 64-byte
keys; the clause below holds the lengths around SHA-256's 32-byte block.

~~~ ts-property
// P-PREFIX covers R-PBKDF2, R-CONCAT — dkLen bytes, a prefix of every longer key
// samples: 32
forall (pw: u8[] /* 0..24 */, salt: u8[] /* 0..24 */, n: i32 /* 1..3 */, a: i32 /* 1..40 */, b: i32 /* 0..40 */) => {
  const k = pbkdf2HmacSha256(pw, salt, n, a + b);
  return k !== null && unwrap(k).length === a + b && unwrap(pbkdf2HmacSha256(pw, salt, n, a)) === unwrap(k).slice(0, a);
}
~~~

A block is the exclusive-or of the first c iterates of the PRF, the first
of them over the salt and the block's index as four bytes, most significant
first. The clause below computes the first two blocks from hmacSha256.

~~~ ts-property
// P-BLOCK covers R-BLOCK, R-CONCAT — U_1 xor U_2 xor U_3, for blocks 1 and 2
// samples: 32
forall (pw: u8[] /* 0..80 */, salt: u8[] /* 0..80 */, i: i32 /* 1..2 */) => {
  const u1 = hmacSha256(pw, salt.concat(be32(i)));
  const u2 = hmacSha256(pw, u1);
  const u3 = hmacSha256(pw, u2);
  const at = (i - 1) * 32;
  return unwrap(pbkdf2HmacSha256(pw, salt, 1, 64)).slice(at, at + 32) === u1 &&
    unwrap(pbkdf2HmacSha256(pw, salt, 2, 64)).slice(at, at + 32) === xor(u1, u2) &&
    unwrap(pbkdf2HmacSha256(pw, salt, 3, 64)).slice(at, at + 32) === xor(xor(u1, u2), u3);
}
~~~

~~~ ts-property
// P-REFUSE covers R-REFUSE — a count or a length below 1 is null
// samples: 48
forall (pw: u8[] /* 0..24 */, salt: u8[] /* 0..24 */, n: i32 /* -2..2 */, len: i32 /* -2..2 */) =>
  implies(n < 1 || len < 1, pbkdf2HmacSha256(pw, salt, n, len) === null) &&
  implies(n >= 1 && len >= 1, pbkdf2HmacSha256(pw, salt, n, len) !== null)
~~~

# Test Vectors

RFC 7914 prints two vectors, both with a short password. The last two rows
hold the password lengths either side of the point where HMAC starts to hash
its key. P-BLOCK cannot hold them alone, since the hmacSha256 it compares
with keys itself through the same code.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| PBKDF2-1 | `pbkdf2HmacSha256("passwd", "salt", 1, 64)` | `PBKDF2-HMAC-SHA-256 (P="passwd", S="salt", c=1, dkLen=64) = 55ac046e56e3089fec1691c22544b605f94185216dde0465e68b9d57c20dacbc49ca9cccf179b645991664b39d77ef317c71b845b1e30bd509112041d3a19783` | R-PBKDF2, R-ASCII | {{Section 11 of RFC7914}} | RFC 7914 §11: one iteration, a 64-byte key |
| PBKDF2-2 | `pbkdf2HmacSha256("Password", "NaCl", 80000, 64)` | `PBKDF2-HMAC-SHA-256 (P="Password", S="NaCl", c=80000, dkLen=64) = 4ddcd8f60b98be21830cee5ef22701f9641a4418d04c0414aeff08876b34ab56a1d425a1225833549adb841b51c9b3176a272bdebba1d078478f62b397f33c8d` | R-PBKDF2, R-ASCII | {{Section 11 of RFC7914}} | RFC 7914 §11: 80,000 iterations, a 64-byte key |
| PBKDF2-PW-64 | `pbkdf2HmacSha256("kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk", "salt", 2, 32)` | `[a8 58 73 6c 17 61 ff 7f f7 53 51 b0 0e 83 14 76 1c 19 9f 7c c2 8e ea 96 74 95 34 0c 34 22 8e 87]` | R-PBKDF2, R-BLOCK | `python3 -c 'import hashlib; print(hashlib.pbkdf2_hmac("sha256", b"k" * 64, b"salt", 2, 32).hex())'` | a password of exactly SHA-256's 64-byte block, the longest HMAC keys as it is |
| PBKDF2-PW-65 | `pbkdf2HmacSha256("kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk", "salt", 2, 32)` | `[dd ff 3f 4b ef bd 87 f4 43 c0 d3 2a bc ea 24 6f 26 aa 53 3b e4 6c aa 88 29 e6 db a1 e8 56 67 28]` | R-PBKDF2, R-BLOCK | `python3 -c 'import hashlib; print(hashlib.pbkdf2_hmac("sha256", b"k" * 65, b"salt", 2, 32).hex())'` | a password one byte longer than the block, which HMAC hashes first |
