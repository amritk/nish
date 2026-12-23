---
name: std/compress InflateReader — one streaming gzip and zlib reader that never panics, used by the HTTP clients
overview: The two HTTP clients decode gzip and deflate bodies with a private class in std/net/fetch.ts, because GzipReader panics on a caller's mistake and reads no zlib. This moves that decoder into std/compress as a public class whose every failure is a returned code, and deletes the private copy.
priority: 110
labels: []
stages:
  - id: s1-inflate-reader
    title: nish/compress/inflate-reader, and the HTTP clients on it
    goal: std/compress/inflate-reader.ts exports InflateReader, a streaming gzip and zlib (or bare DEFLATE) reader with no panic site, both HTTP clients decode through it, and HttpClientInflater and its private gzip header parser are gone.
    verification: npm run build && node tests/run.js std_inflate_reader && node tests/run.js net_http_fetch && node tests/run.js net_fetch_async_coding && node tests/run.js std_compress && node tests/run.js std_gzip && node tests/run.js std_bytes_copy_held_gzip && node tests/run.js std-panics && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node examples/break-web/build.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    todos:
      - id: s1-base
        content: Before changing anything, record the base's peak RSS on a 1 GiB gzip response refused at a 1 MiB cap, for both clients, with the harness the plan describes, plus the decoder's instruction count and .text size
        status: pending
      - id: s1-module
        content: Add std/compress/inflate-reader.ts with InflateReader, moved from HttpClientInflater, taking the header rules from gzip.ts and zlib.ts, and register it in src/checker/std-modules.ts
        status: pending
      - id: s1-tests
        content: Add tests/link/std_inflate_reader covering every coding, chunk size, limit, error code and bad window under --deny, and show which cases fail when a guard is reverted
        status: pending
      - id: s1-clients
        content: Point HttpClientDecoder in std/net/fetch.ts at InflateReader and delete HttpClientInflater, httpClientGzipHeader and every helper only they used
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

What the tree has at `809e7150`:

- `HttpClientInflater` (`std/net/fetch.ts:1978`) already reads gzip with
  several members, zlib, and a bare DEFLATE stream sent as `deflate`, and
  answers codes only. Its buffers are 16,384 bytes in and 98,304 out.
- `HttpClientDecoder` (`std/net/fetch.ts:2234`) wraps it: it picks the coding,
  builds the reader on the first coded body and keeps it for the next.
- `gzipReadHeader` (`std/compress/gzip.ts:203`, private) is panic-free and
  applies the same rules as `httpClientGzipHeader` (`std/net/fetch.ts:1923`).

## Approach

Move the class, do not write a third one. `std/compress/inflate-reader.ts`
exports `InflateReader`, which is `HttpClientInflater` with a public contract.
The clients keep `HttpClientDecoder` and give it the new class.

It is a new module and not a change to `GzipReader`: that class's
`inputBuffer`/`commit` interface and its panics are public, and WP84 pinned
its behaviour in `std_compress_stream_sweep`.

## nish/compress/inflate-reader, and the HTTP clients on it

