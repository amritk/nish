---
title: "HMAC-SHA-256, HMAC-SHA-384 and HMAC-SHA-512"
abbrev: nish/crypto/hmac
docname: draft-rfc4231-hmac-sha2-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-11-16
keyword:
  - vector-main-RFC4231
author:
  - name: Nish Authors
    org: nish
normative:
  RFC2104:
  RFC4231:
--- abstract

A profile of RFC 4231 for nish/crypto/hmac (std/crypto/hmac.ts): HMAC
({{RFC2104}}) instantiated with SHA-256, SHA-384 and SHA-512. Every
requirement quotes RFC 4231, the main source, or RFC 2104, which defines
HMAC, and every RFC 4231 test vector for those three hash functions is held
here.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

nish/crypto/hmac exports one-shot HMAC-SHA-256, HMAC-SHA-384 and
HMAC-SHA-512 over a key and a message, each as `u8[]`;
hmacSha256Verify, which checks an HMAC-SHA-256 tag; and the classes
HmacSha256, HmacSha384 and HmacSha512, which take the message in pieces.
The construction is
{{RFC2104}}'s; the properties compare it with nish/crypto/sha256 and
nish/crypto/sha512, the hash functions it is built on. RFC 4231 also
defines HMAC-SHA-224, which nish/crypto/hmac does not export.

