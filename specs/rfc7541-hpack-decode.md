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

The RFC gives the integers, which strings a decoder accepts and that it refuses
the rest. The rest is the module's own: the window, the prefixBits argument, the
limits of five octets after the prefix and 2^31-1, and every negative code. A row
that expects one of those codes holds the module's documented answer, and the RFC
at most that the input is an error.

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
cut-two = 1f8080
cut-three = 1f808080
cut-four = 1f80808080
one-bit = 01
eight-bits = ff
past-one = 01ffffffff07
past-eight = ff81feffff07
wrap = 1f8080808010
zero-run = 1f8080808080
one-after = 1f808080808001
five-flag = 1f8080808081
five-flag-zero = 1f808080808100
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
long-after = 1fff
longest = 000000001fffffff
long-zero = fe
zero-one = 1b
one-zero-one = 1d
one-bit = 0000
seven-bits = 0000007e
eos-end = 003fffffff
eos-codes = fffffffc0000
eos-valid = fffffffc1f
eos-long = ffffffffffffff
eos-twice = ffffffffffffffff
two-bits = 00000001
four-bits = 000007
five-bits = 000000000f
six-bits = 002f
seven-high = 0000007d
~~~

# Out of Scope

This contract tests the two functions above. Its vectors make an HpackHuffman
and an HpackCursor to call them with, and test nothing else of the two classes.
Every other function and class of nish/net/hpack is declared out of scope below.

