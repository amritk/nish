# WP68: Shared libraries, layered like atomic design

**Status: signed off, none of S2 to S9 has landed.** S1, this note with its
survey and benches, landed in `ba537505` (#1779), and §12 checks it against
`main`. Part of the decimal cluster is shared already: `std/json.ts` writes
its integers through `putDecimalI32` and `putDecimalI64` in `std/bytes.ts`
(#2686). The stages are in §11 and on
[its open-work issue](https://github.com/amritk/nish/issues/1868). The owner
has answered all six decisions (§9).

Every claim about today's code is anchored at commit `0eefa5e9`, on `main`.
`main` has moved since. At `ce9bfd3a` the survey finds 87 sites and 1,193
lines: `1d6311f8` (`nish c-import`) added a sixteenth hex decoder,
`src/tools/c-import/cjson.ts` `jsonHexValue` (12 lines, -1 for a byte that is not a
digit), which S2 owns with the other fifteen. Every other cluster has the
same counts, but some sites have moved lines (in `std/net/postgres.ts`, for
one), so rerun the survey for today's.
The survey (§3) is `node bench/wp68-survey.mjs`, rerunnable on any commit.
The benchmarks (§4) are `bench/wp68-*.ts`, with the bench code at commit
`ba537505`. They were built with the 0.42.0 compiler, the last release when
they ran (`build/seed`; 0.43.0 has shipped since), run on x86-64 Linux (4 cores, Intel Xeon @ 2.10GHz), and
pinned to one core with `taskset -c 2`.

The owner set the order of priorities:

1. **Performance first.** A shared copy is the fastest copy that exists today,
   or a faster one, and both are measured.
2. **Tiers named after atomic design**: atoms, molecules, organisms and pages.
3. **Modern Nish.** A copy moved into a shared tier is rewritten in the
   language as it is now, within the seed freeze.

## 1. The problem

`std/` keeps a private copy of every small helper it needs, under the module's
prefix. The decoder from a hex digit to its value has 15 copies at `0eefa5e9`, and
16 on `main` since. One of them is
`http1HexValue`, another is `jwtHexValue`, and the rest follow the same
pattern. A predicate for ASCII digits has nine copies. Code that checks UTF-8
has nineteen copies across encoders, validators and widths, and a twentieth
the survey does not count (§4.3). `src/` adds its own
copies: `isDigit` in the lexer, `fnv1a` in the map, `jsonIsUtf8` and
`addJsonQuoted`.

The habit has reasons. A module that imports nothing is easy to audit, gives
nish-cmp a small IR, and can be read alone. But it has three costs, which §3
and §4 measure:

- **The copies are not equally fast.** Each was written for its own module,
  and no one chose among them. In each of the five benched clusters, on at
  least one input, a copy `std/` already has beats the bench's first side
  outside the noise band:
  - on hex, `lower` in `std/math.ts` is about 1.5 times the `http1HexValue`
    chain on mixed bytes and on mixed code units, and `manifestHexDigit`'s
    `& 15` form is 4–6% faster on random hex digits;
  - on big-endian loads, the shift form is 1.5 times `std/bytes.ts`
    `getU32BE`, which multiplies in the top byte. That is the load alone, and
    it is the load the libraries run most: `getI32BE` wraps it, and the
    postgres decoders call that per array word and per `int4` value (and, at
    `0eefa5e9`, `postgres-async.ts` per message). No program-level
    gain is measured; `bench/pg-decode` decides it (§4.2);
  - on JSON strings, `jsonWriterPutRuns` is 1.8 to 4.8 times the
    byte-by-byte quoter for strings of 16 bytes or more with 1 byte in 256
    escaped, and slower at 8 bytes, on empty strings, and with 1 byte in 16
    escaped. No shipped caller gains from that: `jsonWriterPutBytes` already
    takes the runs from 16 bytes, and the byte loop over a `string`,
    `jsonWriterPutString`, is not what this bench times (§4.2);
  - on UTF-8, the tokenizer's real path, the native `skipJsonText` and then
    `jsonTokUtf8Length`, is 5.7 to 5.9 times `urlIsUtf8` on mixed text and 1.9 times
    on ASCII text;
  - on signed decimals, `jsonWriterPutDigits64` is 7–10% faster than
    `pgPutDecimal`.

  Against the fastest existing copy, two candidates win on some inputs. A
  256-entry hex table is 4.8 to 4.9 times `lower` on mixed bytes and 5.6 to 5.7 times
  `manifestHexDigit` on random hex digits, with no gain established on digits
  alone; on `i32` code units, the table behind a range guard is 1.5 times
  `lower`. Two digits a step is 4% faster than `http1PutDecimal` on
  non-negative values of 1 to 10 digits and 5% faster on three-digit status
  codes, and no faster than `jsonWriterPutDigits64` on signed
  ones (§4).
- **A fix reaches one copy.** `std/bytes.ts` already holds shared byte loads
  and runs. Its header lists five modules that keep their own copy anyway:
  "None of them is replaced by this module." A defect or a speed-up found in
  one copy stays in that copy.
- **The copies have drifted.** Some hex decoders answer -1 for a byte that is
  not a digit, and others trust the caller. The decimal writers each count
  digits their own way. A reader cannot tell whether a difference is
  deliberate without reading every caller.

This package proposes shared tiers with an import rule that can be checked.
It extracts one cluster per stage, in the order §4.4 ranks them by measured
gain, and each stage starts from the fastest existing copy.

## 2. What exists today

- **`std/` modules import each other only sparingly.** `std/bytes.ts`
  (`nish/bytes`) is the one module meant as a shared byte layer. It has
  big-endian and little-endian loads and stores, and the runs a parser walks
  (`skipBlank`, `skipDigits`, `skipJsonText`, `skipJsonPlain`, `copyBytes`).
  It imports nothing. Every exported declaration in it is documented and in
  `docs/reference/`. Its private helpers are not exported: `getU64BEByByte`,
  `bytesRunEnd`, `bytesRunStart`, `skipBlankWalk`, `skipDigitsWalk`,
  `bytesUtf8Length`, `skipJsonTextWalk`, `skipJsonPlainWalk` and
  `copyBytesWalk`.
- **`src/` already imports `std/`.** It does so through `nish/…`
  (`nish/term`, `nish/term-pixels`, `nish/text` and others) and through
  relative paths (`../std/raster`, `../std/cli`). The seed compiles those
  modules together with the compiler. Whatever tier `src/` imports is
  therefore under the rolling freeze, because the seed must compile it.
- **The one import rule today says that shipped code imports no test code.**
  In `biome.json`, `noRestrictedImports` on `src/**` and `std/**` refuses
  `tests/`, `scripts/`, `bench/` and `examples/`. Within `std/`, nothing
  orders who may import whom.
- **The reference documents every `std/**/*.ts` module.**
  `scripts/gen-reference.mjs` runs TypeDoc with `excludeInternal: true`, so a
  declaration tagged `@internal` is left out of the pages. That tag is in use
  today, for example on fields in `std/net/quic-recovery.ts`.

## 3. The survey

### 3.1 Method

`node bench/wp68-survey.mjs [cluster ...]` walks every `.ts` file under `std/`
and `src/`, leaving out `.d.ts` files. It matches each line against each
cluster's marker:

- **A marker finds a copy by its shape where the shape is distinctive.** The
  lower-case hex step `- 87`, the FNV prime `16777619`, and a byte shifted by
  24 and OR'd are such shapes.
- **Where there is no such shape, the marker finds a copy by the names copies
  carry**, for example `…IsDigit` or `…Utf8…`.
- **A match counts its whole enclosing top-level `const` when that is the
  copy.** The definition starts at the nearest `const` at column 0 at or above
  the match. It ends at the first line after which every bracket is closed
  (strings, comments and regular expressions skipped) and the next line is
  blank, unindented, or the end of the file. The definition is the copy when it
  is at most 16 lines long, or when the match is in its first seven lines.
- **Otherwise the copy is inline in a larger function.** The script then counts
  the unbroken lines around the match that match the cluster's `run` pattern,
  and counts them once.

The script prints each site as `file:line name (n lines)`, then the totals.
Its counts are a lower bound, because a copy that no marker matches is not
counted. The known misses and false matches:

- **hex**: `- 87` matches by shape only, so `src/driver/manifest.ts:349`
  `manifestHexDigit`, which takes the value from the low bits (`& 15`), is not
  counted. §4 benches it all the same.
- **be-load**: the marker misses the multiply form (`std/bytes.ts`
  `getU32BE`, the bench's first side) and a load split across lines. It also
  counts `std/crypto/chacha20poly1305.ts:398` `poly1305Le64`, a little-endian
  64-bit load. Without it, be-load is 14 sites and 46 lines.
- **Name matches that are not copies** inflate two counts. In utf8,
  `std/net/websocket.ts:164` `websocketUtf8Reset` resets a validator's state.
  In grow, `std/net/quic-frame.ts:713` `quicFrameGrow` calls `quicPacketGrow`
  rather than copying it. Without them, utf8 is 18 sites and grow 7.

Rerun it after any stage: the stage's cluster should fall to one site plus the
cluster's callers.

### 3.2 What it found

At `0eefa5e9` it found 86 sites and 1,181 lines in eight clusters:

| Cluster | Sites | Lines | Copies agree? |
| --- | ---: | ---: | --- |
| `hex`: hex digit → value | 15 | 136 | **Diverge.** Eleven answer -1 for a byte that is not a digit. `tlsHexNibble`, `pixelsHex` and `yamlJsonHexValue` trust that their caller has already checked the byte, and return a wrong value otherwise. The checks come in two orders, lower case first or upper case first. |
| `be-load`: big-endian `u32` load | 15 | 59 | **Agree in range.** The types differ: `u32` in most copies, `i64` in `http2FrameU32` and `i32` in some inline copies. `poly1305Le64` is a little-endian 64-bit load that the marker counts (§3.1). Outside the range they differ, as `std/bytes.ts` records. |
| `decimal`: decimal writer and its digit count | 8 | 159 | **Diverge.** `http1` writes non-negative `i32` values. `pg` writes signed `i64` values two digits at a time. `jsonWriterPutDigits` handles the sign and writes a suffix. Each counts digits its own way. |
| `json-escape`: JSON string quoter and escape table | 7 | 239 | **Diverge in interface.** `src/` quotes into a `string` and `std/` into bytes. `jsonWriterPutRuns` copies whole runs where `jsonWriterPutString` copies byte by byte. `src/codegen/debug.ts` `quote` is not in this cluster: it quotes LLVM metadata strings, not JSON. |
| `utf8`: encode, validate and measure UTF-8 | 19 | 440 | **They agree on what is well formed, but the interfaces diverge.** Every validator is RFC 3629 strict: no overlong form, no surrogate, nothing past U+10FFFF. They differ in what they answer. `urlIsUtf8` checks a whole range. `websocketUtf8Run` is resumable. `bytesUtf8Length` answers a sequence length. `termUtf8At` replaces bad input with U+FFFD. `x509IsUtf8Name` also refuses NUL. |
| `digit`: ASCII digit predicate | 9 | 9 | **Agree.** Each is `c >= 48 && c <= 57`. Some spell the bounds as named constants. |
| `grow`: byte-buffer grow and reserve | 8 | 122 | **Diverge on policy.** Some double from 64 bytes with a 1 GiB cap. Some grow to exactly the size asked for. The `http1` copies also compact live bytes to the front. `quicFrameGrow` calls `quicPacketGrow` rather than copying it. |
| `fnv`: FNV-1a 32-bit hash | 5 | 17 | **Agree** on the hash. The callers differ in what they hash: a `string` by its `charCodeAt` values in `src/support/map.ts` (UTF-8 bytes in a native build, UTF-16 code units only under Node), and bytes in the `std/` copies. |

The sites, with their lines at `0eefa5e9`. The `src/` paths are today's: #3529
moved those files into folders, so `src/support/map.ts` was `src/map.ts` then.

- **hex**:
  - std/crypto/jwt.ts:622, std/crypto/pki.ts:344, std/json.ts:353
  - std/math.ts:1221, std/net/dns-config.ts:224, std/net/http1-codec.ts:1615
  - std/net/router.ts:1081 (`routerHex`), std/net/tls/codec.ts:1258, std/net/url.ts:127
  - std/regex.ts:378, std/term-pixels.ts:143, std/yaml-json.ts:1190
  - std/yaml.ts:1136, src/checker/constants.ts:168 (inline), src/emit-ts/strings.ts:152
  - added after `0eefa5e9`: src/tools/c-import/cjson.ts:33 (`jsonHexValue`, at `ce9bfd3a`)
- **be-load**:
  - std/compress/zlib.ts:183, std/crypto/aes.ts:567, std/crypto/bcrypt.ts:310
  - std/crypto/chacha20poly1305.ts:398, std/crypto/p256.ts:4407, std/crypto/sha1.ts:39
  - std/net/http1-server.ts:356, std/net/http2-frame.ts:260, std/net/postgres-async.ts:2210
  - std/net/postgres.ts:1750 and :1984, std/net/tls.ts:2411
  - std/net/tls/codec.ts:926, std/net/websocket.ts:432 and :566
  - added after `0eefa5e9`: two inline `i32` frame-length loads in std/net/postgres-async.ts, in `pgAsyncPlain` and `pgAsyncScan`, which replaced its two `getI32BE` calls in WP81 S1 (#2178)
  - The inline copies are those in zlib, sha1, http1-server, postgres, postgres-async, tls, tls/codec and websocket.
- **decimal**:
  - std/json.ts:1904 and :1941, std/net/http-compress.ts:166
  - std/net/http1-client-codec.ts:163, std/net/http1-codec.ts:2348 and :2470
  - std/net/postgres.ts:549 and :568
- **json-escape**:
  - std/json-tokenizer.ts:525, std/json.ts:864, :1696 and :1833
  - src/support/ice.ts:152, src/support/strings.ts:133 (`jsonQuote`) and :144 (`addJsonQuoted`)
- **utf8**:
  - std/bytes.ts:569
  - std/crypto/jwt.ts:636 and :650, std/crypto/x509.ts:1116
  - std/json-tokenizer.ts:458, :498 and :509, std/json.ts:394, :408 and :422
  - std/net/url.ts:531, std/net/websocket.ts:164, :188 and :233
  - std/regex.ts:453, std/term.ts:2036 and :2154
  - src/features/json/typed.ts:159, src/syntax/lexer.ts:336
- **digit**:
  - std/crypto/pki-roots.ts:222, std/json-format.ts:134, std/json-number.ts:78
  - std/json-tokenizer.ts:336, std/net/url.ts:721, std/yaml-json.ts:1178
  - std/yaml-write.ts:85, std/yaml.ts:1135, src/syntax/lexer.ts:201
- **grow**:
  - std/net/handler.ts:1659, std/net/http1-client-codec.ts:910
  - std/net/http1-codec.ts:660 and :1006
  - std/net/quic-frame.ts:713, std/net/quic-packet.ts:479
  - std/net/serve.ts:811, std/net/websocket.ts:378
- **fnv**:
  - std/net/postgres.ts:4248 (inline), std/net/router.ts:937 (`routerHashWith`)
  - std/net/tls/ticket.ts:613 (inline), std/yaml.ts:4595 (the prime alone)
  - src/support/map.ts:34

Clusters the survey does not count yet are character-class tables, decimal
parsers, and the blank-skipping cursors that predate `skipBlank`. Each one gets
a marker in the stage that takes it up.

## 4. Measured

### 4.1 How

Each bench times the copies it names as its sides, side by side, on input
that changes every round. It does not time every copy in its cluster: §4.3
lists, cluster by cluster, which copies are timed, which are not, and what
input their callers pass. A round writes one byte or one value at a position
that moves with the round. Each bench follows the same rules:

- **The first side is a copy `std/` ships**, verbatim apart from its name, and
  every ratio is to it. It is not always the fastest existing copy, and not
  always the one most modules repeat. In `be-load` it is `std/bytes.ts`
  `getU32BE`, which multiplies in the top byte, while every surveyed site
  shifts. §4.4 quotes each cluster's gain against its fastest existing copy.
- **The second side is a byte-identical twin of the first.** The ratio
  between the two is that run's noise band.
- **A bench with more than one input** gives each input its own twin band and
  its own checksums, and every figure below is quoted with its input.
- **Each round starts at a different side**, so that no side always runs first.
- **Every side folds its output into a checksum, and the program prints it.**
  All checksums must agree, and the run fails if they do not.
- **The figure for each side is its minimum over the rounds** (nine, or twelve
  in `utf8`, one for each ill-formed case it writes), quoted as a ratio to the
  first side. Below 1 is faster.

```
node bench/wp68-run.mjs --compiler build/seed/bin/nish --runs 2
```

That command builds each `bench/wp68-*.ts` with `--profile speed` into
`build/bench/wp68/`, runs each one twice under `taskset -c 2` where that runs,
and exits 1 if a build fails, a program exits non-zero, or the checksums
differ. After each run it prints a WARN line for every side whose ratio is no
further from 1 than the twin's. Pass a bench's name to run it alone, for
example `hex` or `utf8`. The figures below are the range over the two runs of
one invocation of that command, with the bench code at commit `ba537505`.
The run itself used a commit of #1779's branch that the squash merge dropped;
`ba537505` differs from it by one comment in `bench/wp68-be-load.ts` and one
reflowed line of `bench/wp68-decimal.ts`, with no code change. Later commits
add sides to `bench/wp68-decimal.ts`, so rerun these tables at `ba537505`. A
side is called faster or slower only when its ratio is outside
the twin's band in both runs, and no side the run WARNs about is called a
gain.

### 4.2 Results

The `x first` column is the side's ratio to the first side, and the twin's row
gives the noise band. For example, 0.14 means the side took 14% of the first
side's time, about 7 times faster.

**hex**, 4 MiB × 20 passes. `chainA` is the `http1HexValue` chain, `lower`
is `std/math.ts` `hexDigit` with `| 32`, `mask` is `src/driver/manifest.ts`
`manifestHexDigit` with `& 15`, and `table` is a 256-entry `readonly u8[]`
indexed by a `u8` (a candidate). On `i32` code units the table is `guarded`:
it answers -1 for anything outside `[0, 256)` before it indexes.

| Input | twin (band) | `lower` | `mask` | `table` or `guarded` |
| --- | ---: | ---: | ---: | ---: |
| **mixed bytes**: `u8`, 32 symbols, 22 of them hex digits, every class at random | 1.059–1.093 (6–9%) | **0.657–0.674**, 1.5x faster | 1.171–1.179, slower | `table` **0.137**, 4.8–4.9x faster than `lower` |
| **random hex bytes**: lower-case hex digits at random, the shape of a hash | 1.025–1.031 (2–3%) | 0.975–1.005, inside the band in run 1 | **0.943–0.961**, 4–6% faster | `table` **0.167–0.168**, 5.6–5.7x faster than `mask` |
| **digit bytes**: `0` to `9` only, every branch the same way | 0.837–0.893 (11–16%) | **0.783–0.796**, 20–22% faster | 0.971–0.981, inside the band | `table` 0.776–0.787: about 1% below `lower`, no gain established |
| **mixed code units**: `i32`, the 22 hex digits, -1, `/ : @`, 0x00 and five units from 0x100 up | 0.918–0.944 (6–8%) | **0.641–0.644**, 1.6x faster | 1.154–1.166, slower | `guarded` **0.422–0.426**, 1.5x faster than `lower` |

Mixed input, every class at random, is the worst case for a copy that
branches, so its ratios are a maximum, not a typical gain. On digits alone,
where every branch is predicted, the table gains nothing measurable over
`lower`.

**be-load**, every offset of 4 MiB × 10:

| Side | x first | Reading |
| --- | ---: | --- |
| `bytesA`, `std/bytes.ts` `getU32BE` | 1 | top byte multiplied in; no surveyed site has this form |
| twin | 0.949–0.983 | noise band: 2–5% |
| `shifts`, `sha1LoadWord` | 0.647–0.659 | fastest existing copy, **1.5x faster than `getU32BE`** in this micro-bench |
| `wide`, `http2FrameU32` in `i64` | 0.641–0.651 | 1% slower than `shifts` in run 1, 3% faster in run 2, both inside the twin's band: no difference |

The 1.5x is the load alone. `getU32BE` is the load the libraries run most.
At `0eefa5e9` its direct caller outside `std/bytes.ts` was
`std/net/dns-message.ts:539`, a TTL once per resource record, and it also ran
through `getI32BE`, which wraps it. There, `std/net/postgres.ts` called `getI32BE` per array header word and
element length, per `int4` value and per RowDescription column; its
per-message and per-column-value lengths were the inline loads at `:1749`
and `:1983` (`:1793` and `:2027` at `ce9bfd3a`). `postgres-async.ts` called it per message length.
On `main` neither `dns-message.ts` nor `postgres-async.ts` calls either
function any more (§11, "Since the survey").
`bench/pg-decode`'s `rows` case runs the array path. Its README estimates the loads at 14% of
`rows 100` and a fast path at about -8% (`bench/pg-decode/README.md`, item 3),
counted in instructions, not timed. That is the README's estimate, not a
figure of this note, and no program-level gain is claimed until S4 times
`bench/pg-decode`.

**utf8**, 4 MiB in 4 KiB segments × 10 passes. `urlA` is `urlIsUtf8`, and
`wordSkip` is an 8-byte ASCII skip (a candidate). Two sides are drivers the
bench wrote, not shipped code. `bytesWalk` is an ASCII skip around a copy of
the private `bytesUtf8Length`. `std/bytes.ts`'s `skipJsonTextWalk` also tests
each byte for a control, a quote and a backslash, and natively the kernel
replaces that walk, so this side times the per-sequence decode alone.
`jsonTokLoop` is `jsonTokUtf8Length` called from a byte loop of the bench's
own, which the tokenizer does not have. `kernel` is the tokenizer's real
path: `jsonTokSkipPlain` calls `skipJsonText` from `nish/bytes`, and
`jsonTokUtf8Length` runs at the byte where that stopped. Built natively,
`skipJsonText` is the runtime's `nish_bytes_skip_json_text`. The host has
`avx2` and `NISH_SIMD` was unset, so `nish_run_choose` should pick the AVX2
path, 32 bytes a block, but the bench does not print which path ran. Each
call covers one 4 KiB segment, so the `kernel` figure is for windows of that
size and says nothing about short strings.

| Input | twin (band) | `bytesWalk` | `jsonTokLoop` | `kernel` | `wordSkip` |
| --- | ---: | ---: | ---: | ---: | ---: |
| **mixed**: 16 of 64 symbols not ASCII | 0.945–0.948 (5%) | 0.894–0.899, 10–11% faster | 0.866–0.911, 9–13% faster | **0.170–0.175**, 5.7–5.9x faster | 1.104–1.109, slower |
| **ASCII**: 1 of 64 symbols not ASCII | 0.974–0.997 (under 3%) | 1.623–1.648, slower | 1.599–1.639, slower | **0.519–0.524**, 1.9x faster | 1.170–1.199, slower |

**decimal**, 1 Mi values. `http1A` is `http1PutDecimal`, `pg` is
`pgPutDecimal`, `json` is `jsonWriterPutDigits`, `client` is
`http1ClientPutDecimal`, `compress` is a hybrid no shipped site has,
`http1A`'s write with `httpDecimalDigits` (`std/net/http-compress.ts`) as
the count, which is the one thing that copy does, `template` is `` `${v}` `` and `join`, and
`pairs` and `pairs64` write two digits a step from a table (candidates).
The `json` and `json64` sides pass the cursor in and return it, so they drop
the `w.buf` and `w.end` loads and stores the shipped writers make on each
call; their ratios time the digit loop alone. The non-negative and signed
inputs draw each value's length at random, so a branch on the length
mispredicts: the worst case for a branchy digit count. The status input is
the codes
an HTTP server writes: three digits, 100 to 599.

| Input | Side | x first | Reading |
| --- | --- | ---: | --- |
| **non-negative**: `i32` values of 1 to 10 digits | `http1A` | 1 | the fastest existing copy |
| | twin | 0.994–1.006 | noise band: under 1% |
| | `pg` | 1.324–1.332 | slower |
| | `json` | 1.513–1.519 | slower |
| | `client` | 1.049–1.067 | slower |
| | `compress` | 0.998–1.001 | inside the band |
| | `template` | 2.947–2.990 | how `src/` writes numbers; builds strings |
| | `pairs` | 0.956–0.964 | **4% faster** |
| **status**: `i32` values of three digits, 100 to 599 | `http1A` | 1 | the fastest existing copy |
| | twin | 1.029–1.044 | noise band: 3–4% |
| | `pg` | 1.341–1.354 | slower |
| | `json` | 2.200–2.223 | slower |
| | `client` | 1.122–1.130 | slower |
| | `compress` | 1.009–1.039 | inside the band |
| | `template` | 6.297–6.378 | how `src/` writes numbers; builds strings |
| | `pairs` | 0.951 | **5% faster** |
| **signed**: `i64` values of 1 to 19 digits, half negative, with 0 and the `i64` minimum | `pgA`, `pgPutDecimal` | 1 | |
| | twin | 0.976–1.019 | noise band: 2% |
| | `json64`, `jsonWriterPutDigits64` | **0.899–0.934** | fastest existing copy, 7–10% faster |
| | `pairs64` | 0.888–0.940 | 6–11% faster than `pgA`; 1% slower than `json64` in run 1 and 1% faster in run 2: no gain over `json64` |

**json-escape** quotes 4 MiB cut into strings of one length, with a given
share of bytes escaped (quotes, backslashes, the five letter escapes and
control bytes that take `\u00xx`; 0x7f and bytes from 0x80 up pass through).
The empty case quotes a million empty strings. The first side, `byteA`, is
the byte loop `jsonWriterPutBytes` had over a `u8[]` window. `runs` is
`jsonWriterPutRuns`, a copy that existed then (S5 moved both to the molecule,
§17). `builder` is `src/support/strings.ts` `addJsonQuoted` with `StringBuilder`'s `add` and `addChar` written out
(`addChar` as `String.fromCharCode`), without the method call; it builds a
`string`.

Who ran which side when S1 measured: `jsonWriterPutBytes` in `std/json.ts` ran
the byte loop below `JSON_PLAIN_RUN_MIN = 16` and `runs` from 16
bytes up, so its callers, `stringBytes` among them, already had the gain
below. `jsonWriterPutString` ran a byte loop over a `string`'s
`charCodeAt` at every length; no side timed a `string` then, so no figure
below is its (§17 has one for a `string`). No shipped caller ran the byte loop over a window of
16 bytes or more, and none does since S5.

The paragraph above describes `jsonWriterPutString` as this bench found it.
Since WP109 S7 it tests and copies four bytes of a `string` at a time. It goes
a byte at a time only through a group of four that holds an escape, the last
one to three bytes of a string that has one, and the end of a buffer with less
than four bytes of room. The sides here are copies this bench keeps, so its
figures did not move.

| Strings, escaped | twin (band) | `runs` | `builder` |
| --- | ---: | ---: | ---: |
| empty, a million | 0.873–0.914 | 1.187–1.244, slower | 23.21–23.35 |
| 8 B, 1 in 256 | 1.016–1.052 | 1.128–1.205, slower | 21.43–22.39 |
| 13 B, 1 in 256 | 1.039–1.067 | 0.994–1.063, inside the band | 23.33–23.77 |
| 16 B, 1 in 256 | 1.059–1.061 | **0.552–0.554**, 1.8x faster | 22.51–23.38 |
| 32 B, 1 in 256 | 1.016–1.041 | **0.408–0.411**, 2.4–2.5x faster | 23.16–23.17 |
| 64 B, 1 in 256 | 1.028–1.063 | **0.292–0.326**, 3.1–3.4x faster | 20.94–22.17 |
| 100 B, 1 in 256 | 1.059–1.079 | **0.297–0.302**, 3.3–3.4x faster | 22.26–22.43 |
| 1024 B, 1 in 256 | 1.026–1.125 | **0.208–0.229**, 4.4–4.8x faster | 24.12–24.23 |
| 64 B, 1 in 16 | 0.955–0.994 | 1.152–1.160, slower | 13.92–14.22 |
| 1024 B, 1 in 16 | 1.021–1.025 | 1.074–1.077, slower | 14.78–15.63 |

The `builder` and `template` ratios are not escaper against escaper, or writer
against writer: they time building and joining strings against sides that
write into a byte buffer. The json-escape twins' bands reach 13%, so only the
gains of 1.8x and more are read from that table.

Every bench's checksums agree, in both runs:

| Bench | Checksum |
| --- | --- |
| `hex` | `724140149` (mixed bytes, and mixed code units by design), `518485248` (random hex), `112582234` (digits) |
| `be-load` | `803431694`, every bit of every load kept |
| `utf8` | `940794903` (mixed and ASCII, by design) |
| `json-escape` | `171421394` (empty), `767317795` (8 B), `685581548` (13 B), `188703669` (16 B), `684331899` (32 B), `889065188` (64 B), `298561697` (100 B), `887696390` (1024 B), all at 1 in 256; `809424538` (64 B) and `685572362` (1024 B) at 1 in 16 |
| `decimal` | `579990990` (non-negative), `1043928` (status), `385357899` (signed) |

What the figures do not say:

- **Why `getU32BE` is slower.** The two sides differ only in the multiply and
  the add where `sha1LoadWord` has a shift and an OR. S4 reads the IR.
- **That the table is faster in every program.** A 256-byte table costs a
  cache line or four the first time it is touched, and on predictable input
  it gains nothing measurable. S2's non-regression benches check the effect
  on real callers.
- **That a UTF-8 candidate beats the kernel.** `wordSkip` is slower than
  `urlA` on both inputs, and no side is faster than `kernel`.
- **That any shipped caller gains from json-escape.** `runs` wins at 1 byte
  in 256 from 16 bytes up, is inside the band at 13 bytes, and loses at
  8 bytes, on empty strings, and at 1 byte in 16 at both lengths measured.
  The length switch at 16 that this supports is the one `jsonWriterPutBytes`
  already has. What is open is a switch on density, for dense strings where
  `runs` is slower, and whether `jsonWriterPutString` over a `string` gains
  from runs. Neither is a side here.
- **Anything that is not a side.** Not measured: an RFC 3629 table walk with
  ASCII words skipped by SIMD; a `readonly u8[]` table for json-escape's short
  escapes; a digit count that returns `integer<1, 20>`; `jsonWriterPutDigits`
  on negative `i32` values with its suffix; and the copies §4.3 lists as not
  timed. A stage that wants one of these benches it first, and claims nothing
  for it until then.

### 4.3 Which copies are timed

Every copy in §3.2, by cluster: the ones a bench times, the ones it does not,
and what their callers pass. A copy that is not timed has no figure, even
where its shape looks like a timed side's.

| Cluster | Timed (side) | Not timed | What callers pass |
| --- | --- | --- | --- |
| `hex` | `http1HexValue` (`chainA`), `hexDigit` in `std/math.ts` (`lower`), `manifestHexDigit` in `src/driver/manifest.ts` (`mask`) | `jwtHexValue`, `pkiHexDigit`, `jsonHexDigit`, `dnsHexValue`, `routerHex`, `tlsHexNibble`, `urlHexValue`, `regexHexValue`, `pixelsHex`, `yamlJsonHexValue`, `yamlHexValue`, `escapeDigit` in `src/emit-ts/strings.ts`, and the inline decoder at `src/checker/constants.ts:168` | A `u8` widened to `i32` or -1: `jwtHexValue`, `dnsHexValue`, `http1HexValue`, `routerHex`, `urlHexValue` (the byte inputs). A `charCodeAt` value, a byte natively (`charCodeAt(i)` answers the byte at `i`, `docs/LANGUAGE.md`) and a UTF-16 code unit, which can be 256 or more, only under Node: `pkiHexDigit`, `jsonHexDigit`, `hexDigit`, `tlsHexNibble`, `regexHexValue`, `yamlJsonHexValue` and `yamlHexValue` (both also -1), `escapeDigit`, `manifestHexDigit`, `src/checker/constants.ts:168` (the code-unit input). A `string`: `pixelsHex` |
| `be-load` | `getU32BE` (`bytesA`), `sha1LoadWord` (`shifts`), `http2FrameU32` (`wide`) | `p256LoadWord`, `bcryptSaltWords`, and the inline loads in zlib, http1-server, tls/codec and `websocket.ts:432`; `aesLoad32`, which is `sha1LoadWord` with its shift counts written as `toU32(24)`; the inline `i32` loads that sign-extend the top byte (at `0eefa5e9`: `postgres.ts:1749` and `:1983`, `postgres-async.ts:2210`, `websocket.ts:566`; and the two frame-length loads WP81 S1 added to `postgres-async.ts`); `tls.ts:2411`, an `i64` load narrowed by `toU32`. `poly1305Le64` is little-endian and not a copy | `getU32BE`, at `0eefa5e9`: directly, `dns-message.ts:539`, once per resource record; through `getI32BE`, the postgres decoders, per array word, `int4` value and (in `postgres-async.ts`) message. On `main` only `postgres.ts` is left, through `getI32BE`, which `bench/pg-decode` runs. The others: bytes of a frame, block or key, in their own module |
| `decimal` | every site: `http1PutDecimal` and `http1DecimalDigits` (`http1A`), `pgPutDecimal` and `pgDecimalLength` (`pg`, `pgA`), `jsonWriterPutDigits` (`json`), `jsonWriterPutDigits64` (`json64`), `http1ClientPutDecimal` and its count (`client`), `httpDecimalDigits` (`compress`) | `jsonWriterPutDigits` on negative values and with its suffix | Non-negative `i32`: the `http1` writers and `httpDecimalDigits`. Non-negative `i64`: `http1ClientPutDecimal`. Signed `i32` and a suffix: `jsonWriterPutDigits`. Signed `i64`: `jsonWriterPutDigits64`, `pgPutDecimal` |
| `json-escape` | at S1, the `jsonWriterPutBytes` byte loop (`byteA`), `jsonWriterPutRuns` (`runs`), both now in `std/molecules/json-escape.ts`, and `addJsonQuoted` (`builder`) | `jsonTokShortEscape` and `jsonShortEscape`, the escape tables inside the byte loops; `jsonQuote`, a wrapper over `addJsonQuoted`; the inline quoter in `src/support/ice.ts` `internalErrorFor` | Bytes in `std/`; a `string` in `src/` |
| `utf8` | `urlIsUtf8` (`urlA`), `jsonTokUtf8Length` (`jsonTokLoop`, and after `skipJsonText` in `kernel`). `bytesWalk` is a driver the bench wrote around a copy of `bytesUtf8Length`, not the shipped walk | The validators `websocketUtf8Run` and `websocketIsUtf8` (resumable), `x509IsUtf8Name` (also refuses NUL), `termUtf8At` (replaces bad input with U+FFFD), `src/features/json/typed.ts` `jsonIsUtf8` (over a `string`), and `JwtJson.utf8Tail` (`std/crypto/jwt.ts:999`, a private method, which §3's survey does not count). The encoders `jwtUtf8Width`, `jwtUtf8Byte`, `jsonTokUtf8Width`, `jsonTokUtf8Byte`, `jsonUtf8`, `jsonUtf8Width`, `jsonUtf8Byte`, `regexPushUtf8`, `termPushUtf8` and `src/syntax/lexer.ts` `utf8Encode`. `websocketUtf8Reset` is a name match, not a copy | Bytes, as a range or a stream, in `std/`; a `string` or a code point in `src/` |
| `digit` | none | all nine | A byte or code unit as `i32` |
| `grow` | none | all eight; `quicFrameGrow` calls `quicPacketGrow` rather than copying it | A buffer and the size wanted |
| `fnv` | none | all five | A `string` by `charCodeAt` in `src/support/map.ts` (bytes natively, UTF-16 code units under Node); bytes in `std/` |

### 4.4 Ranking

The clusters are ranked by measured gain over the cluster's fastest existing
copy. Ties go to the gain that callers of the slower copies get, then to sites
× lines, then to risk:

1. **hex**: the table is 4.8–4.9x `lower` on mixed bytes and 5.6–5.7x `mask` on
   random hex, with no gain established on digits alone; on code units the
   guarded table is 1.5x `lower`. 15 sites and 136 lines. The risk is low
   except where a crypto caller decodes secret bytes (§10).
2. **decimal**: `pairs` is 4% faster than `http1PutDecimal` on non-negative
   values of 1 to 10 digits and 5% faster on three-digit status codes. On
   signed values `jsonWriterPutDigits64` is the fastest copy, 7–10%
   faster than `pgPutDecimal`, and `pairs64` does not beat it. 8 sites and
   159 lines.
3. **be-load**: no gain over `shifts` is established; `wide` is the same
   speed. The shift form is 1.5x `getU32BE` in the micro-bench, and
   `getU32BE` is the load the libraries run most, through `getI32BE` in the
   postgres decoders. `bench/pg-decode`'s README estimates those loads at 14%
   of `rows 100` by instruction count, not timed. 15 sites and 59 lines, or
   14 and 46 without `poly1305Le64`. It touches crypto modules and their
   records.
4. **json-escape**: no gain over the fastest existing copy is measured,
   because `runs` and `byteA` each win on part of the inputs, and no shipped
   caller gains: `jsonWriterPutBytes` already switches to `runs` at 16 bytes,
   and `jsonWriterPutString` over a `string` is not timed. What is left is a
   density switch, not measured. 7 sites and 239 lines. The `src/` copies are
   under the freeze.
5. **utf8**: no candidate beats the fastest existing path, the tokenizer's
   kernel path (5.7–5.9x `urlIsUtf8` on mixed text, 1.9x on ASCII). Its gain is
   for callers of the byte-loop validators, if the kernel can serve them.
   19 sites and 440 lines, 18 without `websocketUtf8Reset`. It has the most
   lines and the most security-relevant callers (`x509`, `websocket`, `url`).
6. **digit, grow, fnv**: no bench and no gain claimed, 22 sites and 148 lines.
   These are for consolidation only.

## 5. The tiers

| Tier | What belongs there | May import | Examples from §3 |
| --- | --- | --- | --- |
| **Atoms** | A function of a byte, a word or a few scalars, with no allocation and no state. Also a byte primitive bound to a native kernel, where the kernel is the implementation. | builtins only | `hexValue`, `isDigit`, `getU32BE`, `fnv1aStep`, `decimalDigits`; `skipJsonPlain` and `copyBytes` in `std/bytes.ts` |
| **Molecules** | A walk or a write over a buffer, built from atoms. | atoms | `utf8Valid`, `utf8Length`, `jsonPutQuoted`, `putDecimal`, `grownSize` |
| **Organisms** | A public module, a whole parser or codec: what `std/` is today. | atoms, molecules and other organisms | `std/json.ts`, `std/net/url.ts`, `std/net/http1-codec.ts`, `std/crypto/jwt.ts` |
| **Pages** | A program: the compiler, a CLI, an example or a user's program. | any tier | `src/`, `examples/` |

**Kernel-bound byte primitives are atoms.** `skipBlank`, `skipDigits`,
`skipJsonText`, `skipJsonPlain` and `copyBytes` in `std/bytes.ts` walk a
buffer, but `src/features/simd/kernels.ts` binds each one's walk to a runtime kernel or to
one `llvm.memmove`, so natively the Nish body is not what runs. They import
nothing. `std/bytes.ts` as a whole therefore sits in the atom tier, at its
public path `nish/bytes`. The json-escape molecule built from `skipJsonPlain`
and `copyBytes` (§7) imports atoms only, as the rule asks. `bytesUtf8Length`,
in the same file, is shaped like a molecule. The rule constrains imports
only, and a file that imports nothing keeps it. S6 decides whether that walk
moves.

Where each tier lives (D1):

- **Atoms**: `std/atoms/<topic>.ts`, imported as `nish/atoms/hex`. One file per
  topic: `hex`, `ascii`, `hash`, `decimal`. `std/bytes.ts` stays where it is
  and counts as an atom file.
- **Molecules**: `std/molecules/<topic>.ts`, for example `utf8`,
  `json-escape`, `decimal` and `grow`.
- **Organisms**: the existing `std/` modules, which stay where they are. Users
  import paths such as `nish/json`, and moving those would break them.
- **Pages**: `src/` and `examples/`, unchanged.

**The rule: a module imports only from tiers below its own, and only
organisms import within their tier.**

- An atom imports nothing but builtins, and no other atom.
- A molecule imports atoms, and no other molecule.
- An organism imports atoms, molecules and other organisms, as `std/` modules
  do today. For example, `std/net/fetch.ts` imports `nish/net/url` and
  `nish/net/dns`.
- A page imports any tier, and other pages: `src/` imports `src/`, and an
  example imports another example's module.

Keeping atoms and molecules apart from their own tier means neither tier has
an internal order to maintain. The owner accepted this with D5 (§9): an atom
that needs another atom, or a molecule that needs another molecule, is not
allowed.

**How the rule is enforced (D5).** Biome already refuses imports that cross
into test code. Its `noRestrictedImports` takes a per-glob override, so the
rule becomes three new override blocks in `biome.json`:

- `std/atoms/**` and `std/bytes.ts` refuse imports from any other `std/` or
  `nish/` module.
- `std/molecules/**` refuses imports from every `std/` module other than
  `std/atoms/**` and `std/bytes.ts`.
- Organisms do not import `src/`. That holds today, and the rule makes it
  explicit.

Pages get no block: `src/**` and `examples/**` keep importing any tier and
each other, as they do today. The one rule that covers them now, that `src/`
imports no `tests/`, `scripts/`, `bench/` or `examples/` module, is the
existing override on `src/**/*.ts` and `std/**/*.ts`, and it stays.

Not verified: whether a later override's `noRestrictedImports` options merge
with an earlier one's for a file both match, or replace them. If they
replace, each new block repeats the existing `patterns` group
(`**/tests/**`, `**/scripts/**`, `**/bench/**`, `**/examples/**`) with its
message, or the new blocks drop that rule for the files they match. S2's
fixture checks both rules on one file.

`npm run lint` runs the rule in every PR, and S2 adds a fixture that breaks the
rule to show it fires. The other option is a script in `scripts/`. It could
also check that the survey does not grow (§6), but it would be a new tool to
maintain.

## 6. Performance first: the rules for every stage

1. **A shared copy starts from the fastest existing copy of its cluster** in
   §4, or from a candidate faster than all of them, and in both cases outside
   the twin's band. A candidate §4 did not bench is benched in the stage
   before it is adopted. The stage's PR carries a `Measured:` trailer
   (`.claude/testing.md` → "A `Measured:` trailer"), with:
   - its figure against the fastest existing copy of its cluster;
   - the twin's band from the same run;
   - the commit whose bench produced it.
2. **No caller gets slower.** Each stage names the existing benches of its
   biggest callers and reruns them before and after, interleaved, with a twin.
   A named bench counts only where its timed input runs the changed function,
   not where the function is merely linked in: `bench/http1-parse`, for
   example, links `http1HexValue` but has no chunked body, so it never calls
   it. Each stage in §11 names benches that run its cluster, or adds the input
   that does. A slower caller blocks the
   stage. The stage may record the caller as an exception only with its own
   figure and the owner's yes.
3. **A divergence is kept, not averaged.** A copy that trusts its caller, such
   as `tlsHexNibble`, is replaced only where the caller is shown to check the
   byte. Otherwise the copy becomes a second, named atom (D4).
4. **The survey only shrinks.** After a stage, `node bench/wp68-survey.mjs
   <cluster>` reports the shared copy and no private copies, apart from those
   the stage lists with a reason. A later stage that adds a copy is a
   regression of that stage.

## 7. Modern Nish on extraction

The copies were written across forty releases, and many predate constructs
that would state them better. Each shared copy uses the constructs the seed
already compiles. A construct marked *blocked* is in neither `main` nor the
seed: it belongs to a stage of another work package that has not been built,
so no stage here can use it until that stage lands and a release ships it.
A form marked *not measured* is a candidate only: §6 rule 1 benches it before
it replaces the baseline.

| Cluster | Today's form | Modern form | Shipped in |
| --- | --- | --- | --- |
| hex | an `if` chain on `i32` returning -1 | a `const HEX: readonly u8[]` table of 256 entries, indexed by a `u8`, with 255 for "not a digit"; for `i32` code units, the same table behind a guard that answers -1 outside `[0, 256)` (both measured, §4.2) | 0.40.0 |
| digit | `c >= 48 && c <= 57`, some with named bounds | one atom with the same two compares, unchanged | today |
| be-load | shifts and ORs at every surveyed site; a multiply in `std/bytes.ts` `getU32BE` | shifts and ORs (measured) | today |
| decimal | one digit a step | two digits a step from a pairs table (measured; faster on non-negative values only). A count that returns `integer<1, 20>`, so callers can drop their bounds guards (*not measured*) | tables 0.40.0, `integer<Lo,Hi>` 0.13.0 |
| json-escape | byte by byte, with a `switch` for short escapes | runs found with `skipJsonPlain` and copied with `copyBytes` where strings are long and escapes sparse, byte by byte otherwise (both measured; the switch between them *not measured*). Short escapes from a `readonly u8[]` table (*not measured*) | `skipJsonPlain`: today. Tables 0.40.0 |
| utf8 | a hand-written state machine per module | a validator that resumes from a state given as a string enum. The `skipJsonText` kernel with `jsonTokUtf8Length` at each stop, as the tokenizer runs it (measured). One RFC 3629 table walk with ASCII words skipped by SIMD (0.28.0, 0.34.0, *not measured*) | SIMD 0.34.0, string enums 0.40.0 |
| grow | `new Array<u8>(size)` and a copy | `withCapacity` and `grow` in `std/array` | *blocked* on WP65 S2, not built |
| string builders in `src/` | `src/support/strings.ts:21` `StringBuilder`, which pushes each part onto a `parts: string[]` and joins them; json-escape's `builder` side models it | `builder()` from `nish:string` | *blocked* on WP56 S2, not built |
| fnv | a `while` loop | a `for…of` over bytes with `u32` wrapping arithmetic, unchanged | today |

The *blocked* rows ship in today's form. A stage here does not wait for
WP65 S2 or WP56 S2, and plans no follow-up for them: if one of those stages
is built and released, moving the shared copy to the new form is a change of
its own, benched like any other, and every caller gets it at once, which is
the point of sharing.

## 8. Constraints

- **Seed freeze.** An atom or molecule that `src/` imports is compiled by the
  seed, so it uses only what the last release compiles. CI's `bootstrap` job
  checks this. The `std/`-only molecules can use newer constructs, but a tier
  is easier to reason about when it is all on one side. **Recommended:** every
  atom and molecule stays within the freeze (D3).
- **Public std surface.** Every declaration under `std/` is in
  `docs/reference/` unless it is tagged `@internal`, and a public one needs a
  doc comment, a `@param` per parameter and a `@returns`
  (`scripts/gen-reference.mjs --check`). Atoms are tagged `@internal` until the
  owner makes one public (D2). S2 confirms that `--check` leaves `@internal`
  declarations out of its gaps.
- **nish-cmp `DECLARED`.** Moving a helper changes the IR of every corpus
  program that calls it. Each stage runs `node tests/nish-cmp.js` and adds
  narrow `DECLARED` entries (program + file) in a file of its own under
  `tests/nish-cmp/`, with the PR's release-note words. The squash subject keeps those words.
- **Goldens.** Each stage changes `std/` and, where `src/` calls the copy,
  `src/`, so it regenerates `tests/self/goldens/checked/` with
  `node tests/self/goldens.js --update`, and `docs/reference/` with
  `node scripts/gen-reference.mjs`.
- **Size.** A shared table is emitted once per program, where today each
  module emits its own chain, so binaries should not grow. Each stage records
  the size of `build/nish` and of one `std/net` example before and after.
- **wasm.** Every atom compiles for `--target wasm32-wasi`. A stage that
  touches `src/` runs `node tests/run.js wasi` with `WASI_SYSROOT=/usr` and
  reads its skip line.
- **Under Node.** `std/bytes.ts` multiplies in the top byte of a `u32`
  because under Node `<<` turns bit 31 into a sign. The 1.5x of `shifts` over
  `getU32BE` in the micro-bench (§4.2) must not cost that answer. S4
  measures candidates that give the native speed and the same answer under
  Node (`docs/RUN_UNDER_NODE.md`), or keeps the multiply.
- **Security records.** A stage that changes a file named in a
  `docs/security/` record's scope updates that record and its row in
  `docs/security/README.md` (§10).
- **The prover.** Whether a `u8` index into a 256-entry table needs a bounds
  check is not established: S2 reads the IR before the hex table lands. Most
  hex callers pass an `i32` from `charCodeAt`, not a `u8` (§4.3), so their
  table needs the explicit guard the `guarded` side has, and its cost is in
  that side's figure. Natively that value is a byte, 0 to 255; it reaches 256
  only under Node, where it is a UTF-16 code unit, so the guard is for the
  Node run and for the prover, not for native input. A stage that
  adds an index the prover cannot discharge gets an NL9007 warning, and
  `node tests/run.js selfhost` fails on it.

## 9. Decisions for the owner

The owner has answered all six. Each answer is under its question, with its
date and the issue that records it.

- **D1, the directory and the names.** `std/atoms/` and `std/molecules/`,
  imported as `nish/atoms/hex`, with `std/bytes.ts` counted as an atom file
  where it is. Organisms stay where they are and pages are `src/`. The
  alternative is one `std/internal/` directory with the tier in the file name
  (`atom-hex.ts`), which is shorter but hides the rule from the path.
  **Recommended:** the two directories.
  **Decided 2026-11-22** ([#1879](https://github.com/amritk/nish/issues/1879)): as
  recommended, `std/atoms/` and `std/molecules/`. Confirmed 2026-12-21.
- **D2, public or internal.** Tag the atoms and molecules `@internal`, so they
  stay out of the reference and out of the semver promise. Make one public
  only when a user program asks for it, through its own PR. A user can still
  import an `@internal` module. The tag only means it is not promised.
  `std/bytes.ts` stays public. **Recommended:** internal.
  **Decided 2026-11-22** (#1879): as recommended, `@internal`. Confirmed
  2026-12-21.
- **D3, whether `src/` imports the lower tiers directly.** If it does, the
  compiler shares the fastest copy, but every atom is then under the freeze.
  If it does not, `src/` keeps its copies and the tiers can use new constructs
  as soon as they land. **Recommended:** directly, with every atom and
  molecule within the freeze.
  **Decided 2026-11-22** (#1879): as recommended. `src/` imports the tiers
  directly, and the atoms fall under the rolling freeze. Confirmed 2026-12-21.
- **D4, divergent copies.** Unify where every caller of a divergent copy is
  shown to give the same answer through the shared one. Otherwise keep the
  difference as a second, named atom, for example `hexValueTrusted` beside
  `hexValue`. Never widen a lenient copy silently. **Recommended:** as stated.
  The owner's answers name two stages.
  **Decided for S5, `json-escape`, 2026-11-22, restated 2026-12-21**
  ([#1965](https://github.com/amritk/nish/issues/1965)): as recommended. Copies merge only where their callers agree on the contract, shown by a test
  that their output is identical. A helper that differs stays a second, named
  atom.
  **Decided for S8, `grow`** ([#1972](https://github.com/amritk/nish/issues/1972)):
  on 2026-11-22, merge the copies a test proves the same and keep the others
  as named variants; on 2026-12-21, one shared grow, whose policy is chosen by measured time and peak memory across the callers'
  benches. It is adopted only where neither rises; elsewhere the copy stays as
  a named variant.
- **D5, enforcement.** Use `noRestrictedImports` overrides in `biome.json`
  (§5) rather than a new script, with a fixture that shows the rule fires.
  Pages (`src/**`, `examples/**`) get no new block and keep importing each
  other and every tier; the existing block that keeps test code out of
  `src/` and `std/` stays, repeated in each new block if overrides replace
  rather than merge (not verified).
  Also decide whether an atom may import another atom, and a molecule another
  molecule. **Recommended:** biome; atoms import nothing, and molecules import
  atoms only.
  **Decided 2026-11-22** (#1879): as recommended, Biome
  `noRestrictedImports`. Confirmed 2026-12-21.
- **D6, crypto.** A table lookup indexed by a secret byte is a cache-timing
  channel, so constant-time crypto code keeps its arithmetic copies.
  `tests/ct-asm.js` does not pin any of these loads or decoders today, so a
  stage that moves one adds a `ct-asm` spec for it. The shared hex table is
  for non-secret input only. **Recommended:** as stated, with each crypto
  caller's input recorded as secret or public in its stage.
  **Decided 2026-11-22 and 2026-12-21** ([#1963](https://github.com/amritk/nish/issues/1963)):
  a big-endian load that reads secret input stays local, in its constant-time
  form, beside its wipe rules. Only loads of public input move to the shared one, which is
  `getU32BE` rewritten in place as the shift form, after its Postgres callers
  are timed in `bench/pg-decode`. For hex, **decided 2026-12-21** (#1879):
  `jwtHexValue`, `pkiHexDigit` and `tlsHexNibble` stay on arithmetic, off the
  shared table, until their input is recorded as public.

One further answer settles S3's design. **Decided 2026-12-21**
([#1895](https://github.com/amritk/nish/issues/1895)): `http1PutDecimal`,
`http1ClientPutDecimal` and `pgPutDecimal` move onto the shipped `putDecimalI32` and `putDecimalI64`, and S3 adds no new
decimal writer.

## 10. Security

The extraction changes no attacker-facing behaviour by design: each stage
proves that every caller gets the same answers, or records a difference
under D4. Three points need a record, all in the stage that touches them:

- **Constant time.** `jwt`, `pki`, `aes`, `sha1`, `bcrypt`, `p256` and
  `chacha20poly1305` hold copies. A stage that replaces one checks whether its
  input is secret. `aes`, `bcrypt`, `p256` and `chacha20poly1305` have loads on
  key or state words. `jwt` and `pki` hex-decode public text. A copy on secret
  input keeps its arithmetic copy, or moves to an atom covered by a `ct-asm`
  spec (`docs/security/ct-verification.md`).
- **One defect, many callers.** A shared validator puts a defect in every
  caller at once. S6 therefore lands with the RFC 3629 corner tests (overlong,
  surrogate, past U+10FFFF, cut short) run against every former caller's
  entry point, not only the molecule.
- **Scope.** `node scripts/security-scope.mjs` refuses a file that no record's
  scope names. A new `std/atoms/*.ts` or `std/molecules/*.ts` that a network
  or crypto module calls is named in the scope of the records whose code
  moved into it.

## 11. Stages

S1 is this note, with the survey and the benches. Each later stage takes one
cluster, and every stage has the same parts:

- **The sites** are §3.2's list.
- **The baseline** is the cluster's fastest existing copy in §4, rerun on the
  stage's base commit.
- **The optimisation** is the measured candidate faster than the baseline, if
  there is one. A candidate §4 did not bench is benched first (§6 rule 1).
- **The modern form** is the cluster's row of §7.
- **The acceptance test** shows that every former caller gives the same
  answers, and §3's survey reports the cluster as one copy.
- **The measurement** is a `Measured:` trailer from §6 rules 1 and 2: the
  shared copy against the baseline, and the callers' benches before and after.

| | Cluster | Baseline | Optimisation, measured gain | Non-regression benches | Depends on |
| --- | --- | --- | --- | --- | --- |
| S2 | hex, and the tier directories, the biome rule and its fixture | `lower` (`std/math.ts` `hexDigit`); `manifestHexDigit` on random hex | `table` on `u8` input: 4.8–4.9x `lower` on mixed bytes, 5.6–5.7x `manifestHexDigit` on random hex, none established on digits. `guarded` on `i32` code units: 1.5x `lower` | `bench/json-tokenizer` (runs `jsonTokHexDigit` on its `\u` escapes). No existing bench runs `http1HexValue` or `urlHexValue`: `bench/http1-parse` links both, but its input has no chunked body and no `%` escape, so S2 adds such a case before it gates them | D1, D2, D5 |
| S3 | decimal | `http1PutDecimal` on non-negative values, `jsonWriterPutDigits64` on signed ones | `pairs`: 4% on values of 1 to 10 digits, 5% on three-digit status codes; none on signed ones. S3 adds no new writer: the copies move onto `putDecimalI32` and `putDecimalI64` (§9, #1895). The `integer<1, 20>` count is not measured | `bench/http1-request` (`http1PutDecimal`, `http1DecimalDigits`, and `jsonWriterPutDigits` through `w.i32`), `bench/pg-decode` `params` (`pgPutDecimal`) | S2 |
| S4 | be-load | `shifts` (`sha1LoadWord`), the form every surveyed site has | none established: `wide` is the same speed. In the micro-bench the shift form is 1.5x `getU32BE`, if the Node answer holds; what that is worth to `getI32BE`'s postgres callers is not timed | `bench/pg-decode` `rows`, which runs `getI32BE` | S2, D6 |
| S5 | json-escape | `jsonWriterPutRuns` on strings of 16 bytes or more, the byte loop below, as `jsonWriterPutBytes` already does | none claimed: byte callers already switch at 16. Open when this was planned: a density switch, and runs for `jsonWriterPutString` over a `string`. S5 measured both and made neither (§17) | `bench/json-writer` (`jsonWriterPutString`), `bench/http1-request`'s JSON cases (`jsonWriterPutBytes` through `stringBytes`, and `jsonWriterPutString`) | S2, D4 |
| S6 | utf8 | the tokenizer's kernel path, `skipJsonText` and then `jsonTokUtf8Length` | none measured. `wordSkip` is slower on both inputs; the table walk is not measured | `bench/json-tokenizer` runs `skipJsonText`, but its body is ASCII: its `\u` escapes are escape text, not non-ASCII bytes, so it never reaches `jsonTokUtf8Length`, and S6 adds a non-ASCII body before it gates on it. `bench/jwt-verify` links only the encoders and `JwtJson.utf8Tail`, which its ASCII tokens do not run, so S6 adds non-ASCII claims before it gates on it | S2, S5 |
| S7 | digit | the one shape every copy has | none: one shape. Not yet measured | `bench/json-tokenizer` (`jsonTokIsDigit` on its numbers), `bench/lexer.ts` (`src/syntax/lexer.ts` `isDigit`) | S2 |
| S8 | grow | not yet measured; the copies differ in policy | none proposed. D4 (§9, #1972) settles how the policy is picked: by measured time and peak memory across the callers' benches, with a peak-memory check that S8 adds | `bench/http1-request`, `bench/http1-conn`, whose hot loops mostly take `http1Reserve`'s early return when the buffer has room, not its grow body. No existing bench grows a buffer in `handler.ts`, `serve.ts`, `websocket.ts`, `quic-packet.ts` or `http1-client-codec.ts`, so S8 adds inputs that grow before it gates those | S2 |
| S9 | fnv | the one loop every copy has | none: one shape. Not yet measured | `bench/router.ts` (`routerHashWith`). No existing bench runs `src/support/map.ts` `fnv1a`: `bench/map-vs-stringmap.ts` times a private copy of it, which a shared copy does not change. S9 adds one before it gates on it | S2 |

**Since the survey (checked at the plan review, 2026-12-21).** The survey's
names are as of `0eefa5e9`; on `main` some have moved:

- **Decimal:** `putDecimalI32` and `putDecimalI64` in `std/bytes.ts` (#2686)
  now write the JSON writer's integers two digits a step, and
  `jsonWriterPutDigits` and `jsonWriterPutDigits64` are gone; they survive
  only in `bench/wp68-decimal.ts`. S3's shared writer is therefore those two
  public functions, and S3 moves the remaining copies onto them.
- **UTF-8:** `jsonTokUtf8Length` is now `jsonTokUtf8End`
  (`std/json-tokenizer.ts`), and `bytesUtf8Length` is now `bytesUtf8End`.
- **FNV:** `routerHashWith` is now `routerHashWord` (`std/net/router.ts`),
  which folds a 32-bit word per step, not a byte. S9 checks whether it is
  still an FNV-1a copy before it moves it.
- **Big-endian load:** `sha1LoadWord` is not a function. The load is inline
  in `std/crypto/sha1.ts`'s message schedule.
  `std/net/postgres-async.ts` now reads its frame lengths inline and no longer calls `getI32BE`, and
  `std/net/dns-message.ts` no longer calls `getU32BE`. `getI32BE`'s remaining
  `std/net/` caller is `std/net/postgres.ts`.

digit, grow and fnv each get their own stage, rather than one shared stage,
because each touches different modules and records its own measurement. For
these three, the measurement is the callers' benches alone, since no
candidate is claimed to be faster.

The stages follow §4.4's ranking. S2 goes first, because it creates the
directories and the rule. After it, S3, S4, S5, S7, S8 and S9 do not depend on
one another and can run in parallel. S5 and S6 both edit `std/json.ts` and
`std/json-tokenizer.ts`, so S6 follows S5. The *blocked* rows of §7 add no
follow-up here.

### Not planned here

- Moving or renaming any public `std/` module.
- Merging `std/bytes.ts` into `std/atoms/`. It stays public at `nish/bytes`
  and counts as an atom file where it is. An atom imports no other atom, so
  where a faster form is found for one of its functions, such as S4's load,
  that function is rewritten in place.
- Sharing code between `runtime/*.c` and Nish.
- A tier above pages.

## 12. S1 acceptance

This section checks S1 against `main` at `9f95a1da`, on 2026-12-22. The
proposal ran under [#1773](https://github.com/amritk/nish/issues/1773), whose ten criteria were
never checked, because the run stopped before #1779 merged as `ba537505`.

### The ten criteria

#1773 calls the note WP67. That number was taken by
[wp67-error-causes.md](wp67-error-causes.md), so its `wp67-*` files are
`wp68-*` here.

| # | Criterion | Verdict | Evidence |
| --- | --- | --- | --- |
| 1 | A survey of at least six clusters, with every site, its lines and whether the copies diverge | **MET** | §3.2 has eight clusters. `node bench/wp68-survey.mjs` on the tree at `0eefa5e9` prints the same 86 sites and 1,181 lines, cluster by cluster. Of the 86 listed sites, 73 matched as written, 9 differed only by a `src/` folder that moved later, and 4 had a line number that later edits had moved off `0eefa5e9`, put back with this section |
| 2 | The method is stated and re-runnable, and every figure can be reproduced from committed code | **MET**, with a fix made here | §3.1 and §4.1 give both commands, and both exit 0 on `main`. The figures named `38031fa9`, a branch commit the squash merge dropped; they now name `ba537505` |
| 3 | The tiers, where each lives and an enforceable import rule | **MET** | §5 defines them, and D5 (§9) settles Biome's `noRestrictedImports`. The rule itself lands with S2: neither `std/atoms/` nor `std/molecules/` exists yet |
| 4 | Per cluster the fastest copy is measured and named, clusters are ranked by gain, and each gate is a measured result | **PARTIAL** | Five clusters are measured (§4.2) and ranked (§4.4). `digit`, `grow` and `fnv` are not, so S7, S8 and S9 each measure their baseline first (§11) |
| 5 | The modern form per cluster, bounded by the seed freeze, with blocked clusters marked | **MET** | §7 |
| 6 | S2 onwards, one cluster a stage, each with its sites, baseline, optimisation, modern form, acceptance test and non-regression measurement | **PARTIAL** | §11 gives S2 to S6 all six. S7, S8 and S9 have no measured baseline, the gap criterion 4 records |
| 7 | The constraints: seed freeze, public `std/` surface, IR moves, goldens, size, wasm, security records | **MET** | §8 and §10 |
| 8 | The owner's decisions are listed | **MET** | §9 lists D1 to D6, all answered since |
| 9 | The roadmap page, index row, master plan row, docs index row and route | **MET** at the merge | `ba537505` added all five. #1998 later replaced `docs/roadmap/` with issues and plan files, which removed the page, its index row and its route. The rows in `MASTER_PLAN.md` and `docs/README.md` remain, and `node docs/check-links.mjs` passes |
| 10 | Nothing under `std/`, `src/`, `tests/` or `runtime/` changes | **PARTIAL** | Nothing under `std/`, `src/` or `runtime/` changed. Under `tests/`, `tests/nish-cmp.js` gained `DECLARED` entries and six goldens were generated for the new bench modules. CI needs both, and #1773's log records the exception |

### The last review's findings

The last review of #1779 read `f22c4224` and left six blocking findings. Each
was checked at the merged head, `14b4ed61`, and on `main`.

| # | Finding | Merged head | Now |
| --- | --- | --- | --- |
| 1 | `getU32BE` was called cold, though Postgres reads through it by way of `getI32BE` | fixed | §1, §4 and S4 say so, and S4 is gated on `bench/pg-decode` `rows` |
| 2 | The `json-escape` gain was claimed for callers that already copy runs | fixed | §4 says no shipped caller gains |
| 3 | The hex gate, `bench/http1-parse`, has no chunked or `%` input | fixed in the text | The bench still has neither. S2 adds them before it gates on it (§6, §11) |
| 4 | `bytesWalk` was presented as shipped code | fixed | §4.2 says this bench wrote that driver |
| 5 | The decimal gain was measured only on random lengths | fixed: a three-digit status input was added | §4.2 now also says that the other inputs' lengths are random |
| 6 | The figures named no commit | **still held**: they named `38031fa9`, which `main` cannot reach | fixed here: `ba537505` |

### What has moved since

`main` has more duplication than the survey found. The same command counts
113 sites and 1,554 lines at `9f95a1da`:

| Cluster | `0eefa5e9`, sites / lines | `9f95a1da`, sites / lines |
| --- | ---: | ---: |
| `hex` | 15 / 136 | 19 / 173 |
| `digit` | 9 / 9 | 12 / 12 |
| `decimal` | 8 / 159 | 7 / 127 |
| `json-escape` | 7 / 239 | 8 / 283 |
| `be-load` | 15 / 59 | 31 / 181 |
| `utf8` | 19 / 440 | 20 / 522 |
| `fnv` | 5 / 17 | 5 / 17 |
| `grow` | 8 / 122 | 11 / 239 |

The survey matches names and shapes, so a stage reads each new site before it
counts it as a copy. `grow`, for one, now matches `entriesThatGrow` in
`src/analysis/ranges.ts`, which grows no buffer.

The benches still build and run on `main`, and in every run the sides'
checksums agree. One result bears on S3. In two runs with the 0.74.0 seed,
`putDecimalI32`, the writer S3 moves `http1PutDecimal` onto, was slower than
`http1PutDecimal`: by 17–18% on non-negative values, and by 3–4% on status
codes, where the noise band is as wide. Two runs in a shared container are a
warning, not a baseline, so S3 times the two before it moves that caller.

## 13. Result: S3, the decimal writer

The last three decimal writers are gone. `http1PutDecimal`,
`http1ClientPutDecimal` and `pgPutDecimal` are now `nish/bytes`
`putDecimalI32` and `putDecimalI64`, which write two digits a step from one
table. No writer was added and no public API changed.

The callers map the writer's -1 (the number does not fit, nothing written) to
their own answer. The two HTTP heads return `HTTP1_NO_ROOM`; they count the
head's size before they write it, so no input reaches that return. Postgres's
`putDecimal` grows its output buffer and writes again.

The digit counts stay where they are. `http1DecimalDigits`, `http1ClientDigits`
and `httpDecimalDigits` (`std/net/http-compress.ts`) size a buffer before
anything is written, and `pgDecimalLength` sizes the growth. `nish/bytes`
exports no count, and exporting one would be a new public function.

The shared writer changed too: its last one or two digits no longer go through
a `% 100` that was there only to prove a table index.

### The writer alone

`bench/wp68-decimal.ts`, 11 interleaved rounds under `taskset -c 2` on an
Intel(R) Xeon(R) Processor @ 2.10GHz (4 cores), median ns a value with the
min-max spread. The removed copies, and the shared writer as it was, are the
bench's own transcriptions from `9f95a1da`; `putDecimalI32` and
`putDecimalI64` are the shipped functions, at the commit that adds this
section. Each band is a byte-identical twin's distance from the row's old copy.

```
build/nish bench/wp68-decimal.ts --link build/wp68-decimal --profile speed --allow-panics
taskset -c 2 build/wp68-decimal
```

| Input | Old copy | Shared writer before | Shared writer now | Now against the old copy | Band |
| --- | --- | --- | --- | ---: | ---: |
| `i32`, 1 to 10 digits | `http1PutDecimal` 17.6 (16.74-19.76) | 21.48 (20.8-22.33) | 21.18 (20.09-22.6) | **1.203x, slower** | 2.0% |
| `i32`, 100 to 599 | `http1PutDecimal` 5.09 (4.71-6.43) | 6.33 (5.97-7.31) | 4.93 (4.46-5.94) | 0.967x | 0.1% |
| `i64`, signed, 1 to 19 digits | `pgPutDecimal` 40.14 (38.77-44.68) | 39.79 (38.58-42.42) | 32.48 (31.56-34.68) | 0.809x | 4.2% |
| `i64`, not negative, 1 to 19 digits | `http1ClientPutDecimal` 34.18 (33.55-38.84) | not timed | 27.95 (27.62-31.24) | 0.818x | 0.5% |

The first row is slower than the copy it replaces, by about 3.6 ns a number,
and why is not established. Under callgrind (`--branch-sim=yes`) that input
costs `http1PutDecimal` 118.63 instructions, 11.96 conditional branches and
2.084 simulated mispredicts a value, and `putDecimalI32` 97.26, 17.74 and
1.847: more branches, but fewer instructions and mispredicts. The input draws
each length at random. `http1PutDecimal`'s one caller writes one
`Content-Length` a response, so the gate is that caller's bench.

### The callers

Each caller's bench, against `std/` at `9f95a1da` with the same compiler, on
the same machine and CPU. A positive percentage means the base is slower.

**Postgres** (`bench/pg-decode`, `params`, 12 rounds) is faster:
1.8% on 1 key, 5.6% on 20 and 5.4% on 100, with bands of 0.3% to 0.8%. The
tables are in [its README](../bench/pg-decode/README.md#result-putdecimal-on-nishbytes).

**HTTP/1 server** (`bench/http1-request/run.mjs --base 9f95a1da`, 16 rounds)
does the same work, and no gain is claimed. Instructions an iteration
(`--instructions`) are equal within 0.25% in all 14 cases, while the times
scatter both ways:

| Case | nish ns (spread) | base ns (spread) | base vs nish | Bands, nish / base | nish instr | base instr |
| --- | --- | --- | ---: | --- | ---: | ---: |
| browser | 536.3 (521.3-648.2) | 538.7 (526.7-597.9) | +0.4% | ±0.3% / ±0.2% | 8,188 | 8,184 |
| api | 517.7 (476.4-838.3) | 532.5 (489.4-802.8) | +2.9% | ±0.9% / ±4.1% | 6,833 | 6,830 |
| short | 398.1 (195.0-469.0) | 333.9 (193.7-463.1) | -16.1% | ±2.5% / ±10.9% | 2,994 | 3,001 |
| get | 399.4 (351.8-565.5) | 415.9 (361.5-555.1) | +4.1% | ±4.4% / ±4.2% | 5,241 | 5,240 |
| fields0 | 214.7 (194.6-357.3) | 210.0 (193.9-463.7) | -2.2% | ±0.6% / ±2.3% | 3,013 | 3,020 |
| fields4 | 364.5 (308.9-643.8) | 370.1 (312.4-643.1) | +1.5% | ±0.3% / ±5.6% | 4,562 | 4,565 |
| fields10 | 498.8 (485.6-697.1) | 499.7 (486.5-624.2) | +0.2% | ±1.0% / ±2.3% | 6,966 | 6,963 |
| pipelined | 1023.1 (968.2-1257.6) | 989.0 (953.0-1313.5) | -3.3% | ±2.6% / ±2.4% | 14,521 | 14,522 |
| split | 568.5 (547.5-709.7) | 574.4 (550.7-883.5) | +1.0% | ±1.1% / ±1.4% | 8,530 | 8,522 |
| json1k | 1415.8 (1347.3-2101.9) | 1394.4 (1341.2-1893.1) | -1.5% | ±0.9% / ±0.7% | 19,938 | 19,942 |
| json4k | 4176.2 (3939.7-5228.6) | 4135.5 (4029.6-4635.0) | -1.0% | ±1.8% / ±0.5% | 67,677 | 67,678 |
| json16k | 15841.6 (15183.9-18459.5) | 16647.6 (15098.5-28934.4) | +5.1% | ±3.0% / ±3.7% | 266,602 | 266,610 |
| json40k | 39042.6 (36763.4-44202.8) | 39643.0 (37138.8-42926.7) | +1.5% | ±0.2% / ±3.0% | 664,207 | 664,073 |
| varied | 966.1 (886.5-1256.2) | 901.2 (850.5-1106.9) | -6.7% | ±0.5% / ±2.4% | 11,738 | 11,725 |

Six medians are slower than the base's: `short`, `fields0`, `pipelined`,
`json1k`, `json4k` and `varied`. Four of them were run again, 32 rounds:

| Case | nish ns (spread) | base ns (spread) | base vs nish | Bands, nish / base |
| --- | --- | --- | ---: | --- |
| short | 206.1 (193.0-353.3) | 203.9 (191.3-428.8) | -1.0% | ±0.6% / ±0.2% |
| fields0 | 224.1 (195.2-497.0) | 220.0 (193.2-353.2) | -1.9% | ±2.9% / ±1.7% |
| json1k | 1466.7 (1346.8-2826.2) | 1515.5 (1305.8-2695.0) | +3.3% | ±13.9% / ±6.3% |
| varied | 1066.4 (877.3-1997.4) | 1098.2 (861.5-2068.1) | +3.0% | ±0.4% / ±1.4% |

`varied` turned round, `fields0` and `json1k` stay inside a band, and `short`
fell from 16.1% to 1.0%, still past its bands of 0.6% and 0.2%. The counts show
no more work in it: 2,994 instructions against 3,001, and 21.96 simulated
mispredicts against 24.04. `varied` has 105.3 simulated mispredicts against
96.6. `json4k` is inside its nish band. `pipelined`, 3.3% against bands of 2.6%
and 2.4%, was not run again: 14,521 instructions against 14,522.

**HTTP/1 client.** No bench runs `http1WriteRequestHead`, so its caller's cost
is not measured; the fourth row of the first table is its writer alone.

## 14. Result: S4, the big-endian load

`nish/bytes` `getU32BE` is now the shift form: its top byte is shifted in
instead of multiplied in. No new function was added, and no public API
changed. One inline copy, zlib's, now calls it. Three more were tried and kept
their own load.

It answers the same under Node for a value with bit 31 set, because it ends in
`>>> 0`. `tests/link/wp68_be_load` prints the same twelve values natively and
under Node, and the Node side fails without the `>>> 0`.

The survey (`node bench/wp68-survey.mjs be-load`) goes from 31 sites and 181
lines at `7b5228dc` to 31 sites and 187 lines: zlib's one-line copy is gone,
and `getU32BE` itself, seven lines, now matches the pattern the survey looks
for. That is one copy fewer.

### Why `getU32BE` was slower

§4.2 left this open. In `bench/wp68-be-load.ts`'s loop, LLVM turns each shift
side (`shifts`, `wide`) into one 4-byte load and a `bswap`. Each multiply side
(`bytesA`, `bytesB`) stays four byte loads, the top one shifted by 24, with the
last OR done in 64 bits. That is what the linked binary shows; which LLVM pass
misses it was not traced.

### The Postgres callers

They gain nothing. `getI32BE` is `getU32BE` and a conversion, and
`std/net/postgres.ts` calls it for the array's header words and element
lengths, which the `rows` cases read. In that program the old and the new
build have 50 `bswap`s each, and their instruction counts are within one of
each other.

Intel(R) Xeon(R) Processor @ 2.30GHz (4 cores), `--cpu x86-64`, 12 interleaved
rounds under `taskset -c 2`. `base` is `std/` at `7b5228dc`, built by the same
compiler; `nish` is the commit that adds this section. The band is the median
of a byte-identical copy against `nish`'s, and a change inside it is noise.

```bash
taskset -c 2 node bench/pg-decode/run.mjs --base 7b5228dc --case rows --rounds 12
node bench/pg-decode/run.mjs --base 7b5228dc --case rows --callgrind
```

| case | nish ns/op (spread) | base ns/op (spread) | base vs nish | band |
| --- | --- | --- | --- | --- |
| rows 1 | 171.0 (152.6-258.3) | 174.6 (151.7-232.5) | +2.1% | ±7.7% |
| rows 20 | 964.8 (907.0-1505.2) | 997.6 (917.4-1694.3) | +3.4% | ±7.6% |
| rows 100 | 7328.8 (6104.2-7385.2) | 7334.2 (6734.5-7539.6) | +0.1% | ±0.1% |

Instructions an operation:

| case | nish | base |
| --- | --- | --- |
| rows 1 | 2,900 | 2,900 |
| rows 20 | 21,879 | 21,879 |
| rows 100 | 100,551 | 100,550 |

### The moved caller

The same machine and columns, 30 interleaved rounds under `taskset -c 2`.
`ws` and `h2` run the same code on both sides here, so their rows show what
the binary's layout alone does.

```bash
taskset -c 2 node bench/pg-decode/run.mjs --loads --base 7b5228dc --rounds 30
node bench/pg-decode/run.mjs --loads --base 7b5228dc --callgrind
```

| case | nish ns/op (spread) | base ns/op (spread) | base vs nish | band | instructions, nish / base |
| --- | --- | --- | --- | --- | --- |
| zlib (60 B) | 114.4 (112.7-162.4) | 114.9 (113.2-164.7) | +0.5% | ±0.1% | 1,855 / 1,871 |
| ws (60 B), unchanged | 56.5 (55.2-85.5) | 55.2 (54.1-77.4) | -2.3% | ±0.4% | 1,020 / 1,020 |
| h2 (13 B), unchanged | 7.8 (7.2-13.8) | 7.8 (7.2-13.9) | +0.5% | ±1.4% | 174 / 174 |

`zlib` is not slower, which is what the move needed. No gain is claimed for
it: `ws` moves further than that on layout alone.

### Tried and kept local

The rule for this stage was that a caller slower than its band does not move.
These runs were made on the branch with the named loads calling `getU32BE`, so
`main` reruns them only after making that edit again; `--loads` keeps the `ws`
and `h2` kernels for it.

| Loads moved | Rounds | case | nish ns/op (spread) | base ns/op (spread) | base vs nish | band | instructions, nish / base |
| --- | --- | --- | --- | --- | --- | --- | --- |
| sha1, zlib, ws, h2 | 18 | sha1 (60 B) | 695.7 (650.3-897.3) | 732.0 (625.6-877.8) | +5.2% | ±9.1% | 6,499 / 6,369 |
| | | ws (60 B) | 57.6 (54.8-76.7) | 59.2 (55.0-81.1) | +2.9% | ±2.2% | 1,020 / 1,010 |
| | | h2 (13 B) | 8.3 (6.9-11.6) | 8.4 (7.0-12.0) | +0.8% | ±1.9% | 160 / 160 |
| zlib, ws, h2 | 18 | ws (60 B) | 55.0 (54.4-63.7) | 54.7 (54.0-62.0) | -0.6% | ±0.6% | 1,026 / 1,020 |
| | | h2 (13 B) | 7.3 (7.3-7.9) | 7.2 (7.2-7.8) | -1.3% | ±0.0% | 176 / 174 |
| zlib, ws | 30 | ws (60 B) | 57.5 (55.8-81.0) | 56.7 (54.1-80.5) | -1.4% | ±0.9% | not counted |

`h2` and `ws` were each slower than their band in one run and not in another,
and `ws`'s times are no larger than what layout does to it. The instruction
counts decided it: moving `ws` added work in both builds counted, and moving
`h2` added it in one and saved none in the other. `--profile speed` leaves
`getU32BE` a function of its own there, so the caller pays a call where its own
load is one `bswap`, and Nish has no way to ask for the inlining. SHA-1 ran
2.0% more instructions, because its schedule loop then tests `getU32BE`'s
window once a word.

### What moved, and why its input is public

No load of secret input moved, so no `tests/ct-asm.js` spec changes.

| Load | What it reads |
| --- | --- |
| `std/compress/zlib.ts` `ZlibDecompressor.decompress` | The stream's Adler-32 trailer |

### What kept its own form

| Load | Why |
| --- | --- |
| `std/crypto/sha1.ts` `sha1Compress`, the message schedule | Its input is public: the key a WebSocket client sends in its handshake, then RFC 6455's fixed GUID ([`docs/security/README.md`](security/README.md)). It stays because no `std/crypto` module may link `nish/bytes`' scan kernels (BYTES-2 in [`docs/security/bytes.md`](security/bytes.md)), and it ran more instructions when moved |
| `std/net/http2-frame.ts` `http2FrameU32`, `std/net/websocket.ts` `websocketUnmaskInto` (the mask key) | Public input. Kept for speed; see "Tried and kept local" |
| `std/crypto/aes.ts` `aesLoad32`, `bcrypt.ts` `bcryptSaltWords`, `p256.ts` (8 loads), `chacha20poly1305.ts` `poly1305Le64`, `sha3.ts`, `sha512.ts` | Not S4's to move: they read key material or a hash's message, which may be secret. The last three are also 64-bit loads |
| `std/crypto/sha256.ts` `sha256Compress` (16 loads) | Not S4's to move, for the same reason: HMAC and HKDF hash keys through it. Each word is also written low byte first, because the other order keeps LLVM from making it one load and a byte swap (the comment above the loads) |
| `std/crypto/p256.ts` `p256Word` | Not S4's to move: `p256ShaCompress` calls it on the RFC 6979 nonce's hash input, which holds the private key. It also takes four bytes, not an array and an offset |
| `std/temporal-tzif.ts` `tzifBe32` | Public input, a time zone file. It reads a byte past the end of the file as 0, where `getU32BE` panics, and the module is outside S4's files |
| `std/net/tls.ts` (`ageAdd`) | The ticket's `ticket_age_add`, which a server sends only encrypted; treated as secret |
| `std/net/grpc.ts` (the message prefix), `std/net/dns-message.ts` (the TTL), `std/net/websocket.ts` (the 64-bit length) | They read at `at + 1`, `fixed + 4` and `at + 6`. The guard above each does not prove `getU32BE`'s window at a derived offset, so a move needs a second test whose failing return no input reaches |
| `std/ui/controls.ts` `UiKit.image` | Not a stream load. It packs a pixel's red, green, blue and alpha bytes into `0xAARRGGBB`, which is another byte order: `getU32BE` on the same four bytes gives `0xRRGGBBAA` |
| `std/net/http1-server.ts` | Its buffer is a `readonly u8[]`, and `getU32BE` takes a `u8[]` |
| `std/net/postgres.ts` (4), `std/net/postgres-async.ts` (5) | Inline on purpose, already in the shift form. The rule was to move them only if `bench/pg-decode` accepted it, and it shows nothing to gain |

## 15. Result: S2, the hex atom

`std/atoms/hex.ts` is the first atom: a 256-entry table and two functions.
`hexValue(byte: u8)` reads it directly, and `hexCodeValue(code: i32)` answers
-1 for anything outside a byte first, for callers that hold a `charCodeAt` or a
-1 for "no byte". `std/molecules/` exists with its README and no module yet.
The survey's hex pattern now also finds the decoders it missed; with it, the
tree goes from 24 sites (217 lines) at `7b5228dc` to 8 (67 lines). One of the 8
is the atom's own table. The other seven are the decoders in the table below:
`src/syntax/lexer.ts`, `std/math.ts`, `std/net/tls/codec.ts`,
`std/crypto/pki.ts`, `std/crypto/jwt.ts`, `std/credential.ts` and
`std/json-recover.ts`, the last two added since that base. `jfIsHex`, also in
that table, is a test and not a survey site.

**On the atom:** `std/json.ts`, `std/json-tokenizer.ts`, `std/json-typed.ts`,
`std/regex.ts`, `std/term-pixels.ts`, `std/yaml.ts`, `std/yaml-json.ts`,
`std/net/dns-config.ts`, `std/net/http1-codec.ts` (`http1HexValue` keeps its
name and signature), `std/net/router.ts` and `std/net/url.ts`.
`tests/link/wp68_hex` compares both functions and `http1HexValue` with the old
chain on every byte and on codes outside one. One copy answered differently:
`std/term-pixels.ts`'s took any code for a digit, but its two callers pass
constants holding lower-case hex only, where the answers are the same.

**Not on the atom, with the reason:**

| Copy | Why it stays |
| --- | --- |
| `src/syntax/lexer.ts` `hexValue` | The compiler cannot import the atom yet: the seed does not ship `nish/atoms/hex`, and a relative import gives the file two package identities, so its module dumps two ways. The other seven copies in `src/` now call this one. It can go once a release ships the atom. |
| `std/math.ts` `hexDigit` | The compiler copies `std/math.ts` into its importer, so it may import no atom. |
| `std/net/tls/codec.ts` `tlsHexNibble`, `std/crypto/pki.ts` `pkiHexDigit`, `std/crypto/jwt.ts` `jwtHexValue` | D6: a table lookup's cache line depends on the byte, so code that may see key material keeps its arithmetic. |
| `std/json-format.ts` `jfIsHex` | A yes-or-no test, not a decoder. |
| `std/credential.ts` `hexValue` | Landed after this stage's base. It refuses `A` to `F`, so the atom would accept text it refuses. |
| `std/json-recover.ts` `hexOf` | Landed after this stage's base. It answers as `hexCodeValue` does and could call it; moving it changes that module's IR, so it is left to a later change. |

**The tiers.** `biome.json` refuses an import that breaks §3's rule, in the
`nish/` and the relative spelling. The `tiers` section of `tests/run.js` lints
`tests/fixtures/tiers/` with the repository's own `biome.json` and expects an
error on each line marked `// refused` and on no other. `docs/reference/` gets
no page or route for an atom or a molecule: `scripts/gen-reference.mjs`, which
the lint job runs with `--check`, refuses to write one.

### The decoder alone

`bench/wp68-hex.ts`, 9 interleaved rounds of 20 passes over 4 MiB, under
`taskset -c 2` on an Intel(R) Xeon(R) Processor @ 2.10GHz (4 cores), median ns a
digit with the min-max spread. "Chain" is the copy most files had, "lower"
`std/math.ts`'s and "mask" `src/driver/manifest.ts`'s, all three the bench's own
transcriptions; "atom" is the shipped `hexValue`, and `hexCodeValue` in the last
row, at the commit that adds this section. The band is a byte-identical twin's
distance from the chain.

```
build/nish bench/wp68-hex.ts --link build/wp68-hex --profile speed --allow-panics
taskset -c 2 build/wp68-hex
```

| Input | Chain | Lower | Mask | Atom | Atom against the chain | Band |
| --- | --- | --- | --- | --- | ---: | ---: |
| mixed bytes | 6.438 (6.367-7.874) | 4.109 (3.904-5.394) | 7.393 (7.141-9.419) | 0.737 (0.688-1.257) | 0.114x | 0.5% |
| random hex | 6.385 (5.113-6.713) | 5.63 (4.696-6.529) | 6.405 (5.042-7.252) | 1.218 (0.718-1.365) | 0.191x | 2.9% |
| digits only | 1.053 (0.826-1.291) | 1.435 (1.255-1.869) | 1.467 (1.355-1.656) | 0.875 (0.681-1.19) | 0.831x | 2.9% |
| mixed `i32` codes | 7.868 (6.871-8.41) | 5.054 (4.51-5.595) | 9.391 (7.871-9.605) | 3.577 (2.828-3.658) | 0.455x | 9.1% |

The first, second and last inputs draw each class at random, the worst case for
a copy that branches on it, so those ratios are maxima. On digits only, every
branch goes one way. Under callgrind (`--branch-sim=yes`, a scratch loop over
the same two functions) that input costs the chain 15.0 instructions and 3.0
conditional branches a digit and the atom 12.0 and 2.0. The atom sign-extends
the table's byte, so 255 becomes -1 without a compare.

### The callers

Each caller's bench against `std/` at `7b5228dc`, on the same machine and CPU.
A negative percentage means this commit is faster.

**HTTP/1 parse** (`bench/http1-parse/run.mjs --base <nish at 7b5228dc>`),
median ns a head. The chunked POST and the escaped GET are new, so that the
chunk-size and percent-escape decoders are timed. The base compiler builds the
same program against its own `std/`. The machine's clock moved by up to a factor
of two between rounds, so three runs were kept, and the table gives in full the
one whose twins agree best on every head (`--rounds 4`, which the script raises
to 8):

| Head | Base ns (spread) | New ns (spread) | New vs base | Bands, base / new | Base instr | New instr |
| --- | --- | --- | ---: | --- | ---: | ---: |
| loadgen GET | 473.1 (272.0-483.2) | 459.3 (255.2-470.2) | -2.9% | 0.0% / 1.6% | 4,008 | 3,991 |
| loadgen POST | 575.2 (377.0-665.4) | 573.8 (338.4-599.7) | -0.2% | 0.0% / 0.1% | 5,008 | 4,984 |
| browser GET | 1121.3 (1101.1-1275.1) | 1122.8 (984.6-1136.9) | +0.1% | 0.4% / 0.4% | 9,736 | 9,681 |
| chunked POST | 1339.6 (1313.1-1540.6) | 1328.0 (1321.3-1341.1) | -0.9% | 0.0% / 0.6% | 10,367 | 10,296 |
| escaped GET | 824.1 (802.6-838.0) | 622.3 (616.2-640.6) | **-24.5%** | 0.3% / 0.1% | 5,772 | 4,607 |

The other two, 16 rounds each, new against base with the base's and the new
side's bands:

| Head | Second run | Third run |
| --- | --- | --- |
| loadgen GET | +16.6% (8.5% / 14.9%) | -9.0% (3.9% / 4.4%) |
| loadgen POST | -13.3% (24.8% / 10.3%) | -6.7% (0.0% / 9.5%) |
| browser GET | +8.7% (7.3% / 1.5%) | -0.5% (1.3% / 0.9%) |
| chunked POST | -1.1% (0.0% / 0.7%) | +39.4% (8.8% / 20.4%) |
| escaped GET | -26.6% (0.0% / 1.0%) | -45.3% (7.5% / 15.3%) |

Three cells there are slower than their bands: the loadgen GET and the browser
GET in the second run and the chunked POST in the third. None repeats in another
run, and callgrind counts fewer instructions and no more conditional branches on
the new side of all three heads. Its simulated mispredicts move from 26.7 to 29.0,
37.0 to 43.0 and 65.0 to 61.0 a head, on heads whose decoder is called only by
the chunked POST. So added work does not account for the three cells. Only the
escaped GET is faster in all three runs past its bands, and it is the only gain
claimed.

The escaped GET's gain needs two changes, and no switch separates them.
`urlDecodeRun` in `std/net/url.ts` chose its next index from whether the escape
decoded, which compiled to a step that waits for the digit's value; with the
table alone, that wait covers a memory load. The step is now taken in the
escape's own branch, and does not depend on the value. Together they take
callgrind's simulated mispredicts from 106.5 a head to 45.8.

**JSON tokenizer** (`bench/json-tokenizer/measure.mjs --before <nish at
7b5228dc>`, 16 rounds, a 242-byte body) is unchanged: median 738 ns a body
(least 683) against 739 (least 676), with twins 3.3% and 0.9% away. Callgrind
counts 10,848 instructions a body against 10,994.

**The rest have an instruction count and no timing.** `bench/run.mjs
--instructions` runs a program over each but `std/term-pixels.ts`, which no
counted program reaches. Instructions a run, base and new compiler in one
container:

| Row | Base | New |
| --- | ---: | ---: |
| `std-json-equal` | 164,336,407 | 164,255,715 |
| `std-json-lines` | 146,896,669 | 146,686,703 |
| `std-json-typed` | 151,011,104 | 150,923,089 |
| `std-yaml-parse` | 148,944,773 | 148,844,924 |
| `std-yaml-json` | 168,771,957 | 168,765,310 |
| `std-yaml-json-load` | 264,135,618 | 264,021,730 |
| `std-net-dns-config` | 210,435,610 | 210,020,598 |
| `std-regex` | 329,439,494 | 329,439,374 |
| `std-router` | 148,408,977 | 148,321,465 |
| `std-http1` | 112,974,458 | 112,974,432 |

**For the next atom.** An array element passed straight as an argument
(`hexValue(b[i])`) counts as a write through `b` in
`src/analysis/attributes.ts`, so the function loses `readonly` on that buffer.
`std/net/url.ts`, `std/net/router.ts` and `std/net/dns-config.ts` pass
`toI32(b[i])` to `hexCodeValue` instead, which costs them no more instructions.

**Sizes.** `build/nish` goes from 7,881,408 to 7,881,968 bytes, and
`bench/web-frameworks/nish/http-server` at `--profile speed` goes from
806,488 to 806,504.


## 16. Result: S8, the byte-buffer grow

The grow is an atom and a molecule. `std/atoms/grow.ts` answers a size, by one
of two policies: `growDoubled(have, need, first)` doubles from a first size
until it is enough, and `growToFit(have, need)` is twice `have`, or `need` where
that is larger. `std/molecules/grow.ts` holds `growBytes`, which allocates the
new buffer and moves the bytes still wanted to its front. The survey's `grow`
pattern goes from 11 sites (239 lines) at `118895ce6` to 9 (197 lines); all but
two (`handlerGrown` and `serveGrown`, now gone) are rows of the two lists below.

**On the shared grow, with the policy each one had:**

| Buffer | Size | First size | Cap |
| --- | --- | ---: | --- |
| `http1Reserve`, `http1HeadGrow` (`std/net/http1-codec.ts`) | `growDoubled` | 1,024 and 256 | 2^30 bytes, then a 413 |
| `http1ClientReserve`, `http1ClientKeep` (`std/net/http1-client-codec.ts`) | `growDoubled` | 1,024 and 256 | 2^30 bytes, then refused |
| `HttpRequest`'s head, spans and body (`std/net/handler.ts`) | `growDoubled` | 64 | none of its own |
| a request's body, `ServeExchange.pending` (`std/net/serve.ts`) | `growDoubled` | 64 | none of its own |
| `websocketReserve`, `websocketMessageRoom` (`std/net/websocket.ts`) | `growToFit` | what is asked for | none of its own |

`growToFit` is the named variant that decision D4 asks for: see "The policy" below.
`tests/link/wp68_grow` compares each old size rule with the shared one on 4,465
pairs of a length and a need, and holds the bytes a grown buffer keeps.
`tests/link/wp68_grow_net` grows each moved module's buffers through its public
API; it passes on the old copies too.

**Not on it, with the reason:**

| Copy | Why it stays |
| --- | --- |
| `quicPacketGrow` (`std/net/quic-packet.ts`), `quicFrameGrow` (`std/net/quic-frame.ts`) | They append zeros with `push` and choose no size. The buffer is the caller's own array, which a grow into a new one would leave behind. |
| `quicStreamFillReserve`, `quicStreamGrowFree` (`std/net/quic-stream.ts`) | They grow lists of buffers (`u8[][]`), not bytes. |
| `http1SpanSet` (`std/net/http1-codec.ts`) | It grows an `i32[]`, to `2 * at + 4`. |
| `http1Grown` (`std/net/http1-codec.ts`) | A wrapper over the shared two, local so that `http1HeadGrow` is not inlined into the parser's `next`. See "The server's parser" below. |
| `entriesThatGrow` (`src/analysis/ranges.ts`) | Not a buffer: an analysis whose name matches the pattern. |

All measurements here are on an Intel(R) Xeon(R) Processor @ 2.10GHz (4 cores),
under `taskset -c 2` where the command says so, with `118895ce6` as the base.

### The policy

`bench/wp68-grow-policy.ts`, 9 interleaved rounds, each load with the needs one
kind of caller has. Times are the least of the rounds; `doubled` is timed twice
and the twin is the band. "Exact" allocates what is asked for.

```
node bench/wp68-run.mjs --compiler build/nish --runs 2 grow-policy
```

| Load | Doubled, µs | Twin | To fit | Exact | Peak bytes: doubled / to fit / exact |
| --- | ---: | ---: | ---: | ---: | --- |
| 300,000 bytes, 1,000 at a time | 5185.6 | 0.999x | 0.927x | 83.7x | 524,288 / 512,000 / 300,000 |
| 262,000 bytes, 1,460 at a time | 690.5 | 0.996x | 1.394x | 215x | 262,144 / 373,760 / 262,000 |
| 100,000 bytes, 3,000 at a time | 310.5 | 1.002x | 1.491x | 23.4x | 131,072 / 192,000 / 100,000 |
| 8,000 bytes, 200 at a time | 21.90 | 0.993x | 1.165x | 6.78x | 8,192 / 12,800 / 8,000 |
| 300,000 bytes at once | 401.7 | 0.986x | 0.568x | 0.568x | 524,288 / 300,000 / 300,000 |
| 100,000 bytes at once, from 256 | 102.5 | 1.000x | 0.774x | 0.772x | 131,072 / 100,000 / 100,000 |

Neither wins on every load. Doubling is faster and peaks lower on three of the
four loads that arrive in parts; a websocket frame states its length up front,
and there `growToFit` does. So doubling is the shared policy, the websocket
decoder keeps its own under a name, and exact sizing is out: an arena keeps
every array outgrown, and on the first load it allocates 45,150,000 bytes to
doubling's 1,047,552.

The last two rows also price a change this stage did not make. `handler.ts` and
`serve.ts` ask for a whole body at once and still double from 64, as before.

### The callers, and each one's peak

`bench/wp68-grow.ts` drives every module that grows a byte buffer through its
public API. The base compiler builds the same source against its own `std/`.
Two runs of 9 rounds, median µs with the first run's spread:

```
taskset -c 2 node bench/wp68-grow.mjs --base <nish at 118895ce6> --rounds 9
```

| Case | Base | New | New vs base (bands base / new) | Second run |
| --- | --- | --- | --- | --- |
| `http1_head` | 6128.6 (4807.0-6395.0) | 6075.7 (4900.2-6327.3) | -0.9% (1.1% / 1.8%) | +0.3% (0.3% / 0.1%) |
| `http1_input` | 5998.6 (4729.8-6287.2) | 5961.2 (4750.5-6152.0) | -0.6% (0.6% / 2.2%) | +0.8% (0.6% / 0.9%) |
| `client_response` | 15997.8 (12809.9-16983.8) | 16085.3 (13128.6-16759.0) | +0.5% (0.6% / 2.8%) | **+1.1%** (0.8% / 0.7%) |
| `websocket_whole` | 18159.3 (14225.6-19158.7) | 18075.4 (14223.7-18385.5) | -0.5% (2.3% / 0.5%) | -0.2% (0.0% / 2.3%) |
| `websocket_parts` | 18602.7 (14679.9-19021.5) | 18754.4 (14665.1-19124.6) | +0.8% (1.8% / 0.2%) | -0.0% (0.7% / 0.2%) |
| `quic_datagram` (not moved) | 182.2 (142.9-211.5) | 182.6 (145.1-205.7) | +0.3% (0.9% / 0.7%) | +0.2% (2.7% / 0.5%) |
| `handler_body` | 4326.9 (4004.4-5114.4) | 4284.7 (4056.6-4592.1) | -1.0% (0.2% / 3.9%) | -2.5% (1.9% / 0.3%) |
| `serve_body` | 2502.0 (2245.1-2814.8) | 2485.1 (2287.9-2591.1) | -0.7% (1.6% / 3.2%) | -4.0% (1.6% / 0.1%) |

No gain is claimed: a run with the same source on both sides moved `serve_body`
by 3.2% and `handler_body` by 6.0%.

`client_response` is past its bands in the second run only, so it was measured
alone. In 11 more interleaved rounds the new build's median is +5.9% and that of
a second copy of the base binary is +7.8%: the machine moves more than the
change does. Counts do not move with the machine, and under `valgrind
--tool=callgrind --cache-sim=yes --branch-sim=yes` none of them rises:

| A response | Base | New |
| --- | ---: | ---: |
| instructions | 2,560,224 | 2,559,713 |
| first-level data misses | 40,795 | 40,786 |
| last-level misses | 5.1 | 5.1 |
| branches mispredicted | 1,539 | 1,459 |

The script fails when a peak rises, and none does. Bytes each buffer ends at,
the same before and after:

| Buffer | Case | Before | After |
| --- | --- | ---: | ---: |
| the request parser's input | `http1_head` | 2,048 | 2,048 |
| the request parser's head | `http1_head` | 8,192 | 8,192 |
| the request parser's input | `http1_input` | 8,192 | 8,192 |
| the request parser's head | `http1_input` | 8,192 | 8,192 |
| the response parser's input | `client_response` | 524,288 | 524,288 |
| the response parser's head | `client_response` | 8,192 | 8,192 |
| the decoder's input | `websocket_whole` | 131,072 | 131,072 |
| the decoder's message | `websocket_whole` | 100,000 | 100,000 |
| the decoder's input | `websocket_parts` | 8,192 | 8,192 |
| the decoder's message | `websocket_parts` | 192,000 | 192,000 |
| the datagram (not moved) | `quic_datagram` | 1,200 | 1,200 |
| a handled request's body | `handler_body` | 524,288 | 524,288 |
| a handled request's head | `handler_body` | 64 | 64 |
| a served request's body | `serve_body` | 524,288 | 524,288 |
| a served request's head | `serve_body` | 256 | 256 |

`ServeExchange.pending` has no row: it is private to its module, so its peak
was not measured on either side. What is shown is that its size rule answers
what `serveGrown` did, on the pairs `tests/link/wp68_grow` compares.

### The server's parser

`http1Reserve` is reached by every request, so its callers have benches of
their own. Instructions a request, `node bench/http1-request/run.mjs
--instructions --base 118895ce6`, and median ns with `--rounds 11`, which the
script raises to 16:

| Case | Base instr | New instr | Base ns | New ns |
| --- | ---: | ---: | ---: | ---: |
| `browser` | 8,158 | 8,045 | 482.5 | 466.3 |
| `api` | 6,810 | 6,730 | 434.4 | 437.9 |
| `short` | 2,971 | 2,928 | 171.7 | 167.7 |
| `get` | 5,214 | 5,145 | 312.4 | 315.4 |
| `fields0` | 2,990 | 2,947 | 173.0 | 167.0 |
| `fields4` | 4,535 | 4,483 | 276.8 | 271.1 |
| `fields10` | 6,933 | 6,867 | 429.5 | 427.7 |
| `pipelined` | 7,219 | 7,129 | 882.0 | 870.0 |
| `split` | 8,494 | 8,377 | 504.3 | 484.6 |
| `json1k` | 17,385 | 17,340 | 959.6 | 941.6 |
| `json4k` | 58,090 | 58,045 | 2920.0 | 2868.1 |
| `json16k` | 227,826 | 227,782 | 11049.8 | 10724.1 |
| `json40k` | 567,704 | 567,660 | 28171.7 | 27373.9 |
| `varied` | 3,857 | 3,812 | 739.1 | 725.8 |

No case runs more instructions, and all but `api` and `get` are faster. Those two
are slower on the clock, by 0.8% and 1.0%, and a rerun of `get` alone gave 310.3
to 315.9 ns, 1.8%, past its bands of 1.1% and 0.5%. Callgrind (the flags above)
finds nothing in the work itself, a request:

| A request | `get`, base | `get`, new | `api`, base | `api`, new |
| --- | ---: | ---: | ---: | ---: |
| instructions | 5,237.5 | 5,165.0 | 6,832.5 | 6,749.0 |
| cache misses, both levels, data and code | 0 | 0 | 0 | 0 |
| conditional branches mispredicted | 33.0 | 28.5 | 40.0 | 35.0 |

What is left is where the code lands. The same IR from both sides was linked
again with three alignments (`-Wl,-mllvm,` and the flag) and timed interleaved,
21 rounds, median ns:

| Layout | `get`, base | `get`, new | | `api`, base | `api`, new | |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| as shipped | 316.3 | 321.4 | +1.6% | 433.4 | 436.6 | +0.7% |
| `-align-all-functions=5` | 331.9 | 313.1 | -5.7% | 436.2 | 443.9 | +1.8% |
| `-align-all-functions=6` | 323.5 | 305.9 | -5.5% | 449.3 | 436.3 | -2.9% |
| `-align-all-nofallthru-blocks=5` | 308.5 | 305.0 | -1.1% | 442.4 | 427.6 | -3.4% |

Moving the code and changing nothing else reverses `get` in all three layouts
and `api` in two, so the slowdown is where this one link puts the code and not a
cost of the grow. (These counts differ from the table's by the `nish:simd`
dispatch, which `--instructions` pins to the baseline.)

`bench/http1-parse/run.mjs --base <nish at 118895ce6> --rounds 8`, median ns a
head:

| Head | Base ns (spread) | New ns (spread) | New vs base | Bands, base / new |
| --- | --- | --- | ---: | --- |
| loadgen GET | 229.6 (210.5-241.1) | 222.6 (216.1-226.1) | -3.0% | 1.6% / 0.4% |
| loadgen POST | 291.3 (231.1-327.1) | 286.5 (225.3-295.4) | -1.6% | 0.6% / 0.6% |
| browser GET | 626.0 (590.7-631.7) | 611.5 (594.2-740.4) | -2.3% | 3.2% / 0.5% |
| chunked POST | 610.0 (480.7-622.9) | 604.5 (587.1-611.9) | -0.9% | 1.4% / 0.4% |
| escaped GET | 255.1 (247.5-261.9) | 247.5 (193.3-290.7) | -3.0% | 3.1% / 10.2% |

`bench/http1-conn/run.mjs --shape hot,cold,idle --base 118895ce6 --rounds 15
--rss 5`, median ns a request:

| Shape | Base | Base twin | New | New vs base |
| --- | --- | ---: | --- | ---: |
| hot | 273.4 (265.8-276.9) | 272.7 | 269.4 (211.4-271.8) | -1.5% |
| cold | 410.1 (386.3-463.8) | 410.3 | 400.1 (372.9-468.9) | -2.4% |
| idle | 396.4 (333.3-413.9) | 399.6 | 398.6 (322.6-401.9) | +0.5%, inside the twin's 0.8% |

Its peak resident bytes a connection move by at most one byte (149,339 to
149,340 on the largest, 1,098 on the smallest).

`http1Grown` keeps the parser as cheap as it was. Called directly, the shared
pair is small enough that `http1HeadGrow` is inlined into `next`, which
then spills registers on every line of a head. `std-http1`'s program counts,
under callgrind:

| Form | Instructions | Against the base |
| --- | ---: | ---: |
| the copies, at `118895ce6` | 112,039,017 | |
| the shared pair, called directly | 113,092,393 | +0.94% |
| the pair as one function in the molecule | 112,657,702 | +0.55% |
| `http1Grown`, without its branch for an empty buffer | 113,060,393 | +0.91% |
| `http1Grown`, as shipped | 111,665,595 | -0.33% |

### Instruction counts and sizes

`node bench/run.mjs --instructions --only
std-http1,std-net-static,pg-carrier,std-release,self-compile`, both compilers in
one container:

| Row | Base | New |
| --- | ---: | ---: |
| `std-http1` | 112,974,825 | 112,625,379 |
| `std-net-static` | 14,335,505 | 14,338,493 |
| `pg-carrier` | 79,039,739 | 79,039,690 |
| `std-release` | 176,388,022 | 176,387,996 |
| `self-compile` | 12,517,242,203 | 12,514,453,163 |

`std-net-static` is up 0.02%, under the check's 0.1% tolerance. No row was
raised.

**Sizes.** `build/nish` goes from 9,452,976 to 9,452,992 bytes, and
`bench/web-frameworks/nish/http-server` at `--profile speed` goes from 824,072
to 821,816.

## 17. Result: S5, the JSON escape molecule

`std/molecules/json-escape.ts` is the molecule. `putJsonBytes` writes a
window of bytes as a quoted JSON string: through `skipJsonPlain` and
`tryCopyBytes` from 16 bytes, and through a byte loop below that.
`putJsonEscape` writes one escape. The survey's json-escape pattern goes from 8
sites and 228 lines to 7 and 157. It does not match the molecule's escape table,
`shortEscape` (21 lines), so 8 and 178 is the honest count. No gain is claimed, and
neither of the two changes §11 left open for measurement is made.

**On the molecule:** `jsonWriterPutBytes`, now a call to `putJsonBytes`, and
`jsonPutStringWalk`, which calls `putJsonEscape`, both in `std/json.ts`.
`tests/link/wp68_json_escape` compares the molecule with the old loop, written
out in the test, for every byte value and on both sides of the 16-byte switch,
with a buffer that is too small by each number of bytes that matters.

**Not on the molecule, with the reason:**

| Copy | Why it stays |
| --- | --- |
| `std/json.ts` `putPlain` and `putEscaped`, the loop over a `string` | Every form tried of moving it makes some row of `bench/json-writer` slower ("The loop over a `string`, moved", below). It keeps its own `jsonShortEscape`, `jsonHexByte` and `jsonIsPlainByte` (`shortEscape`, `lowerHexDigit` and `isPlainByte` in the molecule): imported, they are inlined only at link time. With one escape in 16 bytes, a string was then written 5 to 9% slower without the first and the last, and 1.6 to 1.9% slower at 1024 bytes without `jsonHexByte`. |
| `std/json.ts` `jsonPutStringWalk`, the loop around the escape | Its source is a `readonly u8[]`, which `putJsonBytes` cannot take while `skipJsonPlain` in `std/bytes.ts` asks for a `u8[]`. The compiler replaces its one call natively, so only Node and `--emit-ts` run it. |
| `std/json.ts` `jsonSpanEnd` (`spanEnd` in the molecule) | Range arithmetic, not an escape: `std/text.ts` has it too, as `textSpanEnd`, and its one home would be `std/bytes.ts`, which this stage does not change. |
| `std/failure.ts` `jsonQuote` | It may import no molecule: the modules that report a failure would all reach one. |
| `std/json-tokenizer.ts` `jsonTokShortEscape` | The other direction: from an escape's letter to its byte. |
| `src/support/ice.ts` | It writes while the compiler is failing, and passing its message to a function would make the message escape to the heap. |
| `src/support/strings.ts` `jsonQuote` | `src/` cannot import the molecule until a release ships it, and a relative import gives the file two package identities (§15). |

One copy is left inside the molecule. The byte loop of `putJsonBytes` has
`putJsonEscape`'s body written out, because a call there makes a window of 15
bytes 5 to 12% slower.

The molecule is the first module that `nish/json` reaches through a `../`
import, and Node does not add the `.ts`. `runtime/nish.mjs` now does, for a
`../` import made by a file in `std/` and for no other.

### The escape alone

`bench/wp68-json-escape.ts`, 12 interleaved runs, under `taskset -c 2` on an
Intel(R) Xeon(R) Processor @ 2.10GHz (4 cores). All its sides are the bench's own
transcriptions. Each cell is the median of a side's ratio to the byte loop, with
the min-max spread; below 1 is faster. "Runs" is
`putJsonRuns` rewritten in the byte loop's shape, with `copyBytes` and the escape
written out, so it is not the shipped path itself. "Density" is runs that turn to
single bytes after a short run, and the byte loop itself below 16 bytes, "words"
tests four bytes at a time, and the twin is the byte loop again. The candidates
are timed here and not in `bench/json-writer`, because that bench times the
shipped writer as two compilers build it, and here every side quotes the same
text in one program.

```
node bench/wp68-run.mjs --compiler build/seed/bin/nish --runs 12 json-escape
```

| Input | Twin | Runs | Density | Words |
| --- | --- | --- | --- | --- |
| 8 bytes, 1 in 256 | 1.01 (0.93-1.07) | 1.12 (1.07-1.14) | 0.95 (0.92-0.98) | 0.68 (0.64-0.70) |
| 13 bytes, 1 in 256 | 0.99 (0.97-1.03) | 0.95 (0.92-0.99) | 0.93 (0.90-0.98) | 0.69 (0.66-0.72) |
| 16 bytes, 1 in 256 | 1.00 (0.95-1.05) | 0.56 (0.54-0.59) | 0.59 (0.57-0.65) | 0.61 (0.58-0.64) |
| 16 bytes, 1 in 16 | 1.02 (0.99-1.05) | 1.29 (1.25-1.31) | 1.35 (1.28-1.37) | 1.29 (1.23-1.32) |
| 32 bytes, 1 in 256 | 0.99 (0.93-1.07) | 0.40 (0.38-0.44) | 0.44 (0.40-0.46) | 0.48 (0.46-0.51) |
| 64 bytes, 1 in 256 | 0.99 (0.93-1.01) | 0.35 (0.32-0.39) | 0.36 (0.33-0.39) | 0.55 (0.49-0.57) |
| 64 bytes, 1 in 16 | 0.99 (0.94-1.04) | 1.08 (1.02-1.12) | 1.32 (1.24-1.36) | 1.29 (1.23-1.35) |
| 100 bytes, 1 in 256 | 1.00 (0.94-1.06) | 0.32 (0.30-0.33) | 0.33 (0.32-0.35) | 0.62 (0.58-0.63) |
| 1024 bytes, 1 in 256 | 0.97 (0.92-0.99) | 0.26 (0.23-0.27) | 0.26 (0.23-0.26) | 0.59 (0.54-0.61) |
| 1024 bytes, 1 in 16 | 1.00 (0.98-1.08) | 1.02 (0.99-1.08) | 1.34 (1.31-1.43) | 1.40 (1.34-1.51) |
| empty | 0.95 (0.93-0.97) | 1.11 (1.04-1.14) | 0.98 (0.97-1.01) | 0.91 (0.85-0.92) |

**The density switch is not made.** On text with one escape in 16, where it
should help, it is slower than plain runs at 16, 64 and 1024 bytes, by the
medians. On text with one in 256 it is level with them or slower from 16 bytes.
The length alone decides, as before. It decides at 16 because "runs" are slower
than the byte loop at 8 bytes, within 5% of it at 13, and 1.8x faster at 16 where
escapes are rare. Where one byte in 16 is escaped they are slower at 16 and 64
bytes. Words are faster than the byte loop at 8 and 13 bytes; no stage has
measured that in the writer.

**Runs over a `string` are not made either.** The same table for a `string`,
against `putEscaped`'s loop. These sides leave out `putPlain`, which the shipped
writer tries first, and the writer itself, and no density switch was tried over a
`string`:

| Input | Twin | Runs |
| --- | --- | --- |
| 8 bytes, 1 in 256 | 0.99 (0.90-1.03) | 1.02 (0.93-1.10) |
| 13 bytes, 1 in 256 | 1.03 (0.89-1.13) | 1.16 (0.99-1.20) |
| 16 bytes, 1 in 256 | 1.10 (0.93-1.20) | 1.08 (1.03-1.18) |
| 16 bytes, 1 in 16 | 0.98 (0.91-1.05) | 1.11 (0.97-1.15) |
| 32 bytes, 1 in 256 | 1.02 (0.96-1.17) | 1.03 (0.90-1.08) |
| 64 bytes, 1 in 256 | 1.24 (1.06-1.31) | 1.55 (1.22-1.67) |
| 64 bytes, 1 in 16 | 0.99 (0.94-1.03) | 1.10 (1.08-1.12) |
| 100 bytes, 1 in 256 | 0.99 (0.65-1.23) | 1.45 (0.84-1.69) |
| 1024 bytes, 1 in 256 | 0.97 (0.96-0.99) | 1.29 (1.24-1.32) |
| 1024 bytes, 1 in 16 | 0.96 (0.85-0.99) | 1.16 (1.01-1.18) |
| empty | 1.07 (1.02-1.12) | 0.98 (0.93-1.01) |

They are faster than the byte loop on no row past its twin's band, and slower at
64 and 1024 bytes at both densities. An earlier 12 runs of the same sides read
0.76 at 32 bytes and 0.74 on the empty string, which these do not repeat.

### The callers

`bench/json-writer`, 21 rounds (`--rounds 20`, rounded up to a multiple of its
three binaries), on the same processor, against `118895ce6`. Each cell is the
minimum and the median in ns, so a `+` is slower than the base; the band is the
base against its own copy. The spread is not in the table: the command also prints
each row's maximum.

```
taskset -c 2 node bench/json-writer/run.mjs --compiler build/nish --base <nish built at 118895ce6> --rounds 20
```

| Input | Base | New | New vs base | Band |
| --- | --- | --- | --- | --- |
| minified | 26.5 / 33.9 | 26.5 / 33.8 | 0.0% / -0.3% | 0.0% / 0.0% |
| pretty | 39.0 / 49.8 | 39.0 / 49.8 | 0.0% / 0.0% | 0.2% / 0.2% |
| f64 | 271.4 / 345.6 | 271.4 / 345.8 | 0.0% / +0.1% | 0.0% / 1.2% |
| string 8, 1 in 256 | 7.3 / 9.4 | 7.4 / 9.4 | +1.4% / 0.0% | 0.1% / 0.4% |
| string 8, 1 in 16 | 10.2 / 13.0 | 10.1 / 13.0 | -1.0% / 0.0% | 0.1% / 0.5% |
| string 15, 1 in 256 | 9.6 / 12.3 | 9.6 / 12.3 | 0.0% / 0.0% | 0.0% / 0.1% |
| string 15, 1 in 16 | 16.1 / 20.5 | 16.1 / 20.5 | 0.0% / 0.0% | 0.7% / 0.3% |
| string 16, 1 in 256 | 9.6 / 12.3 | 9.7 / 12.3 | +1.0% / 0.0% | 0.2% / 0.1% |
| string 16, 1 in 16 | 15.3 / 19.4 | 15.2 / 19.3 | -0.7% / -0.5% | 0.1% / 0.6% |
| string 64, 1 in 256 | 25.2 / 32.2 | 25.0 / 32.1 | -0.8% / -0.3% | 0.1% / 0.7% |
| string 64, 1 in 16 | 97.3 / 123.4 | 97.0 / 122.5 | -0.3% / -0.7% | 0.6% / 0.2% |
| string 1024, 1 in 256 | 398.7 / 509.3 | 398.2 / 509.0 | -0.1% / -0.1% | 0.1% / 0.0% |
| string 1024, 1 in 16 | 1396.3 / 1428.3 | 1398.7 / 1411.4 | +0.2% / -1.2% | 0.1% / 0.4% |
| bytes 8, 1 in 256 | 11.1 / 14.0 | 10.9 / 13.8 | -1.8% / -1.4% | 0.8% / 2.5% |
| bytes 8, 1 in 16 | 11.5 / 14.8 | 11.0 / 14.3 | -4.3% / -3.4% | 0.9% / 0.3% |
| bytes 15, 1 in 256 | 16.7 / 21.8 | 16.1 / 20.6 | -3.6% / -5.5% | 0.4% / 0.4% |
| bytes 15, 1 in 16 | 17.1 / 21.9 | 16.4 / 21.0 | -4.1% / -4.1% | 1.7% / 0.5% |
| bytes 16, 1 in 256 | 10.3 / 13.1 | 10.0 / 12.8 | -2.9% / -2.3% | 0.3% / 0.2% |
| bytes 16, 1 in 16 | 17.4 / 22.2 | 16.9 / 21.8 | -2.9% / -1.8% | 2.2% / 0.3% |
| bytes 64, 1 in 256 | 13.7 / 17.5 | 13.4 / 17.3 | -2.2% / -1.1% | 0.4% / 0.8% |
| bytes 64, 1 in 16 | 93.1 / 119.9 | 92.7 / 119.1 | -0.4% / -0.7% | 1.6% / 0.5% |
| bytes 1024, 1 in 256 | 104.9 / 134.6 | 102.6 / 132.1 | -2.2% / -1.9% | 0.0% / 0.1% |
| bytes 1024, 1 in 16 | 1155.3 / 1472.7 | 1107.9 / 1413.0 | -4.1% / -4.1% | 0.6% / 0.1% |

No row's median is slower outside its band. Three `string` minima are past
theirs, with medians level or faster: 8 bytes and 16 bytes at 1 in 256, up by
0.1 ns, the last digit printed, and 1024 bytes at 1 in 16, up from 1396.3 to
1398.7 ns (+0.2% against a band of 0.1%). The byte windows read 0.4 to 5.5%
faster; this stage does not claim that, because it came with the code's
layout and not with a change to the work.

### The loop over a `string`, moved

`jsonWriterPutString` keeps its own escape loop in `std/json.ts`. §6 rule 2 stops
a stage at a slower caller unless the owner records an exception, and the owner
[recorded this one on 2027-01-01](https://github.com/amritk/nish/issues/1965#issuecomment-8271801596).
Five forms of moving the loop were built, and each makes a row slower past its
band:

- **A**: the whole writer in the molecule, behind one call.
- **B**: `putPlain` and `putEscaped` in the molecule, and `jsonWriterPutString`
  makes the two calls.
- **B2**: B, returning as soon as `putPlain` has written the string.
- **B3**: B2, with the writer's buffer and cursor each read once.
- **C**: `putEscaped` alone in the molecule, and `putPlain` still in `std/json.ts`.

`bench/json-writer` against `118895ce6`, under `taskset -c 2` on the same
processor: 21 rounds for A and each run of B, and 12 rounds of the `string` modes
alone for B2, B3 and C, whose `bytes` rows were not timed. Each cell is the change
of the minimum and of the median in percent, so `+` is slower, then the base
against its own copy in brackets. Bold marks a median slower past its band.

| Input | A | B, first run | B, second run | B2 | B3 | C |
| --- | --- | --- | --- | --- | --- | --- |
| minified | -3.6 / -0.8 (1.0 / 0.5) | -5.0 / -3.0 (0.9 / 0.4) | -3.8 / -2.6 (0.0 / 0.1) | n/a | n/a | n/a |
| pretty | -5.7 / -0.8 (0.3 / 0.4) | -1.3 / -1.6 (1.4 / 0.4) | +0.3 / -1.7 (0.7 / 0.0) | n/a | n/a | n/a |
| f64 | +1.9 / -0.4 (2.5 / 0.3) | -0.7 / -0.1 (3.5 / 0.2) | -1.4 / +0.1 (2.1 / 0.4) | n/a | n/a | n/a |
| string 8, 1 in 256 | **+7.0 / +10.4 (0.1 / 0.1)** | -1.2 / -4.3 (2.5 / 0.0) | -2.7 / -3.7 (2.2 / 0.4) | -4.3 / -4.1 (1.9 / 0.8) | **+1.5 / +0.5 (2.8 / 0.3)** | -4.6 / -3.7 (0.1 / 0.4) |
| string 8, 1 in 16 | **+4.6 / +6.5 (4.6 / 1.9)** | -4.8 / -0.5 (3.5 / 1.1) | -3.8 / -1.8 (1.6 / 0.1) | +0.7 / -1.1 (2.8 / 1.2) | **+0.5 / +4.4 (1.3 / 0.1)** | -10.0 / -4.7 (4.1 / 0.0) |
| string 15, 1 in 256 | **+9.1 / +9.0 (0.4 / 0.0)** | -3.7 / -2.8 (0.2 / 0.0) | -3.3 / -3.1 (0.2 / 0.3) | -2.6 / -2.9 (1.0 / 0.2) | -5.4 / +0.2 (4.9 / 0.2) | **+1.8 / +2.8 (0.4 / 0.1)** |
| string 15, 1 in 16 | **+14.4 / +15.0 (1.2 / 0.6)** | -2.9 / -1.5 (0.1 / 0.1) | +4.0 / -2.5 (2.9 / 0.3) | -3.2 / -1.6 (1.2 / 0.9) | -4.7 / +0.5 (7.4 / 1.2) | -6.4 / -6.7 (1.5 / 0.8) |
| string 16, 1 in 256 | **+6.1 / +7.3 (1.8 / 0.3)** | -2.0 / -3.8 (3.2 / 0.1) | -3.9 / -3.7 (0.5 / 0.1) | -4.0 / -3.9 (0.3 / 0.2) | -2.8 / 0.0 (2.1 / 0.0) | **+3.5 / +2.0 (0.1 / 0.1)** |
| string 16, 1 in 16 | **+14.7 / +14.1 (0.1 / 0.8)** | -0.6 / -2.0 (2.7 / 0.3) | -4.6 / -2.1 (0.4 / 0.1) | -1.2 / -0.9 (0.6 / 0.7) | **+3.5 / +1.5 (0.0 / 0.9)** | -3.8 / -5.9 (3.3 / 0.2) |
| string 64, 1 in 256 | **+12.8 / +10.2 (0.1 / 0.1)** | **+4.3 / +4.0 (0.2 / 0.2)** | **+2.1 / +3.7 (0.6 / 0.2)** | **+2.7 / +4.4 (1.9 / 0.1)** | **+6.8 / +5.9 (0.2 / 0.3)** | **+4.2 / +5.0 (3.6 / 0.4)** |
| string 64, 1 in 16 | **+8.3 / +6.5 (2.5 / 0.3)** | -2.9 / -2.8 (1.2 / 0.2) | -1.8 / -2.4 (2.1 / 0.3) | -2.9 / -2.2 (3.1 / 0.1) | +7.2 / -2.3 (5.3 / 0.4) | +0.7 / -4.6 (0.2 / 0.3) |
| string 1024, 1 in 256 | -0.3 / -0.4 (0.8 / 0.0) | +0.3 / -0.2 (0.3 / 0.5) | +0.1 / -0.5 (0.0 / 0.4) | +0.1 / -0.4 (0.4 / 0.4) | -0.5 / 0.0 (4.9 / 0.0) | **+2.6 / +2.9 (0.4 / 0.2)** |
| string 1024, 1 in 16 | -0.5 / -0.6 (1.3 / 0.8) | -3.5 / -3.4 (8.1 / 0.2) | -6.5 / -3.7 (2.8 / 0.3) | -6.2 / -3.0 (2.6 / 0.2) | -5.3 / -3.1 (2.4 / 0.1) | -4.3 / -4.3 (0.2 / 0.4) |
| bytes 8, 1 in 256 | **+4.0 / +4.3 (0.4 / 0.3)** | **+4.8 / +8.2 (2.0 / 0.5)** | **+6.1 / +7.3 (0.4 / 0.1)** | n/a | n/a | n/a |
| bytes 8, 1 in 16 | **+9.0 / +6.2 (1.7 / 0.8)** | **+4.8 / +6.4 (2.6 / 0.3)** | **+5.6 / +6.3 (0.6 / 0.5)** | n/a | n/a | n/a |
| bytes 15, 1 in 256 | **+3.2 / +2.9 (5.0 / 0.0)** | **+0.9 / +4.8 (1.1 / 0.2)** | **+3.6 / +5.3 (0.3 / 0.1)** | n/a | n/a | n/a |
| bytes 15, 1 in 16 | **+8.9 / +8.8 (2.4 / 0.1)** | **+8.2 / +6.8 (0.8 / 0.4)** | **+4.9 / +6.7 (2.2 / 0.6)** | n/a | n/a | n/a |
| bytes 16, 1 in 256 | +0.2 / -1.7 (1.9 / 0.2) | -3.0 / -2.2 (3.3 / 0.1) | -1.9 / -2.6 (8.1 / 0.3) | n/a | n/a | n/a |
| bytes 16, 1 in 16 | -5.0 / -2.4 (2.5 / 0.8) | **-0.3 / +0.7 (0.2 / 0.0)** | **+2.0 / +1.3 (0.7 / 0.4)** | n/a | n/a | n/a |
| bytes 64, 1 in 256 | -1.3 / -0.5 (0.6 / 0.6) | -0.2 / -0.6 (0.4 / 0.5) | -0.5 / -0.8 (3.8 / 0.9) | n/a | n/a | n/a |
| bytes 64, 1 in 16 | +0.5 / -3.5 (1.4 / 1.7) | **+3.2 / +1.9 (2.6 / 0.6)** | **-0.6 / +0.8 (7.2 / 0.1)** | n/a | n/a | n/a |
| bytes 1024, 1 in 256 | +1.5 / +0.1 (1.2 / 0.5) | -0.3 / -0.4 (0.7 / 0.3) | -1.6 / -0.5 (0.0 / 0.6) | n/a | n/a | n/a |
| bytes 1024, 1 in 16 | -4.0 / -4.3 (1.8 / 0.9) | **+4.3 / +1.5 (4.0 / 0.9)** | **-1.7 / +1.1 (3.9 / 0.1)** | n/a | n/a | n/a |

A is slower on every string up to 64 bytes. B is the best form: it
writes most strings faster, and in both runs it makes these medians slower: a
64-byte string with one escape in 256 bytes by 4%, byte windows of 8 and 15 bytes
by 5 to 8%, and byte windows of 16, 64 and 1024 bytes with one escape in 16 by 1
to 2%.
No form leaves that 64-byte row level.

Instructions for one write, from the same builds (n/a: not counted):

| Input | Base | A | B | B2 | B3 | C |
| --- | --- | --- | --- | --- | --- | --- |
| string 8, 1 in 256 | 187.0 | 204.4 | 181.1 | n/a | n/a | 181.1 |
| string 15, 1 in 256 | 253.6 | 268.8 | 245.9 | n/a | n/a | 266.1 |
| string 16, 1 in 16 | 399.0 | 396.9 | 393.9 | n/a | n/a | 404.7 |
| string 64, 1 in 256 | 696.1 | 690.1 | 678.6 | 678.6 | 684.4 | 770.1 |
| string 1024, 1 in 16 | 14877.7 | 13972.6 | 14920.1 | n/a | n/a | 14939.0 |
| bytes 8, 1 in 256 | 267.1 | 270.1 | 270.1 | 270.1 | 270.1 | n/a |

B's 64-byte row runs 2.5% fewer instructions and still takes longer, so the cost
there is not more work. Nothing here measures what it is instead.

### The HTTP server and the sizes

The JSON cases of `bench/http1-request`, median ns:

```
taskset -c 2 node bench/http1-request/run.mjs --compiler build/nish --base 118895ce6 --rounds 11 --case json1k --case json4k --case json16k --case json40k
```

| Case | New | Base | Base vs new | Band, new / base |
| --- | --- | --- | --- | --- |
| json1k | 762.1 | 752.1 | -1.3% | ±1.4% / ±1.5% |
| json4k | 2853.1 | 2877.1 | +0.8% | ±0.5% / ±0.2% |
| json16k | 8701.7 | 8629.2 | -0.8% | ±1.2% / ±0.4% |
| json40k | 25373.7 | 27821.6 | +9.6% | ±5.2% / ±0.4% |

No case is slower outside its band, and the `json40k` difference is not a gain:
an earlier run of the same command had it at -0.4%.

**Instructions.** `node bench/run.mjs --instructions` at both commits in one
container: 114 rows moved, and three of them by more than 0.005%. No row of
`bench/instructions.json` changes.

| Row | Base | New | Change |
| --- | --- | --- | --- |
| `std-net-static` | 14,335,484 | 14,338,493 | +0.021% |
| `std-json-schema` | 196,902,814 | 196,923,228 | +0.010% |
| `std-ui-import-tokens` | 1,522,718 | 1,522,607 | -0.007% |

**Sizes.** `build/nish` is 9,452,960 bytes, and 9,452,976 at the base.

## 18. Result: S9, the FNV-1a step

`std/atoms/hash.ts` is one line: `fnv1aStep(hash: u32, value: u32)` answers
`(hash ^ value) * 16777619`, and `u32` arithmetic wraps by its type. The
survey's fnv pattern goes from 4 sites (16 lines) at `118895ce` to 1 (1 line),
the atom itself. This stage claims no gain in speed.

**On the atom:** `fnv1a` in `src/support/map.ts`, `PgBatcher.addText` in
`std/net/postgres.ts`, `TlsTicketStrikes.home` in `std/net/tls/ticket.ts`, and
`routerHashWord` in `std/net/router.ts`, which keeps its name and signature.
`routerHashWord` is a copy of the step though its hash is not FNV-1a of the
path: after the first byte it takes in a little-endian 32-bit word at a time,
and the arithmetic of one step does not depend on how wide the value is.
`tests/link/wp68_fnv` holds the step to published FNV-1a vectors and to a wide
value, and fails when the atom's operator is changed. It also pins the slot of
one ticket id, and fails when `home`'s basis is changed.

The compiler imports the atom by a relative path, since the seed does not ship
`nish/atoms/hash`. A program that reached the file by both names would give it
two package identities, so `bench/wp68-fnv.ts`, which imports the compiler's
`hashString`, uses the relative path too. With `fnv1a` on the atom,
`scripts/bootstrap.sh --verify` reaches its fixed point.

`bench/map-vs-stringmap.ts` carries a verbatim copy of `src/support/map.ts`,
`fnv1a` included, and the `bench` section of the suite compares the two. The
copy was taken again with this move. The bench writes the step out above it
instead of importing the atom, because `bench/run.mjs` builds a copy of the
file alone.

### The step alone

```sh
build/nish bench/wp68-fnv.ts --link build/wp68-fnv --profile speed --allow-panics
taskset -c 2 build/wp68-fnv
```

Each side hashes the same 4,096 keys, nine rounds with the sides interleaved and
rotated, on an Intel(R) Xeon(R) Processor @ 2.80GHz. This run is from before
`fnv1a` moved, with nothing else running.
The times are microseconds a round, the median and then the least and greatest,
and `twin` is a second copy of `loop`, so its ratio is the band. The checksums
of all five sides agree.

| Side | names, 4 to 19 bytes | of loop | paths, 64 to 127 bytes | of loop |
| --- | --- | --- | --- | --- |
| `loop`, the `u32` step written out | 15,393 (15,294-15,456) | 1 | 29,930 (29,799-30,160) | 1 |
| `twin`, the same again | 15,378 (15,299-15,608) | 0.999 | 30,055 (29,930-30,253) | 1.004 |
| `compiler`, `fnv1a` of `src/support/map.ts` | 15,395 (15,336-15,485) | 1.000 | 30,032 (29,869-30,303) | 1.003 |
| `masked`, the `u64` step tickets had | 15,288 (15,256-15,469) | 0.993 | 30,042 (29,824-30,216) | 1.004 |
| `atom`, `fnv1aStep` | 15,326 (15,278-15,441) | 0.996 | 29,920 (29,785-30,190) | 1.000 |

A second run put the atom at 0.992 and 0.998 of the loop. Every side's spread
overlaps every other's, so the atom costs nothing here and gains nothing.

`compiler` was then timed before and after `fnv1a` moved onto the atom, in two
binaries that differ in nothing else, run in turn twice:

| `compiler`, µs a round | names, before | names, after | paths, before | paths, after |
| --- | --- | --- | --- | --- |
| First pair | 15,433 (15,323-16,486) | 15,480 (15,387-17,147) | 30,031 (29,848-30,324) | 29,981 (29,867-30,376) |
| Second pair | 15,450 (15,350-19,631) | 15,404 (15,341-16,229) | 30,062 (29,852-30,153) | 29,928 (29,895-30,097) |

The move is +0.3% and -0.3% on names and -0.2% and -0.4% on paths, against a
`twin` that read up to 0.9% from `loop` in the same runs: no difference.

### The callers

This branch's `std/` against `118895ce`'s, each program built by its own
compiler with `--profile speed` and run under `taskset -c 2` on the same
machine, one binary after another in each round. The twin is a byte-identical
copy of the base binary. Median ns, with the least and greatest:

| Caller | Rounds | Base | Twin | New | New against base |
| --- | ---: | --- | --- | --- | ---: |
| `bench/router.ts`, a routed path | 5 | 172.4 (171.5-172.9) | 171.6 (170.6-275.1) | 159.0 (158.3-161.0) | -7.8% |
| `bench/router.ts`, a static path | 5 | 42.0 (41.8-42.1) | 41.9 (41.9-63.4) | 40.9 (40.6-41.3) | -2.6% |
| `TlsTicketStrikes.home`, a 12-byte ticket id | 15 | 7.070 (7.035-12.912) | 7.072 (7.032-7.218) | 7.078 (7.042-7.128) | +0.1% |
| `PgBatcher.addText`, a 64-byte key | 15 | 204.1 (203.2-206.2) | 203.8 (202.7-204.3) | 203.8 (203.3-205.8) | -0.1% |

The last two are `bench/wp68-fnv-callers.ts`, whose head gives the commands. One
compiler built both of their sides, and the base differs only in the `ticket.ts`
of `118895ce` and the step written out in `addText`. The
router's lower time has no cause established. The step compiles to the same
arithmetic and `std-router` counts 0.1% fewer instructions (below), so where the
code lands is the likely one, and no gain is claimed.

A second run of the last two read +0.1% for `addText` and +0.2% for `home`, with
every median inside the other sides' spread. Callgrind counts the same
instructions a call on both sides: 1,952.5 for `addText` and 70.0 for `home`.

Instructions a run under `bench/run.mjs --instructions`, base and new compiler
in one container, for the counted programs that reach the atom:

| Row | Base | New |
| --- | ---: | ---: |
| `std-router` | 148,158,816 | 147,983,569 |
| `std-http1` | 112,974,825 | 112,974,799 |
| `std-net-static` | 14,335,505 | 14,338,472 |
| `std-release` | 176,388,022 | 176,387,996 |

**What a new atom renumbers.** `std/atoms/hash.ts` has no storage, and the
storage and constant symbols of the modules after it in a link are still
numbered one higher, in every program that reaches the router or the TLS server.
`tests/nish-cmp/fnv-atom.js` declares those files beside the four callers'.

**Sizes.** `build/nish` goes from 9,469,024 to 9,711,152 bytes, 2.6% larger,
all of it in `.text`. Moving `fnv1a` is the only change to the compiler's code.
The likely cause, which was not traced, is that the step is now in a module of
its own, so LLVM can only inline it at the link, after `fnv1a` and its callers
have been optimised without it. The compiler is not slower for it. Compiling
the `src/` of `e1cd07f4`, 12 interleaved rounds under `taskset -c 2`, takes
5.205 s (5.019-5.729) before, 5.157 (4.934-5.377) for a copy of the same binary
and 5.212 (4.898-6.106) after. `bench/web-frameworks/nish/http-server` at
`--profile speed` goes from 824,072 to 824,104.
