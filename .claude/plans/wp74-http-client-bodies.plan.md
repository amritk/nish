---
name: WP74 — HTTP client bodies an API client needs, form and multipart uploads, server-sent events, decoded responses
overview: nish/net/fetch sends a whole u8[] body and hands back the response's bytes as sent, so a Nish API client cannot percent-encode a query or form, upload a file as multipart/form-data, read a text/event-stream, or read a gzip-encoded answer without hand-rolled code. Add percent-encoders and a form writer to nish/net/url (S1), a multipart/form-data writer beside the reader nish/net/multipart already has (S2), a sans-IO event-stream parser (S3) and opt-in Content-Encoding decoding in both fetch clients (S4), each with its security record.
priority: 110
labels: [ready]
issue: 2070
stages:
  - id: s1-url-encode
    title: WP74 S1 — percent-encoding and application/x-www-form-urlencoded bodies in nish/net/url
    goal: std/net/url.ts gains percent-encoders for a URL component, a path segment and a form value, and a form-body writer, each the exact inverse of the decoders the module already has and byte-identical to the WHATWG URL Standard's encode sets.
    verification: node tests/run.js net_url && node tests/run.js std_url && node scripts/rfc-specs.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2071
    todos:
      - id: s1-encoders
        content: Add percentEncode(src, off, len, out, at, set) and percentEncodedLength in percentDecode's buffer form, with URL_ENCODE_COMPONENT, URL_ENCODE_PATH_SEGMENT and URL_ENCODE_FORM sets, to std/net/url.ts, doc-commented — see WP74 S1
        status: pending
      - id: s1-form-writer
        content: Add FormWriter (add, finish) to std/net/url.ts, writing name=value pairs joined by an ampersand with space as plus into one u8[] sized once, with no panic site — see WP74 S1
        status: pending
      - id: s1-tests
        content: Add tests/link/net_url_encode, checking every byte against Node's encodeURIComponent and URLSearchParams output and round-tripping through percentDecode and urlDecode, plus a FormWriter that allocates its body once, and rerun vector's check and mutate on the percent-decode contract — see WP74 S1
        status: pending
      - id: s1-docs
        content: Update docs/guide/using-nish/http-client.md (building a query and a form body), regenerate docs/reference, and extend docs/security/url.md's scope with the new functions — see WP74 S1
        status: pending
  - id: s2-multipart
    title: WP74 S2 — a multipart/form-data writer in nish/net/multipart, with its security record
    goal: std/net/multipart.ts, today a reader, also writes a multipart/form-data body (RFC 7578) of text fields and file parts into a u8[] that fetch sends, with a boundary checked against every part and every caller string escaped or refused; the native-only std/net/multipart-random.ts draws that boundary.
    verification: node tests/run.js net_multipart && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/rfc-specs.mjs && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2072
    todos:
      - id: s2-module
        content: Add MultipartWriter (field, file, finish, contentType) to the existing std/net/multipart.ts, leaving its reader unchanged, and the native-only std/net/multipart-random.ts (multipartBoundary, multipartWriter, multipartFinish), registered in stdModuleNames — see WP74 S2
        status: pending
      - id: s2-escaping
        content: Escape a double quote, CR and LF in part names and filenames as WHATWG's form encoding does and answer MULTIPART_ERR_CONTENT_TYPE (-8) for a content type holding CR or LF, never a panic — see WP74 S2
        status: pending
      - id: s2-boundary
        content: In multipart-random.ts draw the boundary from crypto.getRandomValues, passing on its error, and draw again when any part's bytes contain it; in the writer answer MULTIPART_ERR_COLLISION (-9) for a caller-supplied boundary that collides and the existing MULTIPART_ERR_BOUNDARY for one that is not a valid boundary — see WP74 S2
        status: pending
      - id: s2-tests
        content: Add tests/link/net_multipart (byte-for-byte body with a pinned boundary) and a tests/run.js check that Node's Response.formData reads every field and file back, and that the module's own MultipartReader does, plus a wasm32 compile of a program that uses the reader and the writer — see WP74 S2
        status: pending
      - id: s2-record
        content: Extend docs/security/multipart.md, its index row and the module's vector contract, spec and tests to the writer, update the std/README.md and standard-library.md rows, add the guide's uploading section, and regenerate docs/reference — see WP74 S2
        status: pending
  - id: s3-sse
    title: WP74 S3 — nish/net/sse, a sans-IO text/event-stream parser, with its security record
    goal: std/net/sse.ts turns bytes read from HttpBodyReader.read into events exactly as the WHATWG HTML event-stream interpretation does, under line and event size caps, and the guide shows a fetchSync client reading a stream event by event.
    verification: node tests/run.js net_sse && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2073
    todos:
      - id: s3-parser
        content: Add std/net/sse.ts with SseParser (feed, next answering SSE_EVENT, SSE_NEED_MORE or an SSE_ERR code; the event and data as byte ranges into the parser's buffer, lastEventId built on demand, retry) and SseLimits, registered in stdModuleNames — see WP74 S3
        status: pending
      - id: s3-spec-rules
        content: Implement the interpretation rules (BOM once, CR, LF and CRLF endings, comments, one leading space, data joined by LF, an id holding NUL ignored, retry digits only) — see WP74 S3
        status: pending
      - id: s3-tests
        content: Add tests/link/net_sse with a case per rule, input split at every byte, and each cap refused, plus tests/link/net_sse_fetch reading a scripted server's stream end to end through fetchSync, and the counted program bench/std-net-sse.ts — see WP74 S3
        status: pending
      - id: s3-record
        content: Write docs/security/sse.md with its index row and add a reading-an-event-stream section to docs/guide/using-nish/http-client.md — see WP74 S3
        status: pending
  - id: s4-content-coding
    title: WP74 S4 — gzip and deflate response bodies decoded by both fetch clients, opt-in, under the body limit
    goal: With HttpOptions.decodeContent set, fetchSync, FetchSyncClient and the async fetch send Accept-Encoding gzip and deflate, decode a gzip or deflate response as it is read with the decoded size held to the body cap in force, and refuse a coding they did not offer.
    verification: node tests/run.js net_http_fetch && node tests/run.js net_fetch_async && node tests/run.js std_fetch_cause && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2074
    todos:
      - id: s4-option
        content: Add HttpOptions.decodeContent, default false, in std/net/fetch.ts (RequestInit carries it in its options field), sending Accept-Encoding only when the caller has not set one — see WP74 S4
        status: pending
      - id: s4-decode
        content: Decode gzip and x-gzip through GzipReader and deflate through Inflater (zlib header and adler32 checked, raw deflate as the fallback) in one step that HttpBodyReader.read, readAll and the async whole-body read share, leaving a redirect's drain raw — see WP74 S4
        status: pending
      - id: s4-errors
        content: Add HTTP_E_CONTENT_CODING for an unoffered or stacked coding and map a decoded overrun to HTTP_E_BODY_TOO_LARGE, both named by httpErrorName — see WP74 S4
        status: pending
      - id: s4-tests
        content: Add cases to tests/link/net_http_fetch and a new tests/link/net_fetch_async_coding for gzip, deflate, raw deflate, identity, an unoffered br, a corrupt and a truncated stream, bodiless answers, read and readAll, and a gzip bomb refused at the limit (the option's and an OutboundPolicy's) with the arena flat — see WP74 S4
        status: pending
      - id: s4-record
        content: Update docs/security/fetch.md (scope, the decompression-bomb finding with its test) and the content-coding section of docs/guide/using-nish/http-client.md — see WP74 S4
        status: pending
---

# WP74 — HTTP client bodies an API client needs

## Context

[`nish/net/fetch`](../../std/net/fetch.ts) is the client a generated API client or CLI would be built on: `fetchSync` and `FetchSyncClient` block, `fetch` is async. What it sends and reads today:

- **Request bodies** are a whole `u8[]` (`HttpRequest.body`, fetch.ts:268; `RequestInit.body`, in `RequestInit` at fetch.ts:2665). `http1RequestHead` frames them with `Content-Length`; nothing builds a body for the caller.
- **URL building**: [`std/net/url.ts`](../../std/net/url.ts) parses, resolves and *decodes* (`percentDecode`, `urlDecode` with `URL_DECODE_FORM`) but has no encoder, so a query value or form field is percent-encoded by hand.
- **Response bodies**: `HttpBodyReader.read` (fetch.ts:414) already answers as soon as one byte arrives, "so an event stream is read event by event", and `readTimeoutMs = 0` disables the per-read timeout for one. There is no parser for the stream itself; `text/event-stream` appears only in a scripted server reply in `tests/link/net_http_fetch/checks.ts`.
- **Content codings**: neither client sends `Accept-Encoding` or reads `Content-Encoding`; a gzip answer reaches the caller as gzip bytes. The decoders exist: `GzipReader` (std/compress/gzip.ts:1008) is sans-IO with a total-decoded limit, and `ZlibDecompressor` and `Inflater` cover deflate.
- **multipart/form-data**: [`std/net/multipart.ts`](../../std/net/multipart.ts) reads one (WP90 S1, a server's side); nothing writes one.

**Refined 2026-12-21** against `main` at `67fab246`, at pick-up. The four goals are unchanged. What moved: WP90 landed `nish/net/multipart` as a reader after this plan was written, so S2 extends that module, its record and its contract instead of creating them, and takes the module's `MULTIPART_ERR_*` naming; S3's end-to-end case has its own directory so that S3 and S4 share no test file; S1's and S4's verification lines gained the sections their filters missed. A fresh-context review of this draft then moved the code that draws a random boundary into its own native-only module (`crypto.getRandomValues` refuses a wasm32 program that links it), and named the decoder, the cap and the read paths S4 uses.

The four stages are independent; any order works, and no stage waits for another to merge. S4 is the only one that changes an existing module's behaviour, and only behind an option.

## Approach

- **Writers, not parsers, for bodies.** A client sends forms and multipart; reading them is a server's job (`nish/net/multipart`'s reader and `urlDecode`, both already there). Each writer produces a `u8[]`, which is what both fetch clients take.
- **Sans-IO for the event stream.** `SseParser` takes bytes and answers events, as `Http1ResponseParser` and `GzipReader` do, so it works under `fetchSync`'s reader today and under any later streaming async body without change.
- **Decoding is opt-in.** A caller that reads `Content-Encoding` itself today keeps getting the bytes as sent; see the decision in S4.
- **Every new `std/net` file lands with its record.** `node scripts/security-scope.mjs` refuses a `std/net/**` file no record's scope names, and its "Not yet audited" list only shrinks.

**Shared (append-only):** `docs/guide/using-nish/http-client.md`, `docs/guide/using-nish/standard-library.md`, `docs/security/README.md`, `std/README.md`, `src/checker/std-modules.ts`, `tests/run.js`, `tests/nish-cmp.js`, `tests/std-panics.json`, `scripts/old-idioms.txt`, `scripts/rfc-unspecified.txt`, `docs/wp48-layout-survey.txt`, `bench/run.mjs`, `bench/instructions.json`, `bench/README.md`

Each stage adds its own section, row or entry to those and leaves every other line alone. A moved line number an edit to a stage's own module causes there is part of that stage. The generated files (`docs/reference/**`, `scalar.config.json`, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `tests/link/*/expected.panics`, `tests/link/*/expected.caps.json`, `examples/break-web/help.ts`, `docs/site/break/**`, `docs/IR_COOKBOOK.md`) belong to no stage: each regenerates what it moves, and regenerates again after taking in `main`.

**Numbers taken here:** `HTTP_E_CONTENT_CODING` = 19 (S4), `MULTIPART_ERR_CONTENT_TYPE` = -8 and `MULTIPART_ERR_COLLISION` = -9 (S2). A new security finding takes the next free id of its own record (`URL-`, `MP-`, `HF-`); S3's new record uses the prefix `SSE-`.

## WP74 S1 — percent-encoding and application/x-www-form-urlencoded bodies in nish/net/url

**Owns:** `std/net/url.ts`, `docs/security/url.md`, `tests/link/net_url_encode/**` (new), `tests/fuzz/targets/url.ts`, `contracts/rfc3986-percent-decode*`, `specs/rfc3986-percent-decode*`, `test/spec/rfc3986-percent-decode*`

Add to [`std/net/url.ts`](../../std/net/url.ts):

```ts
export const URL_ENCODE_COMPONENT: i32   // WHATWG component percent-encode set: leaves exactly A–Z a–z 0–9 and -_.!~*'() alone, as encodeURIComponent does
export const URL_ENCODE_PATH_SEGMENT: i32 // path percent-encode set plus "/" and "%"
export const URL_ENCODE_FORM: i32         // application/x-www-form-urlencoded set: leaves A–Z a–z 0–9 and *-._ alone; space becomes "+"
export const percentEncodedLength = (src: readonly u8[], off: i32, len: i32, set: i32): i32
export const percentEncode = (src: readonly u8[], off: i32, len: i32, out: u8[], at: i32, set: i32): i32 // the count of bytes written, as percentDecode answers; a negative code otherwise
export class FormWriter {
  add(name: string, value: string): void   // one pair; a name with no value is add(name, "")
  finish(): u8[]                           // sized once from every pair, written once
}
```

- **One spelling, the buffer form (review, 2026-12-21).** `percentEncode` has the shape of the `percentDecode` beside it (url.ts:292, `(src, off, len, out, at, flags): i32`): it writes into the caller's buffer and allocates nothing, and `percentEncodedLength` sizes that buffer first. A `(s: string, set): string` form would be a second spelling of the same operation and an allocation per call; a caller that wants a string calls the buffer form once and decodes the bytes. The earlier `urlEncodeForm(names, values)`, which panicked on unequal lengths, is replaced by `FormWriter`: a pair is one `add` call, so unequal lengths cannot be written and `std/` gains no panic site, and `finish` returns the `u8[]` body both fetch clients take, so there is no string-to-bytes copy.
- The input is UTF-8 bytes; each byte outside the set's unreserved bytes is written `%XX` in uppercase hex, as the URL Standard does. Nothing counts UTF-16 units.
- **Bad arguments are answers, not panics.** A window outside `src`, an unknown `set`, or an `out` with less room after `at` than `percentEncodedLength` needs answers the negative code `percentDecode` uses for its own bad window, or a new `URL_ERR_*` where it has none, and writes nothing. Each has a case.
- `url.ts` is the target of `contracts/rfc3986-percent-decode.json`: rerun vector's `check` and `mutate` on it, as [`contracts/README.md`](../../contracts/README.md) says.
- For every set and every input, `percentDecode` over `percentEncode`'s output gives back the input bytes when called with `URL_DECODE_ALLOW_NUL` (flags 0 refuse `%00`), and with `URL_DECODE_FORM` as well for `URL_ENCODE_FORM`; and `urlDecode` of `FormWriter.finish()`'s bytes with `URL_DECODE_FORM` reads back the pairs.
- Tests: every byte 0x00–0xFF and a set of multi-byte strings, compared against the output Node prints for `encodeURIComponent` and `URLSearchParams` (generated once by a script in the test directory and checked in beside it).
- Docs: doc comment with `@param`/`@returns` on each export, `node scripts/gen-reference.mjs`, and a "Building a query or a form body" section in [`docs/guide/using-nish/http-client.md`](../../docs/guide/using-nish/http-client.md). The encoders read no input from a peer, but `url.ts` is in a record's scope; add the new functions to that record's scope table (find it with `grep -l "std/net/url.ts" docs/security/*.md`).

## WP74 S2 — nish/net/multipart, a multipart/form-data writer, with its security record

**Owns:** `std/net/multipart.ts`, `docs/security/multipart.md`, `tests/link/net_multipart/**` (new), `tests/link/net_multipart_read/**`, `contracts/multipart-form-data*`, `specs/multipart-form-data*`, `test/spec/multipart-form-data*`, `bench/std-net-multipart*`, `std/net/multipart-random.ts` (new), `tests/link/net_multipart_random/**` (new)

Add to the existing [`std/net/multipart.ts`](../../std/net/multipart.ts) (`nish/net/multipart`, already registered in `stdModuleNames`), beside `MultipartReader`, whose behaviour does not change:

```ts
export const MULTIPART_ERR_CONTENT_TYPE: i32 = -8 // a part's content type holds CR or LF
export const MULTIPART_ERR_COLLISION: i32 = -9    // a part holds the delimiter of a boundary the caller chose
export class MultipartWriter {
  boundary: string
  constructor(boundary: string)              // checked by finish, never redrawn by this module
  field(name: string, value: string): void
  file(name: string, filename: string, contentType: string, data: readonly u8[]): i32 // 0, or MULTIPART_ERR_CONTENT_TYPE and no part added
  finish(): Result<u8[], i32>                // the whole body, closing delimiter included
  contentType(): string                      // "multipart/form-data; boundary=..."; "" for an invalid boundary
}
```

and the new module `std/net/multipart-random.ts` (`nish/net/multipart-random`):

```ts
export const multipartBoundary = (): Result<string, i32>        // 32 characters from crypto.getRandomValues
export const multipartWriter = (): Result<MultipartWriter, i32> // a writer on a drawn boundary
export const multipartFinish = (writer: MultipartWriter): Result<u8[], i32> // writer.finish(), on a newly drawn boundary for as long as a part holds the current one
```

- **Why two modules.** Whatever imports a module that reaches `crypto.getRandomValues` does not compile for wasm32, which has no entropy. The reader and the writer stay usable there with a boundary the program supplies; `std/crypto/x509-random.ts` is the precedent. A check compiles a wasm32 program that uses both, and fails if the import comes back.
- **`contentType()` is a header value.** RFC 2046 lets a boundary hold a space and ``'()+,./:=?``, so one that is not an RFC 9110 token is written as a quoted string. An invalid boundary (one `finish` would refuse) answers the empty string, so no CR or LF reaches the header. A case covers each. After `multipartFinish`, read it again: the boundary may have changed.

- **Escaping (RFC 7578 §4.2, WHATWG "multipart/form-data encoding algorithm").** In a `name` or `filename`, `"` is written `%22`, CR `%0D` and LF `%0A`.
- **Errors are codes, never panics (review, 2026-12-21).** The codes follow the module's `MULTIPART_ERR_*` naming. `file` answers `MULTIPART_ERR_CONTENT_TYPE` for a content type holding CR or LF. `finish` answers the existing `MULTIPART_ERR_BOUNDARY` for a caller's boundary that RFC 2046 §5.1.1 does not allow (empty, over 70 octets, a byte outside `bchars`, a trailing space), and `MULTIPART_ERR_COLLISION` for one a part's bytes contain. Each is provoked by a `tests/link/net_multipart` case that fails when its guard is removed. `multipartBoundary`, `multipartWriter` and `multipartFinish` pass on the error `crypto.getRandomValues` answers (runtime/nish.d.ts:2944) instead of dropping it.
- **Boundary collision.** `finish` searches every part's bytes for the delimiter; on a hit it answers `MULTIPART_ERR_COLLISION` before writing anything, and `multipartFinish` draws a new boundary and calls it again. `tests/link/net_multipart_random` forces that by reading `contentType()` first and adding a part that holds its boundary.
- **One allocation.** `field` and `file` keep a reference to each part's bytes, never a copy; `finish` sizes the whole body from them and writes it once into one `u8[]`.
- **In memory.** The body is one `u8[]`, because both fetch clients send one. Streaming an upload larger than memory is out of scope.
- **The contract.** `scripts/rfc-specs.mjs` ties the module to `contracts/multipart-form-data.json`: a change reruns vector's `check` and `mutate` on it, and the writer's rules get their rows there, spec first, calling the class with the file's class form or, if that cannot express a rule, a small exported function named in the PR body ([`contracts/README.md`](../../contracts/README.md)).
- **Reader programs keep what they link.** Drawing a boundary uses the CSPRNG. A program that only reads (`tests/link/net_multipart_read`, `bench/std-net-multipart.ts`) does not import it, so it gains no capability, and its instruction count may not rise. `bench/instructions-exempt.txt` only shrinks, so `multipart-random.ts` is reached by a counted program (`bench/std-net-multipart-random.ts`, with rows in `bench/run.mjs` and `bench/instructions.json`).
- **A `src/` change.** Registering the module is a `src/` change, so `performance` and `wasi` run before the push.
- Tests: `tests/link/net_multipart` with a pinned boundary and `expected.out` holding the body byte for byte (fields, an empty file, a binary file holding every byte value, names needing escapes, a boundary that needs quoting in `contentType()`, a content type holding CR refused with MULTIPART_ERR_CONTENT_TYPE, a caller-supplied colliding boundary refused with MULTIPART_ERR_COLLISION, and an invalid one refused with MULTIPART_ERR_BOUNDARY), a round trip through `MultipartReader`, and a check in `tests/run.js` that Node's `new Response(body, { headers }).formData()` reads every field and file back.
- Record: extend `docs/security/multipart.md` to the writer and to `multipart-random.ts` (header injection through names, filenames and content types, and boundary collision, each with the check that fails without its guard) and its index row in [`docs/security/README.md`](../../docs/security/README.md). The writer and the new module in the rows [`std/README.md`](../../std/README.md) and [`docs/guide/using-nish/standard-library.md`](../../docs/guide/using-nish/standard-library.md) have for the module; an "Uploading a file" section in the http-client guide page.

## WP74 S3 — nish/net/sse, a sans-IO text/event-stream parser, with its security record

**Owns:** `std/net/sse.ts` (new), `docs/security/sse.md` (new), `tests/link/net_sse/**` (new), `tests/link/net_sse_fetch/**` (new), `bench/std-net-sse*` (new)

A new module, `std/net/sse.ts` (`nish/net/sse`):

```ts
export const SSE_NEED_MORE: i32 = 0
export const SSE_EVENT: i32 = 1
export const SSE_ERR_LINE_TOO_LONG: i32 = -1
export const SSE_ERR_EVENT_TOO_LARGE: i32 = -2
export class SseLimits { maxLineBytes: i32 = 65536; maxEventBytes: i32 = 1048576 }
export class SseParser {
  constructor(limits: SseLimits)
  feed(buf: readonly u8[], off: i32, len: i32): i32 // the bytes taken, 0 while the buffer is full: call next until SSE_NEED_MORE, then feed the rest
  next(): i32                // SSE_EVENT, SSE_NEED_MORE or an SSE_ERR code (sticky)
  eventStart: i32; eventLength: i32   // the event type's bytes in buffer(); length 0 means "message"
  dataStart: i32; dataLength: i32     // the joined data's bytes in buffer()
  buffer(): readonly u8[]             // valid until the next feed or next
  lastEventId(): string               // persists across events, as the spec says; built only when called
  retry: i32                          // -1 until a valid retry field
  end(): i32                 // at end of body; an incomplete event is dropped, as the spec says
}
```

- **Rules**, from the WHATWG HTML Standard, "Interpreting an event stream": a UTF-8 BOM skipped once at the start; lines end at CR, LF or CRLF (a CR at the end of one `feed` and an LF at the start of the next are one ending); a line starting with `:` is a comment; a line with no colon is a field with an empty value; one space after the colon is removed; `data` lines join with LF and the final LF is dropped; an event whose data buffer is empty is not dispatched; an `id` containing NUL is ignored; `retry` is taken only when every character is an ASCII digit, and a value past 2^31 − 1 is ignored as an invalid field, never wrapped (a `tests/link/net_sse` case sends 2147483648 and a 40-digit value); unknown fields are ignored.
- **No string per event (review, 2026-12-21).** An event is fields on the parser: byte ranges into one buffer the parser owns, sized by `maxEventBytes`, so a stream of small events allocates nothing per event. A caller that wants a `string` decodes the range it needs. `lastEventId` is kept as bytes in a fixed buffer and built into a string only when asked.
- **Caps** are codes, never panics: the bytes come from a peer. `feed` answers how much it took, as `GzipReader.feed` does, so nothing is dropped silently; a window outside `buf` takes 0.
- **Reconnection** (`Last-Event-ID`, waiting `retry` ms) is the caller's loop; the guide shows it. A reconnecting client in `std/` is out of scope.
- Tests: `tests/link/net_sse` with one case per rule above, every case also fed one byte at a time and split at every offset, each cap provoked; an end-to-end program, `tests/link/net_sse_fetch`, with its own small scripted server as `tests/link/net_fetch_async/server.ts` has one, reading a stream through `HttpBodyReader.read` with `readTimeoutMs = 0`. Cases come from the spec text; porting web-platform-tests cases follows [`.claude/licensing.md`](../licensing.md).
- **Counted.** `bench/instructions-exempt.txt` only shrinks, so the module needs a counted program: `bench/std-net-sse.ts` with its rows in `bench/run.mjs` and `bench/instructions.json` (`node tests/run.js instruction-coverage`).
- Register the module in `stdModuleNames` ([`src/checker/std-modules.ts`](../../src/checker/std-modules.ts)); `tests/run.js` checks the list against `std/`. That is a `src/` change, so `performance` and `wasi` run before the push.
- Record `docs/security/sse.md` and index row; guide section "Reading an event stream" in the http-client page; std/README.md and standard-library.md rows.

## WP74 S4 — gzip and deflate response bodies decoded by both fetch clients, opt-in, under the body limit

**Owns:** `std/net/fetch.ts`, `docs/security/fetch.md`, `docs/security/outbound.md`, `tests/link/net_http_fetch/**`, `tests/link/net_fetch_async_coding/**` (new), `docs/wp67-error-causes.md`

In [`std/net/fetch.ts`](../../std/net/fetch.ts):

- `HttpOptions.decodeContent: boolean` (default `false`); `RequestInit` carries an `HttpOptions`, so the async client gets it from there. When set and the caller sent no `Accept-Encoding`, the request carries `Accept-Encoding: gzip, deflate`.
- A response whose `Content-Encoding` is `gzip` or `x-gzip` is decoded through `GzipReader`; `deflate` through `Inflater`, the resumable decoder (std/compress/deflate.ts:2964; `ZlibDecompressor` is one-shot), with the two-byte zlib header parsed and the Adler-32 trailer checked in fetch.ts, falling back to raw DEFLATE when the first two bytes are not a zlib header (what curl and browsers accept). The field is read with `httpTryContentEncoding` (std/net/http-compress.ts:1104), or the PR body says why not. `identity` or no header passes through.
- One decode step sits above `readBody`, and both `HttpBodyReader.read` and `readAll` go through it (today `readAll` calls `readBody` itself). `drain`, which discards a redirect's body, stays on the raw bytes. So incremental reads (S3's event streams) still answer as data arrives, and inside the async client's whole-body read.
- The cap in force, `httpClientBodyCap(options)` (the lower of `maxBodyBytes` and an `OutboundPolicy`'s), bounds the **decoded** bytes as well as the encoded ones, and is clamped to what the decoder's limit accepts, since `GzipReader` panics on a negative one; an overrun is `HTTP_E_BODY_TOO_LARGE`. This is the client side of the decompression-bomb limit WP43 S4 (#1931) sets for request bodies.
- A coding the request did not offer (`br`, `zstd`, `compress`) or more than one coding is `HTTP_E_CONTENT_CODING` (the next free `HTTP_E_*` number, 19), named by `httpErrorName`. `br` joins once WP73 S4 (#2038) lands a decoder.
- A corrupt coded body, and one that ends before its trailer, answers the existing `HTTP_E_*` code for a malformed response, never a short body; the PR body names which. A HEAD answer, a 204, a 304 and a zero-length body are empty whatever `Content-Encoding` says, never truncated.
- Response headers are left as received; the guide says the body is decoded and `Content-Length` describes the encoded bytes.

### Decided: off by default

`decodeContent` defaults to **false** (owner's decision). Every existing caller gets the same bytes as today, and a generated API client sets the option. The only change `docs/security/fetch.md` records is the new option.

Tests: in `tests/link/net_http_fetch`, a scripted server answering gzip, x-gzip, zlib deflate, raw deflate, identity, an unoffered `br`, stacked `gzip, gzip`, a corrupt CRC, a stream cut short, a HEAD, a 204 and an empty body labelled `gzip`, a negative `maxBodyBytes`, and a 1 GiB run of zeros gzipped (refused at a 1 MiB `maxBodyBytes`, and at a 1 MiB `OutboundPolicy` cap under a larger one, with `Arena.used()` flat), through `read` and `readAll`, each through `fetchSync` (there) and the async `fetch` (a new `tests/link/net_fetch_async_coding`). Record: [`docs/security/fetch.md`](../../docs/security/fetch.md) scope and a decompression-bomb finding with its before/after test.

## Out of scope

- Streaming request bodies (a chunked upload larger than memory). The codec can frame one (`HTTP1_CHUNKED`); neither client sends one.
- Incremental response bodies in the async `fetch`, which reads the whole body before it answers; event streams use `fetchSync` until that changes.
- Changing how multipart or form bodies are read (`MultipartReader`, `urlDecode`).
- A reconnecting EventSource-style client in `std/`.
- `br` and `zstd` decoding (WP73 S4 for `br`).
- HTTP/2 (WP76).

## Tests

| Stage | Cases | Mirror |
| --- | --- | --- |
| S1 | every byte per set against Node's output; round trips through the existing decoders | `tests/link/net_url_parse` |
| S2 | pinned-boundary body byte for byte; escapes; collision redraw; Node's `formData()` and `MultipartReader` read it back | `tests/link/net_multipart_read` |
| S3 | one case per interpretation rule, split at every byte; both caps; end to end through `fetchSync` | the `tests/link/net_tls_client_*` sans-IO cases |
| S4 | each coding through both clients; unoffered and stacked codings; corrupt input; the bomb with the arena flat | `tests/link/net_http_fetch` |

## Verification

Per stage, its `verification:` line, plus CLAUDE.md's definition of done: `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, `node scripts/gen-reference.mjs --check`, `node scripts/security-scope.mjs`, the goldens regenerated with `node tests/self/goldens.js --update` for any `std/` change, `node tests/nish-cmp.js` with `DECLARED` entries if a corpus program's IR moves, and every CI test shard green on the PR head.

## Acceptance

Derived from this plan at pick-up, not given by the owner.

1. A program percent-encodes a value for a URL component, a path segment and a form with `nish/net/url`: for every byte value and for multi-byte text the component output equals `encodeURIComponent`'s and the form output equals `URLSearchParams`', and the module's decoders give the input back.
2. A program builds an `application/x-www-form-urlencoded` body from name and value pairs and sends it with `fetchSync`; the server reads the same pairs, including empty values and names holding `&`, `=`, `+` and spaces.
3. A program builds a `multipart/form-data` body of text fields and files with `nish/net/multipart`; an independent parser (Node's `Response.formData()`) reads every name, filename, type and byte back, a binary file and an empty file included.
4. No name, filename or content type passed to the multipart writer can add a header line or a part, and no file content can end a part early: each attempt is escaped, answered with a code, or given a new boundary, and none panics.
5. A program reads a `text/event-stream` response with `fetchSync` and `nish/net/sse` and sees each event as it arrives, before the stream ends, with its type, data, last event id and retry as the WHATWG rules give them, whatever the sizes of the chunks it arrives in.
6. A stream with an endless line or an endless event is refused with a code at the configured cap, with no panic and no growth past it.
7. With `decodeContent` set, `fetchSync`, `FetchSyncClient` and the async `fetch` each give the decoded body of a gzip and a deflate response; without it the request and the bytes received are what they were before.
8. With `decodeContent` set, a small gzip response that expands past `maxBodyBytes`, or past an `OutboundPolicy`'s lower cap, is refused with `HTTP_E_BODY_TOO_LARGE` without the memory growing to the decoded size, and a coding that was not offered is refused with `HTTP_E_CONTENT_CODING`.
9. The HTTP client guide page shows a form body, a file upload, an event stream and a decoded response, and the program each example shows compiles.
10. The security records cover the new code, and `node scripts/security-scope.mjs` passes on `main`.
