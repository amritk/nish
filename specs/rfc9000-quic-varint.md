---
title: "nish/net/quic-packet — QUIC Variable-Length Integers and Packet Numbers"
abbrev: nish/net/quic-packet varints
docname: draft-rfc9000-quic-varint-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-25
author:
  - name: Nish Authors
    org: nish
normative:
  RFC9000:
--- abstract

Status: proposed. Module: std/net/quic-packet.ts (nish/net/quic-packet).
The variable-length integers of RFC 9000 Section 16 and the packet number
recovery of its Section 17.1, tested on the samples RFC 9000 prints in
Appendix A.1 and Appendix A.3.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

A peer chooses every byte these functions read, so each one answers a value
outside its range for an input it refuses, and never panics.

RFC 9000 Appendix A.1 prints four encodings and a fifth that is longer than
its value needs. Appendix A.3 prints one packet number, in hexadecimal. Two
vectors that write an A.1 encoding cite the bytes the RFC prints. No check
compares an integer with the RFC's text, so every other accepted input takes
its expected value from a line of Python that computes it from the RFC's
formula, which `spec check --run-sources` runs. A refused input cites the
section below that refuses it.

# Interface

~~~ ts-interface
// module: nish/net/quic-packet
export const quicVarintSize = (value: i64): i32
export const quicVarintPut = (buf: u8[] /* out 8 */, value: i64, size: i32): u8[] | null
export const quicVarintRead = (bytes: u8[], at: i32, end: i32): i64
export const quicPacketNumberDecode = (largestPn: i64, truncatedPn: i64, pnLength: i32): i64
~~~

quicVarintPut writes into the caller's array at an offset and answers the
offset after the integer, or -1. A vector gives the bytes it wrote, and `null`
for the -1.

# The Encoding {#encoding}

