---
name: vector spec coverage — the std RFC modules vector can spec now, and the rest once vector grows
overview: Seventeen vector contracts hold std modules to their RFCs; scripts/rfc-unspecified.txt still lists 235 pre-rule citations. This plan specs the six modules whose exports vector 0.7.0 can already write (websocket accept key, CRC-32 and Adler-32, QUIC varints, JSON Pointer, percent-decoding, the HMAC and PBKDF2 citations), files the vector gaps that block the rest upstream in amritk/vector, and parks the blocked specs as deferred stages that start when a vector release closes their gap.
priority: 300
labels: [ready]
issue: 2673
stages:
  - id: s1-websocket
    title: VSPEC S1 — RFC 6455 websocketAcceptKey
    goal: std/net/websocket.ts's RFC 6455 citation is covered by a contract whose rows are the RFC's own Sec-WebSocket-Accept examples.
    verification: vector spec check, extract --check and stale pass on contracts/rfc6455-websocket-accept.json with --run-sources --nish-root .; node tests/run.js spec passes the new test; node scripts/rfc-specs.mjs passes after --update-baseline drops the line.
    issue: 2674
    todos:
      - id: s1-spec
        content: Write specs/rfc6455-websocket-accept.md for websocketAcceptKey with the §1.3 and §4.2.2 example as its row — see VSPEC S1
        status: completed
      - id: s1-generate
        content: Build the XML, extract contracts/rfc6455-websocket-accept.json, emit test/spec/rfc6455-websocket-accept.ts, copy rfcs/rfc6455.txt and drop the RFC6455 line with rfc-specs --update-baseline — see VSPEC S1
        status: completed
  - id: s2-checksum
    title: VSPEC S2 — RFC 1950 and RFC 1952 crc32 and adler32
    goal: std/compress/checksum.ts's RFC 1950 and RFC 1952 citations are covered by contracts whose rows come from command sources, since neither RFC prints a checksum of a sample.
    verification: vector spec check --run-sources --nish-root . runs every command row and passes; node tests/run.js spec passes both tests; rfc-specs drops both lines.
    issue: 2675
    todos:
      - id: s2-adler
        content: Write specs/rfc1950-adler32.md for adler32 with a window parameter, rows whose Source is a python zlib.adler32 command, and properties for the empty input and the 5552-byte block boundary — see VSPEC S2
        status: pending
      - id: s2-crc
        content: Write specs/rfc1952-crc32.md for crc32 the same way, with zlib.crc32 commands and the check value 0xCBF43926 of the ASCII string 123456789 — see VSPEC S2
        status: pending
      - id: s2-generate
        content: Generate both contracts and tests, copy rfcs/rfc1950.txt and rfcs/rfc1952.txt, and drop both rfc-unspecified lines — see VSPEC S2
        status: pending
  - id: s3-quic-varint
    title: VSPEC S3 — RFC 9000 QUIC variable-length integers and packet numbers
    goal: std/net/quic-packet.ts's RFC 9000 citation is covered by a contract holding the Appendix A.1 varint examples and the A.3 packet-number decode example.
    verification: vector spec check --run-sources --nish-root . passes; node tests/run.js spec passes the test; rfc-specs drops the RFC9000 line and leaves RFC8446, RFC8999 and RFC9001.
    issue: 2676
    todos:
      - id: s3-spec
        content: Write specs/rfc9000-quic-varint.md for quicVarintRead, quicVarintPut, quicVarintSize and quicPacketNumberDecode from Appendix A.1 and A.3 — see VSPEC S3
        status: pending
      - id: s3-generate
        content: Generate the contract and test, copy rfcs/rfc9000.txt and drop the RFC9000 line — see VSPEC S3
        status: pending
  - id: s4-json-pointer
    title: VSPEC S4 — RFC 6901 JSON Pointer syntax and escaping
    goal: std/json-pointer.ts's RFC 6901 citation is covered by a contract on isJsonPointer, jsonPointerEscape and jsonPointerParse, with jsonPointerResolve declared out of scope until vector takes a JsonDocument.
    verification: vector spec check --run-sources --nish-root . passes; node tests/run.js spec passes the test; rfc-specs drops the RFC6901 line.
    issue: 2677
    todos:
      - id: s4-spec
        content: Write specs/rfc6901-json-pointer.md with the §5 pointers as isJsonPointer rows, the §3 and §4 escapes as jsonPointerEscape rows and an escape round-trip property — see VSPEC S4
        status: pending
      - id: s4-generate
        content: Generate the contract and test, copy rfcs/rfc6901.txt and drop the RFC6901 line — see VSPEC S4
        status: pending
  - id: s5-percent-decode
    title: VSPEC S5 — RFC 3986 percent-decoding
    goal: std/net/url.ts's RFC 3986 citation is covered by a contract on urlDecode, whose rows come from the RFC's §2.1 and §2.4 rules and python urllib command sources.
    verification: vector spec check --run-sources --nish-root . passes; node tests/run.js spec passes the test; rfc-specs drops the RFC3986 line.
    issue: 2678
    todos:
      - id: s5-spec
        content: Write specs/rfc3986-percent-decode.md for urlDecode with flags 0, the malformed-escape null rows and a decode-of-encode property — see VSPEC S5
        status: pending
      - id: s5-generate
        content: Generate the contract and test, copy rfcs/rfc3986.txt and drop the RFC3986 line — see VSPEC S5
        status: pending
  - id: s6-hmac-sources
    title: VSPEC S6 — RFC 2104 and RFC 8018 in the HMAC and PBKDF2 specs
    goal: std/crypto/hmac.ts's RFC 2104 and RFC 8018 citations are covered by naming them as sources of the existing RFC 4231 and RFC 7914 specs, whose vectors already test those constructions.
    verification: vector spec check --run-sources --nish-root . passes on both contracts; node tests/run.js spec passes; rfc-specs drops std/crypto/hmac.ts RFC2104 and RFC8018.
    issue: 2679
    todos:
      - id: s6-sources
        content: Add RFC2104 to specs/rfc4231-hmac-sha2.md and RFC8018 to specs/rfc7914-pbkdf2-sha256.md as cited sources with the section each vector exercises, and regenerate both — see VSPEC S6
        status: pending
  - id: s7-upstream
    title: VSPEC S7 — file the vector gaps in amritk/vector
    goal: Each vector gap that blocks a stage below is one amritk/vector issue, and this plan's deferred stages name it.
    verification: every gap in the VSPEC S7 table has an amritk/vector issue number written into this plan, and none duplicates the gaps CRYPTO S9 already owns.
    issue: 2680
    todos:
      - id: s7-file
        content: File one amritk/vector issue per gap in the VSPEC S7 table, each with the nish spec or export it blocks and the RFC text it would cite — see VSPEC S7
        status: pending
      - id: s7-record
        content: Record each issue number in the VSPEC S8 and S9 sections — see VSPEC S7
        status: pending
  - id: s8-class-types
    title: VSPEC S8 — specs that wait on class types in vector
    goal: Once a vector release takes class-typed parameters and results, the exports that hold a handle or scratch class get their contracts.
    verification: .vector-version names that release; every contract regenerates and passes; node tests/run.js spec passes; rfc-specs drops each covered line.
    labels: [deferred]
    issue: 2681
    todos:
      - id: s8-bump
        content: Bump .vector-version to the release with class types and regenerate every contract and test — see VSPEC S8
        status: pending
      - id: s8-quic-initial
        content: Spec quicInitialSecrets from RFC 9001 Appendix A.1 in specs/rfc9001-quic-initial.md — see VSPEC S8
        status: pending
      - id: s8-temporal
        content: Spec plainDateFromOrNull, plainTimeFromOrNull and plainDateTimeFromOrNull from RFC 3339 §5.8 in specs/rfc3339-temporal.md — see VSPEC S8
        status: pending
      - id: s8-jwt
        content: Spec std/crypto/jwt.ts's RFC 7515 Appendix A and RFC 8037 Appendix A examples — see VSPEC S8
        status: pending
      - id: s8-hpack-decode
        content: Spec hpackDecodeInteger and hpackHuffmanDecode from RFC 7541 Appendix C — see VSPEC S8
        status: pending
      - id: s8-json-pointer-resolve
        content: Move jsonPointerResolve out of the RFC 6901 spec's out-of-scope list with the §5 document as its rows — see VSPEC S8
        status: pending
  - id: s9-vector-forms
    title: VSPEC S9 — specs and rows that wait on other vector forms
    goal: Once vector has each missing form, the rows the current specs leave out are added and their warnings are gone.
    verification: .vector-version names the release; every contract regenerates and passes with no bare-integer warning in pbkdf2 or scram; node tests/run.js spec passes.
    labels: [deferred]
    issue: 2682
    todos:
      - id: s9-sha-million
        content: Add SHA test 3 (one million a) to the SHA-1 and SHA-256 specs once the 65536-byte repeat cap is lifted — see VSPEC S9
        status: pending
      - id: s9-pbkdf2-labels
        content: Replace the PBKDF2 §5 prose sentences with the §11 labels once the Markdown label grammar can write them — see VSPEC S9
        status: pending
      - id: s9-scram
        content: Clear the two SCRAM bare-integer warnings once prose pairing takes byte-array arguments — see VSPEC S9
        status: pending
      - id: s9-p256
        content: Add the derived-argument and 04-prefix rows to the P-256 ECDSA spec — see VSPEC S9
        status: pending
      - id: s9-hpack-encode
        content: Spec hpackEncodeInteger from RFC 7541 C.1 once vector has an appended-output form — see VSPEC S9
        status: pending
      - id: s9-dns
        content: Spec dnsBuildQuery from RFC 1035 once vector has an output buffer with no at parameter — see VSPEC S9
        status: pending
