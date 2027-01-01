---
title: "nish/net/hpack — HPACK Integer and Huffman Decoding"
abbrev: nish/net/hpack decoding
docname: draft-rfc7541-hpack-decode-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2027-01-01
author:
  - name: Nish Authors
    org: nish
normative:
  RFC7541:
--- abstract

Status: proposed. Module: std/net/hpack.ts (nish/net/hpack). This contract
holds its integer decoder to RFC 7541 Section 5.1 and Appendix C.1, and the
status of its Huffman decoder to Section 5.2, the code of Appendix B and the
Huffman-coded strings of Appendix C.4.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

A peer chooses every byte these functions read, so each one answers a negative
status for an input it refuses, and never panics.

The Huffman decoder appends the octets it decodes to an array the caller gives
and answers a status. A contract reads a function's answer and not such an
array, so a vector here shows that an encoding is accepted or why it is
refused, and not which octets came out.

No check compares an integer with the RFC's text, so every accepted input takes
its expected value from a program written from the RFC,
specs/rfc7541-hpack-decode.ref.py, which `spec check --run-sources` runs. It
reads the Huffman code from Appendix B itself. A refused input cites the
section below that refuses it.

# Interface

~~~ ts-interface
// module: nish/net/hpack
export const hpackDecodeInteger = (c: HpackCursor /* make new HpackCursor(buf: u8[], off: i32, len: i32) */, prefixBits: i32): i32
export const hpackHuffmanDecode = (h: HpackHuffman /* make new HpackHuffman() */, src: u8[], off: i32, len: i32, out: u8[]): i32
~~~

The first three arguments of an hpackDecodeInteger vector are the cursor's: an
array, where the window starts in it, and how many bytes the window holds. An
hpackHuffmanDecode vector leaves the decoding tables out, which are built from
nothing, and ends with the array the octets are appended to, which starts empty.

# Integers {#integers}

