---
title: "nish/compress/gzip — the gzip file format"
abbrev: nish/compress/gzip
docname: draft-rfc1952-gzip-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-26
author:
  - name: Nish Authors
    org: nish
normative:
  RFC1952:
--- abstract

Status: proposed. Module: std/compress/gzip.ts (nish/compress/gzip).
The one-shot gzip compressor and decompressor over a window of a byte array,
as RFC 1952 defines the format. vector reads only RFC 1952's top-level
headings, so the citations below name Section 2, whose text holds Sections
2.2 to 2.3.1.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

RFC 1952 prints no sample file. Every expected value below comes from Python,
which `spec check --run-sources` runs. A row of one member asks zlib with
`wbits` of 31, which checks the header CRC and the reserved flags that
Python's gzip module passes over; a row of several members asks the gzip
module, which joins them. Where the input is malformed the command prints
`null` only when it is refused for the reason the row names, so each row's
input is known to be wrong in one way.

A compressor chooses its blocks and matches, so only stored output is
compared byte for byte. The command builds that member field by field, since
the OS and XFL bytes Python's gzip module writes vary with its version. Every
other level is held by decompressing what was compressed. The DEFLATE stream
inside has a contract of its own, rfc1951-deflate.

# Interface

~~~ ts-interface
// module: nish/compress/gzip
export const gzipCompress = (src: u8[], off: i32, len: i32, out: u8[] /* out 2 * src.length + 82 */, level: i32): u8[] | null
export const gzipDecompress = (src: u8[], off: i32, len: i32, out: u8[] /* out 70000 */, limit: i32): u8[] | null
~~~

Each function answers the index one past the last byte it wrote, or a
negative code. The contract reads every negative code as `null`; the title of
a row names the code nish answers. tests/link/std\_compress and
tests/link/std\_compress\_gzip\_errors hold which code is answered, by the
constants' names, and tests/link/std\_compress\_sweep prints a sum over the
numbers.

# Compressing {#compress}

