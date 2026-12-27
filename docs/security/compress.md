# Security record: compression and HTTP content coding

The record of `nish/compress/*` — DEFLATE (RFC 1951), its gzip (RFC 1952) and
zlib (RFC 1950) framings and their checksums — and of `nish/net/http-compress`,
the `Accept-Encoding` negotiation, `Content-Encoding: gzip` responses and the
decoding of a gzip or deflate request body under a limit, with the two
`Http1Connection` methods that use them. A server decompresses bodies
its clients send and parses the `Accept-Encoding` they send, so both are
attacker-facing. It says what each refuses, what bounds a hostile stream's
cost, what is read and written without a check and why that is safe, and the
test that pins each property. It is written with the code rather than after an
audit, so that an audit starts from evidence.

Anchors are function and method names in the files below at the last commit to
change them on the head that merges this record.

**Result.** Every malformed stream answers a negative `DEFLATE_ERR_*`,
`GZIP_ERR_*` or `ZLIB_ERR_*` code; none panics, and nothing a stream holds is
read or written outside the caller's windows. Output is bounded by the caller's
`limit` and the end of `out`, so a small input cannot expand without bound, and
a stream's cost is linear in its input and output. A gzip or zlib stream whose
bytes were corrupted does not decompress to other bytes: its checksum refuses
it. The `Accept-Encoding` parser reads any bytes in one pass and allocates
nothing. A request body is decoded under a limit its caller sets, and a
decompression bomb costs fewer than three times that limit in bytes inflated
to refuse (COMP-18).

Three findings were fixed after the record was first written, each with a test
that failed before the fix: `respondEncoded` could queue stale bytes for the
wire after `H1_AGAIN` (COMP-11), `GzipWriter` could panic on incompressible
input written into exactly `bound(len)` (COMP-12), and `GzipWriter.bound`,
`gzipFixedBound` and a `GzipWriter` used after `finish` panicked where they now
answer an error code (COMP-19).

A fourth fix changed no decompression answer the sweep tried: deflate's
sums, differences and products were cast through `u32` to wrap, and each is
now an `i32` op the prover discharges or a `DEFLATE_ERR_*` refusal, with the
same return code as before for every one of 53,552 corrupted and truncated
streams. In the compressor, which only an input near 2^31 bytes could make
wrap, a position past the guards near the top of `i32` mostly goes out as a
literal; `position`, `longest` under `collectLazy`, and `collectLazy`'s insert
loop answer -1 instead (COMP-21).

A fifth fix keeps the place `GzipReader` reached in the name and comment of a
member header, so a header that arrives in small pieces costs what the same
header costs whole, up to a constant (COMP-27).

`InflateReader` reads gzip, zlib and bare DEFLATE a piece at a time and is what
both HTTP clients decode a response body with. It has no panic: a bad window, a
call out of order and a negative limit are answered like a corrupt body
(COMP-28).

The CRC-32 kernels read only the window `Crc32.update` or `Crc32.ofRange` checked
and answer what the tables answer; a review of their first version found the
AArch64 path reading four bytes past it, fixed before it shipped (COMP-13).
Which kernel runs is decided once per process from the CPU alone: CPUID leaf
1, ECX bits 1 (PCLMULQDQ) and 19 (SSE4.1), on x86-64; `getauxval(AT_HWCAP)`
bit 7 (`HWCAP_CRC32`) on Linux AArch64, and
`sysctlbyname("hw.optional.armv8_crc32")` on Darwin. Any other OS, and a
big-endian or 32-bit target, gets the tables.

The Adler-32 kernels sit behind the same seam and read only the window
`adler32Update` or `adler32Range` checked (COMP-16). The x86-64 one runs where CPUID leaf 1,
ECX bit 9 (SSSE3) says it can; the AArch64 one is NEON, which every
little-endian AArch64 has, so it asks nothing. Every other target runs the
Nish loop.

The inputs from outside are `NISH_CRC32` and `NISH_ADLER32`, each compared with
the exact string `soft` and otherwise ignored, so whoever sets a process's
environment can only send it to the Nish code, which answers the same. Two properties are accepted:
compressing a response that mixes a secret with attacker-chosen bytes leaks the
secret through the length (COMP-9, the BREACH class), and a stream of many
small dynamic blocks makes the decoder rebuild its tables for each (COMP-8).

## Scope

