---
title: "nish/compress/zlib — the zlib format"
abbrev: nish/compress/zlib
docname: draft-rfc1950-zlib-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-26
author:
  - name: Nish Authors
    org: nish
normative:
  RFC1950:
--- abstract

Status: proposed. Module: std/compress/zlib.ts (nish/compress/zlib).
The one-shot zlib compressor and decompressor over a window of a byte array,
as RFC 1950 defines the format. vector reads only RFC 1950's top-level
headings, so the citations below name Section 2, whose text holds Sections
2.2 and 2.3.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

RFC 1950 prints no sample stream. Every expected value below comes
from Python's zlib, which `spec check --run-sources` runs. Where the
stream is malformed the command prints `null` only when zlib refuses it for
the reason the row names, so each row's stream is known to be wrong in one
way.

A compressor chooses its blocks and matches, so only stored output is
compared byte for byte. Every other level is held by decompressing what was
compressed. The DEFLATE stream inside has a contract of its own,
rfc1951-deflate.

# Interface

~~~ ts-interface
// module: nish/compress/zlib
export const zlibCompress = (src: u8[], off: i32, len: i32, out: u8[] /* out 2 * src.length + 70 */, level: i32): u8[] | null
export const zlibDecompress = (src: u8[], off: i32, len: i32, out: u8[] /* out 70000 */, limit: i32): u8[] | null
~~~

Each function answers the index one past the last byte it wrote, or a
negative code. The contract reads every negative code as `null`; the title of
a row names the code nish answers. tests/link/std\_compress holds which code is
answered, by the constants' names, and tests/link/std\_compress\_sweep
prints a sum over the numbers.

# Compressing {#compress}