---

## Context

vector 0.7.0 was pinned in [`.vector-version`](../../.vector-version) when this plan was written, and the 17 contracts in [`contracts/`](../../contracts/) were regenerated with it. S1 bumps the pin to 0.8.0, which ships the class types, computed arguments, long repeats, UTF-8 strings, Markdown call labels and prose pairing that S8 and S9 wait on. Every contract but `rfc9636-tzif` extracts byte-identical under 0.8.0; that one's command-source rows are refused by 0.8.0's row pairing until amritk/vector#269 ships, so the next vector release is the pin after this one. [`scripts/rfc-specs.mjs`](../../scripts/rfc-specs.mjs) holds every RFC a `std/` file cites to a contract or a line in [`scripts/rfc-unspecified.txt`](../../scripts/rfc-unspecified.txt), which only shrinks. That list still has 235 lines.

Regenerating the contracts showed which exports 0.7.0 can write and which it cannot. Six modules have plain-typed exports and a printed or computable vector, so they can be specced now. The rest wait on vector features: class-typed parameters most of all.

[CRYPTO S9](crypto-hardening.plan.md) (#1671) already owns the RFC 8439 Appendix A rows and the vector gaps recorded for Ed25519, X25519, HMAC test case 5 and property sample counts. This plan does not repeat them.

## Approach

- **One spec per RFC and module.** `rfc-specs` counts a whole RFC as covered once a contract for that module cites it. A spec profiles what vector can write, and lists every export it leaves out in an `Out of scope:` paragraph.
- **Command sources where the RFC prints no vector.** RFC 1950, 1952 and 3986 print few or no sample values. Rows whose Source cell is a single code span (a `python3 -c` call into zlib or urllib) are run by `spec check --run-sources`, so the expected value is computed, not copied by hand.
- **Spec-first, then regenerate.** Each stage follows [`contracts/README.md`](../../contracts/README.md) → "Regenerate". A new RFC goes into `.refcache/` with `build-spec.sh --fetch` and into `rfcs/` byte-identical, under the "IETF RFCs" notice in `THIRD_PARTY_NOTICES.md`.
- **Prose pairing.** vector 0.7.0 holds a bare integer on a command-source row to a §5 sentence that prints it with the row's other arguments. Write that sentence up front, as the PBKDF2 spec now does.
- **Blocked work is deferred, not dropped.** S8 and S9 carry `deferred` and name their amritk/vector issue from S7. Each one starts when a vector release closes its gap.

## VSPEC S1 — RFC 6455 websocketAcceptKey

`websocketAcceptKey(key: string): string` in [`std/net/websocket.ts`](../../std/net/websocket.ts). RFC 6455 §1.3 prints the key `dGhlIHNhbXBsZSBub25jZQ==` and the accept value `s3pPLMBiTxaQ9kYGzzhZRbK+xOo=`; §4.2.2 repeats the construction. Add rows from python's `base64.b64encode(hashlib.sha1(key + GUID).digest())` as command sources, and a property that every result is 28 characters of base64.

`WsDecoder`, `WsAcceptKey`, `WsHandshake` and the frame writers are out of scope: they are classes or buffer writers.

Done, with vector 0.8.0 pinned. The spec also holds `websocketClientKey` (§4.1) and `websocketKeyIsValid` (§4.2.1). §4.1 prints the key for the nonce 0x01 … 0x10 as `AQIDBAUGBwgJCgsMDQ4PEC==`, which is not that nonce's base64 (`…PEA==`): the row takes its value from a command, and `websocketKeyIsValid` refuses the printed spelling (R-KEY-CANONICAL). The §4.1 sentence that the nonce is random each connection is prose, not a quoted exclusion: vector 0.8.0 places an excluded quote only from the main source, and this spec's main source is itself. `spec mutate`, run against a base without `std/net/websocket.ts`, kills every mutant in the three functions; its 15 survivors are guards in shared helpers that the three cannot fail (a string's length is never negative; `websocketKeyIsValid` passes the span `[0, 24)` of a 24-byte array).

## VSPEC S2 — RFC 1950 and RFC 1952 crc32 and adler32

`crc32(buf, off, len): i64` and `adler32(buf, off, len): i64` in [`std/compress/checksum.ts`](../../std/compress/checksum.ts) take a window: declare `buf: u8[] /* window */`. Neither RFC prints a sample checksum, so each row's Source is a `python3 -c "import zlib; print(zlib.adler32(...))"` command. Rows cover the empty input (1 for Adler-32, 0 for CRC-32), `123456789` (CRC-32 check value `0xCBF43926`), and inputs at and past Adler-32's 5552-byte block. `Crc32`, `adler32Update` and `adler32Range` are out of scope.

## VSPEC S3 — RFC 9000 QUIC variable-length integers and packet numbers

[`std/net/quic-packet.ts`](../../std/net/quic-packet.ts). Appendix A.1 prints four encodings: `c2197c5eff14e88c` → 151288809941952652, `9d7f3e7d` → 494878333, `7bbd` → 15293, `25` → 37. Rows:

| Export | Form |
| --- | --- |
| `quicVarintRead(bytes, at, end): i64` | the four A.1 encodings |
| `quicVarintPut(buf, at, value, size): i32` | `buf: u8[] /* out 8 */`, the four values back |
| `quicVarintSize(value): i32` | 8, 4, 2, 1 for the four values |
| `quicPacketNumberDecode(largestPn, truncatedPn, pnLength): i64` | A.3: largest `0xa82f30ea`, truncated `0x9b32`, 2 bytes → `0xa82f9b32` |

`quicVarintRead` takes `(at, end)`, not vector's `(off, len)` window. Call it on whole buffers at 0, or ask S7 for an `(at, end)` window form if that does not emit cleanly. RFC 8446, 8999 and 9001 stay listed; S8 takes RFC 9001.

## VSPEC S4 — RFC 6901 JSON Pointer syntax and escaping

[`std/json-pointer.ts`](../../std/json-pointer.ts): `isJsonPointer(s): boolean`, `jsonPointerEscape(token): string` and `jsonPointerParse(p): string[] | null`. The §5 pointers (`""`, `"/foo"`, `"/foo/0"`, `"/"`, `"/a~1b"`, `"/c%d"`, `"/m~0n"`) are `true` rows, and `"foo"` and `"/~2"` are `false` rows quoted from §3's grammar. Escape rows come from §4 (`~` → `~0`, `/` → `~1`). Hold `jsonPointerParse` to a `string[]` result if 0.7.0 takes one; otherwise record it as out of scope and add it to S7's table. `jsonPointerResolve` takes a `JsonDocument` and goes to S8.

## VSPEC S5 — RFC 3986 percent-decoding

`urlDecode(s, flags): string | null` in [`std/net/url.ts`](../../std/net/url.ts). Rows at `flags` 0 for §2.1's `%20` and mixed-case hex, §2.4's rule that `%25` decodes once, and `null` for a truncated or non-hex escape. A property checks that decoding python's `urllib.parse.quote` output gives the input back for ASCII strings, since vector's strings are ASCII only. `percentDecode` and the window variants are out of scope. RFC 3629, 4291, 6335 and 9112 stay listed.

## VSPEC S6 — RFC 2104 and RFC 8018 in the HMAC and PBKDF2 specs

[`std/crypto/hmac.ts`](../../std/crypto/hmac.ts) cites RFC 2104 (HMAC) and RFC 8018 (PBKDF2). Their constructions are what the RFC 4231 and RFC 7914 vectors test. Add each as a normative reference cited at its section, so the extracted contract's `sources` include it, and re-check that `rfc-specs` counts it. RFC 5802 and 7677 stay (SCRAM already covers `std/crypto/scram.ts`; their lines here are separate). If vector counts only a source that a row cites, add one row per RFC whose Source names the construction's section.

## VSPEC S7 — file the vector gaps in amritk/vector

One issue each, naming the nish spec or export it blocks:

| Gap | Blocks |
| --- | --- |
| Class-typed parameters and results in `ts-interface` | S8 (QuicInitialSecrets, PlainDate, JWT keys, HpackCursor, JsonDocument, TzifZone, HmacKey and the scratch classes) |
| An argument computed by a reference function (`sha256("sample")`) | S9 P-256 |
| A printed value framed by a constant octet (`04` before a P-256 point) | S9 P-256 |
| Repeat count above 65536 bytes | S9 SHA test 3 |
| Markdown labels in RFC 7914 §11 form (`P="passwd", c=1`) | S9 PBKDF2 |
| Prose pairing for byte-array arguments | S9 SCRAM |
| A labelled integer repeated across rows | S9 PBKDF2, SCRAM |
| Bare integers in table cells, which never count as sentences | every command-source spec |
| Non-ASCII string alphabets | S5 (UTF-8 percent-decoding) |
| An appended output buffer (`out: u8[]`, `void` return) | S9 hpackEncodeInteger |
| An output buffer with no `at` parameter whose result is the length | S9 dnsBuildQuery |

Leave out the gaps CRYPTO S9 already owns (#1671). This stage needs `amritk/vector` attached to the session (`add_repo`).

## VSPEC S8 — specs that wait on class types in vector

Starts when the S7 class-types issue ships. Bump `.vector-version`, regenerate every contract, then:

- `quicInitialSecrets(dcid): QuicInitialSecrets | null`: RFC 9001 Appendix A.1's client and server keys, IVs and header-protection keys for DCID `8394c8f03e515708`.
- `plainDateFromOrNull` and its siblings in [`std/temporal.ts`](../../std/temporal.ts): RFC 3339 §5.8's examples.
- [`std/crypto/jwt.ts`](../../std/crypto/jwt.ts): RFC 7515 Appendix A.1 (HS256) and RFC 8037 Appendix A (Ed25519).
- `hpackDecodeInteger` and `hpackHuffmanDecode` in [`std/net/hpack.ts`](../../std/net/hpack.ts): RFC 7541 C.1 and C.4.
- `jsonPointerResolve`: RFC 6901 §5's document.
- The handle exports the current specs leave out: `TzifZone`, `HmacKey`, `HkdfScratch`, `P256SignScratch`, `RsaSignScratch` and `RsaPublicKey`.

## VSPEC S9 — specs and rows that wait on other vector forms

Each todo starts when its S7 issue ships, after a `.vector-version` bump:

- SHA-1 and SHA-256 test 3 (one million `a`) in [`specs/rfc6234-sha1.md`](../../specs/rfc6234-sha1.md) and [`specs/rfc6234-sha256.md`](../../specs/rfc6234-sha256.md).
- The PBKDF2 §5 prose sentences give way to §11's own labels in [`specs/rfc7914-pbkdf2-sha256.md`](../../specs/rfc7914-pbkdf2-sha256.md).
- SCRAM's two bare-integer warnings (4096 and 0) in [`specs/scram-sha256.md`](../../specs/scram-sha256.md).
- P-256: the derived `sha256("sample")` argument and the `04`-framed public key in [`specs/rfc6979-p256-ecdsa.md`](../../specs/rfc6979-p256-ecdsa.md).
- `hpackEncodeInteger` from RFC 7541 C.1.1 to C.1.3 (10 in a 5-bit prefix, 1337, 42).
- `dnsBuildQuery` from RFC 1035 §4.1's header and question layout.
- RFC 7396 Appendix A's merge-patch table, if vector by then takes JSON values; [`std/json-typed.ts`](../../std/json-typed.ts) applies a merge patch through a patch class, so it also needs S8.

## Out of scope

- The RFC 8439 Appendix A rows and the gaps #1671 records: CRYPTO S9.
- The TLS, HTTP/2, HTTP/3 and QUIC transport modules whose citations name protocol state machines, not functions with vectors. They stay in `rfc-unspecified.txt`.
- Changing any `std/` export's signature to fit vector. A spec profiles the module as it is.

## Tests

Each stage's test is the `test/spec/<name>.ts` that vector emits, run by `node tests/run.js spec` against its module. Each command-source row is run by `spec check --run-sources`. Mutation: run `vector spec mutate` on each new contract, and give a surviving mutant a row.

## Verification

Per stage, for each new or changed spec:

```bash
bash scripts/build-spec.sh specs/<name>.md
build/vector/dist/vector spec extract specs/<name>.xml -o contracts/<name>.json
build/vector/dist/vector spec check contracts/<name>.json --run-sources --nish-root .
build/vector/dist/vector spec emit contracts/<name>.json -o test/spec/<name>.ts
build/vector/dist/vector spec stale test/spec/<name>.ts contracts/<name>.json
node scripts/rfc-specs.mjs --update-baseline
node tests/run.js spec
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
```
