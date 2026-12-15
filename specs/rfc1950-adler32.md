---
title: "nish/compress/checksum — Adler-32"
abbrev: nish/compress/checksum
docname: draft-rfc1950-adler32-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-11
author:
  - name: Nish Authors
    org: nish
normative:
  RFC1950:
--- abstract

Status: proposed. Module: std/compress/checksum.ts (nish/compress/checksum).
The Adler-32 checksum of a window of a byte array, as RFC 1950 Section 2.2
defines it for the trailer of a zlib stream and Section 9 prints it in C.
vector reads only RFC 1950's top-level headings, so the citations below
name Sections 2 and 8, whose text holds Sections 2.2 and 8.2.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

RFC 1950 prints no sample checksum. Every vector below takes its expected
value from Python's zlib.adler32, which `spec check --run-sources` runs.

The module sums bytes without reducing them for up to 5552 bytes at a time,
the bound RFC 1950 Section 8.2 gives, so the vectors test inputs shorter
than that block, exactly one block long, and one byte past it.

# Interface

~~~ ts-interface
// module: nish/compress/checksum
export const adler32 = (buf: u8[] /* window */): i64
~~~

# The Checksum

> Adler-32 is composed of two sums accumulated per byte: s1 is the sum of all bytes, s2 is the sum of all s1 values. Both sums are done modulo 65521. s1 is initialized to 1, s2 to zero.  The Adler-32 checksum is stored as s2*65536 + s1 in most- significant-byte first (network) order.
> {{Section 2 of RFC1950}}
{: #R-ADLER gi="blockquote"}

adler32 MUST return the value s2*65536 + s1 as a non-negative integer, not
its bytes in network order.
{: #R-VALUE}

~~~ ts-property
// P-RANGE covers R-ADLER, R-VALUE — both sums are below 65521, so the value is too
forall (b: u8[] /* 0..256 */) => adler32(b) >= 0 && adler32(b) % 65536 < 65521 && adler32(b) < 4293984256
~~~

~~~ ts-property
// P-ZEROES covers R-ADLER, R-VALUE — a run of zero bytes leaves s1 at 1, and each zero byte adds 1 to s2
// samples: 64
forall (n: i32 /* 0..4096 */) => adler32(zeros(n)) % 65536 === 1 && adler32(zeros(n).concat(zeros(1))) - adler32(zeros(n)) === 65536
~~~

# The Block {#block}

> The modulo on unsigned long accumulators can be delayed for 5552 bytes, so the modulo operation time is negligible.
> {{Section 8 of RFC1950}}
{: #R-BLOCK gi="blockquote"}

~~~ ts-property
// P-APPEND-ZERO covers R-ADLER, R-BLOCK — a zero byte appended keeps s1 and adds it to s2, either side of the 5552-byte block
forall (b: u8[] /* 0..128 */) =>
  {
    const m = fill(255, 5480).concat(b)
    const a = adler32(m)
    const s1 = a % 65536
    return adler32(m.concat(zeros(1))) === (a - s1 + s1 * 65536) % 4293984256 + s1
  }
~~~

# Out of Scope

This contract tests adler32; every other function and class of
nish/compress/checksum is declared out of scope below.

Out of scope: Crc32, a class that holds a running CRC-32 across calls, RFC 1952's checksum, not RFC 1950's

Out of scope: crc32, the CRC-32 of RFC 1952, which its own contract tests

Out of scope: adler32Update, a running Adler-32 continued over another window, which panics on a bad window

Out of scope: adler32Range, an internal form of adler32 that takes an end offset in place of a length

# Test Vectors

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| EMPTY | `adler32([])` | `1` | R-ADLER, R-VALUE | `python3 -c 'import zlib; print(zlib.adler32(b""))'` | the empty input leaves s1 at 1 and s2 at 0 |
| ONE | `adler32("a")` | `6422626` | R-ADLER | `python3 -c 'import zlib; print(zlib.adler32(b"a"))'` | one byte |
| CHECK | `adler32("123456789")` | `152961502` | R-ADLER | `python3 -c 'import zlib; print(zlib.adler32(b"123456789"))'` | the nine digits of the common check string |
| WIKIPEDIA | `adler32("Wikipedia")` | `300286872` | R-ADLER, R-VALUE | `python3 -c 'import zlib; print(zlib.adler32(b"Wikipedia"))'` | the worked example, 0x11e60398 |
| FF-5551 | `adler32(5551 × ff)` | `1443076749` | R-BLOCK | `python3 -c 'import zlib; print(zlib.adler32(b"\xff" * 5551))'` | one byte short of a block of 0xff |
| FF-5552 | `adler32(5552 × ff)` | `4052720524` | R-BLOCK | `python3 -c 'import zlib; print(zlib.adler32(b"\xff" * 5552))'` | exactly one block of 0xff, the most an unreduced sum holds |
| FF-5553 | `adler32(5553 × ff)` | `2385091723` | R-BLOCK | `python3 -c 'import zlib; print(zlib.adler32(b"\xff" * 5553))'` | one byte past a block of 0xff |
| FF-11104 | `adler32(11104 × ff)` | `4285478694` | R-BLOCK | `python3 -c 'import zlib; print(zlib.adler32(b"\xff" * 11104))'` | two whole blocks of 0xff |
| A-5552 | `adler32(5552 × 61)` | `1194539049` | R-BLOCK | `python3 -c 'import zlib; print(zlib.adler32(b"a" * 5552))'` | one block of "a" |
| Z4169-FF-16659 | `adler32(concat(4169 × 00, 16659 × ff))` | `3088373166` | R-BLOCK | `python3 -c 'import zlib; print(zlib.adler32(b"\x00" * 4169 + b"\xff" * 16659))'` | 4169 zero bytes then three blocks of 0xff, where blocks of 5553 bytes would carry an s1 that overflows a later block's s2 |
