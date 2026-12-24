---
name: std/compress InflateReader — one streaming gzip and zlib reader that never panics, used by the HTTP clients
overview: The two HTTP clients decode gzip and deflate bodies with a private class in std/net/fetch.ts, because GzipReader panics on a caller's mistake and reads no zlib. This moves that decoder into std/compress as a public class whose every failure is a returned code, and deletes the private copy.
priority: 110
labels: []
stages:
  - id: s1-inflate-reader
    title: nish/compress/inflate-reader, and the HTTP clients on it
    goal: std/compress/inflate-reader.ts exports InflateReader, a streaming gzip and zlib (or bare DEFLATE) reader with no panic site, both HTTP clients decode through it, and HttpClientInflater and its private gzip header parser are gone.
    verification: npm run build && node tests/run.js std_inflate_reader && node tests/run.js net_http_fetch && node tests/run.js net_fetch_async_coding && node tests/run.js net_fetch_gzip_split_header && node tests/run.js std_compress && node tests/run.js std_gzip && node tests/run.js std_bytes_copy_held_gzip && node tests/run.js std-panics && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js instruction-coverage && node bench/run.mjs --instructions --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node examples/break-web/build.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    todos:
      - id: s1-base
        content: Before changing anything, record the merge-base's peak RSS on a 1 GiB gzip response refused at a 1 MiB cap, for both clients, with the harness the plan describes, plus the decoder's instruction count and .text size
        status: pending
      - id: s1-module
        content: Add std/compress/inflate-reader.ts with InflateReader, moved from HttpClientInflater, taking the header rules from gzip.ts and zlib.ts, and register it in src/checker/std-modules.ts
        status: pending
      - id: s1-tests
        content: Add tests/link/std_inflate_reader covering files the real gzip program and zlib wrote, every chunk size, limit, error code and bad window under --deny, and show which cases fail when a guard is reverted
        status: pending
      - id: s1-clients
        content: Point HttpClientDecoder in std/net/fetch.ts at InflateReader and delete HttpClientInflater, httpClientGzipHeader, HttpClientGzipScan and every helper only they used
        status: pending
      - id: s1-records
        content: Move docs/security/compress.md, docs/security/fetch.md and their README rows with the code, and correct what compress.md says GzipReader panics on
        status: pending
      - id: s1-docs
        content: Document the reader in the compression guide page, the standard-library table and std/README.md, and regenerate docs/reference and scalar.config.json
        status: pending
      - id: s1-pins
        content: Regenerate the goldens and move every pin that names the class, the helper or a shifted line
        status: pending
      - id: s1-bench
        content: Add the counted program bench/std-compress-inflate-reader.ts with its rows in bench/run.mjs, bench/README.md and bench/instructions.json
        status: pending
      - id: s1-measure
        content: Repeat the base's measurements on the change and put both in the PR body
        status: pending
---

# InflateReader: one streaming gzip and zlib reader that never panics

## Context

Issue #3746, a follow-up of WP74 (`wp74-http-client-bodies`). WP74 S4 gave both
HTTP clients decoded responses. A client may not panic on what a server sends,
so it could not use `GzipReader` (`std/compress/gzip.ts`), which panics on a
negative limit, on `commit` past the room and on `max < 1`, and which reads no
zlib. `std/net/fetch.ts` therefore holds a private `HttpClientInflater` with
its own gzip header parser, checksum helpers and window handling. That is a
second copy of attacker-facing code that `docs/security/compress.md` does not
cover.

What the tree has at `af16522e`:

- `HttpClientInflater` (`std/net/fetch.ts:2014`) already reads gzip with
  several members, zlib, and a bare DEFLATE stream sent as `deflate`, and
  answers codes only. Its buffers are 16,384 bytes in and 98,304 out.
- `HttpClientDecoder` (`std/net/fetch.ts:2277`) wraps it: it picks the coding,
  builds the reader on the first coded body and keeps it for the next.