> A compliant compressor must produce streams with correct CMF, FLG and ADLER32, but need not support preset dictionaries.
> {{Section 2 of RFC1950}}
{: #R-CORRECT gi="blockquote"}

zlibCompress MUST write a zlib stream that holds the window's bytes, at every
level from 0 to 9.
{: #R-ZLIB}

zlibCompress MUST write CMF 0x78, and an FLG whose FLEVEL is 0 at levels 0
and 1, 1 at levels 2 to 5, 2 at level 6 and 3 at levels 7 to 9.
{: #R-HEADER}

RFC 1950 leaves FLEVEL to the compressor; which level writes which value is
nish's own choice.

The two header bytes, read as one big-endian number, are 30721, 30814, 30876
and 30938 for FLEVEL 0 to 3.

~~~ ts-property
// P-HEADER-0 covers R-HEADER, R-FCHECK — levels 0 and 1 write 78 01
forall (d: u8[] /* 0..64 */, level: i32 /* 0..1 */) => unwrap(zlibCompress(d, 0, d.length, level)).slice(0, 2) === be16(30721)
~~~

~~~ ts-property
// P-HEADER-1 covers R-HEADER, R-FCHECK — levels 2 to 5 write 78 5e
forall (d: u8[] /* 0..64 */, level: i32 /* 2..5 */) => unwrap(zlibCompress(d, 0, d.length, level)).slice(0, 2) === be16(30814)
~~~

~~~ ts-property
// P-HEADER-2 covers R-HEADER, R-FCHECK — level 6 writes 78 9c
forall (d: u8[] /* 0..64 */, level: i32 /* 6..6 */) => unwrap(zlibCompress(d, 0, d.length, level)).slice(0, 2) === be16(30876)
~~~

~~~ ts-property
// P-HEADER-3 covers R-HEADER, R-FCHECK — levels 7 to 9 write 78 da
forall (d: u8[] /* 0..64 */, level: i32 /* 7..9 */) => unwrap(zlibCompress(d, 0, d.length, level)).slice(0, 2) === be16(30938)
~~~

# Decompressing {#decompress}

> A compliant decompressor must check CMF, FLG, and ADLER32, and provide an error indication if any of these have incorrect values.
> {{Section 2 of RFC1950}}
{: #R-CHECK gi="blockquote"}

> The FCHECK value must be such that CMF and FLG, when viewed as a 16-bit unsigned integer stored in MSB order (CMF*256 + FLG), is a multiple of 31.
> {{Section 2 of RFC1950}}
{: #R-FCHECK gi="blockquote"}

> Values of CINFO above 7 are not allowed in this version of the specification.
> {{Section 2 of RFC1950}}
{: #R-CINFO gi="blockquote"}

> CM = 15 is reserved.
> {{Section 2 of RFC1950}}
{: #R-CM gi="blockquote"}

> A compliant decompressor must give an error indication if CM is not one of the values defined in this specification (only the value 8 is permitted in this version), since another value could indicate the presence of new features that would cause subsequent data to be interpreted incorrectly.
> {{Section 2 of RFC1950}}
{: #R-CM-8 gi="blockquote"}

> A decompressor may ignore FLEVEL and still be compliant.
> {{Section 2 of RFC1950}}
{: #R-FLEVEL gi="blockquote"}

> A compliant decompressor must give an error indication if FDICT is set and DICTID is not the identifier of a known preset dictionary.
> {{Section 2 of RFC1950}}
{: #R-FDICT gi="blockquote"}

> The Adler-32 checksum is stored as s2*65536 + s1 in most- significant-byte first (network) order.
> {{Section 2 of RFC1950}}
{: #R-ADLER gi="blockquote"}

zlibDecompress MUST write the bytes a zlib stream holds and return
the index one past the last of them. Bytes past it and inside `limit` are not
specified.
{: #R-UNZLIB}

~~~ ts-property
// P-EMPTY covers R-ZLIB, R-UNZLIB — an empty window comes back empty at every level, whatever block type carries it
// samples: 10
forall (level: i32 /* 0..9 */) =>
  {
    const e = unwrap(zlibCompress(zeros(0), 0, 0, level))
    return unwrap(zlibDecompress(e, 0, e.length, 0)) === zeros(0)
  }
~~~

~~~ ts-property
// P-ROUND-TRIP covers R-ZLIB, R-UNZLIB — what zlibCompress writes at any level, zlibDecompress reads back within a limit of exactly its length
// samples: 200
forall (d: u8[] /* 0..2048 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(zlibCompress(d, 0, d.length, level))
    return unwrap(zlibDecompress(e, 0, e.length, d.length)) === d
  }
~~~

~~~ ts-property
// P-ROUND-TRIP-MATCHES covers R-ZLIB, R-UNZLIB — the same for data that repeats
// samples: 100
forall (d: u8[] /* 1..1024 */, n: i32 /* 0..32000 */, level: i32 /* 0..9 */) =>
  {
    const m = d.concat(fill(d.length % 256, n)).concat(d)
    const e = unwrap(zlibCompress(m, 0, m.length, level))
    return unwrap(zlibDecompress(e, 0, e.length, m.length)) === m
  }
~~~

~~~ ts-property
// P-WINDOW covers R-ZLIB, R-UNZLIB — the same for data and a stream that lie between other bytes
// samples: 100
forall (d: u8[] /* 0..256 */, a: u8[] /* 0..8 */, b: u8[] /* 0..8 */, level: i32 /* 0..9 */) =>
  {
    const s = a.concat(d).concat(b)
    const e = unwrap(zlibCompress(s, a.length, d.length, level))
    const t = b.concat(e).concat(a)
    return unwrap(zlibDecompress(t, b.length, e.length, d.length)) === d
  }
~~~

zlibDecompress MUST return null for a zlib stream whose DEFLATE stream is
malformed.
{: #R-UNZLIB-MALFORMED}

~~~ ts-property
// P-FLIP-HEADER covers R-CHECK, R-FCHECK — any one bit of the header flipped is refused, since no power of two is a multiple of 31
forall (d: u8[] /* 0..64 */, bit: i32 /* 0..15 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(zlibCompress(d, 0, d.length, level))
    return zlibDecompress(flipBit(e, bit), 0, e.length, 70000) === null
  }
~~~

~~~ ts-property
// P-FLIP-DATA covers R-CHECK, R-ADLER — any one bit of stored data or of its checksum flipped is refused
// samples: 200
forall (d: u8[] /* 1..512 */, n: i32 /* 0..2147483647 */) =>
  {
    const e = unwrap(zlibCompress(d, 0, d.length, 0))
    return zlibDecompress(flipBit(e, 56 + n % (8 * e.length - 56)), 0, e.length, 70000) === null
  }
~~~

# Truncated Streams {#truncated}

zlibDecompress MUST return null for a stream that ends before its checksum
does.
{: #R-ZLIB-TRUNCATED}

~~~ ts-property
// P-CUT covers R-ZLIB-TRUNCATED — every proper prefix of a stream is refused, whether the array ends there or holds the rest past the window
// samples: 200
forall (d: u8[] /* 0..256 */, n: i32 /* 0..4095 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(zlibCompress(d, 0, d.length, level))
    const k = n % e.length
    return zlibDecompress(e.slice(0, k), 0, k, 70000) === null && zlibDecompress(e, 0, k, 70000) === null
  }
~~~

# Trailing Bytes {#trailing}

> Any data which may appear after ADLER32 are not part of the zlib stream.
> {{Section 2 of RFC1950}}
{: #R-APPENDED gi="blockquote"}

The window is one zlib stream, so bytes after ADLER32 are bytes that are not
part of it. Python's zlib hands them back to its caller as `unused_data`; nish
refuses them, and the command prints `null` when there are any.

zlibDecompress MUST return null for a window with bytes after the checksum.
{: #R-ZLIB-TRAILING}

~~~ ts-property
// P-TRAILING covers R-ZLIB-TRAILING, R-APPENDED — any bytes after the checksum are refused
forall (d: u8[] /* 0..256 */, t: u8[] /* 1..16 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(zlibCompress(d, 0, d.length, level)).concat(t)
    return zlibDecompress(e, 0, e.length, 70000) === null
  }
~~~

# The Output Limit {#limit}

zlibDecompress MUST return null for a stream that holds more bytes than its
limit.
{: #R-ZLIB-LIMIT}

~~~ ts-property
// P-LIMIT covers R-ZLIB-LIMIT — a limit any amount short of the data is refused
// samples: 200
forall (d: u8[] /* 1..1024 */, n: i32 /* 0..4095 */, level: i32 /* 0..9 */) =>
  {
    const e = unwrap(zlibCompress(d, 0, d.length, level))
    return zlibDecompress(e, 0, e.length, n % d.length) === null
  }
~~~

# Security Considerations

A stream can claim far more output than its length: `limit` and the end of
`out` bound what zlibDecompress writes. Adler-32 is a checksum, not a
signature: it finds damage, not tampering.

# Out of Scope

This contract tests zlibCompress and zlibDecompress; every other export of
nish/compress/zlib is declared out of scope below. Two things are out of
its reach. A level outside 0 to 9, a negative limit and a window that does
not lie inside `src` panic, which no row can expect. The `/* out */` form
always gives an output with room to spare, so DEFLATE\_NO\_ROOM is left to
tests/link/std\_compress and tests/link/std\_http\_compress\_window.

Out of scope: ZLIB\_ERR\_HEADER, a constant a vector or property cannot call; rows FCHECK to CINFO-15 name it

Out of scope: ZLIB\_ERR\_ADLER, a constant a vector or property cannot call; the ADLER rows name it

Out of scope: ZLIB\_ERR\_DICTIONARY, a constant a vector or property cannot call; row FDICT names it

Out of scope: zlibCheckHeader, the header test of zlibDecompress, which runs it

Out of scope: ZlibCompressor, the reusable form of zlibCompress, which runs it

Out of scope: ZlibDecompressor, the reusable form of zlibDecompress, which runs it

# Test Vectors

A row writes the empty value, "" (0 octets), as `[]`.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| STORE-ONE | `zlibCompress("a", 0, 1, 0)` | `[78 01 01 01 00 fe ff 61 00 62 00 62]` | R-ZLIB, R-CORRECT, R-ADLER | `python3 -c 'import zlib; print(zlib.compress(bytes.fromhex("61"), 0).hex())'` | one byte at level 0 |
| STORE-HELLO | `zlibCompress("hello", 0, 5, 0)` | `[78 01 01 05 00 fa ff 68 65 6c 6c 6f 06 2c 02 15]` | R-ZLIB, R-CORRECT, R-ADLER | `python3 -c 'import zlib; print(zlib.compress(bytes.fromhex("68656c6c6f"), 0).hex())'` | five bytes at level 0 |
| STORE-FF | `zlibCompress([ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff], 0, 20, 0)` | `[78 01 01 14 00 eb ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff d1 42 13 ed]` | R-ZLIB, R-CORRECT, R-ADLER | `python3 -c 'import zlib; print(zlib.compress(bytes.fromhex("ffffffffffffffffffffffffffffffffffffffff"), 0).hex())'` | twenty bytes of 0xff at level 0 |
| HELLO | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `"hello hello hello hello"` | R-UNZLIB, R-CHECK | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("789ccb48cdc9c957c8402701680308b1")).hex())'` | a stream zlib wrote at level 6 |
| EMPTY | `zlibDecompress([78 9c 03 00 00 00 00 01], 0, 8, 70000)` | `[]` | R-UNZLIB, R-CHECK | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("789c030000000001")).hex())'` | an empty stream |
| STORED | `zlibDecompress([78 01 01 05 00 fa ff 68 65 6c 6c 6f 06 2c 02 15], 0, 16, 70000)` | `"hello"` | R-UNZLIB, R-CHECK | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("7801010500faff68656c6c6f062c0215")).hex())'` | a stored block |
| FLEVEL-0 | `zlibDecompress([78 01 cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `"hello hello hello hello"` | R-UNZLIB, R-FLEVEL | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("7801cb48cdc9c957c8402701680308b1")).hex())'` | FLEVEL 0 on the same data |
| FLEVEL-1 | `zlibDecompress([78 5e cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `"hello hello hello hello"` | R-UNZLIB, R-FLEVEL | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("785ecb48cdc9c957c8402701680308b1")).hex())'` | FLEVEL 1 on the same data |
| FLEVEL-3 | `zlibDecompress([78 da cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `"hello hello hello hello"` | R-UNZLIB, R-FLEVEL | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("78dacb48cdc9c957c8402701680308b1")).hex())'` | FLEVEL 3 on the same data |
| WINDOW-256 | `zlibDecompress([08 1d cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `"hello hello hello hello"` | R-UNZLIB, R-CINFO | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("081dcb48cdc9c957c8402701680308b1")).hex())'` | CINFO 0, a window of 256 bytes |
| STORE-ADLER-ZERO | `zlibCompress([f8 ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff fe ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff f1 00 00 00 00 00 00 00 07], 0, 265, 0)` | `[78 01 01 09 01 f6 fe f8 ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff fe ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff f1 00 00 00 00 00 00 00 07 00 00 00 00]` | R-ZLIB, R-CORRECT, R-ADLER | `python3 -c 'import zlib; print(zlib.compress(bytes.fromhex("f8fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff10000000000000007"), 0).hex())'` | data whose Adler-32 is 0 at level 0 |
| ADLER-ZERO | `zlibDecompress([78 da fb f1 9f 3c f0 ef ff f0 00 1f 19 20 80 1d 00 00 00 00 00], 0, 21, 70000)` | `[f8 ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff fe ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff ff f1 00 00 00 00 00 00 00 07]` | R-UNZLIB, R-ADLER | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("78dafbf19f3cf0effff0001f1920801d0000000000")).hex())'` | a stream whose Adler-32 is 0 |
| ADLER-BLOCK | `zlibDecompress([78 da ed c1 31 01 00 00 00 c2 a0 fe a9 67 0d 0f a0 00 00 00 00 00 b8 30 8e 29 9c 8b], 0, 28, 70000)` | `5553 × ff` | R-UNZLIB, R-ADLER | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("78daedc13101000000c2a0fea9670d0fa00000000000b8308e299c8b")).hex())'` | 5553 bytes of 0xff, one past the run Adler-32 sums before it reduces |
| FCHECK | `zlibDecompress([78 9d cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `null` | R-FCHECK, R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789dcb48cdc9c957c8402701680308b1\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect header check\" in str(e) else e)")'` | FCHECK off by one bit: ZLIB_ERR_HEADER |
| FCHECK-CMF | `zlibDecompress([68 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `null` | R-FCHECK, R-CHECK | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"689ccb48cdc9c957c8402701680308b1\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect header check\" in str(e) else e)")'` | a CMF the FCHECK does not match: ZLIB_ERR_HEADER |
| CM-7 | `zlibDecompress([77 85 cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `null` | R-CM-8 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"7785cb48cdc9c957c8402701680308b1\")).hex())\nexcept zlib.error as e: print(\"null\" if \"unknown compression method\" in str(e) else e)")'` | CM 7 with a good FCHECK: ZLIB_ERR_HEADER |
| CM-15 | `zlibDecompress([7f 83 cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `null` | R-CM | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"7f83cb48cdc9c957c8402701680308b1\")).hex())\nexcept zlib.error as e: print(\"null\" if \"unknown compression method\" in str(e) else e)")'` | CM 15, reserved, with a good FCHECK: ZLIB_ERR_HEADER |
| CM-0 | `zlibDecompress([70 9e cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `null` | R-CM-8 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"709ecb48cdc9c957c8402701680308b1\")).hex())\nexcept zlib.error as e: print(\"null\" if \"unknown compression method\" in str(e) else e)")'` | CM 0 with a good FCHECK: ZLIB_ERR_HEADER |
| CM-9 | `zlibDecompress([79 94 cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `null` | R-CM-8 | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"7994cb48cdc9c957c8402701680308b1\")).hex())\nexcept zlib.error as e: print(\"null\" if \"unknown compression method\" in str(e) else e)")'` | CM 9 with a good FCHECK: ZLIB_ERR_HEADER |
| CINFO-8 | `zlibDecompress([88 98 cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `null` | R-CINFO | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"8898cb48cdc9c957c8402701680308b1\")).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid window size\" in str(e) else e)")'` | CINFO 8 with a good FCHECK: ZLIB_ERR_HEADER |
| CINFO-15 | `zlibDecompress([f8 9b cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70000)` | `null` | R-CINFO | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"f89bcb48cdc9c957c8402701680308b1\")).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid window size\" in str(e) else e)")'` | CINFO 15 with a good FCHECK: ZLIB_ERR_HEADER |
| FDICT | `zlibDecompress([78 bb 06 2c 02 15 cb 48 cd c9 c9 07 00 06 2c 02 15], 0, 17, 70000)` | `null` | R-FDICT | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"78bb062c0215cb48cdc9c90700062c0215\")).hex())\nexcept zlib.error as e: print(\"null\" if \"Error 2 \" in str(e) else e)")'` | FDICT with a dictionary nish has no way to be given: ZLIB_ERR_DICTIONARY |
| ADLER-0 | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 69 03 08 b1], 0, 16, 70000)` | `null` | R-CHECK, R-ADLER | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789ccb48cdc9c957c8402701690308b1\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect data check\" in str(e) else e)")'` | byte 0 of the checksum off by one bit: ZLIB_ERR_ADLER |
| ADLER-1 | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 02 08 b1], 0, 16, 70000)` | `null` | R-CHECK, R-ADLER | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789ccb48cdc9c957c8402701680208b1\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect data check\" in str(e) else e)")'` | byte 1 of the checksum off by one bit: ZLIB_ERR_ADLER |
| ADLER-2 | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 09 b1], 0, 16, 70000)` | `null` | R-CHECK, R-ADLER | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789ccb48cdc9c957c8402701680309b1\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect data check\" in str(e) else e)")'` | byte 2 of the checksum off by one bit: ZLIB_ERR_ADLER |
| ADLER-3 | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b0], 0, 16, 70000)` | `null` | R-CHECK, R-ADLER | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789ccb48cdc9c957c8402701680308b0\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect data check\" in str(e) else e)")'` | byte 3 of the checksum off by one bit: ZLIB_ERR_ADLER |
| ADLER-SWAPPED | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 b1 08 03 68], 0, 16, 70000)` | `null` | R-CHECK, R-ADLER | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789ccb48cdc9c957c8402701b1080368\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect data check\" in str(e) else e)")'` | the checksum least significant byte first: ZLIB_ERR_ADLER |
| ADLER-DATA | `zlibDecompress([78 01 01 05 00 fa ff 69 65 6c 6c 6f 06 2c 02 15], 0, 16, 70000)` | `null` | R-CHECK, R-ADLER | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"7801010500faff69656c6c6f062c0215\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incorrect data check\" in str(e) else e)")'` | a bit of the stored data flipped: ZLIB_ERR_ADLER |
| CUT-EMPTY | `zlibDecompress([], 0, 0, 70000)` | `null` | R-ZLIB-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | no bytes at all: DEFLATE_ERR_TRUNCATED |
| CUT-HEADER | `zlibDecompress([78], 0, 1, 70000)` | `null` | R-ZLIB-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"78\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends after CMF: DEFLATE_ERR_TRUNCATED |
| CUT-BODY | `zlibDecompress([78 9c], 0, 2, 70000)` | `null` | R-ZLIB-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789c\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends after the header: DEFLATE_ERR_TRUNCATED |
| CUT-BLOCK | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27], 0, 11, 70000)` | `null` | R-ZLIB-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789ccb48cdc9c957c84027\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends inside the last block: DEFLATE_ERR_TRUNCATED |
| CUT-TRAILER | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01], 0, 12, 70000)` | `null` | R-ZLIB-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789ccb48cdc9c957c8402701\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends before the checksum: DEFLATE_ERR_TRUNCATED |
| CUT-TRAILER-3 | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 08], 0, 15, 70000)` | `null` | R-ZLIB-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789ccb48cdc9c957c8402701680308\")).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a stream that ends one byte short of its checksum: DEFLATE_ERR_TRUNCATED |
| TYPE-3 | `zlibDecompress([78 9c 07 00 00 00 01], 0, 7, 70000)` | `null` | R-UNZLIB-MALFORMED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789c0700000001\")).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid block type\" in str(e) else e)")'` | block type 3: DEFLATE_ERR_BLOCK_TYPE |
| DISTANCE-FAR | `zlibDecompress([78 9c 4b 04 42 00 00 00 00 01], 0, 10, 70000)` | `null` | R-UNZLIB-MALFORMED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789c4b04420000000001\")).hex())\nexcept zlib.error as e: print(\"null\" if \"invalid distance too far back\" in str(e) else e)")'` | a distance past the first byte: DEFLATE_ERR_DISTANCE |
| LIMIT-EXACT | `zlibDecompress([78 da ed c1 01 01 00 00 00 80 90 fe af ee 08 0a 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 6a 00 0f 00 01], 0, 84, 65536)` | `65536 × 00` | R-UNZLIB, R-ZLIB-LIMIT | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("78daedc101010000008090feafee080a0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000006a000f0001")).hex())'` | 65536 zero bytes with room for exactly that many |
| LIMIT-1024 | `zlibDecompress([78 da ed c1 01 01 00 00 00 80 90 fe af ee 08 0a 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 6a 00 0f 00 01], 0, 84, 1024)` | `null` | R-ZLIB-LIMIT | `python3 -c 'import zlib; d = zlib.decompressobj(15); r = d.decompress(bytes.fromhex("78daedc101010000008090feafee080a0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000006a000f0001"), 1024); print(r.hex() if d.eof else "null")'` | 65536 zero bytes past a limit of 1024: DEFLATE_ERR_OUTPUT_LIMIT |
| LIMIT-MAX | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 2147483647)` | `"hello hello hello hello"` | R-UNZLIB, R-ZLIB-LIMIT | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("789ccb48cdc9c957c8402701680308b1")).hex())'` | the largest limit there is, past the end of the output buffer |
| TRAILING | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1 00], 0, 17, 70000)` | `null` | R-ZLIB-TRAILING | `python3 -c 'import zlib; d = zlib.decompressobj(15); r = d.decompress(bytes.fromhex("789ccb48cdc9c957c8402701680308b100")); print("null" if d.eof and d.unused_data else r.hex())'` | one byte after the checksum: DEFLATE_ERR_TRAILING |
| LIMIT-PAST-OUT | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 16, 70010)` | `"hello hello hello hello"` | R-UNZLIB, R-ZLIB-LIMIT | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("789ccb48cdc9c957c8402701680308b1")).hex())'` | a limit ten bytes past the end of the output buffer |
| WINDOW | `zlibDecompress([a5 a5 a5 78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1 5a 5a 5a], 3, 16, 70000)` | `"hello hello hello hello"` | R-UNZLIB | `python3 -c 'import zlib; print(zlib.decompress(bytes.fromhex("a5a5a5789ccb48cdc9c957c8402701680308b15a5a5a")[3:19], 15).hex())'` | the stream between other bytes |
| WINDOW-CUT-1 | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 15, 70000)` | `null` | R-ZLIB-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789ccb48cdc9c957c8402701680308b1\")[:15], 15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a window that leaves the last byte of the stream past its end: DEFLATE_ERR_TRUNCATED |
| WINDOW-CUT-2 | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 14, 70000)` | `null` | R-ZLIB-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789ccb48cdc9c957c8402701680308b1\")[:14], 15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a window that leaves the last 2 bytes of the stream past its end: DEFLATE_ERR_TRUNCATED |
| WINDOW-CUT-3 | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 13, 70000)` | `null` | R-ZLIB-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789ccb48cdc9c957c8402701680308b1\")[:13], 15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a window that leaves the last 3 bytes of the stream past its end: DEFLATE_ERR_TRUNCATED |
| WINDOW-CUT-4 | `zlibDecompress([78 9c cb 48 cd c9 c9 57 c8 40 27 01 68 03 08 b1], 0, 12, 70000)` | `null` | R-ZLIB-TRUNCATED | `python3 -c 'exec("import zlib\ntry: print(zlib.decompress(bytes.fromhex(\"789ccb48cdc9c957c8402701680308b1\")[:12], 15).hex())\nexcept zlib.error as e: print(\"null\" if \"incomplete or truncated stream\" in str(e) else e)")'` | a window that leaves the last 4 bytes of the stream past its end: DEFLATE_ERR_TRUNCATED |