> The QUIC variable-length integer encoding reserves the two most significant bits of the first byte to encode the base-2 logarithm of the integer encoding length in bytes.  The integer value is encoded on the remaining bits, in network byte order.
> {{Section 16 of RFC9000}}
{: #R-PREFIX gi="blockquote"}

> This means that integers are encoded on 1, 2, 4, or 8 bytes and can encode 6-, 14-, 30-, or 62-bit values, respectively.
> {{Section 16 of RFC9000}}
{: #R-WIDTHS gi="blockquote"}

> Values do not need to be encoded on the minimum number of bytes necessary, with the sole exception of the Frame Type field
> {{Section 16 of RFC9000}}
{: #R-LONGER gi="blockquote"}

quicVarintRead MUST return the value of the integer whose first byte is at
offset at, reading no byte at or after offset end.
{: #R-READ}

quicVarintSize MUST return the fewest bytes, of 1, 2, 4 and 8, that encode the
value.
{: #R-SIZE}

quicVarintPut MUST write the value in exactly size bytes, whether or not fewer
would hold it.
{: #R-PUT}

~~~ ts-property
// P-READ-RANGE covers R-WIDTHS, R-READ-REFUSED — any bytes read as -1 or as a value of at most 62 bits
forall (b: u8[] /* 0..12 */) =>
  {
    const v = quicVarintRead(b, 0, b.length)
    return v >= -1 && v <= 4611686018427387903
  }
~~~

~~~ ts-property
// P-ROUND-TRIP covers R-PREFIX, R-SIZE, R-PUT, R-READ — a value put in the bytes it needs reads back
forall (v: i64 /* 0..4611686018427387903 */) =>
  {
    const e = unwrap(quicVarintPut(v, quicVarintSize(v)))
    return e.length === quicVarintSize(v) && quicVarintRead(e, 0, e.length) === v
  }
~~~

~~~ ts-property
// P-WIDER covers R-LONGER, R-PUT, R-READ — a value of at most 6 bits reads back from all four lengths
forall (v: i64 /* 0..63 */) => quicVarintRead(unwrap(quicVarintPut(v, 1)), 0, 1) === v && quicVarintRead(unwrap(quicVarintPut(v, 2)), 0, 2) === v && quicVarintRead(unwrap(quicVarintPut(v, 4)), 0, 4) === v && quicVarintRead(unwrap(quicVarintPut(v, 8)), 0, 8) === v
~~~

# Refused Integers {#refused-integers}

quicVarintRead MUST return -1 when at is outside the array, when end is past
the end of the array, and when the integer runs past end.
{: #R-READ-REFUSED}

The arrays the vectors give it are these, and an empty one, `""`:

~~~ text
cut = c2197c5eff14e8
four = 9d7f3e7d
one = 25
two = 2525
~~~

quicVarintSize MUST return 0 for a value that no length encodes, one below 0
or above 2^62-1.
{: #R-SIZE-REFUSED}

quicVarintPut MUST return `null` when size is a length other than 1, 2, 4 and
8, when the value needs more than size bytes, and when the value is below 0 or
above 2^62-1.
{: #R-PUT-REFUSED}

~~~ ts-property
// P-TRUNCATED covers R-READ-REFUSED — an 8-byte integer cut anywhere is refused
forall (v: i64 /* 1073741824..4611686018427387903 */, n: i32 /* 0..7 */) => quicVarintRead(unwrap(quicVarintPut(v, 8)).slice(0, n), 0, n) === -1
~~~

# The Packet Number {#packet-number}

> Once header protection is removed, the packet number is decoded by finding the packet number value that is closest to the next expected packet.  The next expected packet is the highest received packet number plus one.
> {{Section 17.1 of RFC9000}}
{: #R-CLOSEST gi="blockquote"}

> Packet numbers are integers in the range 0 to 2^62-1
> {{Section 17.1 of RFC9000}}
{: #R-PN-RANGE gi="blockquote"}

quicPacketNumberDecode MUST return the packet number that ends in the
truncated one and is closest to the one after largestPn, which is -1 before
any packet has been received.
{: #R-DECODE}

Definition: Of two packet numbers equally close to the expected one, the
answer is the higher, as in RFC 9000's Figure 47.
{: #R-DECODE-TIE}

Definition: The packet number after 2^62-1 is 2^62, which no packet carries.
When largestPn is 2^62-1, a truncated number from 0 to half the window
therefore decodes one window lower. RFC 9000's Figure 47 answers 2^62 plus
the truncated number there.
{: #R-DECODE-LAST}

~~~ ts-property
// P-DECODE covers R-CLOSEST, R-DECODE, R-PN-RANGE — every packet number up to 127 past the largest comes back from its low byte
forall (l: i64 /* 0..4611686018427387776 */, d: i64 /* 1..127 */) => quicPacketNumberDecode(l, (l + d) % 256, 1) === l + d
~~~

~~~ ts-property
// P-DECODE-RANGE covers R-PN-RANGE, R-DECODE-LAST — near the last packet number, the answer stays in range and keeps its low byte
forall (l: i64 /* 4611686018427387392..4611686018427387903 */, t: i64 /* 0..255 */) =>
  {
    const pn = quicPacketNumberDecode(l, t, 1)
    return pn >= 0 && pn <= 4611686018427387903 && pn % 256 === t
  }
~~~

# Refused Packet Numbers {#refused-packet-numbers}

quicPacketNumberDecode MUST return -1 when pnLength is outside 1 to 4, when
largestPn is below -1 or above 2^62-1, and when truncatedPn is negative or
does not fit in pnLength bytes.
{: #R-DECODE-REFUSED}

# Out of Scope

This contract tests the four functions above. Every other function and class
of nish/net/quic-packet is declared out of scope below.

Out of scope: QuicHeader, a class the packet functions fill, not an integer codec; its fields are a parsed header

Out of scope: QuicKeys, a class the packet functions fill, not an integer codec; it holds what RFC 9001's packet protection needs or answers

Out of scope: QuicInitialSecrets, a class the packet functions fill, not an integer codec; it holds what RFC 9001's packet protection needs or answers

Out of scope: QuicPacket, a class the packet functions fill, not an integer codec; it holds what RFC 9001's packet protection needs or answers

Out of scope: quicPacketGrow, a helper that grows an output array and encodes nothing

Out of scope: quicVarintPushSized, quicVarintPut on an array grown to fit, whose answer is the array itself

Out of scope: quicVarintPush, quicVarintPushSized at the length quicVarintSize gives

Out of scope: quicVarintLength, the length a first byte gives, held by tests/link/net_quic_packet

Out of scope: quicPacketNumberLength, RFC 9000 Appendix A.2's choice of a length to send, held by tests/link/net_quic_packet

Out of scope: quicPacketCopy, a helper that copies bytes and encodes nothing

Out of scope: quicLongHeaderSize, part of reading or writing a packet header, held by tests/link/net_quic_packet

Out of scope: quicPutLongHeader, part of reading or writing a packet header, held by tests/link/net_quic_packet

Out of scope: quicLongHeader, part of reading or writing a packet header, held by tests/link/net_quic_packet

Out of scope: quicPutShortHeader, part of reading or writing a packet header, held by tests/link/net_quic_packet

Out of scope: quicShortHeader, part of reading or writing a packet header, held by tests/link/net_quic_packet

Out of scope: quicParseHeaderInto, part of reading or writing a packet header, held by tests/link/net_quic_packet

Out of scope: quicParseHeader, part of reading or writing a packet header, held by tests/link/net_quic_packet

Out of scope: quicInitialSecrets, packet protection, which is RFC 9001's

Out of scope: quicKeys, packet protection, which is RFC 9001's

Out of scope: quicKeyUpdateSecret, packet protection, which is RFC 9001's

Out of scope: quicKeysUpdate, packet protection, which is RFC 9001's

Out of scope: quicKeysWipe, packet protection, which is RFC 9001's

Out of scope: QuicKeysSlot, a class the packet functions fill, not an integer codec; it holds what RFC 9001's packet protection needs or answers

Out of scope: quicKeysInto, packet protection, which is RFC 9001's

Out of scope: quicKeysUpdateInto, packet protection, which is RFC 9001's

Out of scope: quicKeyUpdateSecretInto, packet protection, which is RFC 9001's

Out of scope: quicKeysHeldInto, packet protection, which is RFC 9001's

Out of scope: quicKeyUpdateSecretHeldInto, packet protection, which is RFC 9001's

Out of scope: quicInitialSecretsInto, packet protection, which is RFC 9001's

Out of scope: quicSealInPlace, packet protection, which is RFC 9001's

Out of scope: quicSealPacket, packet protection, which is RFC 9001's

Out of scope: quicUnprotectHeader, packet protection, which is RFC 9001's

Out of scope: quicRemoveHeaderProtection, packet protection, which is RFC 9001's

Out of scope: quicDecryptPayload, packet protection, which is RFC 9001's

Out of scope: quicDecryptPacket, packet protection, which is RFC 9001's

Out of scope: quicOpenPacket, packet protection, which is RFC 9001's

Out of scope: quicRetryIntegrityTag, the Retry packet and its integrity tag, which is RFC 9001's

Out of scope: quicRetryPacket, the Retry packet and its integrity tag, which is RFC 9001's

Out of scope: quicRetryVerify, the Retry packet and its integrity tag, which is RFC 9001's

# Test Vectors

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| READ-A1-8 | `quicVarintRead([c2 19 7c 5e ff 14 e8 8c], 0, 8)` | `151288809941952652` | R-PREFIX, R-WIDTHS, R-READ | `python3 -c 'b = bytes.fromhex("c2197c5eff14e88c"); print(int.from_bytes(b, "big") % 2**(8 * len(b) - 2))'` | RFC 9000 §A.1: the eight-byte sample |
| READ-A1-4 | `quicVarintRead([9d 7f 3e 7d], 0, 4)` | `494878333` | R-PREFIX, R-WIDTHS, R-READ | `python3 -c 'b = bytes.fromhex("9d7f3e7d"); print(int.from_bytes(b, "big") % 2**(8 * len(b) - 2))'` | RFC 9000 §A.1: the four-byte sample |
| READ-A1-2 | `quicVarintRead([7b bd], 0, 2)` | `15293` | R-PREFIX, R-WIDTHS, R-READ | `python3 -c 'b = bytes.fromhex("7bbd"); print(int.from_bytes(b, "big") % 2**(8 * len(b) - 2))'` | RFC 9000 §A.1: the two-byte sample |
| READ-A1-1 | `quicVarintRead([25], 0, 1)` | `37` | R-PREFIX, R-WIDTHS, R-READ | `python3 -c 'b = bytes.fromhex("25"); print(int.from_bytes(b, "big") % 2**(8 * len(b) - 2))'` | RFC 9000 §A.1: the one-byte sample |
| READ-A1-LONGER | `quicVarintRead(the two-byte sequence = 4025, 0, 2)` | `37` | R-LONGER, R-READ | `python3 -c 'b = bytes.fromhex("4025"); print(int.from_bytes(b, "big") % 2**(8 * len(b) - 2))'` | RFC 9000 §A.1: 37 in two bytes |
| READ-OFFSET | `quicVarintRead([ff ff 7b bd], 2, 4)` | `15293` | R-READ | `python3 -c 'b = bytes.fromhex("7bbd"); print(int.from_bytes(b, "big") % 2**(8 * len(b) - 2))'` | an integer that starts at offset 2 |
| READ-NEXT-BYTES | `quicVarintRead([25 ff ff], 0, 3)` | `37` | R-READ | `python3 -c 'b = bytes.fromhex("25"); print(int.from_bytes(b, "big") % 2**(8 * len(b) - 2))'` | the bytes after the integer are not read |
| READ-MAX | `quicVarintRead([ff ff ff ff ff ff ff ff], 0, 8)` | `4611686018427387903` | R-WIDTHS, R-READ | `python3 -c 'b = bytes.fromhex("ffffffffffffffff"); print(int.from_bytes(b, "big") % 2**(8 * len(b) - 2))'` | the largest integer, 2^62-1 |
| PUT-A1-8 | `quicVarintPut(151288809941952652, 8)` | `[c2 19 7c 5e ff 14 e8 8c]` | R-PREFIX, R-WIDTHS, R-PUT | `python3 -c 'v, n = 151288809941952652, 8; print((v + (n.bit_length() - 1) * 2**(8 * n - 2)).to_bytes(n, "big").hex())'` | RFC 9000 §A.1: the eight-byte sample, written |
| PUT-A1-4 | `quicVarintPut(494878333, 4)` | `[9d 7f 3e 7d]` | R-PREFIX, R-WIDTHS, R-PUT | {{Section A.1 of RFC9000}} | RFC 9000 §A.1: the four-byte sample, written |
| PUT-A1-2 | `quicVarintPut(15293, 2)` | `[7b bd]` | R-PREFIX, R-WIDTHS, R-PUT | `python3 -c 'v, n = 15293, 2; print((v + (n.bit_length() - 1) * 2**(8 * n - 2)).to_bytes(n, "big").hex())'` | RFC 9000 §A.1: the two-byte sample, written |
| PUT-A1-1 | `quicVarintPut(37, 1)` | `[25]` | R-PREFIX, R-WIDTHS, R-PUT | `python3 -c 'v, n = 37, 1; print((v + (n.bit_length() - 1) * 2**(8 * n - 2)).to_bytes(n, "big").hex())'` | RFC 9000 §A.1: the one-byte sample, written |
| PUT-A1-LONGER | `quicVarintPut(37, 2)` | `the two-byte sequence = 4025` | R-LONGER, R-PUT | {{Section A.1 of RFC9000}} | RFC 9000 §A.1: 37 in two bytes, written |
| PUT-MAX | `quicVarintPut(4611686018427387903, 8)` | `[ff ff ff ff ff ff ff ff]` | R-WIDTHS, R-PUT | `python3 -c 'v, n = 4611686018427387903, 8; print((v + (n.bit_length() - 1) * 2**(8 * n - 2)).to_bytes(n, "big").hex())'` | the largest integer, 2^62-1 |
| PUT-FULL-1 | `quicVarintPut(63, 1)` | `[3f]` | R-WIDTHS, R-PUT | `python3 -c 'v, n = 63, 1; print((v + (n.bit_length() - 1) * 2**(8 * n - 2)).to_bytes(n, "big").hex())'` | the largest integer of length 1 |
| PUT-FULL-2 | `quicVarintPut(16383, 2)` | `[7f ff]` | R-WIDTHS, R-PUT | `python3 -c 'v, n = 16383, 2; print((v + (n.bit_length() - 1) * 2**(8 * n - 2)).to_bytes(n, "big").hex())'` | the largest integer of length 2 |
| PUT-FULL-4 | `quicVarintPut(1073741823, 4)` | `[bf ff ff ff]` | R-WIDTHS, R-PUT | `python3 -c 'v, n = 1073741823, 4; print((v + (n.bit_length() - 1) * 2**(8 * n - 2)).to_bytes(n, "big").hex())'` | the largest integer of length 4 |
| SIZE-A1-8 | `quicVarintSize(151288809941952652)` | `8` | R-WIDTHS, R-SIZE | `python3 -c 'print(next(n for n in (1, 2, 4, 8) if 151288809941952652 < 2**(8 * n - 2)))'` | RFC 9000 §A.1: the value of the eight-byte sample |
| SIZE-A1-4 | `quicVarintSize(494878333)` | `4` | R-WIDTHS, R-SIZE | `python3 -c 'print(next(n for n in (1, 2, 4, 8) if 494878333 < 2**(8 * n - 2)))'` | RFC 9000 §A.1: the value of the four-byte sample |
| SIZE-A1-2 | `quicVarintSize(15293)` | `2` | R-WIDTHS, R-SIZE | `python3 -c 'print(next(n for n in (1, 2, 4, 8) if 15293 < 2**(8 * n - 2)))'` | RFC 9000 §A.1: the value of the two-byte sample |
| SIZE-A1-1 | `quicVarintSize(37)` | `1` | R-WIDTHS, R-SIZE | `python3 -c 'print(next(n for n in (1, 2, 4, 8) if 37 < 2**(8 * n - 2)))'` | RFC 9000 §A.1: the value of the one-byte sample |
| SIZE-LEAST-1 | `quicVarintSize(0)` | `1` | R-WIDTHS, R-SIZE | `python3 -c 'print(next(n for n in (1, 2, 4, 8) if 0 < 2**(8 * n - 2)))'` | the least value of length 1 |
| SIZE-GREATEST-1 | `quicVarintSize(63)` | `1` | R-WIDTHS, R-SIZE | `python3 -c 'print(next(n for n in (1, 2, 4, 8) if 63 < 2**(8 * n - 2)))'` | the greatest value of length 1 |
| SIZE-LEAST-2 | `quicVarintSize(64)` | `2` | R-WIDTHS, R-SIZE | `python3 -c 'print(next(n for n in (1, 2, 4, 8) if 64 < 2**(8 * n - 2)))'` | the least value of length 2 |
| SIZE-GREATEST-2 | `quicVarintSize(16383)` | `2` | R-WIDTHS, R-SIZE | `python3 -c 'print(next(n for n in (1, 2, 4, 8) if 16383 < 2**(8 * n - 2)))'` | the greatest value of length 2 |
| SIZE-LEAST-4 | `quicVarintSize(16384)` | `4` | R-WIDTHS, R-SIZE | `python3 -c 'print(next(n for n in (1, 2, 4, 8) if 16384 < 2**(8 * n - 2)))'` | the least value of length 4 |
| SIZE-GREATEST-4 | `quicVarintSize(1073741823)` | `4` | R-WIDTHS, R-SIZE | `python3 -c 'print(next(n for n in (1, 2, 4, 8) if 1073741823 < 2**(8 * n - 2)))'` | the greatest value of length 4 |
| SIZE-LEAST-8 | `quicVarintSize(1073741824)` | `8` | R-WIDTHS, R-SIZE | `python3 -c 'print(next(n for n in (1, 2, 4, 8) if 2**30 < 2**(8 * n - 2)))'` | the least value of length 8 |
| SIZE-GREATEST-8 | `quicVarintSize(4611686018427387903)` | `8` | R-WIDTHS, R-SIZE | `python3 -c 'print(next(n for n in (1, 2, 4, 8) if 4611686018427387903 < 2**(8 * n - 2)))'` | the greatest value of length 8 |
| READ-CUT-8 | `quicVarintRead(cut = c2197c5eff14e8, 0, 7)` | `-1` | R-READ-REFUSED | {{refused-integers}} | an eight-byte integer cut at seven |
| READ-CUT-4 | `quicVarintRead(four = 9d7f3e7d, 0, 3)` | `-1` | R-READ-REFUSED | {{refused-integers}} | a four-byte integer with end one short of it |
| READ-AT-END | `quicVarintRead(one = 25, 1, 1)` | `-1` | R-READ-REFUSED | {{refused-integers}} | at is the length of the array |
| READ-EMPTY | `quicVarintRead([], 0, 0)` | `-1` | R-READ-REFUSED | {{refused-integers}} | an empty array |
| READ-AT-NEGATIVE | `quicVarintRead(one = 25, -1, 1)` | `-1` | R-READ-REFUSED | {{refused-integers}} | at is below 0 |
| READ-END-PAST | `quicVarintRead(one = 25, 0, 2)` | `-1` | R-READ-REFUSED | {{refused-integers}} | end is one past the array |
| READ-END-BEFORE | `quicVarintRead(two = 2525, 1, 1)` | `-1` | R-READ-REFUSED | {{refused-integers}} | at is in the array and equal to end |
| SIZE-NEGATIVE | `quicVarintSize(-1)` | `0` | R-SIZE-REFUSED | {{refused-integers}} | a value below 0 |
| SIZE-PAST-MAX | `quicVarintSize(4611686018427387904)` | `0` | R-SIZE-REFUSED | {{refused-integers}} | 2^62, one past the largest integer |
| PUT-NEGATIVE | `quicVarintPut(-1, 8)` | `null` | R-PUT-REFUSED | {{refused-integers}} | a value below 0 |
| PUT-PAST-MAX | `quicVarintPut(4611686018427387904, 8)` | `null` | R-PUT-REFUSED | {{refused-integers}} | 2^62, one past the largest integer |
| PUT-SHORT-6-BITS | `quicVarintPut(64, 1)` | `null` | R-PUT-REFUSED | {{refused-integers}} | a six-bit length is too short by one |
| PUT-SHORT-14-BITS | `quicVarintPut(16384, 2)` | `null` | R-PUT-REFUSED | {{refused-integers}} | a 14-bit length is too short by one |
| PUT-SHORT-30-BITS | `quicVarintPut(1073741824, 4)` | `null` | R-PUT-REFUSED | {{refused-integers}} | a 30-bit length is too short by one |
| PUT-SIZE-0 | `quicVarintPut(0, 0)` | `null` | R-PUT-REFUSED | {{refused-integers}} | no integer has no bytes |
| PUT-SIZE-3 | `quicVarintPut(37, 3)` | `null` | R-PUT-REFUSED | {{refused-integers}} | no integer has three bytes |
| PUT-SIZE-5 | `quicVarintPut(37, 5)` | `null` | R-PUT-REFUSED | {{refused-integers}} | no integer has five bytes |
| PUT-SIZE-16 | `quicVarintPut(37, 16)` | `null` | R-PUT-REFUSED | {{refused-integers}} | no integer has sixteen bytes |
| DECODE-A3 | `quicPacketNumberDecode(2821665002, 39730, 2)` | `2821692210` | R-CLOSEST, R-DECODE | `python3 -c 'L, t, w = 2821665002, 39730, 256**2; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | RFC 9000 §A.3: 0x9b32 after 0xa82f30ea is 0xa82f9b32 |
| DECODE-FIRST | `quicPacketNumberDecode(-1, 0, 1)` | `0` | R-CLOSEST, R-DECODE | `python3 -c 'L, t, w = -1, 0, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | the first packet of a connection |
| DECODE-NEXT | `quicPacketNumberDecode(255, 0, 1)` | `256` | R-CLOSEST, R-DECODE | `python3 -c 'L, t, w = 255, 0, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | the expected packet, in a new window |
| DECODE-UP | `quicPacketNumberDecode(254, 0, 1)` | `256` | R-CLOSEST, R-DECODE | `python3 -c 'L, t, w = 254, 0, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | one past the expected packet, a window up |
| DECODE-UP-EDGE | `quicPacketNumberDecode(384, 0, 1)` | `512` | R-CLOSEST, R-DECODE | `python3 -c 'L, t, w = 384, 0, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | 127 past the expected packet, a window up |
| DECODE-UP-TIE | `quicPacketNumberDecode(383, 0, 1)` | `512` | R-DECODE, R-DECODE-TIE | `python3 -c 'L, t, w = 383, 0, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | 256 and 512 are equally close to 384 |
| DECODE-SAME-EDGE | `quicPacketNumberDecode(382, 0, 1)` | `256` | R-CLOSEST, R-DECODE | `python3 -c 'L, t, w = 382, 0, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | 127 before the expected packet, in the same window |
| DECODE-SAME-TIE | `quicPacketNumberDecode(255, 128, 1)` | `384` | R-DECODE, R-DECODE-TIE | `python3 -c 'L, t, w = 255, 128, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | 128 and 384 are equally close to 256 |
| DECODE-DOWN-EDGE | `quicPacketNumberDecode(255, 129, 1)` | `129` | R-CLOSEST, R-DECODE | `python3 -c 'L, t, w = 255, 129, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | 127 before the expected packet, a window down |
| DECODE-DOWN | `quicPacketNumberDecode(256, 255, 1)` | `255` | R-CLOSEST, R-DECODE | `python3 -c 'L, t, w = 256, 255, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | two before the expected packet, a window down |
| DECODE-LOW | `quicPacketNumberDecode(0, 255, 1)` | `255` | R-CLOSEST, R-DECODE | `python3 -c 'L, t, w = 0, 255, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | far past the expected packet, with no window below |
| DECODE-LENGTH-3 | `quicPacketNumberDecode(16777214, 1, 3)` | `16777217` | R-CLOSEST, R-DECODE | `python3 -c 'L, t, w = 16777214, 1, 256**3; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | three bytes, a window up |
| DECODE-LENGTH-4 | `quicPacketNumberDecode(4294967294, 1, 4)` | `4294967297` | R-CLOSEST, R-DECODE | `python3 -c 'L, t, w = 4294967294, 1, 256**4; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | four bytes, a window up |
| DECODE-LENGTH-4-DOWN | `quicPacketNumberDecode(4294967296, 4294967295, 4)` | `4294967295` | R-CLOSEST, R-DECODE | `python3 -c 'L, t, w = 4294967296, 4294967295, 256**4; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | four bytes, a window down |
| DECODE-TOP | `quicPacketNumberDecode(4611686018427387902, 255, 1)` | `4611686018427387903` | R-CLOSEST, R-DECODE, R-PN-RANGE | `python3 -c 'L, t, w = 4611686018427387902, 255, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | the last packet number |
| DECODE-TOP-NO-WRAP | `quicPacketNumberDecode(4611686018427387902, 0, 1)` | `4611686018427387648` | R-DECODE, R-PN-RANGE | `python3 -c 'L, t, w = 4611686018427387902, 0, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | no window above 2^62-1 |
| DECODE-AFTER-LAST | `quicPacketNumberDecode(4611686018427387903, 0, 1)` | `4611686018427387648` | R-PN-RANGE, R-DECODE-LAST | `python3 -c 'L, t, w = 4611686018427387903, 0, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | after the last packet number, a window down |
| DECODE-AFTER-LAST-HALF | `quicPacketNumberDecode(4611686018427387903, 128, 1)` | `4611686018427387776` | R-PN-RANGE, R-DECODE-LAST | `python3 -c 'L, t, w = 4611686018427387903, 128, 256**1; e = L + 1; c = e - e % w + t; print(min((x for x in (c - w, c, c + w) if 0 <= x < 2**62), key=lambda x: (abs(x - e), -x)))'` | after the last packet number, half a window past it, a window down |
| DECODE-REFUSED-LENGTH-0 | `quicPacketNumberDecode(0, 0, 0)` | `-1` | R-DECODE-REFUSED | {{refused-packet-numbers}} | pnLength is 0 |
| DECODE-REFUSED-LENGTH-5 | `quicPacketNumberDecode(0, 0, 5)` | `-1` | R-DECODE-REFUSED | {{refused-packet-numbers}} | pnLength is 5 |
| DECODE-REFUSED-LARGEST-LOW | `quicPacketNumberDecode(-2, 0, 1)` | `-1` | R-DECODE-REFUSED | {{refused-packet-numbers}} | largestPn is below -1 |
| DECODE-REFUSED-LARGEST-HIGH | `quicPacketNumberDecode(4611686018427387904, 0, 1)` | `-1` | R-DECODE-REFUSED | {{refused-packet-numbers}} | largestPn is 2^62 |
| DECODE-REFUSED-NEGATIVE | `quicPacketNumberDecode(0, -1, 1)` | `-1` | R-DECODE-REFUSED | {{refused-packet-numbers}} | truncatedPn is below 0 |
| DECODE-REFUSED-WIDE-1 | `quicPacketNumberDecode(0, 256, 1)` | `-1` | R-DECODE-REFUSED | {{refused-packet-numbers}} | 256 does not fit in one byte |
| DECODE-REFUSED-WIDE-4 | `quicPacketNumberDecode(0, 4294967296, 4)` | `-1` | R-DECODE-REFUSED | {{refused-packet-numbers}} | 2^32 does not fit in four bytes |