| File | Functions |
| --- | --- |
| `std/compress/deflate.ts` | `Inflater` (`decompress`, `inflate`, `step`, `huffman`, `lookup`, `readDynamic`, `build`, `slowDecode`, `entryOf`, `fill`, `take`, `unread`, `reset`), `InflateTable`, `inflateDouble`, `inflateCopy16`, `inflateFill16`; `Deflater` (`compress`, `compressSmall`, `compressRange`, `compressSmallRange`, `collectSmall`, `collectGreedy`, `collectLazy`, `longest`, `insert`, `writeBlock`, `writeSymbols`, `writeStored`, `storedBits`, `buildRle`, `putBits`, `alignBits`, `flushBits`, `begin`, `finish`, `slide`, `rebase`), `deflateLengths`, `deflateCanonical`, `deflateBound`, `compressBound`, and the loaders `deflateLoad32`, `deflateLoad64`, `deflateStore64`, `deflateMatchLength`, `equalLowBytes`; `FixedDeflater`, `fixedDeflateBound`, `fixedDeflateTables`, `fixedDeflateRun` |
| `std/compress/gzip.ts` | `GzipDecompressor`, `GzipReader`, `GzipHeaderScan`, `gzipReadHeader`; `GzipCompressor` (`compress`, `compressSmall`), `GzipWriter`, `GzipFixedCompressor`, `gzipFixedBound`, `gzipInto` (with `gzipCrcTables` and `gzipCrc`, its CRC-32 on tables in module storage) |
| `std/compress/zlib.ts` | `ZlibDecompressor`, `ZlibCompressor`, `zlibCheckHeader` |
| `std/compress/inflate-reader.ts` | `InflateReader` (`startGzip`, `startZlib`, `begin`, `room`, `feed`, `endInput`, `read`, `advance`, `gzipHeader`, `zlibHeader`, `gzipStream`, `zlibStream`, `decode`), and the helpers `inside`, `byteAt`, `wordAt`, `mixWord`, `carryCrc`, `carryAdler` |
| `std/compress/checksum.ts` | `Crc32`, `crc32`, `adler32`, `adler32Update` |
| `runtime/runtime-checksum.c` | `nish_crc32_hw`, `nish_crc32_update`, `nish_crc32_path`, `nish_crc32_cpu`, `nish_crc32_sysctl`, `nish_crc32_clmul`, `nish_crc32_fold`, `nish_crc32_bytes`, `nish_crc32_arm`, `nish_crc32_insn`: the CRC-32 kernels `Crc32.update` runs where the CPU has them; `nish_adler32_hw`, `nish_adler32_update`, `nish_adler32_path`, `nish_adler32_cpu`, `nish_adler32_ssse3`, `nish_adler32_neon`, `nish_adler32_hsum`, `nish_adler32_tail`: the Adler-32 kernels `adler32Update` runs |
| `src/features/simd/kernels.ts`, `src/codegen/emit.ts` | `isCrc32Seam`, `isAdler32Seam`, `emitSumKernelArm`, `joinSumArms`: the call that hands `crc32Walk`'s or `adler32Walk`'s window to the kernel |
| `std/net/http-compress.ts` | `httpAcceptEncoding`, `httpQValue`, `httpCodingIs`, `httpIdentityRefused`, `httpSegments`, `HttpCompressor`; `httpContentEncoding`, `HttpBodyDecoder` (`decode`): a request body's `Content-Encoding` and its decoding under a limit |
| `std/net/http1-server.ts` | `Http1Connection.acceptEncoding`, `acceptEncodingOf`, `identityRefused`, `respondEncoded`, `unrespond` (the rest of the file is `http1-codec.md`'s) |

Out of scope: what a program does with decompressed bytes, and the carriers
that hand it a body or a field value (`http1-codec.md`, `http2.md`, `http3.md`).

## Threat model

The attacker sends the compressed bytes — a request body, a WebSocket payload,
a file — and the `Accept-Encoding` field: any bytes, any length, as many times
as the carrier allows.

A win is a panic, a read or write outside the windows
the program passed, output past `limit`, time or memory beyond a constant
times the input and output, a corrupted gzip or zlib stream accepted as other
bytes, or a field value that makes the server send a coding the client did not
accept. The program's own arguments are trusted. A window outside its array
answers `DEFLATE_ERR_WINDOW` from `Deflater.compress`, `FixedDeflater.compress`
and `Inflater.inflate` (COMP-22) and from the range decoders (COMP-18), and
`GZIP_ERR_WINDOW` from `GzipDecompressor.decompress`, `GzipReader` and
`InflateReader`. `ZlibDecompressor.decompress` keeps a panic for it. A negative
`limit` panics in those decoders and in `GzipReader`, not in `InflateReader`,
and a level outside 0 to 9 panics, as caller misuse.
In `std/net/http-compress.ts` each such check is a caller contract
(`src/contracts/caller.ts`, #2399): `httpAcceptEncoding`, `httpContentEncoding`,
`HttpCompressor.compress`, `compressAnyway` and `HttpBodyDecoder.decode` (a
coding other than gzip or deflate included) are proven at each call or
refused at build time, and the `HttpCompressor` constructor's level and
`minLength`; a `maxLength` below `minLength` is no longer refused and
compresses nothing. A constant that breaks a contract is a build error,
NL2828, and each contract has a `tests/link` negative that fails when its
test is dropped: `net_http_accept_encoding_window_refused` (`start < 0`),
`net_http_content_encoding_window_refused` (`end < start`),
`net_http_compressor_level_refused` (the constructor's level),
`net_http_compress_window_refused` (`compress`, `off < 0`),
`net_http_compress_anyway_window_refused` (`compressAnyway`, `len < 0`) and
`net_http_body_decoder_coding_refused` (`decode`, a coding past deflate).
The other tests of each contract (`end > length`, `minLength < 0`, a
`decode` coding below gzip (`coding < HTTP_CODING_GZIP`), the offset past
the end, a negative `decode` window) have no negative of their
own and are untested. `link/net_http_direct_strict: exits with 0 and stdout
matches expected.out` calls `httpAcceptEncoding`, `httpContentEncoding` and
`decode` with the no-panic default; `link/net_http_compressor_direct` calls
the constructor, `compress` and `compressAnyway` with panics allowed,
because a strict module cannot build an `HttpCompressor` yet: the
constructor reaches the `Deflater` level check (`std/compress/deflate.ts`)
through `GzipCompressor`, which takes `level` with no contract of its own,
and `compress` and `compressAnyway` reach `checksum.ts`'s window check. Both
are open, outside `std/net`, read from the build's NL errors.

## Findings

COMP-1 to COMP-7, COMP-10, COMP-14, COMP-15, COMP-16, COMP-23, COMP-25 and COMP-28 are the shapes an attacker's input can take,
each checked and found to hold; they are recorded so that an audit can see
what was tried. COMP-8, COMP-9 and COMP-17 are accepted. COMP-11, COMP-12 and COMP-13 were
found by a review of the first version and fixed, and COMP-19 by WP84's sweep
of the panic sites in `checksum.ts`, `zlib.ts` and `gzip.ts`; they are four of
the six counted as fixed in the index. COMP-21, by WP84's work on deflate's sums, and
COMP-27, by a later audit, are fixed too. COMP-20 is open, and so is COMP-24: the guards behind COMP-14
and COMP-23 that no check pins one at a time, and the bounds on what they
read and write that no check pins at all. COMP-26, open too, is the same kind
of list for `compressSmall` (COMP-25).

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| COMP-1 | High if it failed | `Inflater.huffman`, `inflate`, `GzipDecompressor.decompress`, `GzipReader.advance` | A small stream must not expand without bound: a megabyte of zeros is under 2 KB of gzip. | **Holds.** Every literal and match is checked against `outEnd` before it is written, `outEnd` is `at + min(limit, out.length - at)`, and a stream that would pass it answers `DEFLATE_ERR_OUTPUT_LIMIT`. `GzipReader` counts every byte it hands out against its `limit` across members. |
| COMP-2 | High if it failed | `Inflater.huffman` | A match must not copy from before the start of the output (or before the member's start in a multi-member stream). | **Holds.** `dist > op - histStart` is `DEFLATE_ERR_DISTANCE` before any byte is copied; `histStart` is the call's `at` for a one-shot call and the member's first byte for gzip. |
| COMP-3 | High if it failed | `Inflater.build`, `readDynamic` | A dynamic header must not build a table that decodes out of bounds: over-subscribed, incomplete, too many lengths, a repeat with nothing before it or past the end, no end-of-block code. | **Holds.** Each is `DEFLATE_ERR_HUFFMAN` before the table is used; an incomplete set is allowed only for a single one-bit literal/length or distance code, as zlib allows, and its unused half decodes as `DEFLATE_ERR_SYMBOL`. Literal/length 286 and 287 and distance 30 and 31 decode as `DEFLATE_ERR_SYMBOL`. |
| COMP-4 | High if it failed | the `uncheckedGet` / `uncheckedSet` sites in `deflate.ts` and `checksum.ts` | The hot loops read and write without bounds checks. | **Holds.** Every unchecked index is one of: a table entry below a length the constructor allocated and a `readonly` field keeps (each loop re-checks the lengths it relies on before it starts); a subtable entry, at a start and a masked offset that `build` placed inside the table's capacity (`INF_LIT_ENOUGH` and `INF_DIST_ENOUGH`, the most entries any complete code of up to 15 bits needs, as zlib's `enough` computes them), and `build` answers `DEFLATE_ERR_HUFFMAN` rather than write past it; a position inside a window checked before the loop (`inflate` checks `ip <= inEnd <= src.length` and `histStart <= op <= outEnd <= out.length`, `inflateAll` the same with the history starting at `op`, `build` checks `lens[from .. from + n)`; the fast loop runs only while `ip <= inEnd - 8` and `op <= outEnd - 290`, and enters each position into its `integer<0, 2147483639>` parameter with a checked compare); or a match candidate, which `longest` and `collectGreedy` check lies in `[histStart, p)` before reading. The code builders list each used symbol once in `DeflateHuffmanScratch.order`, whose 288 places are at least the symbol count they check on entry, and `deflateCanonical` and the header check each listed symbol against that count before they index by it; the header writes at most 286 + 30 lengths into the 320 of `Deflater.coded`. The decoder's sixteen-byte copy runs past the match by at most fifteen bytes, inside `outEnd`, and the next symbol overwrites them. The fast loop looks up the next symbol before refilling, from bits a refill put in the buffer: a refill leaves 64 bits of input, the longest iteration consumes 48, and a lookup reads 11. The bit writer stores a word only after checking it fits `out` itself; a store that would not is skipped and sets `overrun`, which makes the call answer `DEFLATE_NO_ROOM` (-1) instead of an end, and a block is written only once its exact size in bits fits the room, so no store a call checked the room for sets it. The one other setter is `Deflater.begin` with a negative `start`, which no stream has: it sets `overrun` without writing, and the next writing call answers -1 (`std_compress_deflate_bounds` drives it). `Crc32`'s braided table is built at the slicing table's length and read the same way. |
| COMP-5 | Medium if it failed | `Inflater.inflate`, `huffman`, `readDynamic` | A stream cut anywhere — in a header, inside a symbol, inside a stored block, in the trailer — must answer, not read past its input or hang. | **Holds.** One-shot calls answer `DEFLATE_ERR_TRUNCATED`; `inflate` with `more` rewinds to the symbol, block header or stored length it could not finish and answers `INFLATE_NEED_INPUT`, so a resumed call starts from whole bytes (`inPos` gives back what the bit buffer read ahead). Every prefix of a stream in each framing is refused, and a `GzipReader` fed 333 bytes at a time decodes every Node-written gzip stream. |
| COMP-6 | Medium if it failed | `GzipDecompressor.decompress`, `ZlibDecompressor.decompress`, `gzipReadHeader` | Corrupted framing must be refused, not skipped: trailing garbage, a header field running past the input, a wrong header CRC, a wrong CRC-32, Adler-32 or length, a preset dictionary. | **Holds.** Bytes after the last gzip member that do not start another are `GZIP_ERR_HEADER` (Node's gunzip ignores them; this refuses them); after a zlib or raw stream `DEFLATE_ERR_TRAILING`. `FEXTRA`'s length and the `FNAME` / `FCOMMENT` terminators are bounded by the input; `FHCRC` is checked; `FDICT` is `ZLIB_ERR_DICTIONARY`. Of 600 randomly corrupted gzip and zlib streams none decompresses to other bytes. Reused across inputs, one `ZlibDecompressor` and one `GzipDecompressor` take the 36,160 zlib and gzip inputs of `link/std_compress_stream_sweep` (every truncation and a sweep of bit flips of 32 streams): none decodes to other bytes, none truncated is accepted, and each answers the code `zlibDecompress` or `gzipDecompress` gives the same input. |
| COMP-7 | Medium if it failed | `GzipReader` | Streaming must not buffer without bound. | **Holds.** The reader's input (16 KB) and output window (96 KB) are allocated once; a header longer than the input buffer is `GZIP_ERR_HEADER`, and decoding stops at a full window until the program reads (`INFLATE_NEED_OUTPUT`). One reader, restarted with `start` for each input and fed 1, 7 or 16,384 bytes at a time (the last the whole stream, at most a few KB, in one feed, so the input buffer is never refilled or full), answers each of the 18,400 gzip inputs of `link/std_compress_stream_sweep` (55,200 decodes) as `gzipDecompress` does, with the same bytes, and accepts no truncated one. |
| COMP-8 | Low | `Inflater.build` | Every dynamic block rebuilds its tables: about 2,500 table stores (an 11-bit literal/length table, an 8-bit distance table, their subtables and the 7-bit code-length table), for a header that can be under 20 bytes. A stream of such blocks costs some tens of operations per input byte. | **Accepted.** The cost stays linear in the input, so a client gains a constant factor at most; zlib and libdeflate build per block too. A server that takes compressed bodies bounds their size as it bounds any body. |
| COMP-9 | Medium | `HttpCompressor.compress`, `Http1Connection.respondEncoded` | Compressing a response that holds a secret beside bytes an attacker chooses lets the attacker learn the secret from the compressed length (CRIME, BREACH). | **Accepted, by design.** Compression is opt-in per response: the program decides what to compress, and the guide says not to compress a response that reflects attacker input next to a secret (a CSRF token, a session id). The compressor's running time depends on the data too; it is not for secrets. The policy (`minSaving`, `minSavingPercent`, `segmentMode`) makes whether a body is sent compressed depend on how well it compresses, which `Content-Encoding` shows: one more view of the same length signal, not a new one. |
| COMP-11 | Medium | `Http1Connection.respondEncoded` | A response that does not fit behind a half-sent one must leave the output as it was. `respondEncoded` saved `outputEnd`, then called `respond`, whose `room()` moves what is still unsent to the front of the buffer; on `H1_AGAIN` it put the saved end back over the moved bytes, so the connection queued for the wire bytes it had already sent and part of the head it withdrew. On a connection a proxy shares between clients, that desynchronises the responses. | **Fixed.** `respondEncoded` makes the room before it saves anything, so the end it puts back is one nothing moved. Before the fix, `h1 half sent: only the unsent rest is queued` failed (1,633 bytes queued where 633 were unsent); after it, it and `h1 half sent: and it is those bytes` pass. |
| COMP-12 | Medium | `GzipWriter.bound`, `write`, `flush`, `finish` | A program that sizes each call's output by `bound(len)`, as the guide shows, must never be refused or panic. `bound` assumed at most 64 KB pending, but the writer compressed its first window only once 96 KB were pending, and one call over many 64 KB windows needs each window's framing; incompressible input written 1,000 bytes at a time panicked on about the 98th write (`GzipWriter.write: a block larger than its bound`), and `flush` and `finish` went on with the failed drain's -1. A server streaming an attacker's body through a `GzipWriter` could be stopped. | **Fixed.** The writer compresses whenever 64 KB are pending, the first window too; `bound` adds the framing of every compression one call makes; `flush` and `finish` check the drain. Before the fix, `writer: noise at level 0 into exactly bound` (and 1, 6, 9) panicked; after it, they and `writer: noise at level 6 comes back` pass. |
| COMP-13 | Medium | `runtime/runtime-checksum.c` `nish_crc32_insn` | The kernels take `Crc32.update`'s window after `checksumWindow` has checked it, or `Crc32.ofRange`'s after its `off <= end <= buf.length` test, and must read no byte outside it: a read past the end of an array's storage can fault, or fold a neighbouring allocation's bytes into nothing the caller sees but the timing. The x86-64 path loads 16 bytes only while 16 remain and its tail is byte at a time. The AArch64 CRC32 path folded a 4-byte tail with a masked 8-byte load, reading up to four bytes past the window. The answer was right, so every agreement test passed. Nothing a CRC-32 covers is secret, so the kernels are not wiped or held to constant time. | **Fixed.** The tail loads exactly four bytes. `simd: crc32 native ${arch}` now runs every path on every length 0..256 ending against a no-access page; an over-read by one byte in the x86-64 tail made it fail (`the agreement driver`), and it passes on the fixed file. The AArch64 path before the fix was found by review and not run on ARM64 hardware; CI's `simd-arm64` job runs the test there on every push. |
| COMP-16 | Medium if it failed | `runtime/runtime-checksum.c` `nish_adler32_update`, `nish_adler32_ssse3`, `nish_adler32_neon`, `nish_adler32_tail` | The Adler-32 kernels take `adler32Update`'s window after `checksumWindow` has checked it, or `adler32Range`'s after its `off <= end <= buf.length` test, read it without bounds checks, and keep 32-bit sums that must not overflow before they are reduced. A read past the window can fault or fold in a neighbour's bytes; an overflow answers a wrong checksum, which a zlib stream would then refuse or, worse, accept. | **Holds.** Both kernels load 32 bytes only while 32 remain, and the tail reads byte at a time. Each stretch is at most 173 blocks (5,536 bytes, under zlib's NMAX of 5,552), so s2 stays under 2^32 even from an unreduced start of 65,535 in each half. An empty window returns the start as it came, as the walk does. Nothing an Adler-32 covers is secret, so nothing is wiped or held to constant time. |
| COMP-19 | Low | `GzipWriter.bound`, `write`, `flush`, `finish`; `gzipFixedBound` | A length or a call order must be answered, not panic: a program streaming a body sizes its output by `bound(len)` for whatever `len` it was handed, and may call the writer again after `finish` on an error path. `bound` added `len` to its window and framing in checked `i32`, so a `len` over 2,146,009,977 overflowed and panicked; `gzipFixedBound` did the same for an `n` over 1,908,874,323; and `write`, `flush` and `finish` after `finish` panicked (`GzipWriter.write: the body has been finished`). | **Fixed.** Both bounds widen to `i64` and answer `DEFLATE_NO_ROOM` past the largest size an `i32` holds (`bound` from a `len` over 2,145,000,000, a little below its overflow, `gzipFixedBound` exactly at it); the writer answers `GZIP_ERR_FINISHED` (-20) after `finish`, takes and writes nothing, and `start` begins another body. The drain that could not fit its bound, unreachable since COMP-12, ends the body with `GZIP_ERR_FINISHED` instead of panicking. The `GzipReader` and decompressor panics that remain are the caller-misuse ones the threat model names: a window outside its array given to `ZlibDecompressor.decompress`, a negative `limit`, a `GzipReader.commit` of an `n` outside `0 .. inputRoom()` and a `GzipReader.read` of a `max` under 1. |
| COMP-20 | Low | `HttpCompressor` constructor (`std/net/http-compress.ts`) | The constructor sizes its output buffer once, by `compressBound(maxLength)`. Since WP84 S2, `compressBound` answers -1 for an input over 2,146,664,726 bytes, the largest whose bound fits in `i32`, where main's checked `i32` add panicked. A compressor built with a `maxLength` past that therefore gets an empty output, so the encoder has no room for any body it would compress: `compress` records `HTTP_COMPRESS_FAILED` and the body goes as it is, uncompressed and not refused. | **Open.** It is a silent decline, not a panic or a wrong byte. The fix belongs to `std/net/http-compress.ts` (WP80): refuse such a `maxLength` in the constructor. Since #2399 it no longer refuses a `maxLength` below `minLength`, which compresses nothing. Untested. |
| COMP-21 | Low | `std/compress/deflate.ts`: `Inflater.build`, `readDynamic`, the stored and Huffman block decoders and their fast loop, `Deflater`, `FixedDeflater` and the canonical-code builders | Sums, differences and products of indexes, lengths, bit counts and code values were computed as `toI32(toU32(a) + toU32(b))`, so a value past `i32` wrapped silently instead of being refused or proven in range; masks assumed a maximum the code did not check, and some loops stopped at a cap without saying so. A wrong sum on the inflate side would be read from an input stream's lengths, counts and distances. | **Fixed.** `u32WrappingSums`, which finds a `toI32(...)` with a `toU32(...)` call as a direct operand of `+`, `-` or `*`, found 134 such casts in `deflate.ts` before the change and 8 after, the eight the multiplicative hash means to wrap; `zlib.ts` and `gzip.ts` had none. WP91 S1 spelled those eight as one `deflateHash`, a `wrappingMul` from `nish:unsafe` shifted right, so `scripts/wrap-casts.mjs`, the same scan over every `std/`, `src/` and `examples/` file, finds none in `std/compress`. It does not see a `toU32` operand in its own parentheses or under `/`, or a `u32` local summed first and cast later, so the other unsigned ops (the hash, the little-endian loads, `clz32`, the `u64` bit packing and the distance of a table entry in `collectSmall`) were read by hand, not by the check. Each other site is an `i32` op the prover discharges (an overflow would be one more panic site in the std-panics ratchet, and none was added) or a negative `DEFLATE_ERR_*` code where input reaches it; no new code was needed. On the compression side, only an input whose `off + len` passes about 2^31 reaches the new guards, where base wrapped or stopped without saying so, and no test builds one, so each is **untested** and read from the code. Most of them take the byte as a literal. `deflateMatchLength` reports no match for a position past 2,147,483,389. `longest` records such a position in its chains and reports no match. `collectGreedy` takes a position past 2,147,483,381 as a literal without searching. `FixedDeflater.compress` does the same for a position past 2,147,483,639. Three paths answer `DEFLATE_NO_ROOM` (-1), which `Deflater.compress` passes on. `position` answers it when a position less the rebase delta would leave `i32`; the rebase keeps positions below 2^30 plus a block, and no input was found to reach it. `longest` answers it for a position past 2,147,483,639, which `collectLazy` reaches for an input ending at 2,147,483,644 or later, since it searches up to four bytes before the end. `collectLazy`'s insert loop answers it when a match taken at or below 2,147,483,389 ends past 2,147,483,639, so the loop cannot record the match's last positions. `collectGreedy`'s own -1 for a position, length, distance or code past its range sits behind its literal guard and is unreachable. So is `FixedDeflater.compress`'s test of a position past 2,147,483,646. Its output test past 2,147,483,643 is subsumed by the room test, which answers `DEFLATE_NO_ROOM` as before. The one guard only input reaches, the Kraft test after `build`'s loop (`left < 0`), refuses a literal/length code over-subscribed only at length 15 as `DEFLATE_ERR_HUFFMAN`. Base `b5e2b3a4` refused that stream too, and a sweep of 53,552 truncated and corrupted raw, zlib and gzip streams (48 streams, levels 0, 1, 6 and 9) gave the same return code for every input before and after, with no panic, no prefix accepted and no zlib or gzip stream decoding to other bytes. `link/std_compress_sweep` runs that sweep and pins its counts (truncated-accepted 0, wrong 0, 48 of 48 refused at a limit one byte short) and a hash of every return code in order, so a decoder that answers any of those inputs differently fails it. `link/std_compress_stream_sweep` sends the same 53,552 inputs and the 48 whole streams through the streaming decoders (an `Inflater` resumed with `more` and a `GzipReader`, each in chunks of 1, 7 and 16,384 bytes, and a reused `ZlibDecompressor` and `GzipDecompressor`: 143,680 decodes) and pins truncated-accepted 0, wrong 0 for zlib and gzip (a raw stream that decodes is counted as exact or raw-differs, so raw output is guarded only by the next two), every answer equal to the one-shot decoder's (disagree 0) and a hash of every return code in order. Five guards `build` and `giveBack` keep are read only from the code and no input was found to reach them, so they are **untested** and open: `build`'s `top` and `lead` in 0..14, `limit > 32767`, `next > limit`, and `giveBack`'s `back < 0`. |
| COMP-22 | None (a change after this audit, recorded) | `Deflater.compress`, `FixedDeflater.compress`, `Inflater.inflate` (`std/compress/deflate.ts`) | A window outside its array (a negative `off`, `len` or `at`, an input past `src`, an `at` or `room` past `out`; for `inflate`, an input end before its start or a history start after the output position) panicked, so a program calling them needed `--allow-panics`. | **Recorded.** Each answers `DEFLATE_ERR_WINDOW` (-16) before it reads or writes, as `deflateCompress` and `decompressRange` already did; the gzip and zlib compressors pass a negative answer on as `DEFLATE_NO_ROOM`, as before. `tests/link/compress_stream_window` drives each bad window of the three and checks that the output array is byte for byte what it was before the refused calls, that `inflate` moved neither `inPos` nor `outPos`, and that a good call still succeeds ("link/compress_stream_window: exits with 0 and stdout matches expected.out"), and `node tests/run.js std-panics` no longer counts the three panics. |
| COMP-10 | Medium if it failed | `httpAcceptEncoding`, `Http1Connection.acceptEncoding` | A field value must not pick a coding the client refused, nor panic or allocate on any bytes. | **Holds.** `gzip;q=0`, `*;q=0` and `identity;q=0` are honoured; a malformed q-value or parameter skips its element only; the answer for a client that takes nothing offered and refuses identity is `HTTP_CODING_NONE`. One pass over the window, no allocation. A missing field answers identity. |
| COMP-14 | High if it failed | `fixedDeflateRun` (under `FixedDeflater.compress`, `GzipFixedCompressor.compress` and `gzipInto`) | The small-body encoder writes and reads without bounds checks, and is handed incompressible bodies on purpose, with a room smaller than they are, to be abandoned part way. Its hash table is kept between calls, so an entry one body left must never be taken for a match in the next. | **Holds.** Every store is an eight-byte flush made only while `o <= outEnd - 8`, or one of the last whole bytes made only after it is checked to fit; `room` is inside `out` (`deflateWindow`). An output that does not fit answers `DEFLATE_NO_ROOM`; one that fits exactly is accepted. That nothing past `at + room` is written is COMP-24's. Input loads read eight bytes only at positions up to `off + len - 8`, a match is measured to at most `off + len`, and a candidate is used only when it lies in `[off, p)` within the 32 KB window. An entry is the key `base + (q - off) + 1`, and each call moves the stored base past its last key by a whole window and one. An entry from an earlier call is then more than 32,768 keys back, and also puts its candidate before `off`, so either guard alone keeps it from being a candidate and the output is a function of the input alone. What a check pins is the pair: `the second copy at its offset is the feed's member, after a call on the first` fails when the window gap and the `cand >= off` test are both removed. Each guard alone, and the clear when the base would pass 2^31 - 1, are COMP-24's, not this row's. |
| COMP-23 | Medium if it failed | `gzipInto`, `gzipCrcTables`, `gzipCrc` | `gzipInto` keeps its tables and hash table in module storage, one copy per process, so it allocates nothing per call. It must never write outside `dst[dstOff ..)`, nor before `dstOff`, and a member must not depend on what an earlier call compressed. Two threads writing the same storage at once would race on the hash table. | **Holds.** A window outside its array answers `GZIP_ERR_WINDOW` before anything is written. A member that does not fit answers `DEFLATE_NO_ROOM` and leaves `dst` before `dstOff` untouched; the block is `fixedDeflateRun` given the room left after the framing (COMP-14). Which of the layered room checks makes that hold is COMP-24's. A `parallelMap` body and a `scope().spawn` task that call `gzipInto` are refused at build time ("writes memory its caller can see through `gzipInto`"), as any body that writes module storage is. Its CRC-32 is a slice-by-eight walk on its own table, not the hardware kernel `Crc32` reaches (COMP-13); nothing a CRC-32 covers is secret. A member does not depend on an earlier call: COMP-14's pair check pins that. That the call reads only `src[srcOff .. srcOff + srcLen)` is COMP-24's. |
| COMP-24 | None (a test gap, open) | `fixedDeflateRun`, `gzipInto`, `gzipPut32` (`std/compress/deflate.ts`, `gzip.ts`) | Three guards are layered, so a check fails only when all of a layer go, and each alone is read from the code, not pinned. A fourth group of properties is read from the code with no check that fails without its guard. (1) the window gap a call leaves after its last key, and the `cand >= off` test, each keep an earlier call's entry from being a candidate; (2) the table clear when the base would pass 2^31 - 1, after about 65,536 calls (each moves the base by its length and 32,769); (3) `gzipInto`'s own room checks for the header and trailer, and `gzipPut32`'s check on each trailer store; (4) `fixedDeflateRun` writes nothing past `at + room`, since it flushes eight bytes only while `o <= outEnd - 8` and checks each last byte; `gzipInto` reads only `src[srcOff .. srcOff + srcLen)`, since its CRC walk and `fixedDeflateRun`'s loads end at `off + len`. | **Open: untested.** For (1), `the second copy at its offset is the feed's member, after a call on the first` fails with both guards removed and passes with either one alone. For (2), `the feed's member after 65,537 empty calls carry the base past 2^31 - 1` runs the reset and still passes with the clear, the wrap test or the whole reset removed, because an entry left from before is then overwritten by the same position's key, more than a window back, or before `off`. For (3), a room check removed from `gzipInto` alone is caught by `gzipPut32`, and the checks pass. For (4), no check reads the bytes after `at + room` or after `srcOff + srcLen`: `fixed: too little room is DEFLATE_NO_ROOM` and `the feed one byte short is DEFLATE_NO_ROOM` read only the answer, and `every dst length around the member: fits exactly from n, bytes before dstOff untouched` gives a `dst` that ends at the room. No check is known to fail with one guard of a layer removed, or with a property of (4) broken, so none of them is cited as covered. |
| COMP-25 | High if it failed | `Deflater.compressSmall`, `compressSmallRange`, `collectSmall`, `GzipCompressor.compressSmall` | The dynamic-code encoder for small bodies reads its input, its hash table and its token list without bounds checks, and is handed bodies an attacker may shape, with a room smaller than they need. Its table is `Deflater.head`, kept between calls and shared with `compress`, so an entry one body left must never become a match in the next. | **Holds.** A window outside its array answers `DEFLATE_ERR_WINDOW` or `GZIP_ERR_WINDOW` with nothing written. The stream is written by `writeBlock`, the code every level uses, so an output that does not fit answers `DEFLATE_NO_ROOM` and writes nothing outside the room. The search loads eight bytes only at positions up to `end - 8`; a match is measured to at most `end`; a candidate is used only when it lies in the window being compressed and at most 32,768 bytes back, which one unsigned comparison of its distance decides, so an empty place and an earlier input's position both fail it. `begin` moves the table base past every earlier position, so a member is a function of the input alone, whatever call came before. An input that ends past 2^30 - 1 is given to `compressRange`, whose output also depends on the compressor's level. Before this encoder was released, a base of exactly 2^30, which `begin` allows, was refused by `collectSmall` and answered `DEFLATE_NO_ROOM` with room to spare; `80 feeds with the base at 2^30` failed then and pins the fix. |
| COMP-26 | None (a test gap, open) | `compressSmall`, `compressSmallRange`, `collectSmall` (`std/compress/deflate.ts`) | Properties of COMP-25 that are read from the code, with no check known to fail without their guard. (1) `collectSmall`'s refusal of a distance of 0 (`near - 1 < span`, where `near <= span` would take it), and its `at - histStart` limit on `span`, which keeps a match from starting before the window: `begin` already keeps an earlier call's entries out of reach; (2) the array-length, sign and overflow tests that return -1, which the callers' own checks make unreachable and which are there for the bounds prover; (3) an input that ends past 2^30 - 1 goes to `compressRange`; (4) no byte past `off + len` is read. | **Open: untested.** For (1), every check passes with a distance of 0 let through, and with the `at - histStart` limit removed and the 32,768-byte one kept. For (2), no input is known that reaches them. For (3), a check needs an array of over 1 GB. For (4), a check would have to see a read, and none does. |
| COMP-27 | Medium | `gzipReadHeader` (under `GzipReader` and `InflateReader`) | A member header must cost time linear in its length, however it is cut. The name and comment have no declared length, and a header that ran past the input was read again from its first byte on the next call, so one fed a byte at a time cost the square of its length, up to the 16 KB input buffer, and again for each member. | **Fixed.** `GzipReader` keeps the field and the position it reached (`GzipHeaderScan`), counted from the member's first byte so that moving the input in its buffer does not disturb it, and forgets both at `start` and after each header. The length a header may have is unchanged: the position is kept, not the header capped, so what COMP-7 says still holds. A header checksum is computed over the whole header once it is there, which reads each byte once more. Before the fix, `each byte of a name and comment is looked at once` and `and in the member after another` in `link/std_gzip_split_header` failed; after it, they pass. |
| COMP-28 | High if it failed | `InflateReader` | A response body is the server's, cut wherever the network cuts it. No cut may change the bytes or the answer; a body cut short, damaged or followed by other bytes must not pass for a whole one; output must stop at `limit`; no member may read the one before it; and neither the body nor a caller's mistake may panic. | **Holds.** Every body answers its bytes, or one `GZIP_ERR_*`, `ZLIB_ERR_*` or `DEFLATE_ERR_*` code. After one, `read` and `feed` answer the same code until the next start, except that a window outside its array, or a `read` of fewer than one byte, is still `GZIP_ERR_WINDOW`; `room()` answers 0. The end is `GZIP_END` only once `endInput` has been called and nothing is left over. The input (16 KB) and output (96 KB) buffers have one size whatever the body holds. The module builds under `--deny-panics`. |
| COMP-15 | Medium if it failed | `Http1Connection.respondEncoded`, `unrespond`, `HttpCompressor.compressAnyway`, `HttpCompressor.oneSegment` | The policy must not send gzip or deflate to a client that refused it, nor identity, for a body within `maxLength`, to a request answered gzip that refused identity, nor leave the output half-changed when segment mode takes a compressed head back, nor send gzip or deflate without the fields that say so. | **Holds.** Every path sends gzip or deflate only when the coding passed is that one, as `httpAcceptEncoding` chose it, and `addFields` names the coding of the body last sent (a deflate body is the gzip encoders' member reframed in place as zlib, a 2-byte header and an Adler-32 trailer, so `http1IdentityHead` subtracts that coding's field length, not gzip's). `respondEncoded` sets `required` when the coding passed is gzip and the request refuses identity (`coding === HTTP_CODING_GZIP && identityRefused()`), and only then: with it set, the one-segment skip and segment mode's withdrawal are both off, and the body goes through `compressAnyway`, which answers gzip whatever the saving or segment count. `compressAnyway` still answers -1 for a body over `maxLength` (`HTTP_COMPRESS_TOO_LARGE`), and that body goes out as identity: RFC 9110 §12.5.3 lets a server send identity when it does not compress, and `maxLength` is the bound on the encoder's work and output buffer, so forcing past it is not offered. `required` is gzip's alone; deflate with identity refused takes every path below (COMP-17). Segment mode withdraws the compressed head, gzip or deflate, with `unrespond`, which restores the `outputEnd` and `closeAfter` saved after `room()` (so, as for COMP-11, nothing moved under them), and writes the identity head in its place before any body byte is queued. `Vary` follows whether the request decided the form, never the body's contents alone. The one-segment skip (`HttpCompressor.oneSegment`) runs only when `required` is not set, so never for gzip with identity refused; it sends identity without running the encoder when the coding is gzip or deflate, the body is within `minLength` and `maxLength`, and the identity head and body together, as written, fit one segment. `oneSegment` checks no identity flag of its own. A head that turns out longer is withdrawn with `unrespond` the same way and the response goes through the compress-then-compare path. Whether it skips depends on lengths alone, never on the body's bytes. |
| COMP-17 | Low | `Http1Connection.respondEncoded`, `HttpCompressor.compress`, `HttpCompressor.oneSegment` | `respondEncoded` forces compression through `compressAnyway` only when the coding passed is gzip and the request refuses identity (`coding === HTTP_CODING_GZIP && identityRefused()`). For deflate with `identity;q=0` it takes the ordinary policy, so the body goes out as identity, the form the client refused, on every path that answers identity: under `minLength` (`compress` gives -1, `HTTP_COMPRESS_TOO_SMALL`), over `maxLength` (`HTTP_COMPRESS_TOO_LARGE`), saving less than `minSaving` and `minSavingPercent` ask (`HTTP_COMPRESS_TOO_LITTLE_SAVED`), kept as it is by the one-segment skip without running the encoder (`HTTP_COMPRESS_NO_FEWER_SEGMENTS`), or withdrawn by segment mode because the deflate body takes no fewer segments (`HTTP_COMPRESS_NO_FEWER_SEGMENTS`). | **Accepted.** RFC 9110 §12.5.3 lets a server send identity when it does not compress. The response is identity and carries no `Content-Encoding`, so its fields do not mislabel it. A program that must answer such a client with deflate calls `HttpCompressor.compressAnyway` itself, as the guide says. `h1 deflate refused: 100 bytes sent as they are` (under `minLength`), `h1 deflate refused noise: too little saved, sent as it is`, `h1 deflate refused segment: one segment, sent as it is` and `h1 deflate refused long: over maxLength, sent as it is` pin the identity answers, against `h1 gzip refused segment: gzipped all the same` for gzip; `h1 deflate refused: compressAnyway sends deflate` pins the program's way out. A change that forces deflate too must change these and this row. |
| COMP-18 | High if it failed | `HttpBodyDecoder.decode`, `httpContentEncoding` | A request body is the attacker's: a few KB of gzip or zlib that inflates to gigabytes (a decompression bomb) must be refused once the decoder's `limit` is reached, at a cost bounded by the limit, not by what the body would inflate to; and no `Content-Encoding` value may make the decoder run a coding it was not built for. | **Holds.** Every call decompresses with `limit` as the decompressor's own limit, so no call writes more than `limit` bytes (COMP-1). The output array starts at four times the body, at least 4 KB and at most `limit`, and doubles on `DEFLATE_ERR_OUTPUT_LIMIT` until it is `limit` long; `DEFLATE_ERR_OUTPUT_LIMIT` with an array of `limit` or more is `HTTP_DECODE_TOO_LARGE`. A pass writes no more than its array's length. The array before the last is under `limit` (it would have been refused otherwise) and each one before that is half the next, so a bomb costs fewer than three times `limit` in bytes written: a first array of 0.4 `limit` grows to 0.8 and then to `limit`, 2.2 times in all. It takes at most `max(1, ceil(log2(limit / 4096)) + 1)` passes (one for a `limit` of 4096 or less, whose first array is `limit` long; nine for the handler's one MiB), each reading no more than the body. Growing allocates the new array while the old one is still held, so at the peak a decode holds under twice `limit` in output arrays beside the encoded body; once a body is decoded the handler swaps the arrays, the request taking the decoded one and the decoder keeping the request's encoded one to write into next. Every other error is `HTTP_DECODE_MALFORMED`. `httpContentEncoding` answers gzip only for one `gzip` or `x-gzip` and deflate (zlib) only for one `deflate`, ignoring case, whitespace, empty elements and `identity`; any other token, a byte outside a token, or two codings is `HTTP_CODING_NONE`, which `decode` is never asked to run (a constant coding past deflate is refused at build time, `net_http_body_decoder_coding_refused`; one the caller cannot prove still panics, a bug in the caller). `GzipDecompressor.decompressRange`, `ZlibDecompressor.decompressRange` and `Inflater.inflateAll` answer `DEFLATE_ERR_WINDOW` for a window outside its array or a negative limit, and `Crc32.ofRange` and `adler32Range` answer -1 for a range outside theirs, where each used to panic; `tests/link/std_http_compress_window` drives every one of those answers, and fails when a guard is removed and the call reads outside its array. `tryDecode` tests its window before it calls a range decoder, and maps a `DEFLATE_ERR_WINDOW` to `HTTP_DECODE_BAD_CALL`; that arm is **untested**, read only from the code, because no input reaches it: the window is inside `src` and `at` is 0 by that test, `limit` is at least 1 by the constructor, a gzip header answers a position no later than `end` and a zlib stream's starts at most at `end`, so `inflateAll`'s windows hold, and the trailer's `Crc32.ofRange` and `adler32Range` are asked only for the bytes `inflateAll` wrote. A test would need a hook that widens std's API, which this record does not add. The public `decompress` of each decoder keeps one panic for the same misuse, so no reachable call into the HTTP path panics and `examples/http-app` builds without `--allow-panics` ("net_static app: examples/http-app links under --sandbox --allow net,signal,clock,fs.read=<www>" fails when one is left unproven). The stored-block copy `inflate` makes with `tryCopyBytes` answers `DEFLATE_ERR_TRUNCATED` where the test before it would have stopped the call; no input reaches that answer and no test covers it. `adler32` and `crc32` answer -1 for a window outside their array, where they used to panic (`tests/link/compress_checksum_window` drives both). Their two library callers check that -1 after a test of the same window, so neither branch can be reached and both are **untested**, read only from the code: `ZlibCompressor.compress` (`std/compress/zlib.ts`) maps it to `DEFLATE_ERR_WINDOW` after `zlibWindow`, and `httpGzipToZlib` (`std/net/http-compress.ts`) maps it to `HTTP_ZLIB_FAILED`. |

## Properties verified

Each property is pinned by a test that fails if it stops holding. The
modules' checks are lines of each program's `expected.out`, compared byte for
byte by `link/std_compress: exits with 0 and stdout matches expected.out`,
`link/std_compress_node: exits with 0 and stdout matches expected.out`,
`link/std_http_compress: exits with 0 and stdout matches expected.out`,
`link/std_gzip_split_header: exits with 0 and stdout matches expected.out`,
`link/std_inflate_reader: exits with 0 and stdout matches expected.out` and
`link/std_inflate_reader_no_panic: exits with 0 and stdout matches expected.out`.

- **COMP-1** (`std_compress`): `limit: 64 KB of it is refused`, `limit: an
  output buffer shorter than the limit is the limit`, `reader: the limit stops
  it`, and every round trip's `a limit of n - 1` refusal.
- **COMP-2, COMP-3** (`std_compress`, `std_compress_node`): the hand-built
  streams `deflate: a distance before the start of the output`, `deflate:
  literal/length 286 is refused`, `deflate: distance 30 is refused`, `deflate:
  an over-subscribed code is refused`, `deflate: a repeat with no length before
  it`, `deflate: a code with no end-of-block`, and the Node-checked fixtures
  `raw: a distance before the start`, `raw: an over-subscribed code-length
  code`, `raw: an incomplete literal/length code`, which
  `link/std_compress_node: Node's zlib refuses each of the ${refused.count} malformed fixtures`
  confirms Node refuses too.
- **COMP-4, COMP-5** (`std_compress`): `truncated raw/gzip/zlib: every prefix
  is refused`, `corrupted raw: 300 corrupted streams decompressed without a
  panic`, the 1,500-input fuzz, and `reader: input that ends inside the
  stream`; (`std_compress_node`) every gzip fixture through a `GzipReader` fed
  333 bytes at a time.
- **COMP-6** (`std_compress`): `gzip: a wrong CRC-32`, `gzip: a wrong length`,
  `gzip: trailing bytes after the member`, `gzip: a wrong header CRC`, `zlib:
  a wrong Adler-32`, `zlib: a preset dictionary is refused`, `zlib: trailing
  bytes`, `raw: trailing bytes`, `corrupted gzip/zlib: no corrupted stream
  decompresses to other bytes`; (`tests/run.js`)
  `link/std_compress_stream_sweep: exits with 0 and stdout matches
  expected.out`, whose `wrong 0` fails when the Adler-32 test
  `ZlibDecompressor` shares with `zlibDecompress` is removed (9,351 decodes
  give other bytes).
- **COMP-7** (`std_compress`): `reader: a header longer than the input buffer
  is refused`; (`tests/run.js`) `link/std_compress_stream_sweep: exits with 0
  and stdout matches expected.out`, which fails when the reader skips its
  CRC-32 test (27,084 decodes give other bytes), takes an empty input as a
  stream (48 decodes accept it), or ends a trailer cut short as `GZIP_END`
  (384 decodes accept a truncated input).
- **COMP-27** (`std_gzip_split_header`): `each byte of a name and comment is
  looked at once` and `and in the member after another`, both of which fail when
  the reader starts the fields again on each call. That the answers are the
  same however a header is cut: for each set of optional fields, `input that
  ends anywhere is answered alike a byte at a time`, `two pieces cut anywhere
  are read as one` and `a wrong header checksum is refused whole` with `and a
  byte at a time`.
  `InflateReader` keeps its place with the same scanner, and
  `link/net_fetch_gzip_split_header` times it ([fetch.md](fetch.md) HF-15).
- **COMP-28** (`std_inflate_reader`), over files the `gzip` program and zlib
  made. Cuts: the lines ending `sizes of piece that go wrong`, and `zlib, a long
  run after a high sum: places to cut it that go wrong`. Bodies cut short:
  the lines ending `cuts not told as truncated`, and `two members cut in the
  second`.
  - Damage and extra bytes: `gzip: damaged trailer bytes let through`, `zlib:
    damaged trailer bytes let through`, `gzip: a wrong header checksum`, `gzip:
    bytes after the last member`, `zlib: a byte after the trailer`, `bare
    DEFLATE: a byte after the stream`.
  - The limit: `a gzip body one byte past the limit`, the same line for `a zlib
    body`, `a bare body`, `two members` and `200,000 zeros`, and `no more than
    the limit was handed out`.
  - Members kept apart: `a match into the member before` and `a match into a
    member still in the window`.
  - Misuse: the lines ending `bad windows let through`, `before a body: read`,
    `after endInput: feed`, `after a failure: read`, `a negative limit allows
    nothing more`, and `with nothing lost to the misuse`.
  - No panic: `std_inflate_reader_no_panic` compiles the reader's whole API with
    `--deny-panics`, which refuses a panic site the compiler cannot discharge.
  - **Untested**, read only from the code: the answers for a state the reader's
    own bookkeeping rules out. They are the counts under 0 and a
    `DEFLATE_ERR_WINDOW` in `decode`, a CRC-32 table that is `null`, a buffer
    copy that is refused, and an index past a buffer in `byteAt`. No input
    reaches them; they are what lets the compiler prove there is no panic.
- **COMP-10** (`std_http_compress`): the `accept:` lines.
- **COMP-11** (`std_http_compress`): `h1 half sent: only the unsent rest is
  queued`, `h1 half sent: and it is those bytes`.
- **COMP-14** (`std_http_compress`): `fixed: random JSON of 0 to 30000
  bytes gunzips back`, `fixed: random bytes gunzip back`, `fixed: long runs
  gunzip back`, `fixed: a window at an offset`, `fixed: a match 16000 back`,
  `fixed: too little room is DEFLATE_NO_ROOM`, `fixed: room under the gzip
  framing is DEFLATE_NO_ROOM`, `fixed: exactly the room it needs` (the first
  version kept eight bytes of slack and refused this one), `policy: random
  bytes save nothing`; (`std_compress_node`) the `fixed` raw and gzip streams,
  JSON of 700 bytes and 16 KB among them, inflate under Node's zlib.
- **COMP-14** (`std_gzip_into`): `link/std_gzip_into: each of the …
  members gzipInto writes (the 32 KB window's edge, the 258-byte match's, a
  feed, 300 seeded inputs) gunzips to its input under Node's zlib`, for the
  32 KB window's matches, and `m258` and `a64k` each hold a 258-byte match
  (the check decodes their symbols, and fails with the match capped below
  258). `the second copy at its offset is the feed's member, after a call on
  the first` fails when both cross-call guards are removed; each guard alone
  is COMP-24.
- **COMP-25** (`std_gzip_small`): `link/std_gzip_small: each of the …
  members compressSmall writes` hands every member to Node's zlib, over stored,
  fixed and dynamic blocks, a repeat exactly 32,768 bytes back and one a byte
  further, 300 seeded inputs, and 60 whose symbol and distance counts ask for
  codes longer than the format allows. The CRC-32 checks pin every byte of the
  last two sets' members, and of the 60 at levels 1, 6 and 9. `any less is DEFLATE_NO_ROOM, with nothing
  written outside the room` tries short rooms inside a marked array and reads
  the bytes around them; `the refused windows wrote nothing` follows ten
  windows outside their arrays. `no match comes from the input before`, at
  levels 1, 4, 6 and 9, fails when `compressSmall` does not move the table base
  past its input. `a window's member does not reach before it` fails when the
  encoder starts at the array's first byte instead of the window's; that no
  match is taken from before the window is not pinned (COMP-26). `80 feeds
  with the base at 2^30` covers the largest table base. In `std_http_compress`, the checks
  under `small` pin that `HttpCompressor` uses it when `encoder` is
  `HTTP_ENCODER_SMALL`. What no check covers is COMP-26.
- **COMP-23** (`std_gzip_into`): `every dst length around the member: fits
  exactly from n, bytes before dstOff untouched`, `the feed one byte short is
  DEFLATE_NO_ROOM`, `noise64k in half the bound is DEFLATE_NO_ROOM`, the six
  window refusals and `the refused windows wrote nothing`; `reject_gzip_into_parallel`
  and `reject_gzip_into_spawn` for the build-time refusal; `the second copy at
  its offset is the feed's member, after a call on the first` for a member
  that does not depend on an earlier call (COMP-14). Which room check makes
  each refusal hold is COMP-24, untested.
- **COMP-15** (`std_http_compress`): `h1 refused: 100 bytes gzipped all the
  same`, `h1 q0: sent as it is, with vary`, `h1 none acceptable: identity,
  with vary`, `h1 one segment: sent as it is`, `h1 one segment: no vary`,
  `h1 one segment: http1IdentityHead is the head written`, `h1 behind: the
  second is whole, as it is`, `policy: which does not vary`, `skip one: sent
  as it is`, `skip one: no vary`, `skip one: and no encoder ran`, `skip exact:
  no encoder ran`, `skip over: one encoder run`, `skip not accepted: as it is,
  with vary`, `skip refused: gzipped`, `h1 gzip refused segment: gzipped
  all the same`, `refused: but not past maxLength`, `h1 gzip refused long:
  over maxLength, gzip too is sent as it is`, `deflate fields: content-encoding:
  deflate`, `deflate fields: then gzip again`, `h1 deflate: content-encoding:
  deflate`, `h1 deflate: the body inflates to the JSON`, `h1 deflate wide:
  http1IdentityHead is the head written`, `deflate level: and its bytes,
  header and Adler-32 alike`.
- **COMP-12** (`std_compress`): `writer: noise at level ${level} into exactly
  bound` and `writer: noise at level ${level} comes back`, at levels 0, 1, 6
  and 9.
- **COMP-19** (`link/std_compress_gzip_errors: exits with 0 and stdout
  matches expected.out`): `gzip fixed: a bound past the largest`, `writer: a
  bound past the largest`, `writer: the largest bound is a size`, `writer:
  write after finish`, `writer: flush after finish`, `writer: finish after
  finish`, `writer: start begins a new body` and `writer: the new body
  decodes`; each of the first, second and the three after-finish lines
  panicked before the fix. The same program pins the answers the sweep left
  in place for truncated and corrupted streams: `zlib: every prefix is
  truncated`, `gzip: every prefix is an error`, `gzip: every prefix ended by
  endInput is an error to the reader`, `zlib: every flipped byte is an error
  or a decode whose Adler-32 matched` (one flip in its stream is a genuine
  Adler-32 collision, so the check allows a decode that returns the whole
  length) and `gzip: every checked byte flipped is an error or the data
  itself`.
- **COMP-13** (`tests/simd/crc32.c`, through `tests/run.js`): `simd: crc32
  native ${arch}: N cases agree across <paths>`, which holds every kernel to a
  bit-at-a-time reference on the check value, the empty input, lengths
  0..4,096 at offsets 0..15, 1 to 16 MiB, streamed pieces and a stream split
  once around each fold boundary, and lengths 0..256 ending at a guard page
  and starting just after one; `crc32 kernel: ${program} prints the same
  bytes with NISH_CRC32 unset and with NISH_CRC32=soft, and they are its
  expected.out` for `std_compress_crc_paths`, `std_compress_crc_diff` and
  `std_compress_gzip_files` (the system `gzip`'s files read, and Nish's read
  back by it); `crc32 kernel: ${program} under NISH_CRC32=soft calls no
  kernel`; and `simd: --profile wasi links runtime-checksum.c, and
  nish_crc32_hw answers 0 there`.

  The targets CI does not run are compiled
  instead: `crc32 kernel: runtime-checksum.c for ${label} selects the kernel,
  asking the C library for ...` on x86-64 and arm64 Darwin, and `crc32
  kernel: runtime-checksum.c for ${label} is the stub, nish_crc32_hw and
  nish_crc32_update and nothing it asks for` on i686, ARMv7, big-endian
  AArch64, and x86-64 and AArch64 with the intrinsics headers hidden.
- **COMP-16** (`tests/simd/adler32.c`, through `tests/run.js`): `simd:
  adler32 native ${arch}: N cases agree across <paths>`, which holds the
  kernel to a byte-at-a-time reference on the check value, unreduced starts,
  every length around the 32-byte block and the 5,536-byte stretch, long runs
  of 0xff, and lengths 0..256 ending at a guard page and starting just after
  one; `adler32 kernel: ${program} prints the same bytes with NISH_ADLER32
  unset and with NISH_ADLER32=soft, and they are its expected.out` for
  `std_compress_adler_paths` and `std_compress_adler_diff`; `adler32 kernel:
  ${program} under NISH_ADLER32=soft calls no kernel`; `simd: --profile wasi
  links runtime-checksum.c, and nish_adler32_hw answers 0 there`; and, for
  the targets CI does not run, `adler32 kernel: runtime-checksum.c for
  ${label} selects the kernel, ...` on x86-64 and arm64 Darwin and `... is the
  stub, nish_adler32_hw and nish_adler32_update and no other nish_adler32_
  symbol` on i686, ARMv7, big-endian AArch64, and x86-64 and AArch64 with the
  intrinsics headers hidden.
- **COMP-18** (`net_handler_bomb`): in
  `link/net_handler_bomb: exits with 0 and stdout matches expected.out`,
  "a body decoding to exactly the cap is taken", "one byte past the cap is
  answered 413", "the bomb is a thousandth of what it inflates to", "the gzip
  bomb is answered 413", "a deflate bomb is answered 413", "a gzip body with
  a wrong CRC is answered 400", "a zlib body cut short is answered 400", "a
  plain body sent as gzip is answered 400", "an x-gzip body in capitals is
  taken", "two codings in one field are taken", "as they arrived". No
  check reaches `tryDecode`'s `DEFLATE_ERR_WINDOW` to `HTTP_DECODE_BAD_CALL`
  arm: no input does (the row says why), so it is untested.
- **COMP-21** (`tests/run.js`): `std-panics: scripts/wrap-casts.mjs passes
  the tree, with no cast wrap in std/, src/ or examples/`, which fails on any
  such cast in `std/compress`; `std-panics: scripts/wrap-casts.mjs --root
  fails on a cast wrap planted in std/compress/deflate.ts, src/ or
  examples/, and passes the unplanted copy`, which fails when the scan
  stops covering `std/compress`, `src/` or `examples/`; and `std-panics:
  scripts/wrap-casts.mjs refuses the count-lowering flag it dropped, and no
  count file sits beside it`, which fails when a per-file allowance of casts
  comes back; the std-panics ratchet, which
  fails on a new panic site; and `link/std_compress_checked_sums: exits with 0
  and stdout matches expected.out`, whose `over-subscribed at 15: -5 true`
  fails when the Kraft test after the loop is removed; and
  `link/std_compress_sweep: exits with 0 and stdout matches expected.out`,
  which fails when any of the 53,552 inputs gets another return code, a
  truncated stream is accepted, or a corrupted zlib or gzip stream decodes
  to other bytes: with the stored block's `NLEN` test removed, 21 raw inputs
  it refused decode and the case fails; and
  `link/std_compress_stream_sweep: exits with 0 and stdout matches
  expected.out`, which fails when a streaming answer differs from the
  one-shot decoder's or a chunked stream cut short is accepted: with the
  first `return more ? INFLATE_NEED_INPUT : DEFLATE_ERR_TRUNCATED` in
  `Inflater.step` (a block header of fewer than 3 bits) answering
  `INFLATE_NEED_INPUT` whatever `more` is, 32 decodes accept a truncated
  zlib or gzip input and the case fails.
- Interoperability: `link/std_compress_node: each of the ${judged.lines} streams Nish compresses (every level, raw, gzip, zlib and GzipWriter) inflates under Node's zlib to its input`.

Not fuzzed with libFuzzer yet: the corruption and prefix loops above are the
fuzzing so far. An `inflate` target in `tests/fuzz/targets/` is the next step.