> Otherwise, all the bits of the prefix are set to 1, and the value, decreased by 2^N-1, is encoded using a list of one or more octets.
> {{Section 5.1 of RFC7541}}
{: #R-INTEGER-LIST gi="blockquote"}

> The remaining bits of the octets are concatenated, and the resulting value is increased by 2^N-1 to obtain the integer value.
> {{Section 5.1 of RFC7541}}
{: #R-INTEGER-VALUE gi="blockquote"}

With a prefixBits of 1 to 8 and a window inside the array, hpackDecodeInteger
MUST return the integer that starts at the first byte of the window, read with a
prefix of prefixBits bits, for every integer that ends inside the window, has up
to five octets after the prefix and is at most 2^31-1. It does not read the bits
above the prefix or the bytes after the integer.
{: #R-INTEGER}

# Refused Integers {#refused-integers}

> The prefix size, N, is always between 1 and 8 bits.
> {{Section 5.1 of RFC7541}}
{: #R-PREFIX-SIZE gi="blockquote"}

> Integer encodings that exceed implementation limits -- in value or octet length -- MUST be treated as decoding errors.
> {{Section 5.1 of RFC7541}}
{: #R-INTEGER-LIMITS gi="blockquote"}

With a prefixBits of 1 to 8, hpackDecodeInteger MUST return -1,
HPACK\_ERR\_TRUNCATED, when the window ends before the integer does with fewer
than five octets after the prefix, when it is empty, and when it is not inside
the array.
{: #R-INTEGER-TRUNCATED}

With a prefixBits of 1 to 8 and a window inside the array, hpackDecodeInteger
MUST return -2, HPACK\_ERR\_INTEGER\_OVERFLOW, for a value above 2^31-1, and when
the fifth octet after the prefix still has its continuation flag set, whether or
not the window ends there and even if the octets after it add nothing.
{: #R-INTEGER-OVERFLOW}

hpackDecodeInteger MUST return -11, HPACK\_ERR\_ARGUMENT, when prefixBits is
outside 1 to 8, whatever the window is.
{: #R-INTEGER-ARGUMENT}

The arrays the vectors give it are these, and an empty one, `""`:

~~~ text
prefix = 1f
cut = 1f9a
whole = 1f9a0a
large = 1fffffffff0f
past = 1fe1ffffff07
flags = 1fffffffffff
zeros = 1f808080808000
small = 0a
~~~

# Huffman-Coded Strings {#huffman}

> The encoded data is the bitwise concatenation of the codes corresponding to each octet of the string literal.
> {{Section 5.2 of RFC7541}}
{: #R-HUFFMAN-CODES gi="blockquote"}

> Upon decoding, an incomplete code at the end of the encoded data is to be considered as padding and discarded.
> {{Section 5.2 of RFC7541}}
{: #R-HUFFMAN-PADDING gi="blockquote"}

hpackHuffmanDecode MUST return 0, HPACK\_OK, when the window is inside the array
and holds whole codes of Appendix B, none of them the EOS symbol's, followed by
at most 7 bits that are all ones. An empty window is the empty string.
{: #R-HUFFMAN-OK}

# Refused Strings {#refused-strings}

> A padding strictly longer than 7 bits MUST be treated as a decoding error.
> {{Section 5.2 of RFC7541}}
{: #R-PADDING-LONG gi="blockquote"}

> A padding not corresponding to the most significant bits of the code for the EOS symbol MUST be treated as a decoding error.
> {{Section 5.2 of RFC7541}}
{: #R-PADDING-EOS gi="blockquote"}

> A Huffman-encoded string literal containing the EOS symbol MUST be treated as a decoding error.
> {{Section 5.2 of RFC7541}}
{: #R-EOS gi="blockquote"}

Appendix B gives the EOS symbol a code of thirty ones, so its most significant
bits are all ones.

With a window inside the array, hpackHuffmanDecode MUST return -4,
HPACK\_ERR\_HUFFMAN\_PADDING, for a string that does not hold the EOS
symbol and whose padding is longer than 7 bits or not all ones.
{: #R-HUFFMAN-PADDING-REFUSED}

With a window inside the array, hpackHuffmanDecode MUST return -5,
HPACK\_ERR\_HUFFMAN\_EOS, for a string that holds the EOS symbol, whatever follows it.
{: #R-HUFFMAN-EOS-REFUSED}

hpackHuffmanDecode MUST return -10, HPACK\_ERR\_WINDOW, when the window is not
inside the array.
{: #R-HUFFMAN-WINDOW}

The arrays the vectors give it are these, and the array it appends to is empty,
`""`:

~~~ text
eight = ff
sixteen = ffff
long = ffffff
zero-pad = 18
one-zero = 1e
eos = fffffffc
eos-ones = ffffffff
eos-after = 1fffffffff
no-cache = a8eb10649cbf
~~~

# Out of Scope

This contract tests the two functions above. Its vectors make an HpackHuffman
and an HpackCursor to call them with, and test nothing else of the two classes.
Every other function and class of nish/net/hpack is declared out of scope below.

Out of scope: hpackDecodeString, whose answer is a status and whose decoded octets are appended to an array a vector cannot read, held by tests/link/net_hpack

Out of scope: hpackHuffmanLength, part of encoding a string, held by tests/link/net_hpack

Out of scope: hpackHuffmanEncode, part of encoding a string, held by tests/link/net_hpack

Out of scope: hpackHuffmanAppend, part of encoding a string, held by tests/link/net_hpack through hpackHuffmanEncode

Out of scope: hpackEncodeInteger, which encodes, held by tests/link/net_hpack

Out of scope: hpackEncodeString, which encodes, held by tests/link/net_hpack

Out of scope: hpackEncodeStaticField, which encodes, held by tests/link/net_hpack

Out of scope: HpackTable, the dynamic table of RFC 7541 Section 2.3.2, held by tests/link/net_hpack

Out of scope: HpackWork, the read position and the arrays HpackDecoder works with, held by tests/link/net_hpack through HpackDecoder

Out of scope: HpackDecoder, a whole header block and its dynamic table, held by tests/link/net_hpack

Out of scope: HpackEncoder, which encodes, held by tests/link/net_hpack

Out of scope: HpackRepeat, which keeps the header block sent last so a repeat is not encoded again, held by tests/link/net_hpack_repeat

# Test Vectors

The vectors named for Appendix C give the octets that appendix prints. The rest
are this document's.

| Id | Call | Expected | Covers | Source | Title |
| --- | --- | --- | --- | --- | --- |
| INT-C11 | `hpackDecodeInteger([0a], 0, 1, 5)` | `10` | R-INTEGER | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 0a 5` | Appendix C.1.1: 10 with a 5-bit prefix |
| INT-C12 | `hpackDecodeInteger([1f 9a 0a], 0, 3, 5)` | `1337` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1f9a0a 5` | Appendix C.1.2: 1337 with a 5-bit prefix |
| INT-C13 | `hpackDecodeInteger([2a], 0, 1, 8)` | `42` | R-INTEGER | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 2a 8` | Appendix C.1.3: 42 with an 8-bit prefix |
| INT-FLAGS | `hpackDecodeInteger([ea], 0, 1, 5)` | `10` | R-INTEGER | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer ea 5` | the bits above the prefix are set and are not read |
| INT-BELOW-LIST | `hpackDecodeInteger([1e], 0, 1, 5)` | `30` | R-INTEGER | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1e 5` | 30, the largest integer a 5-bit prefix holds |
| INT-LIST | `hpackDecodeInteger([1f 00], 0, 2, 5)` | `31` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1f00 5` | 31, the first integer with an octet after the prefix |
| INT-PREFIX-1 | `hpackDecodeInteger([00], 0, 1, 1)` | `0` | R-INTEGER | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 00 1` | 0 with a 1-bit prefix |
| INT-PREFIX-1-LIST | `hpackDecodeInteger([01 00], 0, 2, 1)` | `1` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 0100 1` | 1 with a 1-bit prefix |
| INT-PREFIX-8 | `hpackDecodeInteger([fe], 0, 1, 8)` | `254` | R-INTEGER | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer fe 8` | 254, the largest integer an 8-bit prefix holds |
| INT-PREFIX-8-LIST | `hpackDecodeInteger([ff 00], 0, 2, 8)` | `255` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer ff00 8` | 255 with an 8-bit prefix |
| INT-ZERO-OCTET | `hpackDecodeInteger([1f 80 00], 0, 3, 5)` | `31` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1f8000 5` | 31 in one octet more than it needs |
| INT-MAX | `hpackDecodeInteger([1f e0 ff ff ff 07], 0, 6, 5)` | `2147483647` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1fe0ffffff07 5` | 2^31-1, in five octets after the prefix |
| INT-FIVE-ZEROS | `hpackDecodeInteger([1f 80 80 80 80 00], 0, 6, 5)` | `31` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1f8080808000 5` | 31 in five octets after the prefix |
| INT-WINDOW | `hpackDecodeInteger([ff 1f 9a 0a ff], 1, 3, 5)` | `1337` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1f9a0a 5` | 1337 in the middle of an array |
| INT-EMPTY | `hpackDecodeInteger([], 0, 0, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | an empty array |
| INT-PREFIX-ONLY | `hpackDecodeInteger(prefix = 1f, 0, 1, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | a full prefix and nothing after it |
| INT-CUT | `hpackDecodeInteger(cut = 1f9a, 0, 2, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | an octet with its continuation flag set is the last |
| INT-WINDOW-CUT | `hpackDecodeInteger(whole = 1f9a0a, 0, 2, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | the window ends before the integer and the array does not |
| INT-WINDOW-EMPTY | `hpackDecodeInteger(small = 0a, 0, 0, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | an empty window in an array that holds an integer |
| INT-WINDOW-AT-END | `hpackDecodeInteger(small = 0a, 1, 0, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | an empty window at the end of the array |
| INT-WINDOW-NEGATIVE | `hpackDecodeInteger(small = 0a, -1, 1, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | a window that starts below 0 |
| INT-WINDOW-LENGTH | `hpackDecodeInteger(small = 0a, 0, -1, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | a window of a negative length |
| INT-WINDOW-PAST | `hpackDecodeInteger(small = 0a, 0, 2, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | a window one byte past the array |
| INT-WINDOW-LONG | `hpackDecodeInteger(whole = 1f9a0a, 1, 2147483647, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | a window whose end is above 2^31-1, and that holds 26 if it is cut at the end of the array |
| INT-LARGE | `hpackDecodeInteger(large = 1fffffffff0f, 0, 6, 5)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | 2^32+30, above 2^31-1 |
| INT-PAST-MAX | `hpackDecodeInteger(past = 1fe1ffffff07, 0, 6, 5)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | 2^31, one above the largest integer |
| INT-FLAG-RUN | `hpackDecodeInteger(flags = 1fffffffffff, 0, 6, 5)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | five octets after the prefix, every bit set |
| INT-ZERO-RUN | `hpackDecodeInteger(zeros = 1f808080808000, 0, 7, 5)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | 31 in six octets after the prefix |
| INT-PREFIX-0 | `hpackDecodeInteger(small = 0a, 0, 1, 0)` | `-11` | R-INTEGER-ARGUMENT, R-PREFIX-SIZE | {{refused-integers}} | a prefix of 0 bits |
| INT-PREFIX-9 | `hpackDecodeInteger(small = 0a, 0, 1, 9)` | `-11` | R-INTEGER-ARGUMENT, R-PREFIX-SIZE | {{refused-integers}} | a prefix of 9 bits |
| INT-PREFIX-FIRST | `hpackDecodeInteger([], 0, 0, 0)` | `-11` | R-INTEGER-ARGUMENT, R-PREFIX-SIZE | {{refused-integers}} | a prefix of 0 bits and an empty array |
| HUF-C41 | `hpackHuffmanDecode([f1 e3 c2 e5 f2 3a 6b a0 ab 90 f4 ff], 0, 12, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman f1e3c2e5f23a6ba0ab90f4ff` | Appendix C.4.1: www.example.com |
| HUF-C42 | `hpackHuffmanDecode([a8 eb 10 64 9c bf], 0, 6, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman a8eb10649cbf` | Appendix C.4.2: no-cache |
| HUF-C43-NAME | `hpackHuffmanDecode([25 a8 49 e9 5b a9 7d 7f], 0, 8, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 25a849e95ba97d7f` | Appendix C.4.3: custom-key |
| HUF-C43-VALUE | `hpackHuffmanDecode([25 a8 49 e9 5b b8 e8 b4 bf], 0, 9, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 25a849e95bb8e8b4bf` | Appendix C.4.3: custom-value |
| HUF-EMPTY | `hpackHuffmanDecode([], 0, 0, [])` | `0` | R-HUFFMAN-OK | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman ""` | no octets are the empty string |
| HUF-NO-PADDING | `hpackHuffmanDecode([00 00 00 00 00], 0, 5, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 0000000000` | eight 5-bit codes end on an octet and need no padding |
| HUF-SIX-BITS | `hpackHuffmanDecode([50 00], 0, 2, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 5000` | the lowest 6-bit code, then two 5-bit codes, and no padding |
| HUF-SEVEN-BITS | `hpackHuffmanDecode([00 00 00 5c], 0, 4, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 0000005c` | five 5-bit codes, then a 7-bit code in the last 7 bits, and no padding |
| HUF-PADDING-7 | `hpackHuffmanDecode([00 00 00 7f], 0, 4, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 0000007f` | five 5-bit codes and the longest padding, 7 ones |
| HUF-FIRST-CODES | `hpackHuffmanDecode([02 97 3e 3f 8f f5 ff 5f f8 ff f3 ff e7 ff f0 ff fe 6f ff ee 7f ff a5 ff ff 63 ff ff ab ff ff d9 ff ff f0 7f ff fd ef ff ff e2 ff ff ff f3], 0, 46, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 02973e3f8ff5ff5ff8fff3ffe7fff0fffe6fffee7fffa5ffff63ffffabffffd9fffff07ffffdefffffe2fffffff3` | the lowest code of each length of Appendix B, shortest first |
| HUF-LAST-CODES | `hpackHuffmanDecode([4d be ff 7f cf f9 ff 7f fd ff f7 ff f7 ff f2 ff fe df ff f4 7f ff d7 ff ff d3 ff ff d7 ff ff df ff ff f7 7f ff ff 0f ff ff fe ff ff ff fb], 0, 46, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 4dbeff7fcff9ff7ffdfff7fff7fff2fffedffff47fffd7ffffd3ffffd7ffffdffffff77fffff0ffffffefffffffb` | the highest code of each length of Appendix B but the EOS symbol's, shortest first |
| HUF-WINDOW | `hpackHuffmanDecode([ff a8 eb 10 64 9c bf ff], 1, 6, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman a8eb10649cbf` | no-cache in the middle of an array, and ones after it that are not its padding |
| HUF-PADDING-8 | `hpackHuffmanDecode(eight = ff, 0, 1, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-LONG | {{refused-strings}} | a padding of 8 ones |
| HUF-PADDING-16 | `hpackHuffmanDecode(sixteen = ffff, 0, 2, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-LONG | {{refused-strings}} | a padding of 16 ones |
| HUF-PADDING-24 | `hpackHuffmanDecode(long = ffffff, 0, 3, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-LONG | {{refused-strings}} | a padding of 24 ones |
| HUF-PADDING-ZEROS | `hpackHuffmanDecode(zero-pad = 18, 0, 1, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-EOS | {{refused-strings}} | a 5-bit code and a padding of zeros |
| HUF-PADDING-ZERO-LAST | `hpackHuffmanDecode(one-zero = 1e, 0, 1, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-EOS | {{refused-strings}} | a 5-bit code and a padding whose last bit is 0 |
| HUF-EOS | `hpackHuffmanDecode(eos = fffffffc, 0, 4, [])` | `-5` | R-HUFFMAN-EOS-REFUSED, R-EOS | {{refused-strings}} | the EOS symbol and two zero bits |
| HUF-EOS-ONES | `hpackHuffmanDecode(eos-ones = ffffffff, 0, 4, [])` | `-5` | R-HUFFMAN-EOS-REFUSED, R-EOS | {{refused-strings}} | the EOS symbol and two ones |
| HUF-EOS-AFTER | `hpackHuffmanDecode(eos-after = 1fffffffff, 0, 5, [])` | `-5` | R-HUFFMAN-EOS-REFUSED, R-EOS | {{refused-strings}} | the EOS symbol after a 5-bit code |
| HUF-WINDOW-AT | `hpackHuffmanDecode(no-cache = a8eb10649cbf, -1, 6, [])` | `-10` | R-HUFFMAN-WINDOW | {{refused-strings}} | a window that starts below 0 |
| HUF-WINDOW-LENGTH | `hpackHuffmanDecode(no-cache = a8eb10649cbf, 0, -1, [])` | `-10` | R-HUFFMAN-WINDOW | {{refused-strings}} | a window of a negative length |
| HUF-WINDOW-START | `hpackHuffmanDecode(no-cache = a8eb10649cbf, 7, 0, [])` | `-10` | R-HUFFMAN-WINDOW | {{refused-strings}} | a window that starts one past the end of the array |
| HUF-WINDOW-PAST | `hpackHuffmanDecode(no-cache = a8eb10649cbf, 1, 6, [])` | `-10` | R-HUFFMAN-WINDOW | {{refused-strings}} | a window one byte past the array |
| HUF-WINDOW-LONG | `hpackHuffmanDecode(no-cache = a8eb10649cbf, 1, 2147483647, [])` | `-10` | R-HUFFMAN-WINDOW | {{refused-strings}} | a window whose end is above 2^31-1 |