**Owns:** `std/compress/**`, `std/net/fetch.ts`, `std/README.md`, `src/checker/std-modules.ts`, `tests/link/std_inflate_reader*/**`, `tests/link/net_http_fetch*/**`, `tests/link/net_fetch_async_coding/**`, `tests/link/std_bytes_copy_held_gzip/**`, `tests/run.js`, `tests/nish-cmp.js`, `tests/std-panics.json`, `tests/self/goldens/**`, `docs/reference/**`, `scalar.config.json`, `docs/security/compress.md`, `docs/security/fetch.md`, `docs/security/README.md`, `docs/guide/using-nish/compression.md`, `docs/guide/using-nish/standard-library.md`, `docs/guide/using-nish/http-client.md`, `scripts/rfc-unspecified.txt`, `scripts/old-idioms.txt`, `docs/wp48-layout-survey.txt`, `docs/wp67-error-causes.md`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/manifest.json`, `docs/LANGUAGE.md`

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
  clients called it, are defined: a negative `limit` allows no decoded byte
  (`DEFLATE_ERR_OUTPUT_LIMIT`); a window outside the array, a negative length,
  or `max < 1` is `DEFLATE_ERR_WINDOW`, with nothing taken and the stream still
  usable; `read` or `feed` before a `start`, and `feed` after `endInput`, are
  `GZIP_ERR_FINISHED`.
- `feed` checks the whole offered window, not only the part that fits.
- The gzip header rules live once: `gzipReadHeader` becomes an export of
  `gzip.ts` with a doc comment, and `httpClientGzipHeader` goes. The zlib header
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
misuse above; and reuse after a failure. The compressed fixtures are byte
literals made with Node's `zlib`, with the command that made them in a comment. The PR body names the cases that fail
when each new guard is reverted. The three client tests keep their expected
output unchanged.

**Records.** `docs/security/compress.md` takes the new file into its scope row
and threat model, and its stale sentence that `GzipReader` panics on a bad
window is corrected (`feed` and `read` answer `GZIP_ERR_WINDOW`).
`docs/security/fetch.md` stops naming `HttpClientInflater` in its scope row,
HF-14 and the untested answers; answers the new test now covers leave that
paragraph. The Compression row of `docs/security/README.md` lists its files by
name, so it gains the new one. A new finding
takes the next free id at merge time (COMP-27, HF-15 today).

**Pins.** `scripts/rfc-unspecified.txt:243` names `httpClientGzipHeader`: it
goes if `fetch.ts` no longer cites RFC 1952. If the new module cites RFC 1950,
1951 or 1952, each gets a `cites:` line whose reason is that `gzip.ts`,
`zlib.ts` and `deflate.ts` implement it.
`tests/link/std_bytes_copy_held_gzip/expected.panics` and a call message in
`tests/run.js` hold line numbers of `gzip.ts`. `docs/wp67-error-causes.md`
cites lines of `fetch.ts`. Regenerate with `node tests/self/goldens.js
--update`, `node scripts/layout-survey.mjs`, `node scripts/gen-reference.mjs`
and `node tests/run.js std-panics --update-std-panics`.

**Measurements.** The harness goes in the PR body in full, not in the tree
(the suite's 1 GiB test is #3747's). It is a Node server on loopback that sends
1 GiB of gzipped zeros, and one Nish program per client that fetches it with
decoding on and a 1 MiB `maxBodyBytes`, prints the error code, and has its peak
RSS read by the kernel's `ru_maxrss`. Run it five times on the base and on the
change. No bench imports `nish/net/fetch` for its decoder, so
`--instructions --check` cannot see the move: also count instructions with
`valgrind` for one program that fetches a 16 MiB gzip body, base against
change, and give the `.text` of that program for both. More than 2% on either
is a regression to fix.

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
- **If #3747 lands first:** the worker merges `main`, keeps its edits to
  `docs/security/fetch.md` and takes none of its remaining work.

**Run:** merges on its own · report as a file · deadline 8h

## Acceptance

1. On merged `main`, `node tests/run.js net_http_fetch`,
   `node tests/run.js net_fetch_async_coding` and
   `node tests/run.js std-panics` pass, and
   `git grep HttpClientInflater -- std src tests docs scripts` finds nothing.
2. A program that imports `InflateReader` from `nish/compress/inflate-reader`
   decodes a gzip file of two members, a zlib stream and a bare DEFLATE stream,
   each fed one byte at a time, to the bytes that Node's `zlib` compressed.
3. A program that gives the reader a negative limit, a window outside its
   array, `max` of 0, corrupt input and truncated input prints a negative code
   for each and exits 0.
4. A 1 GiB gzip of zeros served to each client at a 1 MiB cap is refused, by the
   harness in the PR body, with peak RSS at most 12,948 KiB or within the noise of the base commit measured
   on the same machine.
5. `node bench/run.mjs --instructions --check` shows no rise that the base
   commit `809e7150` does not show on the same machine.
6. `grep inflate-reader.ts` finds the module in the scope of
   `docs/security/compress.md` and in the Compression row of
   `docs/security/README.md`.

## Out of scope

- Everything in #3747: the client's untested error answers, the 1 GiB test in
  the suite, server-sent events, and `eqLines` in `std/testing.ts`.
- Changing or removing `GzipReader`, `ZlibDecompressor` or `GzipDecompressor`.
- Brotli and zstd, and turning decoding on by default.

## Tests

`tests/link/std_inflate_reader` is new. `net_http_fetch`, `net_http_fetch_f64`,
`net_http_fetch_tls`, `net_fetch_async_coding`, the `std_compress*` cases and
`std_gzip*` guard what exists.

## Verification

The stage's `verification` line, then CI's nine test shards on the PR's head.