The octets hpackHuffmanDecode appends, and so the decoded strings of Appendix C.4,
are not tested here either: vector has no form for an array that a function
appends to (amritk/vector#277). tests/link/net\_hpack holds them.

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
| INT-FLAGS-LIST | `hpackDecodeInteger([ff 9a 0a], 0, 3, 5)` | `1337` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer ff9a0a 5` | 1337 with the bits above a full prefix set |
| INT-AFTER | `hpackDecodeInteger([0a 00], 0, 2, 5)` | `10` | R-INTEGER | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 0a00 5` | 10, and a byte after it in the window that is not read |
| INT-AFTER-LIST | `hpackDecodeInteger([1f 9a 0a ff], 0, 4, 5)` | `1337` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1f9a0aff 5` | 1337, and a byte after it in the window that is not read |
| INT-BELOW-LIST | `hpackDecodeInteger([1e], 0, 1, 5)` | `30` | R-INTEGER | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1e 5` | 30, the largest integer a 5-bit prefix holds |
| INT-LIST | `hpackDecodeInteger([1f 00], 0, 2, 5)` | `31` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1f00 5` | 31, the first integer with an octet after the prefix |
| INT-PREFIX-1 | `hpackDecodeInteger([00], 0, 1, 1)` | `0` | R-INTEGER | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 00 1` | 0 with a 1-bit prefix |
| INT-PREFIX-1-LIST | `hpackDecodeInteger([01 00], 0, 2, 1)` | `1` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 0100 1` | 1 with a 1-bit prefix |
| INT-PREFIX-2-LIST | `hpackDecodeInteger([ff 9a 0a], 0, 3, 2)` | `1309` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer ff9a0a 2` | 1309 with a 2-bit prefix, the bits above it set |
| INT-PREFIX-3-LIST | `hpackDecodeInteger([ff 9a 0a], 0, 3, 3)` | `1313` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer ff9a0a 3` | 1313 with a 3-bit prefix, the bits above it set |
| INT-PREFIX-4-LIST | `hpackDecodeInteger([ff 9a 0a], 0, 3, 4)` | `1321` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer ff9a0a 4` | 1321 with a 4-bit prefix, the bits above it set |
| INT-PREFIX-6-LIST | `hpackDecodeInteger([ff 9a 0a], 0, 3, 6)` | `1369` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer ff9a0a 6` | 1369 with a 6-bit prefix, the bits above it set |
| INT-PREFIX-7-LIST | `hpackDecodeInteger([ff 9a 0a], 0, 3, 7)` | `1433` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer ff9a0a 7` | 1433 with a 7-bit prefix, the bits above it set |
| INT-PREFIX-8 | `hpackDecodeInteger([fe], 0, 1, 8)` | `254` | R-INTEGER | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer fe 8` | 254, the largest integer an 8-bit prefix holds |
| INT-PREFIX-8-LIST | `hpackDecodeInteger([ff 00], 0, 2, 8)` | `255` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer ff00 8` | 255 with an 8-bit prefix |
| INT-ZERO-OCTET | `hpackDecodeInteger([1f 80 00], 0, 3, 5)` | `31` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1f8000 5` | 31 in one octet more than it needs |
| INT-THREE-OCTETS | `hpackDecodeInteger([1f 80 80 01], 0, 4, 5)` | `16415` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1f808001 5` | 31 + 2^14, in three octets after the prefix |
| INT-FOUR-OCTETS | `hpackDecodeInteger([1f 80 80 80 01], 0, 5, 5)` | `2097183` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1f80808001 5` | 31 + 2^21, in four octets after the prefix |
| INT-MAX | `hpackDecodeInteger([1f e0 ff ff ff 07], 0, 6, 5)` | `2147483647` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1fe0ffffff07 5` | 2^31-1, in five octets after the prefix |
| INT-FIVE-ZEROS | `hpackDecodeInteger([1f 80 80 80 80 00], 0, 6, 5)` | `31` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1f8080808000 5` | 31 in five octets after the prefix |
| INT-WINDOW | `hpackDecodeInteger([ff 1f 9a 0a ff], 1, 3, 5)` | `1337` | R-INTEGER, R-INTEGER-LIST, R-INTEGER-VALUE | `python3 -I ../specs/rfc7541-hpack-decode.ref.py integer 1f9a0a 5` | 1337 in the middle of an array |
| INT-EMPTY | `hpackDecodeInteger([], 0, 0, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | an empty array |
| INT-PREFIX-ONLY | `hpackDecodeInteger(prefix = 1f, 0, 1, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | a full prefix and nothing after it |
| INT-CUT | `hpackDecodeInteger(cut = 1f9a, 0, 2, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | an octet with its continuation flag set is the last |
| INT-CUT-2 | `hpackDecodeInteger(cut-two = 1f8080, 0, 3, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | the window ends after two octets, each with its continuation flag set |
| INT-CUT-3 | `hpackDecodeInteger(cut-three = 1f808080, 0, 4, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | the same after three octets |
| INT-CUT-4 | `hpackDecodeInteger(cut-four = 1f80808080, 0, 5, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | the same after four octets |
| INT-CUT-PREFIX-1 | `hpackDecodeInteger(one-bit = 01, 0, 1, 1)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | a full 1-bit prefix and nothing after it |
| INT-CUT-PREFIX-8 | `hpackDecodeInteger(eight-bits = ff, 0, 1, 8)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | a full 8-bit prefix and nothing after it |
| INT-WINDOW-CUT | `hpackDecodeInteger(whole = 1f9a0a, 0, 2, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | the window ends before the integer and the array does not |
| INT-WINDOW-EMPTY | `hpackDecodeInteger(small = 0a, 0, 0, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | an empty window in an array that holds an integer |
| INT-WINDOW-AT-END | `hpackDecodeInteger(small = 0a, 1, 0, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | an empty window at the end of the array |
| INT-WINDOW-NEGATIVE | `hpackDecodeInteger(small = 0a, -1, 1, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | a window that starts below 0 |
| INT-WINDOW-LENGTH | `hpackDecodeInteger(small = 0a, 0, -1, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | a window of a negative length |
| INT-WINDOW-START | `hpackDecodeInteger(small = 0a, 2, 0, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | an empty window that starts one past the end of the array |
| INT-WINDOW-PAST | `hpackDecodeInteger(small = 0a, 0, 2, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | a window one byte past the array |
| INT-WINDOW-LONG | `hpackDecodeInteger(whole = 1f9a0a, 1, 2147483647, 5)` | `-1` | R-INTEGER-TRUNCATED | {{refused-integers}} | a window whose end is above 2^31-1, over bytes that decode to 26 |
| INT-LARGE | `hpackDecodeInteger(large = 1fffffffff0f, 0, 6, 5)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | 2^32+30, above 2^31-1 |
| INT-PAST-MAX | `hpackDecodeInteger(past = 1fe1ffffff07, 0, 6, 5)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | 2^31, one above the largest integer |
| INT-PAST-MAX-1 | `hpackDecodeInteger(past-one = 01ffffffff07, 0, 6, 1)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | 2^31 with a 1-bit prefix |
| INT-PAST-MAX-8 | `hpackDecodeInteger(past-eight = ff81feffff07, 0, 6, 8)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | 2^31 with an 8-bit prefix |
| INT-WRAP | `hpackDecodeInteger(wrap = 1f8080808010, 0, 6, 5)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | 2^32+31, which is 31 in 32 bits |
| INT-FLAG-RUN | `hpackDecodeInteger(flags = 1fffffffffff, 0, 6, 5)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | five octets after the prefix, every bit set |
| INT-ZERO-RUN-END | `hpackDecodeInteger(zero-run = 1f8080808080, 0, 6, 5)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | five octets after the prefix that add nothing, each with its continuation flag set, where the window ends |
| INT-ZERO-RUN | `hpackDecodeInteger(zeros = 1f808080808000, 0, 7, 5)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | 31 in six octets after the prefix |
| INT-ONE-AFTER | `hpackDecodeInteger(one-after = 1f808080808001, 0, 7, 5)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | a sixth octet after the prefix that adds 2^35 |
| INT-FIVE-FLAG-END | `hpackDecodeInteger(five-flag = 1f8080808081, 0, 6, 5)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | 2^28+31 in five octets after the prefix, the fifth with its continuation flag set, where the window ends |
| INT-FIVE-FLAG | `hpackDecodeInteger(five-flag-zero = 1f808080808100, 0, 7, 5)` | `-2` | R-INTEGER-OVERFLOW, R-INTEGER-LIMITS | {{refused-integers}} | the same, then an octet that adds nothing |
| INT-PREFIX-0 | `hpackDecodeInteger(small = 0a, 0, 1, 0)` | `-11` | R-INTEGER-ARGUMENT, R-PREFIX-SIZE | {{refused-integers}} | a prefix of 0 bits |
| INT-PREFIX-9 | `hpackDecodeInteger(small = 0a, 0, 1, 9)` | `-11` | R-INTEGER-ARGUMENT, R-PREFIX-SIZE | {{refused-integers}} | a prefix of 9 bits |
| INT-PREFIX-NEGATIVE | `hpackDecodeInteger(small = 0a, 0, 1, -1)` | `-11` | R-INTEGER-ARGUMENT, R-PREFIX-SIZE | {{refused-integers}} | a prefix of -1 bits |
| INT-PREFIX-LARGE | `hpackDecodeInteger(small = 0a, 0, 1, 2147483647)` | `-11` | R-INTEGER-ARGUMENT, R-PREFIX-SIZE | {{refused-integers}} | a prefix of 2^31-1 bits |
| INT-PREFIX-FIRST | `hpackDecodeInteger([], 0, 0, 0)` | `-11` | R-INTEGER-ARGUMENT, R-PREFIX-SIZE | {{refused-integers}} | a prefix of 0 bits and an empty array |
| INT-PREFIX-PAST | `hpackDecodeInteger(small = 0a, 0, 2, 9)` | `-11` | R-INTEGER-ARGUMENT, R-PREFIX-SIZE | {{refused-integers}} | a prefix of 9 bits and a window one byte past the array |
| INT-PREFIX-CUT | `hpackDecodeInteger(cut = 1f9a, 0, 2, 9)` | `-11` | R-INTEGER-ARGUMENT, R-PREFIX-SIZE | {{refused-integers}} | a prefix of 9 bits and a window that ends before the integer |
| INT-PREFIX-OVERFLOW | `hpackDecodeInteger(large = 1fffffffff0f, 0, 6, 0)` | `-11` | R-INTEGER-ARGUMENT, R-PREFIX-SIZE | {{refused-integers}} | a prefix of 0 bits and octets that exceed 2^31-1 |
| HUF-C41 | `hpackHuffmanDecode([f1 e3 c2 e5 f2 3a 6b a0 ab 90 f4 ff], 0, 12, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman f1e3c2e5f23a6ba0ab90f4ff` | Appendix C.4.1: www.example.com |
| HUF-C42 | `hpackHuffmanDecode([a8 eb 10 64 9c bf], 0, 6, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman a8eb10649cbf` | Appendix C.4.2: no-cache |
| HUF-C43-NAME | `hpackHuffmanDecode([25 a8 49 e9 5b a9 7d 7f], 0, 8, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 25a849e95ba97d7f` | Appendix C.4.3: custom-key |
| HUF-C43-VALUE | `hpackHuffmanDecode([25 a8 49 e9 5b b8 e8 b4 bf], 0, 9, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 25a849e95bb8e8b4bf` | Appendix C.4.3: custom-value |
| HUF-EMPTY | `hpackHuffmanDecode([], 0, 0, [])` | `0` | R-HUFFMAN-OK | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman ""` | no octets are the empty string |
| HUF-EMPTY-WINDOW | `hpackHuffmanDecode([a8 eb 10 64 9c bf], 1, 0, [])` | `0` | R-HUFFMAN-OK | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman ""` | an empty window in an array that holds a string |
| HUF-EMPTY-AT-END | `hpackHuffmanDecode([a8 eb 10 64 9c bf], 6, 0, [])` | `0` | R-HUFFMAN-OK | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman ""` | an empty window at the end of the array |
| HUF-NO-PADDING | `hpackHuffmanDecode([00 00 00 00 00], 0, 5, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 0000000000` | eight 5-bit codes end on an octet and need no padding |
| HUF-SIX-BITS | `hpackHuffmanDecode([50 00], 0, 2, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 5000` | the lowest 6-bit code, then two 5-bit codes, and no padding |
| HUF-SEVEN-BITS | `hpackHuffmanDecode([00 00 00 5c], 0, 4, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 0000005c` | five 5-bit codes, then a 7-bit code in the last 7 bits, and no padding |
| HUF-PADDING-1 | `hpackHuffmanDecode([00 01], 0, 2, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 0001` | three 5-bit codes and a padding of one one |
| HUF-PADDING-2 | `hpackHuffmanDecode([00 00 00 03], 0, 4, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 00000003` | six 5-bit codes and a padding of two ones |
| HUF-PADDING-3 | `hpackHuffmanDecode([07], 0, 1, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 07` | a 5-bit code and a padding of three ones |
| HUF-PADDING-4 | `hpackHuffmanDecode([00 00 0f], 0, 3, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 00000f` | four 5-bit codes and a padding of four ones |
| HUF-PADDING-5 | `hpackHuffmanDecode([00 00 00 00 1f], 0, 5, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 000000001f` | seven 5-bit codes and a padding of five ones |
| HUF-PADDING-6 | `hpackHuffmanDecode([00 3f], 0, 2, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 003f` | two 5-bit codes and a padding of six ones |
| HUF-PADDING-7 | `hpackHuffmanDecode([00 00 00 7f], 0, 4, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 0000007f` | five 5-bit codes and the longest padding, 7 ones |
| HUF-FIRST-CODES | `hpackHuffmanDecode([02 97 3e 3f 8f f5 ff 5f f8 ff f3 ff e7 ff f0 ff fe 6f ff ee 7f ff a5 ff ff 63 ff ff ab ff ff d9 ff ff f0 7f ff fd ef ff ff e2 ff ff ff f3], 0, 46, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 02973e3f8ff5ff5ff8fff3ffe7fff0fffe6fffee7fffa5ffff63ffffabffffd9fffff07ffffdefffffe2fffffff3` | the lowest code of each length of Appendix B, shortest first |
| HUF-LAST-CODES | `hpackHuffmanDecode([4d be ff 7f cf f9 ff 7f fd ff f7 ff f7 ff f2 ff fe df ff f4 7f ff d7 ff ff d3 ff ff d7 ff ff df ff ff f7 7f ff ff 0f ff ff fe ff ff ff fb], 0, 46, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman 4dbeff7fcff9ff7ffdfff7fff7fff2fffedffff47fffd7ffffd3ffffd7ffffdffffff77fffff0ffffffefffffffb` | the highest code of each length of Appendix B but the EOS symbol's, shortest first |
| HUF-ALL-CODES | `hpackHuffmanDecode([ff c7 ff fd 8f ff ff e2 ff ff fe 3f ff ff e4 ff ff fe 5f ff ff e6 ff ff fe 7f ff ff e8 ff ff ea ff ff ff f3 ff ff fa 7f ff ff ab ff ff ff df ff ff eb ff ff fe cf ff ff ed ff ff fe ef ff ff ef ff ff ff 0f ff ff f1 ff ff ff 2f ff ff ff bf ff ff cf ff ff fd 3f ff ff d7 ff ff fd bf ff ff df ff ff fe 3f ff ff e7 ff ff fe bf ff ff ed 4f e3 f9 ff af fc ab f1 fe bf af ef e7 fd fd 2c bb 00 08 99 69 b7 1d 79 fb 9f 7f ff 20 ff bf f3 ff 50 dd bd 7f 06 1c 58 f2 65 cd 9f 46 9d 5a f6 6d dd bf 87 1e 5f 9c ff 7f f7 ff fc 3f f9 ff e4 5f ff 47 19 24 2c b3 4e 6e 9d 68 a6 a3 d7 da c4 26 de fe 3c fa f7 ff fb fe 7f fb ff df ff ff fc ff fe 6f ff f4 bf ff 9f ff fa 3f ff d3 ff ff 53 ff fd 5f ff fb 3f ff eb 7f ff da ff ff b7 ff ff 73 ff fe ef ff fd ef ff fe bf ff fb ff ff fd 9f ff fd bf ff eb ff ff e0 ff ff ee ff ff c3 ff ff 8b ff ff 1f ff fe 4f ff ee 7f ff b1 ff ff 97 ff fd 9f ff fc df ff f9 ff ff fb ff ff da ff fe ef ff f4 ff ff b7 ff fe e7 ff fe 8f ff fd 3f ff de ff ff d5 ff fe ef ff fb df ff fe 1f ff df ff ff 7f ff ff 5f ff fe cf ff f0 7f ff 87 ff fe 0f ff f1 7f ff ed ff ff 87 ff ff 77 ff fe ff ff ea ff ff 8b ff fe 3f ff f9 3f ff f8 7f ff cb ff ff 37 ff ff 1f ff ff 83 ff ff e1 ff fe bf ff e3 ff ff 3f ff ff 2f ff fa 3f ff fd 9f ff ff 17 ff ff c7 ff ff f2 7f ff fd ef ff ff bf ff ff f2 ff ff f8 ff ff fb 7f ff 97 ff f8 ff ff fe 6f ff ff c1 ff ff f8 7f ff fe 7f ff ff c5 ff ff e5 ff fe 4f ff f2 ff ff fd 1f ff ff 4f ff ff fe ff ff fe 3f ff ff c9 ff ff f9 7f ff b3 ff ff cf ff fb 7f ff cd ff ff 4f ff f9 ff ff d1 ff ff cf ff fe af ff fa ff ff fd df ff fe ff ff ff 4f ff ff 5f ff ff ab ff ff a7 ff ff d7 ff ff f9 bf ff fe cf ff ff b7 ff ff f3 ff ff fe 8f ff ff d3 ff ff fa bf ff ff 5f ff ff ff 7f ff fe cf ff ff db ff ff fb bf ff ff 7f ff ff f0 ff ff fb bf], 0, 583, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman ffc7fffd8fffffe2fffffe3fffffe4fffffe5fffffe6fffffe7fffffe8ffffeafffffff3fffffa7fffffabffffffdfffffebfffffecfffffedfffffeefffffefffffff0ffffff1ffffff2fffffffbfffffcffffffd3fffffd7fffffdbfffffdffffffe3fffffe7fffffebfffffed4fe3f9ffaffcabf1febfafefe7fdfd2cbb00089969b71d79fb9f7fff20ffbff3ff50ddbd7f061c58f265cd9f469d5af66dddbf871e5f9cff7ff7fffc3ff9ffe45fff4719242cb34e6e9d68a6a3d7dac426defe3cfaf7fffbfe7ffbffdffffffcfffe6ffff4bfff9ffffa3fffd3ffff53fffd5ffffb3fffeb7fffdaffffb7ffff73fffeeffffdeffffebffffbfffffd9ffffdbfffebffffe0ffffeeffffc3ffff8bffff1ffffe4fffee7fffb1ffff97fffd9ffffcdffff9fffffbffffdafffeeffff4ffffb7fffee7fffe8ffffd3fffdeffffd5fffeeffffbdffffe1fffdfffff7fffff5ffffecffff07fff87fffe0ffff17fffedffff87ffff77fffeffffeaffff8bfffe3ffff93ffff87fffcbffff37ffff1fffff83ffffe1fffebfffe3ffff3fffff2ffffa3ffffd9fffff17ffffc7fffff27ffffdefffffbffffff2fffff8fffffb7fff97fff8fffffe6fffffc1fffff87ffffe7fffffc5ffffe5fffe4ffff2fffffd1fffff4ffffffefffffe3fffffc9fffff97fffb3ffffcffffb7fffcdffff4ffff9ffffd1ffffcffffeaffffafffffddffffeffffff4fffff5fffffabffffa7ffffd7fffff9bffffecfffffb7fffff3fffffe8fffffd3fffffabfffff5fffffff7ffffecfffffdbfffffbbfffff7ffffff0fffffbbf` | every code of Appendix B but the EOS symbol's, in the order of its octets |
| HUF-WINDOW | `hpackHuffmanDecode([ff a8 eb 10 64 9c bf ff], 1, 6, [])` | `0` | R-HUFFMAN-OK, R-HUFFMAN-CODES, R-HUFFMAN-PADDING | `python3 -I ../specs/rfc7541-hpack-decode.ref.py huffman a8eb10649cbf` | no-cache in the middle of an array, and ones after it that are not its padding |
| HUF-PADDING-8 | `hpackHuffmanDecode(eight = ff, 0, 1, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-LONG | {{refused-strings}} | a padding of 8 ones |
| HUF-PADDING-16 | `hpackHuffmanDecode(sixteen = ffff, 0, 2, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-LONG | {{refused-strings}} | a padding of 16 ones |
| HUF-PADDING-24 | `hpackHuffmanDecode(long = ffffff, 0, 3, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-LONG | {{refused-strings}} | a padding of 24 ones |
| HUF-PADDING-LONG-AFTER | `hpackHuffmanDecode(long-after = 1fff, 0, 2, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-LONG | {{refused-strings}} | a 5-bit code and a padding of 11 ones |
| HUF-PADDING-29 | `hpackHuffmanDecode(longest = 000000001fffffff, 0, 8, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-LONG | {{refused-strings}} | seven 5-bit codes and a padding of 29 ones, one short of the EOS symbol |
| HUF-PADDING-LONG-ZERO | `hpackHuffmanDecode(long-zero = fe, 0, 1, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-LONG, R-PADDING-EOS | {{refused-strings}} | a padding of 8 bits whose last is 0 |
| HUF-PADDING-CUT-EOS | `hpackHuffmanDecode(eos = fffffffc, 0, 3, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-LONG | {{refused-strings}} | a window of 24 ones, which ends before the EOS symbol does |
| HUF-PADDING-ZEROS | `hpackHuffmanDecode(zero-pad = 18, 0, 1, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-EOS | {{refused-strings}} | a 5-bit code and a padding of zeros |
| HUF-PADDING-ZERO-LAST | `hpackHuffmanDecode(one-zero = 1e, 0, 1, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-EOS | {{refused-strings}} | a 5-bit code and a padding whose last bit is 0 |
| HUF-PADDING-ZERO-FIRST | `hpackHuffmanDecode(zero-one = 1b, 0, 1, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-EOS | {{refused-strings}} | a 5-bit code and a padding whose first bit is 0 |
| HUF-PADDING-ZERO-MIDDLE | `hpackHuffmanDecode(one-zero-one = 1d, 0, 1, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-EOS | {{refused-strings}} | a 5-bit code and a padding whose middle bit is 0 |
| HUF-PADDING-1-ZERO | `hpackHuffmanDecode(one-bit = 0000, 0, 2, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-EOS | {{refused-strings}} | three 5-bit codes and a padding of one 0 |
| HUF-PADDING-7-ZERO | `hpackHuffmanDecode(seven-bits = 0000007e, 0, 4, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-EOS | {{refused-strings}} | five 5-bit codes and a padding of 7 bits whose last is 0 |
| HUF-PADDING-2-ZERO | `hpackHuffmanDecode(two-bits = 00000001, 0, 4, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-EOS | {{refused-strings}} | six 5-bit codes and a padding of 2 bits whose first is 0 |
| HUF-PADDING-4-ZERO | `hpackHuffmanDecode(four-bits = 000007, 0, 3, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-EOS | {{refused-strings}} | four 5-bit codes and a padding of 4 bits whose first is 0 |
| HUF-PADDING-5-ZERO | `hpackHuffmanDecode(five-bits = 000000000f, 0, 5, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-EOS | {{refused-strings}} | seven 5-bit codes and a padding of 5 bits whose first is 0 |
| HUF-PADDING-6-ZERO | `hpackHuffmanDecode(six-bits = 002f, 0, 2, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-EOS | {{refused-strings}} | two 5-bit codes and a padding of 6 bits whose second is 0, as no code of Appendix B leaves the first 0 |
| HUF-PADDING-7-ZERO-HIGH | `hpackHuffmanDecode(seven-high = 0000007d, 0, 4, [])` | `-4` | R-HUFFMAN-PADDING-REFUSED, R-PADDING-EOS | {{refused-strings}} | five 5-bit codes and a padding of 7 bits whose sixth is 0, the first that no code of Appendix B takes |
| HUF-EOS | `hpackHuffmanDecode(eos = fffffffc, 0, 4, [])` | `-5` | R-HUFFMAN-EOS-REFUSED, R-EOS | {{refused-strings}} | the EOS symbol and two zero bits |
| HUF-EOS-ONES | `hpackHuffmanDecode(eos-ones = ffffffff, 0, 4, [])` | `-5` | R-HUFFMAN-EOS-REFUSED, R-EOS | {{refused-strings}} | the EOS symbol and two ones |
| HUF-EOS-AFTER | `hpackHuffmanDecode(eos-after = 1fffffffff, 0, 5, [])` | `-5` | R-HUFFMAN-EOS-REFUSED, R-EOS | {{refused-strings}} | the EOS symbol after a 5-bit code |
| HUF-EOS-END | `hpackHuffmanDecode(eos-end = 003fffffff, 0, 5, [])` | `-5` | R-HUFFMAN-EOS-REFUSED, R-EOS | {{refused-strings}} | the EOS symbol after two 5-bit codes, and nothing after it |
| HUF-EOS-THEN-CODES | `hpackHuffmanDecode(eos-codes = fffffffc0000, 0, 6, [])` | `-5` | R-HUFFMAN-EOS-REFUSED, R-EOS | {{refused-strings}} | the EOS symbol, then three 5-bit codes and a padding of zeros |
| HUF-EOS-THEN-VALID | `hpackHuffmanDecode(eos-valid = fffffffc1f, 0, 5, [])` | `-5` | R-HUFFMAN-EOS-REFUSED, R-EOS | {{refused-strings}} | the EOS symbol, then a 5-bit code and a padding of ones |
| HUF-EOS-THEN-ONES | `hpackHuffmanDecode(eos-long = ffffffffffffff, 0, 7, [])` | `-5` | R-HUFFMAN-EOS-REFUSED, R-EOS | {{refused-strings}} | the EOS symbol, then 26 ones |
| HUF-EOS-TWICE | `hpackHuffmanDecode(eos-twice = ffffffffffffffff, 0, 8, [])` | `-5` | R-HUFFMAN-EOS-REFUSED, R-EOS | {{refused-strings}} | the EOS symbol twice, then four ones |
| HUF-WINDOW-AT | `hpackHuffmanDecode(no-cache = a8eb10649cbf, -1, 6, [])` | `-10` | R-HUFFMAN-WINDOW | {{refused-strings}} | a window that starts below 0 |
| HUF-WINDOW-LENGTH | `hpackHuffmanDecode(no-cache = a8eb10649cbf, 0, -1, [])` | `-10` | R-HUFFMAN-WINDOW | {{refused-strings}} | a window of a negative length |
| HUF-WINDOW-START | `hpackHuffmanDecode(no-cache = a8eb10649cbf, 7, 0, [])` | `-10` | R-HUFFMAN-WINDOW | {{refused-strings}} | a window that starts one past the end of the array |
| HUF-WINDOW-PAST | `hpackHuffmanDecode(no-cache = a8eb10649cbf, 1, 6, [])` | `-10` | R-HUFFMAN-WINDOW | {{refused-strings}} | a window one byte past the array |
| HUF-WINDOW-LONG | `hpackHuffmanDecode(no-cache = a8eb10649cbf, 1, 2147483647, [])` | `-10` | R-HUFFMAN-WINDOW | {{refused-strings}} | a window whose end is above 2^31-1 |