- The gzip header parser exists twice, each with a scan object that makes a
  header split over many reads linear (#3944): `gzipReadHeader` and
  `GzipHeaderScan` (`std/compress/gzip.ts:226`, `:188`, private), and
  `httpClientGzipHeader` and `HttpClientGzipScan` (`std/net/fetch.ts:1946`,
  `:1922`).

Tried with the seed on a copy of that code, before this plan was approved:

- The class compiled on its own, behind exports whose arguments nothing bounds,
  has no unproven panic site except running out of memory.
- It decodes `gzip -n`, `-N`, `-1` and `-9` output, two concatenated members,
  an empty file's gzip, zlib and bare DEFLATE to the right bytes, fed 1, 700
  and 100,000 bytes at a time for gzip and 1 for the other two.
- The two header parsers gave the same answer and the same scan state on
  1.8 million prefixes of 100,000 random headers, so one can replace the other.
- `read` with `max` 0, and `read` before a `start`, answer 0 today, which is
  `GZIP_NEED_INPUT`: a caller's loop would spin. The contract below changes
  both. The clients do neither.

## Approach

Move the class, do not write a third one. `std/compress/inflate-reader.ts`
exports `InflateReader`, which is `HttpClientInflater` with a public contract.
The clients keep `HttpClientDecoder` and give it the new class.

It is a new module and not a change to `GzipReader`: that class's
`inputBuffer`/`commit` interface and its panics are public, and WP84 pinned
its behaviour in `std_compress_stream_sweep`.

## nish/compress/inflate-reader, and the HTTP clients on it

**Owns:** `std/compress/**`, `std/net/fetch.ts`, `std/README.md`, `src/checker/std-modules.ts`, `tests/link/std_inflate_reader*/**`, `tests/link/net_http_fetch*/**`, `tests/link/net_fetch_async_coding/**`, `tests/link/net_fetch_gzip_split_header/**`, `tests/link/std_bytes_copy_held_gzip/**`, `tests/run.js`, `tests/nish-cmp.js`, `tests/std-panics.json`, `tests/self/goldens/**`, `docs/reference/**`, `scalar.config.json`, `docs/security/compress.md`, `docs/security/fetch.md`, `docs/security/README.md`, `docs/guide/using-nish/compression.md`, `docs/guide/using-nish/standard-library.md`, `docs/guide/using-nish/http-client.md`, `scripts/rfc-unspecified.txt`, `scripts/old-idioms.txt`, `docs/wp48-layout-survey.txt`, `docs/wp67-error-causes.md`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/manifest.json`, `docs/LANGUAGE.md`, `bench/std-compress-inflate-reader.*`, `bench/run.mjs`, `bench/README.md`, `bench/instructions.json`, `.claude/plans/inflate-reader.plan.md`

**The class.**

```ts
export class InflateReader {
  constructor(limit: i64)
  startGzip(): void
  startZlib(): void
  room(): i32
  feed(src: u8[], off: i32, len: i32): i32
  endInput(): void
  read(out: u8[], at: i32, max: i32): i32
}
```

- `read` answers a count, `GZIP_NEED_INPUT`, `GZIP_END` or a negative code from
  the existing `DEFLATE_ERR_*`, `GZIP_ERR_*` and `ZLIB_ERR_*` sets. No new code
  number. A decoding failure stays the answer until the next `start`.
- `startZlib` reads a zlib stream, or a bare DEFLATE stream when the first two
  bytes are not a zlib header, as the clients do now.
- No method panics. The cases the private class never met, because only the
  clients called it, are defined:
  - The constructor treats a negative `limit` as 0: an empty stream decodes, and
    the first decoded byte is `DEFLATE_ERR_OUTPUT_LIMIT`.
  - A window outside the array, a negative length, or `max < 1` is
    `GZIP_ERR_WINDOW`, the code `GzipReader` uses for a caller's window. It is
    checked before anything else in every state, so nothing is decoded or taken
    and the stream is as it was. The moved `read` decodes first and has to
    change. `feed` checks the whole offered window, not only the part that fits.
  - With a good window, `read` or `feed` before a `start`, and `feed` after
    `endInput`, are `GZIP_ERR_FINISHED`. After a decoding failure both answer
    that failure's code.
  - `room` is 0 before a `start`, after `endInput` and after a failure. `feed`
    answers how many bytes it took, which is 0 for a full buffer or `len` 0.
- The doc comments of `GZIP_ERR_FINISHED` and `GZIP_ERR_WINDOW` in `gzip.ts`
  name the new class.
- The gzip header rules live once: `gzipReadHeader` and `GzipHeaderScan` become
  exports of `gzip.ts` with doc comments, and `httpClientGzipHeader` and
  `HttpClientGzipScan` go. The reader holds one scan and resets it on each
  `start` and after each member's header, so a split header stays linear. The zlib header
  check is likewise one exported function of `zlib.ts`, which
  `ZlibDecompressor` uses too. The new module parses no header itself: it
  sequences those two, `Inflater` and the checksums. Every
  `httpClient*` helper that only the old class used moves or goes.
- Memory: the same two buffers and one `Inflater`; the CRC-32 tables are still
  built on the first gzip body.

**Tests.** `tests/link/std_inflate_reader`, with `std_gzip_window_codes` as the
model (its `args` file denies every capability). It covers one-byte and whole
input; one and several gzip members; every optional header field; zlib; bare
DEFLATE; trailing bytes; truncation at every offset of one stream per coding;
each checksum and length mismatch; a preset dictionary; a header longer than
the input buffer; the limit reached exactly and passed by one; each defined
misuse above, with a bad window tried before any input, mid-stream, after the
end and after a failure; and reuse after a failure. The PR body names the cases that fail
when each new guard is reverted. The client tests keep their expected output
unchanged.

The owner's answer on test data: no RFC vectors for this file, and files made
by the real tools instead. So the valid streams are byte literals written by
two independent encoders, each with the command that made it in a comment:

| Stream | Made by |
| --- | --- |
| one member, no name | `gzip -nc a.txt` |
| one member with name and time | `touch -d 2026-01-01T00:00Z b.txt`, then `gzip -Nc b.txt` |
| fastest and slowest | `gzip -1nc a.txt`, `gzip -9nc a.txt` |
| two members | `(gzip -nc a.txt; gzip -Nc b.txt)` |
| an empty file | `gzip -nc /dev/null` |
| zlib, and zlib with a preset dictionary | Node `zlib.deflateSync` |
| bare DEFLATE | Node `zlib.deflateRawSync` |

The comment names the version (`gzip 1.12`, Node 22). The `gzip` program writes
no extra field, comment or header checksum, so those headers are built by hand
around a real stream, and the comment says so. Damaged streams are a real one
with bytes changed or cut in the test. The suite never runs `gzip` for this
test: its `args` deny starting a process.

**Records.** `docs/security/compress.md` takes the new file into its scope row
and threat model, and its stale sentence that `GzipReader` panics on a bad
window is corrected (`feed` and `read` answer `GZIP_ERR_WINDOW`).
COMP-27 names `gzipReadHeader` and `GzipHeaderScan`, and says who calls them.
`docs/security/fetch.md` stops naming the removed code in its scope row, HF-14,
HF-15 and the untested answers; answers the new test now covers leave that
paragraph. The Compression row of `docs/security/README.md` lists its files by
name, so it gains the new one. A new finding
takes the next free id at merge time (COMP-28, HF-16 today).

**Pins.** The move changes the IR of every program that imports
`nish/net/fetch`, `gzip.ts` or `zlib.ts`, and the seed lacks the new module, so
`tests/nish-cmp.js` gains narrow `DECLARED` entries for those programs and for
the new test and bench. The squash subject carries their `changelog` words.
`scripts/rfc-unspecified.txt` has an RFC 1952 line for `std/net/fetch.ts` that names `httpClientGzipHeader`: it
goes if `fetch.ts` no longer cites RFC 1952. If the new module cites RFC 1950,
1951 or 1952, each gets a `cites:` line whose reason is that `gzip.ts`,
`zlib.ts` and `deflate.ts` implement it.
`tests/link/std_bytes_copy_held_gzip/expected.panics` and a call message in
`tests/run.js` hold line numbers of `gzip.ts`. `docs/wp67-error-causes.md`
cites lines of `fetch.ts`. Regenerate with `node tests/self/goldens.js
--update`, `node scripts/layout-survey.mjs`, `node scripts/gen-reference.mjs`
and `node tests/run.js std-panics --update-std-panics`.

**The counted program.** `tests/run.js`'s `instruction-coverage` check fails on
a `std/` module no counted program reaches, and an exemption is not open to a
pure module. `bench/std-compress-inflate-reader.ts` decodes the same 64 KiB of
generated text as the other `std-compress-*` programs, as gzip, zlib and bare
DEFLATE, fed 1,500 bytes at a time. It gets its row in `bench/run.mjs`, its
name in `bench/README.md` (whose count of programs goes up by one), its
baseline in `bench/instructions.json`, and its golden.

**Measurements.** "Base" is the PR's merge-base with `main`, built and measured
in the same container as the change. The harness goes in the PR body in full,
not in the tree (the suite's 1 GiB test is #3747's). It is a Node server on
loopback that sends 1 GiB of gzipped zeros, and one Nish program per client that
fetches it with decoding on and a 1 MiB `maxBodyBytes`, prints the error code,
and has its peak RSS read by the kernel's `ru_maxrss`. Run it five times on the
base and on the change. The new counted program has no base figure and none of
the others decodes through `nish/net/fetch`, so `--instructions --check` cannot
see the move: also count instructions with `valgrind` for one program that
fetches a 16 MiB gzip body, base against change, and give the `.text` of that
program for both. More than 2% on either is a regression to fix.

## Decisions

- **Where the reader lives:** a new module, `nish/compress/inflate-reader`,
  with one class for both codings.
- **What happens to `GzipReader`:** nothing. Rebuilding it on the new class
  would change public behaviour and counted benches.
- **Whether the clients behave differently:** no. The same bodies decode, the
  same ones fail with the same codes, and decoding stays opt-in.
- **Assumed:** a 16,384-byte gzip header limit stays as it is. Documenting it
  for client users belongs to #3747.
- **How the RFC rule is met:** the class adds no header parsing of its own, so it
  needs no vector spec. The codecs it calls keep the entries they have.
- **If an instruction count rises:** it is fixed in the PR. The baseline is not
  raised.
- **What it waits for:** both WP74 pull requests, #3945 and #3951. #3945 adds the
  client's cases for bad size, dictionary, trailing bytes and damaged headers,
  which then guard this move. The worker branches from a `main` that has both.
- **This or #2085 (HTTP/2 under the fetch clients) first:** this one. #2085's
  next stage (#2087) changes the same `std/net/fetch.ts`, client tests and
  security record, so the two cannot run together. This is one small pull
  request that takes a few hundred lines out of `fetch.ts` and changes no client
  behaviour; built second, it would have to move code under a much larger
  change. If the owner starts #2085 first, this waits until #2087 merges and
  its line numbers are checked again.
- **`gzipReadHeader` and `GzipHeaderScan` become visible:** Nish has no export
  that only `std/` can import, so both appear in the generated reference. Their
  doc comments say they serve the standard library's own readers and point to
  `InflateReader`; the guide does not mention them.

**Run:** merges on its own · report as a file · deadline 8h

**Approved:** by the owner, 2026-12-24, against main @ af16522e, to be built
before #2085 and only after #3945 and #3951 merge

## Acceptance

1. On merged `main`, `node tests/run.js net_http_fetch`,
   `node tests/run.js net_fetch_async_coding`,
   `node tests/run.js net_fetch_gzip_split_header` and
   `node tests/run.js std-panics` pass, and
   `git grep -E 'HttpClientInflater|httpClientGzipHeader|HttpClientGzipScan' -- std src tests docs scripts`
   finds nothing.
2. `node tests/run.js std_inflate_reader` passes. In it, a program that imports `InflateReader` from `nish/compress/inflate-reader`
   decodes a file of two members written by the `gzip` program, and a zlib and a
   bare DEFLATE stream written by Node's `zlib`, each fed one byte at a time, to
   the bytes that went in.
3. The same command covers this: a program that gives the reader a negative limit with a non-empty stream, a window outside its
   array, `max` of 0, corrupt input and truncated input prints a negative code
   for each and exits 0.
4. A 1 GiB gzip of zeros served to each client at a 1 MiB cap is refused, by the
   harness in the PR body, with peak RSS at most 12,948 KiB in each of five
   runs. If any merge-base run on the same machine exceeds that, the change's
   median is at most the merge-base's highest run instead.
5. `node bench/run.mjs --instructions --check` shows no rise that the PR's
   merge-base does not show in the same container, and
   `node tests/run.js instruction-coverage` passes.
6. `grep inflate-reader.ts` finds the module in the scope of
   `docs/security/compress.md` and in the Compression row of
   `docs/security/README.md`.

## Out of scope

- Everything in #3747: the client's untested error answers, the 1 GiB test in
  the suite, server-sent events, and `eqLines` in `std/testing.ts`.
- Removing `GzipReader`, `ZlibDecompressor` or `GzipDecompressor`, or changing
  their behaviour or public interface.
- Brotli and zstd, and turning decoding on by default.

## Tests

`tests/link/std_inflate_reader` is new. `net_http_fetch`, `net_http_fetch_f64`,
`net_http_fetch_tls`, `net_fetch_async_coding`, `net_fetch_gzip_split_header`, the `std_compress*` cases and
`std_gzip*` guard what exists.

## Verification

The stage's `verification` line, then CI's nine test shards on the PR's head.