RFC 4231 has no binding sentence in the sense of BCP 14, so there is nothing
to exclude. The wiping of secret intermediates lies outside what a
functional test can observe and is held by nish's own tests instead. The
key blocks, hashed key, inner digest and hashers are wiped before return,
held under -O2 by tests/wipes/crypto.js ("crypto_hmac crypto_hkdf: the wipes
survive -O2"). One part has no such check: hmacSha512 wipes its inner digest
and both hashers in the source, and no root in that file reaches the method
that does it, HmacSha512.tag. The caller's own key array is recorded in
docs/security/crypto-k1.md (K1-7) and docs/security/secret.md.

The time hmacSha256Verify takes is outside a functional test too: the rows
and properties here hold its answer alone. Its constant time rests on review
(docs/security/ct-verification.md, "Functions still held by discipline only").
Its compare is timingSafeEqual, and tests/cases/ct_asm_k1_ct.ts holds a copy
of that function's loop to no branch on the data after clang -O2.

The module's other exports are out of scope here, each for the reason
given.

Out of scope: hmacSha384Verify, the same check as hmacSha256Verify over hmacSha384's 48-byte tag; held by tests/link/crypto_hmac and tests/link/crypto_hmac_k1_verify

Out of scope: hmacSha512Verify, the same check as hmacSha256Verify over hmacSha512's 64-byte tag; tests/link/crypto_hmac holds it for the right tag, a flipped bit, a truncated tag and the HMAC-SHA-384 tag, and no test gives it a tag longer than 64 bytes

Out of scope: hmacKeyedVerify, the same check as hmacSha256Verify over an absorbed HmacKey and a window of a buffer, held by tests/link/crypto_jwt ("HmacKey: hmacKeyedVerify accepts the tag it made", "HmacKey: hmacKeyedVerify refuses a flipped bit and a tag window that does not fit"); its first parameter is an HmacKey, which vector 0.9.0 refuses to build (see HmacKey, amritk/vector#305), and with an `i32` in the enum's place its emitter refuses the key beside the window ("hmacKeyedVerify: a class argument or result beside a Secret or a window is not emitted yet", amritk/vector#287); its tag is a (tag, tagAt) pair read in place, which neither a `/* window */` nor an `/* out CAP */` write declares (amritk/vector#289)

Out of scope: pbkdf2HmacSha256, PBKDF2 (RFC 8018), which uses HMAC-SHA-256 as its PRF but is a different function, with none of its vectors in RFC 4231; specs/rfc7914-pbkdf2-sha256.md specifies it

Out of scope: HmacSha256Scratch, the computation of HmacSha256 in a hasher the caller allocates once, held by tests/link/crypto_hkdf_scratch ("HmacSha256Scratch, RFC 4231 test case 1"); its tag comes out only through finishInto(out, at), which writes it into the caller's array and answers a boolean, and vector 0.9.0 refuses an out buffer on a method ("`finishInto(out)`: a parameter here is one plain value and takes no comment"); with a plain `out` it accepts the class, but a sequence then checks only the boolean and never the tag; an `/* out CAP */` write beside a boolean result waits on amritk/vector#290, and no vector issue is known for one on a method

Out of scope: HmacSha384Scratch, the computation of HmacSha384 in a hasher the caller allocates once, held by tests/link/crypto_hkdf_scratch ("HmacSha384Scratch, RFC 4231 test case 1") and refused for the same reason as HmacSha256Scratch (amritk/vector#290)

Out of scope: HmacKey, a class holding a key already absorbed, whose constructor takes the enum HmacHash; a `/* make new HmacKey(hash: HmacHash, key: Secret<u8[]>) */` is how a ts-interface block builds one, and vector 0.9.0 refuses its first argument ("in /* make */, `hash` is a class, HmacHash: these parameters are plain values", amritk/vector#305); held by tests/link/crypto_jwt ("HmacKey: the keyed tag is hmacSha256/384/512's, at every block boundary")

Out of scope: hmacKeyedInto, writes the tag of an absorbed HmacKey into a caller's array at an offset, a buffer interface RFC 4231 does not describe, held by tests/link/crypto_jwt ("HmacKey: hmacKeyedInto answers true for a window that fits"); its first parameter is an HmacKey, which vector 0.9.0 refuses to build (see HmacKey, amritk/vector#305), and it answers a boolean (false on a wiped key or a window outside its array), which vector refuses beside an `/* out CAP */` write ("`hmacKeyedInto(out)` is an out buffer, so `hmacKeyedInto` returns the bytes written into it", amritk/vector#290) or an object argument ("a function with an out buffer takes no object", with no vector issue known)

Out of scope: hmacCopySha256, copies a hasher's state into another, a helper for the stateful classes that computes no HMAC

Out of scope: hmacCopySha384, copies a hasher's state into another, a helper for the stateful classes that computes no HMAC

Out of scope: HmacHash, an enum that names a hash for HmacKey, not a function

# Interface

~~~ ts-interface
// module: nish/crypto/hmac
export const hmacSha256 = (key: u8[], data: u8[]): u8[]
export const hmacSha256Verify = (key: u8[], data: u8[], tag: u8[]): boolean
export const hmacSha384 = (key: u8[], data: u8[]): u8[]
export const hmacSha512 = (key: u8[], data: u8[]): u8[]
export const hmacSha256Secret = (key: Secret<u8[]>, data: u8[]): u8[]
export const hmacSha384Secret = (key: Secret<u8[]>, data: u8[]): u8[]
export const hmacSha512Secret = (key: Secret<u8[]>, data: u8[]): u8[]
export class HmacSha256 {
  constructor(key: u8[]);
  update(data: u8[], off: i32, len: i32): boolean;
  digest(): u8[];
}
export class HmacSha384 {
  constructor(key: u8[]);
  update(data: u8[], off: i32, len: i32): boolean;
  digest(): u8[];
}
export class HmacSha512 {
  constructor(key: u8[]);
  update(data: u8[], off: i32, len: i32): boolean;
  digest(): u8[];
}
// module: nish/crypto/sha256
export const sha256 = (data: u8[]): u8[]
// module: nish/crypto/sha512
export const sha384 = (data: u8[]): u8[]
export const sha512 = (data: u8[]): u8[]
~~~

# The Construction

> append zeros to the end of K to create a B byte string
> {{Section 2 of RFC2104}}
{: #R-PAD gi="blockquote"}

> H(K XOR opad, H(K XOR ipad, text))
> {{Section 2 of RFC2104}}
{: #R-CONSTRUCTION gi="blockquote"}

> Applications that use keys longer than B bytes will first hash the key using H and then use the resultant L byte string as the actual key to HMAC.
> {{Section 2 of RFC2104}}
{: #R-LONG-KEY gi="blockquote"}

Note: B is the block length of the hash function H, 64 bytes for SHA-256 and
128 for SHA-384 and SHA-512. The P-CONSTRUCTION properties write the formula
out over nish/crypto/sha256 and nish/crypto/sha512; the P-LONG-KEY ones and
test cases 6 and 7 hold the sentence on long keys.

# The Functions

> HMAC-SHA-256 is the realization of the HMAC message authentication code using the SHA-256 hash function
> {{Section 1 of RFC4231}}
{: #R-HMAC-SHA256 gi="blockquote"}

Note: the properties below hold hmacSha256 to the HMAC construction of
{{RFC2104}} over nish/crypto/sha256 (ipad 0x36, opad 0x5c) and to a 32-byte
tag.

~~~ ts-property
// P-CONSTRUCTION-256 covers R-HMAC-SHA256, R-PAD, R-CONSTRUCTION — HMAC-SHA-256 of a key of at most 64 bytes is the RFC 2104 construction over SHA-256
forall (key: u8[] /* 0..64 */, text: u8[] /* 0..200 */) => hmacSha256(key, text) === sha256(xor(key.concat(zeros(64 - key.length)), fill(92, 64)).concat(sha256(xor(key.concat(zeros(64 - key.length)), fill(54, 64)).concat(text))))
~~~

~~~ ts-property
// P-LONG-KEY-256 covers R-HMAC-SHA256, R-LONG-KEY — a key longer than 64 bytes gives the tag of its SHA-256 hash
forall (key: u8[] /* 65..300 */, text: u8[] /* 0..100 */) => hmacSha256(key, text) === hmacSha256(sha256(key), text)
~~~

~~~ ts-property
// P-SECRET-256 covers R-HMAC-SHA256 — hmacSha256Secret, given the key as a Secret, gives the tag hmacSha256 gives
forall (key: u8[] /* 0..300 */, text: u8[] /* 0..200 */) => hmacSha256Secret(key, text) === hmacSha256(key, text)
~~~

> HMAC-SHA-384 is the realization of the HMAC message authentication code using the SHA-384 hash function
> {{Section 1 of RFC4231}}
{: #R-HMAC-SHA384 gi="blockquote"}

Note: as for SHA-256, with SHA-384 and a 48-byte tag.

~~~ ts-property
// P-CONSTRUCTION-384 covers R-HMAC-SHA384, R-PAD, R-CONSTRUCTION — HMAC-SHA-384 of a key of at most 128 bytes is the RFC 2104 construction over SHA-384
forall (key: u8[] /* 0..128 */, text: u8[] /* 0..300 */) => hmacSha384(key, text) === sha384(xor(key.concat(zeros(128 - key.length)), fill(92, 128)).concat(sha384(xor(key.concat(zeros(128 - key.length)), fill(54, 128)).concat(text))))
~~~

~~~ ts-property
// P-LONG-KEY-384 covers R-HMAC-SHA384, R-LONG-KEY — a key longer than 128 bytes gives the tag of its SHA-384 hash
forall (key: u8[] /* 129..400 */, text: u8[] /* 0..100 */) => hmacSha384(key, text) === hmacSha384(sha384(key), text)
~~~

~~~ ts-property
// P-SECRET-384 covers R-HMAC-SHA384 — hmacSha384Secret, given the key as a Secret, gives the tag hmacSha384 gives
forall (key: u8[] /* 0..400 */, text: u8[] /* 0..200 */) => hmacSha384Secret(key, text) === hmacSha384(key, text)
~~~

> HMAC-SHA-512 is the realization of the HMAC message authentication code using the SHA-512 hash function
> {{Section 1 of RFC4231}}
{: #R-HMAC-SHA512 gi="blockquote"}

Note: as for SHA-256, with SHA-512 and a 64-byte tag.

~~~ ts-property
// P-CONSTRUCTION-512 covers R-HMAC-SHA512, R-PAD, R-CONSTRUCTION — HMAC-SHA-512 of a key of at most 128 bytes is the RFC 2104 construction over SHA-512
forall (key: u8[] /* 0..128 */, text: u8[] /* 0..300 */) => hmacSha512(key, text) === sha512(xor(key.concat(zeros(128 - key.length)), fill(92, 128)).concat(sha512(xor(key.concat(zeros(128 - key.length)), fill(54, 128)).concat(text))))
~~~

~~~ ts-property
// P-LONG-KEY-512 covers R-HMAC-SHA512, R-LONG-KEY — a key longer than 128 bytes gives the tag of its SHA-512 hash
forall (key: u8[] /* 129..400 */, text: u8[] /* 0..100 */) => hmacSha512(key, text) === hmacSha512(sha512(key), text)
~~~

~~~ ts-property
// P-SECRET-512 covers R-HMAC-SHA512 — hmacSha512Secret, given the key as a Secret, gives the tag hmacSha512 gives
forall (key: u8[] /* 0..400 */, text: u8[] /* 0..200 */) => hmacSha512Secret(key, text) === hmacSha512(key, text)
~~~

~~~ ts-property
// P-TAG-LEN covers R-HMAC-SHA256, R-HMAC-SHA384, R-HMAC-SHA512 — the tags are 32, 48 and 64 bytes, the hash output, for any key and message
forall (key: u8[] /* 0..200 */, text: u8[] /* 0..200 */) => hmacSha256(key, text).length === 32 && hmacSha384(key, text).length === 48 && hmacSha512(key, text).length === 64
~~~

# Checking a Tag

> HMAC also uses a secret key for calculation and verification of the message authentication values.
> {{Section 1 of RFC2104}}
{: #R-VERIFY gi="blockquote"}

Note: neither RFC says how a tag is checked, and Section 5 of {{RFC2104}}
lets an application send a truncated one. The sentence quoted says only that
the key serves to verify. That hmacSha256Verify takes the whole 32-byte tag
alone, and answers false for any other, a shorter or a longer one included,
is nish's reading of it and not a rule of either RFC. The row TC1-VERIFY cites
Section 1 of RFC 4231 for its result because that section defines the
HMAC-SHA-256 the tag must equal; it says nothing about verification.

~~~ ts-property
// P-VERIFY-256 covers R-HMAC-SHA256, R-VERIFY — hmacSha256Verify accepts the tag hmacSha256 gives
forall (key: u8[] /* 0..200 */, text: u8[] /* 0..200 */) => hmacSha256Verify(key, text, hmacSha256(key, text)) === true
~~~

~~~ ts-property
// P-VERIFY-FLIP-256 covers R-VERIFY — the tag with any one bit flipped is refused
forall (key: u8[] /* 0..100 */, text: u8[] /* 0..100 */, bit: i32 /* 0..255 */) => hmacSha256Verify(key, text, flipBit(hmacSha256(key, text), bit)) === false
~~~

~~~ ts-property
// P-VERIFY-SHORT-256 covers R-VERIFY — a tag cut to fewer than 32 bytes is refused
forall (key: u8[] /* 0..100 */, text: u8[] /* 0..100 */, n: i32 /* 0..31 */) => hmacSha256Verify(key, text, hmacSha256(key, text).slice(0, n)) === false
~~~

~~~ ts-property
// P-VERIFY-LONG-256 covers R-VERIFY — the tag followed by one byte or more is refused
forall (key: u8[] /* 0..100 */, text: u8[] /* 0..100 */, extra: u8[] /* 1..40 */) => hmacSha256Verify(key, text, hmacSha256(key, text).concat(extra)) === false
~~~

# The Test Cases

> Test with a key shorter than the length of the HMAC output.
> {{Section 4.3 of RFC4231}}
{: #R-SHORT-KEY gi="blockquote"}

> Test with a combined length of key and data that is larger than 64 bytes (= block-size of SHA-224 and SHA-256).
> {{Section 4.4 of RFC4231}}
{: #R-KEY-DATA-64 gi="blockquote"}

> Test with a combined length of key and data that is larger than 64 bytes (= block-size of SHA-224 and SHA-256).
> {{Section 4.5 of RFC4231}}
{: #R-KEY-DATA-64-TC4 gi="blockquote"}

Note: Sections 4.4 and 4.5 describe test cases 3 and 4 in the same
sentence; each is quoted under its own section.

> Test with a truncation of output to 128 bits.
> {{Section 4.6 of RFC4231}}
{: #R-TRUNC gi="blockquote"}

Test case 5 is three vector rows, TC5-256, TC5-384 and TC5-512. Section 4.6
prints each tag truncated to 128 bits, so each row has a `Truncate:`
paragraph after the vector table, and the test compares the first 16 bytes
of the whole tag that the function returns.

> Test with a key larger than 128 bytes (= block-size of SHA-384 and SHA-512).
> {{Section 4.7 of RFC4231}}
{: #R-KEY-128 gi="blockquote"}

> Test with a key and data that is larger than 128 bytes (= block-size of SHA-384 and SHA-512).
> {{Section 4.8 of RFC4231}}
{: #R-KEY-DATA-128 gi="blockquote"}

# Test Vectors

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| TC1-256 | `hmacSha256(Key = 0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b, Data = 4869205468657265)` | `HMAC-SHA-256 = b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7` | R-HMAC-SHA256 | {{Section 4.2 of RFC4231}} | RFC 4231 test case 1, HMAC-SHA-256 |
| TC1-384 | `hmacSha384(Key = 0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b, Data = 4869205468657265)` | `HMAC-SHA-384 = afd03944d84895626b0825f4ab46907f15f9dadbe4101ec682aa034c7cebc59cfaea9ea9076ede7f4af152e8b2fa9cb6` | R-HMAC-SHA384 | {{Section 4.2 of RFC4231}} | RFC 4231 test case 1, HMAC-SHA-384 |
| TC1-512 | `hmacSha512(Key = 0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b, Data = 4869205468657265)` | `HMAC-SHA-512 = 87aa7cdea5ef619d4ff0b4241a1d6cb02379f4e2ce4ec2787ad0b30545e17cdedaa833b7d6b8a702038b274eaea3f4e4be9d914eeb61f1702e696c203a126854` | R-HMAC-SHA512 | {{Section 4.2 of RFC4231}} | RFC 4231 test case 1, HMAC-SHA-512 |
| TC2-256 | `hmacSha256(Key = 4a656665, Data = 7768617420646f2079612077616e7420666f72206e6f7468696e673f)` | `HMAC-SHA-256 = 5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843` | R-HMAC-SHA256, R-SHORT-KEY | {{Section 4.3 of RFC4231}} | RFC 4231 test case 2, a key shorter than the tag, HMAC-SHA-256 |
| TC2-384 | `hmacSha384(Key = 4a656665, Data = 7768617420646f2079612077616e7420666f72206e6f7468696e673f)` | `HMAC-SHA-384 = af45d2e376484031617f78d2b58a6b1b9c7ef464f5a01b47e42ec3736322445e8e2240ca5e69e2c78b3239ecfab21649` | R-HMAC-SHA384, R-SHORT-KEY | {{Section 4.3 of RFC4231}} | RFC 4231 test case 2, a key shorter than the tag, HMAC-SHA-384 |
| TC2-512 | `hmacSha512(Key = 4a656665, Data = 7768617420646f2079612077616e7420666f72206e6f7468696e673f)` | `HMAC-SHA-512 = 164b7a7bfcf819e2e395fbe73b56e0a387bd64222e831fd610270cd7ea2505549758bf75c05a994a6d034f65f8f0e6fdcaeab1a34d4a6b4b636e070a38bce737` | R-HMAC-SHA512, R-SHORT-KEY | {{Section 4.3 of RFC4231}} | RFC 4231 test case 2, a key shorter than the tag, HMAC-SHA-512 |
| TC3-256 | `hmacSha256(Key = aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa, Data = dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd)` | `HMAC-SHA-256 = 773ea91e36800e46854db8ebd09181a72959098b3ef8c122d9635514ced565fe` | R-HMAC-SHA256, R-KEY-DATA-64 | {{Section 4.4 of RFC4231}} | RFC 4231 test case 3, 50 bytes of data, HMAC-SHA-256 |
| TC3-384 | `hmacSha384(Key = aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa, Data = dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd)` | `HMAC-SHA-384 = 88062608d3e6ad8a0aa2ace014c8a86f0aa635d947ac9febe83ef4e55966144b2a5ab39dc13814b94e3ab6e101a34f27` | R-HMAC-SHA384, R-KEY-DATA-64 | {{Section 4.4 of RFC4231}} | RFC 4231 test case 3, 50 bytes of data, HMAC-SHA-384 |
| TC3-512 | `hmacSha512(Key = aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa, Data = dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd)` | `HMAC-SHA-512 = fa73b0089d56a284efb0f0756c890be9b1b5dbdd8ee81a3655f83e33b2279d39bf3e848279a722c806b485a47e67c807b946a337bee8942674278859e13292fb` | R-HMAC-SHA512, R-KEY-DATA-64 | {{Section 4.4 of RFC4231}} | RFC 4231 test case 3, 50 bytes of data, HMAC-SHA-512 |
| TC4-256 | `hmacSha256(Key = 0102030405060708090a0b0c0d0e0f10111213141516171819, Data = cdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcd)` | `HMAC-SHA-256 = 82558a389a443c0ea4cc819899f2083a85f0faa3e578f8077a2e3ff46729665b` | R-HMAC-SHA256, R-KEY-DATA-64-TC4 | {{Section 4.5 of RFC4231}} | RFC 4231 test case 4, HMAC-SHA-256 |
| TC4-384 | `hmacSha384(Key = 0102030405060708090a0b0c0d0e0f10111213141516171819, Data = cdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcd)` | `HMAC-SHA-384 = 3e8a69b7783c25851933ab6290af6ca77a9981480850009cc5577c6e1f573b4e6801dd23c4a7d679ccf8a386c674cffb` | R-HMAC-SHA384, R-KEY-DATA-64-TC4 | {{Section 4.5 of RFC4231}} | RFC 4231 test case 4, HMAC-SHA-384 |
| TC4-512 | `hmacSha512(Key = 0102030405060708090a0b0c0d0e0f10111213141516171819, Data = cdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcdcd)` | `HMAC-SHA-512 = b0ba465637458c6990e5a8c5f61d4af7e576d97ff94b872de76f8050361ee3dba91ca5c11aa25eb4d679275cc5788063a5f19741120c4f2de2adebeb10a298dd` | R-HMAC-SHA512, R-KEY-DATA-64-TC4 | {{Section 4.5 of RFC4231}} | RFC 4231 test case 4, HMAC-SHA-512 |
| TC5-256 | `hmacSha256(Key = 0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c, Data = 546573742057697468205472756e636174696f6e)` | `HMAC-SHA-256 = a3b6167473100ee06e0c796c2955552b` | R-HMAC-SHA256, R-TRUNC | {{Section 4.6 of RFC4231}} | RFC 4231 test case 5, HMAC-SHA-256 truncated to 128 bits |
| TC5-384 | `hmacSha384(Key = 0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c, Data = 546573742057697468205472756e636174696f6e)` | `HMAC-SHA-384 = 3abf34c3503b2a23a46efc619baef897` | R-HMAC-SHA384, R-TRUNC | {{Section 4.6 of RFC4231}} | RFC 4231 test case 5, HMAC-SHA-384 truncated to 128 bits |
| TC5-512 | `hmacSha512(Key = 0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c, Data = 546573742057697468205472756e636174696f6e)` | `HMAC-SHA-512 = 415fad6271580a531d4179bc891d87a6` | R-HMAC-SHA512, R-TRUNC | {{Section 4.6 of RFC4231}} | RFC 4231 test case 5, HMAC-SHA-512 truncated to 128 bits |
| TC6-256 | `hmacSha256(Key = 131 × aa, Data = 54657374205573696e67204c6172676572205468616e20426c6f636b2d53697a65204b6579202d2048617368204b6579204669727374)` | `HMAC-SHA-256 = 60e431591ee0b67f0d8a26aacbf5b77f8e0bc6213728c5140546040f0ee37f54` | R-HMAC-SHA256, R-KEY-128, R-LONG-KEY | {{Section 4.7 of RFC4231}} | RFC 4231 test case 6, a 131-byte key, HMAC-SHA-256 |
| TC6-384 | `hmacSha384(Key = 131 × aa, Data = 54657374205573696e67204c6172676572205468616e20426c6f636b2d53697a65204b6579202d2048617368204b6579204669727374)` | `HMAC-SHA-384 = 4ece084485813e9088d2c63a041bc5b44f9ef1012a2b588f3cd11f05033ac4c60c2ef6ab4030fe8296248df163f44952` | R-HMAC-SHA384, R-KEY-128, R-LONG-KEY | {{Section 4.7 of RFC4231}} | RFC 4231 test case 6, a 131-byte key, HMAC-SHA-384 |
| TC6-512 | `hmacSha512(Key = 131 × aa, Data = 54657374205573696e67204c6172676572205468616e20426c6f636b2d53697a65204b6579202d2048617368204b6579204669727374)` | `HMAC-SHA-512 = 80b24263c7c1a3ebb71493c1dd7be8b49b46d1f41b4aeec1121b013783f8f3526b56d037e05f2598bd0fd2215d6a1e5295e64f73f63f0aec8b915a985d786598` | R-HMAC-SHA512, R-KEY-128, R-LONG-KEY | {{Section 4.7 of RFC4231}} | RFC 4231 test case 6, a 131-byte key, HMAC-SHA-512 |
| TC7-256 | `hmacSha256(Key = 131 × aa, Data = 5468697320697320612074657374207573696e672061206c6172676572207468616e20626c6f636b2d73697a65206b657920616e642061206c6172676572207468616e20626c6f636b2d73697a6520646174612e20546865206b6579206e6565647320746f20626520686173686564206265666f7265206265696e6720757365642062792074686520484d414320616c676f726974686d2e)` | `HMAC-SHA-256 = 9b09ffa71b942fcb27635fbcd5b0e944bfdc63644f0713938a7f51535c3a35e2` | R-HMAC-SHA256, R-KEY-DATA-128, R-LONG-KEY | {{Section 4.8 of RFC4231}} | RFC 4231 test case 7, a 131-byte key and data longer than the block, HMAC-SHA-256 |
| TC7-384 | `hmacSha384(Key = 131 × aa, Data = 5468697320697320612074657374207573696e672061206c6172676572207468616e20626c6f636b2d73697a65206b657920616e642061206c6172676572207468616e20626c6f636b2d73697a6520646174612e20546865206b6579206e6565647320746f20626520686173686564206265666f7265206265696e6720757365642062792074686520484d414320616c676f726974686d2e)` | `HMAC-SHA-384 = 6617178e941f020d351e2f254e8fd32c602420feb0b8fb9adccebb82461e99c5a678cc31e799176d3860e6110c46523e` | R-HMAC-SHA384, R-KEY-DATA-128, R-LONG-KEY | {{Section 4.8 of RFC4231}} | RFC 4231 test case 7, a 131-byte key and data longer than the block, HMAC-SHA-384 |
| TC7-512 | `hmacSha512(Key = 131 × aa, Data = 5468697320697320612074657374207573696e672061206c6172676572207468616e20626c6f636b2d73697a65206b657920616e642061206c6172676572207468616e20626c6f636b2d73697a6520646174612e20546865206b6579206e6565647320746f20626520686173686564206265666f7265206265696e6720757365642062792074686520484d414320616c676f726974686d2e)` | `HMAC-SHA-512 = e37b6a775dc87dbaa4dfa9f96e5e3ffddebd71f8867289865df5a32d20cdc944b6022cac3c4982b10d5eeb55c3e4de15134676fb6de0446065c97440fa8c6a58` | R-HMAC-SHA512, R-KEY-DATA-128, R-LONG-KEY | {{Section 4.8 of RFC4231}} | RFC 4231 test case 7, a 131-byte key and data longer than the block, HMAC-SHA-512 |
| TC1-VERIFY | `hmacSha256Verify(Key = 0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b, Data = 4869205468657265, HMAC-SHA-256 = b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7)` | `true` | R-HMAC-SHA256, R-VERIFY | {{Section 4.2 of RFC4231}}; result {{Section 1 of RFC4231}} | RFC 4231 test case 1, the tag it prints is accepted |
| TC1-VERIFY-FLIPPED | `hmacSha256Verify([0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b], [48 69 20 54 68 65 72 65], [b0 34 4c 61 d8 db 38 53 5c a8 af ce af 0b f1 2b 88 1d c2 00 c9 83 3d a7 26 e9 37 6c 2e 32 cf f6])` | `false` | R-VERIFY | `python3 -c 'import hmac; print(str(hmac.compare_digest(hmac.new(bytes([11]) * 20, b"Hi There", "sha256").digest(), bytes.fromhex("b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff6"))).lower())'` | RFC 4231 test case 1, the last byte of the tag flipped in its low bit |
| TC1-VERIFY-SHORT | `hmacSha256Verify([0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b], [48 69 20 54 68 65 72 65], [b0 34 4c 61 d8 db 38 53 5c a8 af ce af 0b f1 2b 88 1d c2 00 c9 83 3d a7 26 e9 37 6c 2e 32 cf])` | `false` | R-VERIFY | `python3 -c 'import hmac; print(str(hmac.compare_digest(hmac.new(bytes([11]) * 20, b"Hi There", "sha256").digest(), bytes.fromhex("b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cf"))).lower())'` | RFC 4231 test case 1, the tag one byte short |
| TC1-VERIFY-LONG | `hmacSha256Verify([0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b 0b], [48 69 20 54 68 65 72 65], [b0 34 4c 61 d8 db 38 53 5c a8 af ce af 0b f1 2b 88 1d c2 00 c9 83 3d a7 26 e9 37 6c 2e 32 cf f7 00])` | `false` | R-VERIFY | `python3 -c 'import hmac; print(str(hmac.compare_digest(hmac.new(bytes([11]) * 20, b"Hi There", "sha256").digest(), bytes.fromhex("b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff700"))).lower())'` | RFC 4231 test case 1, the tag followed by a zero byte |
| SEQ-TC1-256 | `new HmacSha256(Key = 0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b)` | not checked | R-HMAC-SHA256 | {{Section 4.2 of RFC4231}} | RFC 4231 test case 1 through HmacSha256, in one update |
| SEQ-TC1-256-U1 | `.update(Data = 4869205468657265, 0, 8)` | not checked | | {{Section 4.2 of RFC4231}} | bytes 0 to 7 |
| SEQ-TC1-256-TAG | `.digest()` | `HMAC-SHA-256 = b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7` | | {{Section 4.2 of RFC4231}} | the tag RFC 4231 prints |
| SEQ-TC1-384 | `new HmacSha384(Key = 0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b)` | not checked | R-HMAC-SHA384 | {{Section 4.2 of RFC4231}} | RFC 4231 test case 1 through HmacSha384, in one update |
| SEQ-TC1-384-U1 | `.update(Data = 4869205468657265, 0, 8)` | not checked | | {{Section 4.2 of RFC4231}} | bytes 0 to 7 |
| SEQ-TC1-384-TAG | `.digest()` | `HMAC-SHA-384 = afd03944d84895626b0825f4ab46907f15f9dadbe4101ec682aa034c7cebc59cfaea9ea9076ede7f4af152e8b2fa9cb6` | | {{Section 4.2 of RFC4231}} | the tag RFC 4231 prints |
| SEQ-TC1-512 | `new HmacSha512(Key = 0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b)` | not checked | R-HMAC-SHA512 | {{Section 4.2 of RFC4231}} | RFC 4231 test case 1 through HmacSha512, in one update |
| SEQ-TC1-512-U1 | `.update(Data = 4869205468657265, 0, 8)` | not checked | | {{Section 4.2 of RFC4231}} | bytes 0 to 7 |
| SEQ-TC1-512-TAG | `.digest()` | `HMAC-SHA-512 = 87aa7cdea5ef619d4ff0b4241a1d6cb02379f4e2ce4ec2787ad0b30545e17cdedaa833b7d6b8a702038b274eaea3f4e4be9d914eeb61f1702e696c203a126854` | | {{Section 4.2 of RFC4231}} | the tag RFC 4231 prints |
| SEQ-TC7-256 | `new HmacSha256(Key = 131 × aa)` | not checked | R-HMAC-SHA256, R-KEY-DATA-128, R-LONG-KEY | {{Section 4.8 of RFC4231}} | RFC 4231 test case 7 through HmacSha256, in two updates that split a block |
| SEQ-TC7-256-U1 | `.update(Data = 5468697320697320612074657374207573696e672061206c6172676572207468616e20626c6f636b2d73697a65206b657920616e642061206c6172676572207468616e20626c6f636b2d73697a6520646174612e20546865206b6579206e6565647320746f20626520686173686564206265666f7265206265696e6720757365642062792074686520484d414320616c676f726974686d2e, 0, 60)` | not checked | | {{Section 4.8 of RFC4231}} | bytes 0 to 59 |
| SEQ-TC7-256-U2 | `.update(Data = 5468697320697320612074657374207573696e672061206c6172676572207468616e20626c6f636b2d73697a65206b657920616e642061206c6172676572207468616e20626c6f636b2d73697a6520646174612e20546865206b6579206e6565647320746f20626520686173686564206265666f7265206265696e6720757365642062792074686520484d414320616c676f726974686d2e, 60, 92)` | not checked | | {{Section 4.8 of RFC4231}} | bytes 60 to 151 |
| SEQ-TC7-256-TAG | `.digest()` | `HMAC-SHA-256 = 9b09ffa71b942fcb27635fbcd5b0e944bfdc63644f0713938a7f51535c3a35e2` | | {{Section 4.8 of RFC4231}} | the tag RFC 4231 prints |
| SEQ-TC7-384 | `new HmacSha384(Key = 131 × aa)` | not checked | R-HMAC-SHA384, R-KEY-DATA-128, R-LONG-KEY | {{Section 4.8 of RFC4231}} | RFC 4231 test case 7 through HmacSha384, in two updates that split a block |
| SEQ-TC7-384-U1 | `.update(Data = 5468697320697320612074657374207573696e672061206c6172676572207468616e20626c6f636b2d73697a65206b657920616e642061206c6172676572207468616e20626c6f636b2d73697a6520646174612e20546865206b6579206e6565647320746f20626520686173686564206265666f7265206265696e6720757365642062792074686520484d414320616c676f726974686d2e, 0, 100)` | not checked | | {{Section 4.8 of RFC4231}} | bytes 0 to 99 |
| SEQ-TC7-384-U2 | `.update(Data = 5468697320697320612074657374207573696e672061206c6172676572207468616e20626c6f636b2d73697a65206b657920616e642061206c6172676572207468616e20626c6f636b2d73697a6520646174612e20546865206b6579206e6565647320746f20626520686173686564206265666f7265206265696e6720757365642062792074686520484d414320616c676f726974686d2e, 100, 52)` | not checked | | {{Section 4.8 of RFC4231}} | bytes 100 to 151 |
| SEQ-TC7-384-TAG | `.digest()` | `HMAC-SHA-384 = 6617178e941f020d351e2f254e8fd32c602420feb0b8fb9adccebb82461e99c5a678cc31e799176d3860e6110c46523e` | | {{Section 4.8 of RFC4231}} | the tag RFC 4231 prints |
| SEQ-TC7-512 | `new HmacSha512(Key = 131 × aa)` | not checked | R-HMAC-SHA512, R-KEY-DATA-128, R-LONG-KEY | {{Section 4.8 of RFC4231}} | RFC 4231 test case 7 through HmacSha512, in two updates that split a block |
| SEQ-TC7-512-U1 | `.update(Data = 5468697320697320612074657374207573696e672061206c6172676572207468616e20626c6f636b2d73697a65206b657920616e642061206c6172676572207468616e20626c6f636b2d73697a6520646174612e20546865206b6579206e6565647320746f20626520686173686564206265666f7265206265696e6720757365642062792074686520484d414320616c676f726974686d2e, 0, 100)` | not checked | | {{Section 4.8 of RFC4231}} | bytes 0 to 99 |
| SEQ-TC7-512-U2 | `.update(Data = 5468697320697320612074657374207573696e672061206c6172676572207468616e20626c6f636b2d73697a65206b657920616e642061206c6172676572207468616e20626c6f636b2d73697a6520646174612e20546865206b6579206e6565647320746f20626520686173686564206265666f7265206265696e6720757365642062792074686520484d414320616c676f726974686d2e, 100, 52)` | not checked | | {{Section 4.8 of RFC4231}} | bytes 100 to 151 |
| SEQ-TC7-512-TAG | `.digest()` | `HMAC-SHA-512 = e37b6a775dc87dbaa4dfa9f96e5e3ffddebd71f8867289865df5a32d20cdc944b6022cac3c4982b10d5eeb55c3e4de15134676fb6de0446065c97440fa8c6a58` | | {{Section 4.8 of RFC4231}} | the tag RFC 4231 prints |

Truncate: TC5-256 to 128 bits

Truncate: TC5-384 to 128 bits

Truncate: TC5-512 to 128 bits