> A compliant compressor must produce files with correct ID1, ID2, CM, CRC32, and ISIZE, but may set all the other fields in the fixed-length part of the header to default values (255 for OS, 0 for all others).
> {{Section 2 of RFC1952}}
{: #R-CORRECT gi="blockquote"}

> This contains the size of the original (uncompressed) input data modulo 2^32.
> {{Section 2 of RFC1952}}
{: #R-ISIZE gi="blockquote"}

> XFL = 2 - compressor used maximum compression, slowest algorithm XFL = 4 - compressor used fastest algorithm
> {{Section 2 of RFC1952}}
{: #R-XFL gi="blockquote"}

gzipCompress MUST write one gzip member that holds the window's bytes, at
every level from 0 to 9.
{: #R-GZIP}

gzipCompress MUST write no optional field, an MTIME of 0, an OS of 255, and
an XFL of 4 at level 1, 2 at level 9 and 0 at every other level.
{: #R-HEADER}

The first four bytes, read as one little-endian number, are 559903
(1f 8b 08 00). XFL and OS, read the same way, are 65280 (00 ff) for an XFL of
0, 65284 (04 ff) for 4 and 65282 (02 ff) for 2.

~~~ ts-property
// P-HEADER-PLAIN covers R-HEADER, R-XFL, R-ID — the ten header bytes at levels 0 and 2 to 8
forall (d: u8[] /* 0..64 */, level: i32 /* 0..8 */) => unwrap(gzipCompress(d, 0, d.length, level)).slice(0, 10) === le32(559903).concat(zeros(4)).concat(le16(65280)) where level !== 1
~~~

~~~ ts-property
// P-HEADER-FAST covers R-HEADER, R-XFL, R-ID — the ten header bytes at level 1
forall (d: u8[] /* 0..64 */, level: i32 /* 1..1 */) => unwrap(gzipCompress(d, 0, d.length, level)).slice(0, 10) === le32(559903).concat(zeros(4)).concat(le16(65284))
~~~

~~~ ts-property
// P-HEADER-BEST covers R-HEADER, R-XFL, R-ID — the ten header bytes at level 9
forall (d: u8[] /* 0..64 */, level: i32 /* 9..9 */) => unwrap(gzipCompress(d, 0, d.length, level)).slice(0, 10) === le32(559903).concat(zeros(4)).concat(le16(65282))
~~~

~~~ ts-property
// P-ISIZE covers R-ISIZE, R-CORRECT — the last four bytes are the length of the data
forall (d: u8[] /* 0..4096 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(gzipCompress(d, 0, d.length, level))
    return e.slice(e.length - 4, e.length) === le32(d.length)
  }
~~~

# Decompressing {#decompress}

> These have the fixed values ID1 = 31 (0x1f, \037), ID2 = 139 (0x8b, \213), to identify the file as being in gzip format.
> {{Section 2 of RFC1952}}
{: #R-ID gi="blockquote"}

> A compliant decompressor must check ID1, ID2, and CM, and provide an error indication if any of these have incorrect values.
> {{Section 2 of RFC1952}}
{: #R-CHECK gi="blockquote"}

> It must examine FEXTRA/XLEN, FNAME, FCOMMENT and FHCRC at least so it can skip over the optional fields if they are present.
> {{Section 2 of RFC1952}}
{: #R-FIELDS gi="blockquote"}

> It need not examine any other part of the header or trailer; in particular, a decompressor may ignore FTEXT and OS and always produce binary output, and still be compliant.
> {{Section 2 of RFC1952}}
{: #R-IGNORED gi="blockquote"}

> A compliant decompressor must give an error indication if any reserved bit is non-zero, since such a bit could indicate the presence of a new field that would cause subsequent data to be interpreted incorrectly.
> {{Section 2 of RFC1952}}
{: #R-RESERVED gi="blockquote"}

> The CRC16 consists of the two least significant bytes of the CRC32 for all bytes of the gzip header up to and not including the CRC16.
> {{Section 2 of RFC1952}}
{: #R-CRC16 gi="blockquote"}

gzipDecompress MUST write the bytes a gzip member holds and return
the index one past the last of them. Bytes past it and inside `limit` are not
specified.
{: #R-GUNZIP}

~~~ ts-property
// P-EMPTY covers R-GZIP, R-GUNZIP — an empty window comes back empty at every level, whatever block type carries it
// samples: 10
forall (level: i32 /* 0..9 */) =>
  {
    const e = unwrap(gzipCompress(zeros(0), 0, 0, level))
    return unwrap(gzipDecompress(e, 0, e.length, 0)) === zeros(0)
  }
~~~

~~~ ts-property
// P-ROUND-TRIP covers R-GZIP, R-GUNZIP — what gzipCompress writes at any level, gzipDecompress reads back within a limit of exactly its length
// samples: 200
forall (d: u8[] /* 0..2048 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(gzipCompress(d, 0, d.length, level))
    return unwrap(gzipDecompress(e, 0, e.length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-MATCHES covers R-GZIP, R-GUNZIP — the same for data that repeats
// samples: 100
forall (d: u8[] /* 1..1024 */, n: i32 /* 0..32000 */, level: i32 /* 0..9 */) =>
  {
    const m = d.concat(fill(d.length % 256, n)).concat(d)
    const e = unwrap(gzipCompress(m, 0, m.length, level))
    return unwrap(gzipDecompress(e, 0, e.length, m.length)) === m
  }
~~~

~~~ ts-property
// P-WINDOW covers R-GZIP, R-GUNZIP — the same for data and a stream that lie between other bytes
// samples: 100
forall (d: u8[] /* 0..256 */, a: u8[] /* 0..8 */, b: u8[] /* 0..8 */, level: i32 /* 0..9 */) =>
  {
    const s = a.concat(d).concat(b)
    const e = unwrap(gzipCompress(s, a.length, d.length, level))
    const t = b.concat(e).concat(a)
    return unwrap(gzipDecompress(t, b.length, e.length, d.length)) === d
  }
~~~

gzipDecompress MUST return null for a window that does not lie inside `src`.
{: #R-GZIP-WINDOW}

~~~ ts-property
// P-WINDOW-OUTSIDE covers R-GZIP-WINDOW — a window that starts before the array, ends after it, or has a negative length is refused
// samples: 40
forall (d: u8[] /* 1..256 */, n: i32 /* 1..2147483647 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(gzipCompress(d, 0, d.length, level))
    return gzipDecompress(e, 0 - n, e.length, 70000) === null &&
      gzipDecompress(e, -1, e.length, 70000) === null &&
      gzipDecompress(e, 0, e.length + 1, 70000) === null &&
      gzipDecompress(e, 1, e.length, 70000) === null &&
      gzipDecompress(e, 0, 0 - n, 70000) === null &&
      gzipDecompress(e, 0, -1, 70000) === null &&
      gzipDecompress(e, e.length + 1, 0, 70000) === null &&
      gzipDecompress(e, 1, 2147483647, 70000) === null &&
      gzipDecompress(e, 2147483647, 2147483647, 70000) === null
  }
~~~

RFC 1952 lets a decompressor pass over CRC32 and ISIZE. nish checks both.

gzipDecompress MUST return null for a member whose CRC32 or ISIZE is not that
of the data it holds.
{: #R-TRAILER}

~~~ ts-property
// P-FLIP covers R-TRAILER, R-CHECK — any one bit of ID1, ID2 or CM flipped, or of stored data, its CRC32 or its ISIZE, is refused
// samples: 200
forall (d: u8[] /* 1..512 */, bit: i32 /* 0..23 */, n: i32 /* 0..2147483647 */) =>
  {
    const e = unwrap(gzipCompress(d, 0, d.length, 0))
    return gzipDecompress(flipBit(e, bit), 0, e.length, 70000) === null && gzipDecompress(flipBit(e, 120 + n % (8 * e.length - 120)), 0, e.length, 70000) === null
  }
~~~

gzipDecompress MUST return null for a member whose DEFLATE stream is
malformed.
{: #R-GUNZIP-MALFORMED}

# Members {#members}

> The members simply appear one after another in the file, with no additional information before, between, or after them.
> {{Section 2 of RFC1952}}
{: #R-MEMBERS gi="blockquote"}

~~~ ts-property
// P-MEMBERS covers R-MEMBERS — two members give their data joined
forall (a: u8[] /* 0..256 */, b: u8[] /* 0..256 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(gzipCompress(a, 0, a.length, level)).concat(unwrap(gzipCompress(b, 0, b.length, 9 - level)))
    return unwrap(gzipDecompress(e, 0, e.length, a.length + b.length)) === a.concat(b)
  }
~~~

~~~ ts-property
// P-TRAILING covers R-MEMBERS — up to nine bytes after a member are too few for another, and are refused
forall (d: u8[] /* 0..256 */, t: u8[] /* 1..9 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(gzipCompress(d, 0, d.length, level)).concat(t)
    return gzipDecompress(e, 0, e.length, 70000) === null
  }
~~~

# Truncated Members {#truncated}

gzipDecompress MUST return null for a member that ends before its ISIZE does.
{: #R-GZIP-TRUNCATED}

~~~ ts-property
// P-CUT covers R-GZIP-TRUNCATED — every proper prefix of a stream is refused, whether the array ends there or holds the rest past the window
// samples: 200
forall (d: u8[] /* 0..256 */, n: i32 /* 0..4095 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(gzipCompress(d, 0, d.length, level))
    const k = n % e.length
    return gzipDecompress(e.slice(0, k), 0, k, 70000) === null && gzipDecompress(e, 0, k, 70000) === null
  }
~~~

A member that starts with 1f 8b 08 1d, 487099167 as a little-endian number,
has an extra field, a file name and a comment.

~~~ ts-property
// P-CUT-FIELDS covers R-GZIP-TRUNCATED, R-GUNZIP, R-FIELDS — the same for a member with an extra field, a file name and a comment, which is read back when it is whole
// samples: 256
forall (x: u8[] /* 0..12 */, s: string /* 0..8 "abc" */, t: string /* 0..8 "abc" */, d: u8[] /* 0..16 */, n: i32 /* 0..4095 */) =>
  {
    const h = le32(487099167).concat(le32(0)).concat(le16(65280)).concat(le32(x.length).slice(0, 2)).concat(x)
    const e = unwrap(gzipCompress(d, 0, d.length, 6))
    const m = h.concat(utf8(s)).concat(zeros(1)).concat(utf8(t)).concat(zeros(1)).concat(e.slice(10, e.length))
    const k = n % m.length
    return unwrap(gzipDecompress(m, 0, m.length, 16)) === d &&
      gzipDecompress(m.slice(0, k), 0, k, 70000) === null && gzipDecompress(m, 0, k, 70000) === null
  }
~~~

~~~ ts-property
// P-CUT-FHCRC covers R-GZIP-TRUNCATED, R-GUNZIP, R-CRC16 — the same for the header of row ALL-FIELDS, which has a header CRC as well
// samples: 256
forall (d: u8[] /* 0..16 */, n: i32 /* 0..4095 */) =>
  {
    const h = le32(520653599).concat(le32(1)).concat(le32(393988)).concat(le32(148033)).concat(le32(778110720)).concat(le32(7633012)).concat(le32(1702129518)).concat(le16(3840)).concat(le16(46).slice(0, 1))
    const e = unwrap(gzipCompress(d, 0, d.length, 6))
    const m = h.concat(e.slice(10, e.length))
    const k = n % m.length
    return unwrap(gzipDecompress(m, 0, m.length, 16)) === d &&
      gzipDecompress(m.slice(0, k), 0, k, 70000) === null && gzipDecompress(m, 0, k, 70000) === null
  }
~~~

# The Output Limit {#limit}

gzipDecompress MUST return null for members that hold more bytes between them
than its limit.
{: #R-GZIP-LIMIT}

~~~ ts-property
// P-LIMIT covers R-GZIP-LIMIT — a limit any amount short of the data is refused
// samples: 200
forall (d: u8[] /* 1..1024 */, n: i32 /* 0..4095 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(gzipCompress(d, 0, d.length, level))
    return gzipDecompress(e, 0, e.length, n % d.length) === null
  }
~~~

# Security Considerations

A member can claim far more output than its length: `limit` and the end of
`out` bound what gzipDecompress writes, over every member. CRC-32 is a
checksum, not a signature: it finds damage, not tampering.

# Out of Scope

This contract tests gzipCompress and gzipDecompress; every other export of
nish/compress/gzip is declared out of scope below. Two things are out of
its reach. A level outside 0 to 9, a negative limit and a window to compress
that does not lie inside `src` panic, which no row can expect. The `/* out */`
form always gives an output with room to spare, so DEFLATE\_NO\_ROOM is left to
tests/link/std\_compress\_gzip\_errors and tests/link/std\_gzip\_window\_codes.

Out of scope: GZIP\_ERR\_HEADER, a constant a vector or property cannot call; rows ID1 to FHCRC-NAME name it

Out of scope: GZIP\_ERR\_CRC, a constant a vector or property cannot call; the CRC rows name it

Out of scope: GZIP\_ERR\_SIZE, a constant a vector or property cannot call; the ISIZE rows name it

Out of scope: GZIP\_ERR\_FINISHED, a constant a vector or property cannot call; an answer of GzipWriter

Out of scope: GZIP\_ERR\_WINDOW, a constant a vector or property cannot call; P-WINDOW-OUTSIDE meets it

Out of scope: GZIP\_NEED\_INPUT, a constant a vector or property cannot call; an answer of GzipReader

Out of scope: GZIP\_END, a constant a vector or property cannot call; an answer of GzipReader

Out of scope: gzipFixedBound, the bound of GzipFixedCompressor and gzipInto, a size in nish rather than in RFC 1952

Out of scope: gzipInto, it answers how many bytes it wrote rather than where they end, which the `/* out */` form cannot say; tests/link/std\_gzip\_into holds it

Out of scope: GzipHeaderScan, how far gzipReadHeader got in a header cut short

Out of scope: gzipReadHeader, the header reader of gzipDecompress, which runs it

Out of scope: GzipCompressor, the reusable form of gzipCompress, which runs it

Out of scope: GzipFixedCompressor, a class with fixed codes only, tested by tests/link/std\_gzip\_small

Out of scope: GzipDecompressor, the reusable form of gzipDecompress, which runs it

Out of scope: GzipWriter, a streaming class, tested by tests/link/std\_compress\_stream\_sweep

Out of scope: GzipReader, a streaming class, tested by tests/link/std\_compress\_stream\_sweep and tests/link/std\_gzip\_split\_header

# Test Vectors

A row writes the empty value, "" (0 octets), as `[]`.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| STORE-ONE | `gzipCompress("a", 0, 1, 0)` | `[1f 8b 08 00 00 00 00 00 00 ff 01 01 00 fe ff 61 43 be b7 e8 01 00 00 00]` | R-GZIP, R-CORRECT, R-ISIZE | `python3 -c 'import zlib; d = bytes.fromhex("61"); c = zlib.compressobj(0, zlib.DEFLATED, -15); print((bytes.fromhex("1f8b08000000000000ff") + c.compress(d) + c.flush() + zlib.crc32(d).to_bytes(4, "little") + len(d).to_bytes(4, "little")).hex())'` | one byte at level 0 |
| STORE-HELLO | `gzipCompress("hello", 0, 5, 0)` | `[1f 8b 08 00 00 00 00 00 00 ff 01 05 00 fa ff 68 65 6c 6c 6f 86 a6 10 36 05 00 00 00]` | R-GZIP, R-CORRECT, R-ISIZE | `python3 -c 'import zlib; d = bytes.fromhex("68656c6c6f"); c = zlib.compressobj(0, zlib.DEFLATED, -15); print((bytes.fromhex("1f8b08000000000000ff") + c.compress(d) + c.flush() + zlib.crc32(d).to_bytes(4, "little") + len(d).to_bytes(4, "little")).hex())'` | five bytes at level 0 |
| STORE-FF | `gzipCompress([ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff], 0, 20, 0)` | `[1f 8b 08 00 00 00 00 00 00 ff 01 14 00 eb ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff b0 72 f7 2c 14 00 00 00]` | R-GZIP, R-CORRECT, R-ISIZE | `python3 -c 'import zlib; d = bytes.fromhex("ffffffffffffffffffffffffffffffffffffffff"); c = zlib.compressobj(0, zlib.DEFLATED, -15); print((bytes.fromhex("1f8b08000000000000ff") + c.compress(d) + c.flush() + zlib.crc32(d).to_bytes(4, "little") + len(d).to_bytes(4, "little")).hex())'` | twenty bytes of 0xff at level 0 |
| HELLO | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 28, 70000)` | `"hello hello hello hello"` | R-GUNZIP | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | a member with no optional fields |
| EMPTY | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff 03 00 00 00 00 00 00 00 00 00], 0, 20, 70000)` | `[]` | R-GUNZIP | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08000000000000ff03000000000000000000"), 31).hex())'` | a member that holds nothing |
| STORED | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff 01 05 00 fa ff 68 65 6c 6c 6f 86 a6 10 36 05 00 00 00], 0, 28, 70000)` | `"hello"` | R-GUNZIP | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08000000000000ff010500faff68656c6c6f86a6103605000000"), 31).hex())'` | a stored block |
| MTIME-XFL-OS | `gzipDecompress([1f 8b 08 00 00 10 5e 5f 02 03 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 28, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-IGNORED | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b080000105e5f0203cb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | MTIME, XFL and OS set, and passed over |
| FTEXT | `gzipDecompress([1f 8b 08 01 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 28, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-IGNORED | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08010000000000ffcb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | FTEXT set, and passed over |
| FEXTRA | `gzipDecompress([1f 8b 08 04 00 00 00 00 00 ff 06 00 41 42 02 00 00 07 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 36, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08040000000000ff0600414202000007cb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | an extra field of six bytes |
| FEXTRA-EMPTY | `gzipDecompress([1f 8b 08 04 00 00 00 00 00 ff 00 00 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 30, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08040000000000ff0000cb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | an extra field of no bytes |
| FEXTRA-256 | `gzipDecompress([1f 8b 08 04 00 00 00 00 00 ff 00 01 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 286, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08040000000000ff000100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000cb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | an extra field of 256 bytes: XLEN is least significant byte first |
| FEXTRA-ODD | `gzipDecompress([1f 8b 08 04 00 00 00 00 00 ff 07 00 41 42 03 00 01 02 03 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 37, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08040000000000ff070041420300010203cb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | an extra field of seven bytes: XLEN is odd |
| FNAME | `gzipDecompress([1f 8b 08 08 00 00 00 00 00 ff 61 2e 74 78 74 00 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 34, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08080000000000ff612e74787400cb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | a file name |
| FNAME-EMPTY | `gzipDecompress([1f 8b 08 08 00 00 00 00 00 ff 00 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 29, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08080000000000ff00cb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | an empty file name |
| FNAME-LATIN1 | `gzipDecompress([1f 8b 08 08 00 00 00 00 00 ff e9 ff 00 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 31, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08080000000000ffe9ff00cb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | a file name of bytes above 0x7f |
| FNAME-CONTROL | `gzipDecompress([1f 8b 08 08 00 00 00 00 00 ff 61 01 62 00 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 32, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08080000000000ff61016200cb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | a file name holding the byte 0x01: only a zero ends it |
| FCOMMENT | `gzipDecompress([1f 8b 08 10 00 00 00 00 00 ff 6e 6f 74 65 00 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 33, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08100000000000ff6e6f746500cb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | a comment |
| FHCRC | `gzipDecompress([1f 8b 08 02 00 00 00 00 00 ff 90 c9 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 30, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS, R-CRC16 | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08020000000000ff90c9cb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | a header CRC |
| FHCRC-ZERO-LOW | `gzipDecompress([1f 8b 08 02 12 00 00 00 00 ff 00 6a cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 30, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS, R-CRC16 | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08021200000000ff006acb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | an MTIME that makes the low byte of the header CRC zero |
| FHCRC-ZERO-HIGH | `gzipDecompress([1f 8b 08 02 08 08 00 00 00 ff 3c 00 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 30, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS, R-CRC16 | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08020808000000ff3c00cb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | an MTIME that makes the high byte of the header CRC zero |
| FHCRC-ZERO | `gzipDecompress([1f 8b 08 02 30 08 b3 d8 00 ff 00 00 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 30, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS, R-CRC16 | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08023008b3d800ff0000cb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | an MTIME that makes the whole CRC-32 of the header zero |
| ALL-FIELDS | `gzipDecompress([1f 8b 08 1f 01 00 00 00 04 03 06 00 41 42 02 00 00 07 61 2e 74 78 74 00 6e 6f 74 65 00 0f 2e cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 49, 70000)` | `"hello hello hello hello"` | R-GUNZIP, R-FIELDS, R-CRC16 | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b081f0100000004030600414202000007612e747874006e6f7465000f2ecb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | every optional field, in order |
| ID1 | `gzipDecompress([1e 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 28, 70000)` | `null` | R-ID, R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1e8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect header check\" in str(e) else e)")'` | ID1 off by one bit: GZIP_ERR_HEADER |
| ID2 | `gzipDecompress([1f 8a 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 28, 70000)` | `null` | R-ID, R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8a08000000000000ffcb48cdc9c957c8402701e3513d8d17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect header check\" in str(e) else e)")'` | ID2 off by one bit: GZIP_ERR_HEADER |
| ID-SHORT | `gzipDecompress([1f 8a], 0, 2, 70000)` | `null` | R-ID, R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8a\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect header check\" in str(e) else e)")'` | two bytes, the second not ID2: GZIP_ERR_HEADER |
| ID-ZLIB | `gzipDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `null` | R-ID, R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789ccb48cdc9c957c8402701680308b1\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect header check\" in str(e) else e)")'` | a zlib stream: GZIP_ERR_HEADER |
| CM-7 | `gzipDecompress([1f 8b 07 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 28, 70000)` | `null` | R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b07000000000000ffcb48cdc9c957c8402701e3513d8d17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"unknown compression method\" in str(e) else e)")'` | CM 7: GZIP_ERR_HEADER |
| CM-9 | `gzipDecompress([1f 8b 09 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 28, 70000)` | `null` | R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b09000000000000ffcb48cdc9c957c8402701e3513d8d17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"unknown compression method\" in str(e) else e)")'` | CM 9: GZIP_ERR_HEADER |
| RESERVED-5 | `gzipDecompress([1f 8b 08 20 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 28, 70000)` | `null` | R-RESERVED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08200000000000ffcb48cdc9c957c8402701e3513d8d17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"unknown header flags set\" in str(e) else e)")'` | reserved flag bit 5: GZIP_ERR_HEADER |
| RESERVED-6 | `gzipDecompress([1f 8b 08 40 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 28, 70000)` | `null` | R-RESERVED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08400000000000ffcb48cdc9c957c8402701e3513d8d17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"unknown header flags set\" in str(e) else e)")'` | reserved flag bit 6: GZIP_ERR_HEADER |
| RESERVED-7 | `gzipDecompress([1f 8b 08 80 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 28, 70000)` | `null` | R-RESERVED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08800000000000ffcb48cdc9c957c8402701e3513d8d17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"unknown header flags set\" in str(e) else e)")'` | reserved flag bit 7: GZIP_ERR_HEADER |
| FHCRC-LOW | `gzipDecompress([1f 8b 08 02 00 00 00 00 00 ff 91 c9 cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 30, 70000)` | `null` | R-CRC16 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08020000000000ff91c9cb48cdc9c957c8402701e3513d8d17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"header crc mismatch\" in str(e) else e)")'` | a header CRC with a wrong low byte: GZIP_ERR_HEADER |
| FHCRC-HIGH | `gzipDecompress([1f 8b 08 02 00 00 00 00 00 ff 90 ca cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 30, 70000)` | `null` | R-CRC16 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08020000000000ff90cacb48cdc9c957c8402701e3513d8d17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"header crc mismatch\" in str(e) else e)")'` | a header CRC with a wrong high byte: GZIP_ERR_HEADER |
| FHCRC-NAME | `gzipDecompress([1f 8b 08 1f 01 00 00 00 04 03 06 00 41 42 02 00 00 07 61 2e 74 79 74 00 6e 6f 74 65 00 0f 2e cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 49, 70000)` | `null` | R-CRC16 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b081f0100000004030600414202000007612e747974006e6f7465000f2ecb48cdc9c957c8402701e3513d8d17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"header crc mismatch\" in str(e) else e)")'` | a bit of the file name flipped under a header CRC: GZIP_ERR_HEADER |
| CRC-0 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e2 51 3d 8d 17 00 00 00], 0, 28, 70000)` | `null` | R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e2513d8d17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect data check\" in str(e) else e)")'` | byte 0 of CRC32 off by one bit: GZIP_ERR_CRC |
| CRC-1 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 50 3d 8d 17 00 00 00], 0, 28, 70000)` | `null` | R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3503d8d17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect data check\" in str(e) else e)")'` | byte 1 of CRC32 off by one bit: GZIP_ERR_CRC |
| CRC-2 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3c 8d 17 00 00 00], 0, 28, 70000)` | `null` | R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513c8d17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect data check\" in str(e) else e)")'` | byte 2 of CRC32 off by one bit: GZIP_ERR_CRC |
| CRC-3 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8c 17 00 00 00], 0, 28, 70000)` | `null` | R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8c17000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect data check\" in str(e) else e)")'` | byte 3 of CRC32 off by one bit: GZIP_ERR_CRC |
| CRC-DATA | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff 01 05 00 fa ff 69 65 6c 6c 6f 86 a6 10 36 05 00 00 00], 0, 28, 70000)` | `null` | R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ff010500faff69656c6c6f86a6103605000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect data check\" in str(e) else e)")'` | a bit of the stored data flipped: GZIP_ERR_CRC |
| ISIZE-0 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 16 00 00 00], 0, 28, 70000)` | `null` | R-ISIZE, R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d16000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect length check\" in str(e) else e)")'` | byte 0 of ISIZE off by one bit: GZIP_ERR_SIZE |
| ISIZE-1 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 01 00 00], 0, 28, 70000)` | `null` | R-ISIZE, R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17010000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect length check\" in str(e) else e)")'` | byte 1 of ISIZE off by one bit: GZIP_ERR_SIZE |
| ISIZE-2 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 01 00], 0, 28, 70000)` | `null` | R-ISIZE, R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000100\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect length check\" in str(e) else e)")'` | byte 2 of ISIZE off by one bit: GZIP_ERR_SIZE |
| ISIZE-3 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 01], 0, 28, 70000)` | `null` | R-ISIZE, R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000001\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect length check\" in str(e) else e)")'` | byte 3 of ISIZE off by one bit: GZIP_ERR_SIZE |
| CUT-EMPTY | `gzipDecompress([], 0, 0, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | no bytes at all: DEFLATE_ERR_TRUNCATED |
| CUT-MAGIC | `gzipDecompress([1f 8b], 0, 2, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a member that ends after ID2: DEFLATE_ERR_TRUNCATED |
| CUT-HEADER | `gzipDecompress([1f 8b 08 00 00 00 00 00 00], 0, 9, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a member that ends before OS: DEFLATE_ERR_TRUNCATED |
| CUT-BODY | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff], 0, 10, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ff\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a member that ends after the fixed header: DEFLATE_ERR_TRUNCATED |
| CUT-XLEN | `gzipDecompress([1f 8b 08 04 00 00 00 00 00 ff 06], 0, 11, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08040000000000ff06\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a member that ends inside XLEN: DEFLATE_ERR_TRUNCATED |
| CUT-EXTRA | `gzipDecompress([1f 8b 08 04 00 00 00 00 00 ff 06 00 41 42 02 00 00], 0, 17, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08040000000000ff06004142020000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a member that ends inside the extra field: DEFLATE_ERR_TRUNCATED |
| CUT-NAME | `gzipDecompress([1f 8b 08 08 00 00 00 00 00 ff 61 2e 74 78 74], 0, 15, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08080000000000ff612e747874\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a member that ends inside the file name: DEFLATE_ERR_TRUNCATED |
| CUT-COMMENT | `gzipDecompress([1f 8b 08 10 00 00 00 00 00 ff 6e 6f 74 65], 0, 14, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08100000000000ff6e6f7465\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a member that ends inside the comment: DEFLATE_ERR_TRUNCATED |
| CUT-HCRC | `gzipDecompress([1f 8b 08 02 00 00 00 00 00 ff 90], 0, 11, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08020000000000ff90\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a member that ends inside the header CRC: DEFLATE_ERR_TRUNCATED |
| CUT-BLOCK | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27], 0, 19, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c84027\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a member that ends inside the last block: DEFLATE_ERR_TRUNCATED |
| CUT-TRAILER | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01], 0, 20, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a member that ends before CRC32: DEFLATE_ERR_TRUNCATED |
| CUT-CRC | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d], 0, 24, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a member that ends before ISIZE: DEFLATE_ERR_TRUNCATED |
| CUT-ISIZE | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00], 0, 27, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d170000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a member that ends one byte short of its ISIZE: DEFLATE_ERR_TRUNCATED |
| TYPE-3 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff 07 00 00 00 00 00 00 00 00], 0, 19, 70000)` | `null` | R-GUNZIP-MALFORMED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ff070000000000000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid block type\" in str(e) else e)")'` | block type 3: DEFLATE_ERR_BLOCK_TYPE |
| DISTANCE-FAR | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff 4b 04 42 00 00 00 00 00 00 00 00 00], 0, 22, 70000)` | `null` | R-GUNZIP-MALFORMED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ff4b0442000000000000000000\"), 31).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance too far back\" in str(e) else e)")'` | a distance past the first byte: DEFLATE_ERR_DISTANCE |
| MEMBERS-2 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff 4b cb cf 07 00 21 65 73 8c 03 00 00 00 1f 8b 08 00 00 00 00 00 00 ff 4b 4a 2c 02 00 aa 8c ff 76 03 00 00 00], 0, 46, 70000)` | `"foobar"` | R-MEMBERS | `python3 -c 'import gzip; print(gzip.decompress(bytes.fromhex("1f8b08000000000000ff4bcbcf07002165738c030000001f8b08000000000000ff4b4a2c0200aa8cff7603000000")).hex())'` | two members give their data joined |
| MEMBERS-3 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff 4b cb cf 07 00 21 65 73 8c 03 00 00 00 1f 8b 08 00 00 00 00 00 00 ff 03 00 00 00 00 00 00 00 00 00 1f 8b 08 08 00 00 00 00 00 ff 6e 00 4b 4a 2c 02 00 aa 8c ff 76 03 00 00 00], 0, 68, 70000)` | `"foobar"` | R-MEMBERS | `python3 -c 'import gzip; print(gzip.decompress(bytes.fromhex("1f8b08000000000000ff4bcbcf07002165738c030000001f8b08000000000000ff030000000000000000001f8b08080000000000ff6e004b4a2c0200aa8cff7603000000")).hex())'` | an empty member and a named one after the first |
| MEMBERS-NAMED | `gzipDecompress([1f 8b 08 08 00 00 00 00 00 ff 66 69 72 73 74 00 4b cb cf 07 00 21 65 73 8c 03 00 00 00 1f 8b 08 08 00 00 00 00 00 ff 62 00 4b 4a 2c 02 00 aa 8c ff 76 03 00 00 00], 0, 54, 70000)` | `"foobar"` | R-MEMBERS, R-FIELDS | `python3 -c 'import gzip; print(gzip.decompress(bytes.fromhex("1f8b08080000000000ff6669727374004bcbcf07002165738c030000001f8b08080000000000ff62004b4a2c0200aa8cff7603000000")).hex())'` | two members, each with a file name of its own length |
| MEMBERS-NAME-FIRST | `gzipDecompress([1f 8b 08 08 00 00 00 00 00 ff 66 69 72 73 74 00 4b cb cf 07 00 21 65 73 8c 03 00 00 00 1f 8b 08 00 00 00 00 00 00 ff 4b 4a 2c 02 00 aa 8c ff 76 03 00 00 00], 0, 52, 70000)` | `"foobar"` | R-MEMBERS, R-FIELDS | `python3 -c 'import gzip; print(gzip.decompress(bytes.fromhex("1f8b08080000000000ff6669727374004bcbcf07002165738c030000001f8b08000000000000ff4b4a2c0200aa8cff7603000000")).hex())'` | a member with a file name, then one without |
| MEMBERS-CRC | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff 4b cb cf 07 00 21 65 73 8c 03 00 00 00 1f 8b 08 00 00 00 00 00 00 ff 4b 4a 2c 02 00 00 00 00 00 03 00 00 00], 0, 46, 70000)` | `null` | R-MEMBERS, R-CHECK | `python3 -c 'exec("import gzip\ntry: print(gzip.decompress(bytes.fromhex(\"1f8b08000000000000ff4bcbcf07002165738c030000001f8b08000000000000ff4b4a2c02000000000003000000\")).hex())\nexcept OSError as e: print(\"null\" if \"CRC check failed\" in str(e) else e)")'` | a wrong CRC32 in the second member: GZIP_ERR_CRC |
| MEMBERS-GARBAGE | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff 4b cb cf 07 00 21 65 73 8c 03 00 00 00 66 6f 6f], 0, 26, 70000)` | `null` | R-MEMBERS, R-CHECK | `python3 -c 'exec("import gzip\ntry: print(gzip.decompress(bytes.fromhex(\"1f8b08000000000000ff4bcbcf07002165738c03000000666f6f\")).hex())\nexcept OSError as e: print(\"null\" if \"Not a gzipped file\" in str(e) else e)")'` | bytes after a member that start no other: GZIP_ERR_HEADER |
| MEMBERS-CUT | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff 4b cb cf 07 00 21 65 73 8c 03 00 00 00 1f 8b 08 00 00 00 00 00 00], 0, 32, 70000)` | `null` | R-MEMBERS, R-GZIP-TRUNCATED | `python3 -c 'exec("import gzip\ntry: print(gzip.decompress(bytes.fromhex(\"1f8b08000000000000ff4bcbcf07002165738c030000001f8b08000000000000\")).hex())\nexcept EOFError as e: print(\"null\" if \"Compressed file ended\" in str(e) else e)")'` | a second member cut inside its header: DEFLATE_ERR_TRUNCATED |
| MEMBERS-LIMIT | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff 4b cb cf 07 00 21 65 73 8c 03 00 00 00 1f 8b 08 00 00 00 00 00 00 ff 4b 4a 2c 02 00 aa 8c ff 76 03 00 00 00], 0, 46, 5)` | `null` | R-MEMBERS, R-GZIP-LIMIT | `python3 -c 'import gzip; r = gzip.decompress(bytes.fromhex("1f8b08000000000000ff4bcbcf07002165738c030000001f8b08000000000000ff4b4a2c0200aa8cff7603000000")); print(r.hex() if len(r) <= 5 else "null")'` | the limit covers both members, not each: DEFLATE_ERR_OUTPUT_LIMIT |
| LIMIT-EXACT | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff ed c1 01 01 00 00 00 80 90 fe af ee 08 0a 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 6a eb 8e 97 d7 00 00 01 00], 0, 96, 65536)` | `65536 × 00` | R-GUNZIP, R-GZIP-LIMIT | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08000000000000ffedc101010000008090feafee080a0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000006aeb8e97d700000100"), 31).hex())'` | 65536 zero bytes with room for exactly that many |
| LIMIT-1024 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff ed c1 01 01 00 00 00 80 90 fe af ee 08 0a 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 6a eb 8e 97 d7 00 00 01 00], 0, 96, 1024)` | `null` | R-GZIP-LIMIT | `python3 -c 'import zlib; d = zlib.decompressobj(31); r = d.decompress(bytes.fromhex("1f8b08000000000000ffedc101010000008090feafee080a0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000006aeb8e97d700000100"), 1024); print(r.hex() if d.eof else "null")'` | 65536 zero bytes past a limit of 1024: DEFLATE_ERR_OUTPUT_LIMIT |
| LIMIT-MAX | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 28, 2147483647)` | `"hello hello hello hello"` | R-GUNZIP, R-GZIP-LIMIT | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | the largest limit there is, past the end of the output buffer |
| LIMIT-PAST-OUT | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 28, 70008)` | `"hello hello hello hello"` | R-GUNZIP, R-GZIP-LIMIT | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000000"), 31).hex())'` | a limit eight bytes past the end of the output buffer |
| WINDOW | `gzipDecompress([a5 a5 a5 1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00 5a 5a 5a], 3, 28, 70000)` | `"hello hello hello hello"` | R-GUNZIP | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("a5a5a51f8b08000000000000ffcb48cdc9c957c8402701e3513d8d170000005a5a5a")[3:31], 31).hex())'` | the stream between other bytes |
| WINDOW-CUT-1 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 27, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000000\")[:27], 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a window that leaves the last byte of the stream past its end: DEFLATE_ERR_TRUNCATED |
| WINDOW-CUT-2 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 26, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000000\")[:26], 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a window that leaves the last 2 bytes of the stream past its end: DEFLATE_ERR_TRUNCATED |
| WINDOW-CUT-3 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 25, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000000\")[:25], 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a window that leaves the last 3 bytes of the stream past its end: DEFLATE_ERR_TRUNCATED |
| WINDOW-CUT-4 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 24, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000000\")[:24], 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a window that leaves the last 4 bytes of the stream past its end: DEFLATE_ERR_TRUNCATED |
| WINDOW-CUT-5 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 23, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000000\")[:23], 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a window that leaves the last 5 bytes of the stream past its end: DEFLATE_ERR_TRUNCATED |
| WINDOW-CUT-6 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 22, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000000\")[:22], 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a window that leaves the last 6 bytes of the stream past its end: DEFLATE_ERR_TRUNCATED |
| WINDOW-CUT-7 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 21, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000000\")[:21], 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a window that leaves the last 7 bytes of the stream past its end: DEFLATE_ERR_TRUNCATED |
| WINDOW-CUT-8 | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff cb 48 cd c9 c9 57 c8 40 27 01 e3 51 3d 8d 17 00 00 00], 0, 20, 70000)` | `null` | R-GZIP-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"1f8b08000000000000ffcb48cdc9c957c8402701e3513d8d17000000\")[:20], 31).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a window that leaves the last 8 bytes of the stream past its end: DEFLATE_ERR_TRUNCATED |
| WINDOW-MEMBER | `gzipDecompress([1f 8b 08 00 00 00 00 00 00 ff 4b cb cf 07 00 21 65 73 8c 03 00 00 00 1f 8b 08 00 00 00 00 00 00 ff 4b 4a 2c 02 00 aa 8c ff 76 03 00 00 00], 0, 23, 70000)` | `"foo"` | R-MEMBERS | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("1f8b08000000000000ff4bcbcf07002165738c030000001f8b08000000000000ff4b4a2c0200aa8cff7603000000")[:23], 31).hex())'` | a window that ends after the first of two members |
