# WP38: SIMD — which loops get vectors, and how a program asks for them

**Status: accepted; S0, S1's kernel and surface, S2, S3a, S5, S6a, S6b and S7 landed; S3 built and its bar met (tracking issue #1064; §2.3, S3); S1's `bench/json` bar missed; S1b superseded by S6c; S4 declined; S6c and S6d measured not reachable.** The owner took the
first four decisions in §8 on 2026-10-09, as recommended. S0's baselines are in §2.3
(#517). S1's kernel, `runtime/runtime-simd.c` (#518), and its `std/text`
function, `indexOfAny` (#519), are built. No way of moving `std/json` onto it
was reliably faster than S0 on `bench/json`, and none came near 1.5x, so
`std/json` is unchanged (§2.3). S1b, the block classifier, was never built: S6c
re-aimed it at `JsonTokenizer` and S6c's gate and S6d found it out of reach (§7).
A second kernel shares S1's file, path store and `NISH_SIMD` pin:
`nish_regex_scan` finds where a `nish/regex` match can start, testing up to
three positions of a pattern's leading byte sets for thirty-two starts at
once on AVX2, a nibble lookup in each of the 32-byte forms, and simd128 or
NEON at sixteen. `std/regex.ts`'s walker `regexScanFrom` is recognised as
`indexOfAny`'s is ([IR_COOKBOOK](IR_COOKBOOK.md#nishregex-a-matchs-first-byte-on-the-runtime-kernel));
`tests/simd/regex-scan.c` holds every path to a reference loop.
A third kernel, CRC-32 for `nish/compress/checksum`, shares the same seam (#1062; §7).
S2's `--cpu` flag is built (#660): S0's figures missed its bar, a
re-measurement against the noise met it, and it was decided on 2026-10-16
to build it with one value, `x86-64-v3` (§7; §8, Q7), as
[#650](https://github.com/amritk/nish/pull/650) planned.
`x86-64-v4`, `armv8.2-a` and `armv8.4-a+crypto` have been measured, and
none is built: the AArch64 levels miss the bar, and `x86-64-v4` gains nothing
over `x86-64-v3`, so it was decided on 2026-11-12 to keep it out
(#1432; §7; §8, Q11).
S4, the lexer on `indexOfAny`, is declined for now, because the lexer is too
small a part of the bootstrap to move it (§7). S7, crediting an offset index
from the test that bounds it, turned out to be built already, by #561 (§7, S7).
S5 put `std/crypto/aes.ts`'s key schedule, block, GCTR and GHASH on AES-NI and
PCLMULQDQ, and on ARMv8's AES and PMULL, as a runtime kernel behind a run-time
branch that keeps the bitsliced code as the fallback: 38.5x on a 16 KiB
AES-128-GCM seal (§2.3, §7). S6 put `nish/json-tokenizer`'s byte runs on kernels
(S6a: the tokenize bar met, serialize not reached) and its numbers on
Eisel–Lemire (S6b: met), each against the json-compare record of the
json-parity run (§2.4, §7). S6c's block classifier did not pass its callgrind
gate, and S6d's per-value cuts could not lift it to 1.5x on both documents, so
neither is built. S3a measured S3's two bar kernels in C with portable vectors
without a surface (#658): both cleared 1.5x on x86-64. On 2026-10-30 it was
decided to build S3, `nish:simd`, on those figures (§8, Q10), with the surface
in §3.2. It is built (`src/features/simd/simd.ts`; #1064) and its bar met, and its rules
are in [LANGUAGE.md](LANGUAGE.md#nishsimd-sixteen-byte-vectors). [MASTER_PLAN.md](MASTER_PLAN.md)
lists the work as additive. LANGUAGE.md stays normative and this note adds no
rule to it; where they disagree, LANGUAGE.md wins.

The question came from `bench/json`, the cross-language JSON benchmark of
#507. In its recorded report Nish's `std/json` read three fields per line in
about the time Go's gjson took, and simdjson in about a third of that. #499,
#500 and #507's own stages narrow the gap without SIMD, but do not close it. simdjson is a SIMD
structural indexer, so the gap raises a wider question: what SIMD should the
language have? This note answers it in four parts. §2 says what vectorises
today and what does not, with the test or the record for each claim. §3 sets
out four ways to get further, each judged by
[wp33-round-trip.md](wp33-round-trip.md) §6's rule: every construct states its
TypeScript reading, and none costs the native build of a program that does
not use it. §5 and §6 cover the target policy and constant-time code. §7
gives the order of the stages and the measured bar each must clear before it
ships.

---

## 1. The decision

**Put vectors where the bytes are, behind ordinary functions, before giving
programs vector types. Keep the default target at the baseline CPU.** Five
rules:

1. **Runtime kernels come first (§3.1).** These are a few byte-search
   primitives in a new runtime unit with its own size ceiling, written for the
   16-byte vectors every 64-bit target has: SSE2 on x86-64, NEON on AArch64.
   A wider path is chosen at run time, per kernel, on its first call.
   Programs reach them through `std` functions that are ordinary Nish
   loops. The compiler recognises such a function and replaces the one inner
   call that walks the bytes with the kernel, keeping the rest of the body,
   the way it already does for `std/threads`. Under Node the loop runs, so the
   construct is class A.
2. **The default target stays the baseline CPU (§5).** `--profile speed` does
   not pass `-march` today, and it keeps not passing it. A wider target is an
   opt-in flag. It ships only when it clears a measured bar, and only once the
   constant-time checker reads what that flag emits.
3. **A `nish:simd` module of fixed 128-bit vector types comes third (§3.2),
   and only if it clears its bar.** Its operations are portable: they lower to
   LLVM vector IR, never to a named target instruction. Every operation has a
   lane-by-lane TypeScript reading. Integer lanes wrap, and their names say so,
   as `nish:unsafe`'s `wrappingAdd` does.
4. **No target intrinsics in the language (§3.3).** Each one would tie a
   program to an instruction set, and none has a TypeScript reading that is
   not an emulator. Where one is worth having, as AES-NI was (S5), it goes
   into the runtime behind a function, as rule 1 does for byte search.
5. **Auto-vectorisation stays the default way numeric code gets vectors
   (§3.4).** Getting more loops into a shape LLVM vectorises is ordinary work
   for the bounds and overflow pipelines (WP15, #426), and needs no surface.

---

## 2. What exists

### 2.1 What vectorises today

There are no vector types and no intrinsics in the language
(`runtime/nish.d.ts` declares neither). What vectorises is what LLVM's loop
vectoriser finds in counted loops. The suite pins that it does:

| What | Pinned by |
| --- | --- |
| A reduction over a counted loop vectorises under `--wrapping` | `tests/run.js`, "opt -O2 vectorises the cf_sum_loop reduction" (WP1) |
| The same loop under the checked default keeps its overflow exit and does **not** vectorise | `tests/run.js`, "cf_sum_loop_checked: … does not vectorise" |
| An array sum vectorises with `--unchecked-indexing`, and the checked one only once inlined with a constant length, because LLVM 18's vectoriser does not take multi-exit loops | `tests/run.js`, the WP4 `arr_sum` checks; [wp4-arrays.md](wp4-arrays.md) |
| An element loop vectorises once header and element accesses are in separate alias domains | `tests/run.js`, "arr_alias_domains: opt -O2 vectorises the element loop" (WP15 §2b) |
| `--target host` gives the module a data layout, so `opt -O2` vectorises it without `-mtriple` | `tests/run.js`, "opt -O2 vectorises opt_target_triple without -mtriple" (WP9) |
| A loop over an array held in a class field compiles to the same loop, register for register, as one over a `const` copy, so it vectorises where that one does. Before the header hoist (#104) and property-path facts (#179) the field shape was 2.38x behind and did not vectorise | `tests/run.js`, "arr_header_hoist: @fieldScale's loop is @constScale's, register for register"; [wp15-performance.md](wp15-performance.md) §2c |

At the baseline CPU those vectors fit 128-bit registers on x86-64. `scripts/build.sh`
gives clang `-O3 -flto` under `--profile speed` and no `-march`. Its comment
says the IR is target-neutral and "clang fills the triple in", so the CPU is
clang's baseline: SSE2 on x86-64. [bench/README.md](../bench/README.md) relies
on this for the instruction gate ("`--profile speed` does not pass `-march`"),
and so does the constant-time checker
([LANGUAGE.md](LANGUAGE.md#constant-time-ctselect-and-cteq),
[CT-16](security/ct-verification.md)).

The runtime has one hand-picked vector path. `s.indexOf(sub)` is a call to
`nish_str_index_of`, which looks for the first byte with libc `memchr` and
checks the rest with `memcmp` (`runtime/runtime.c`). glibc's `memchr` is
vectorised, and it chooses its width when the program starts. That took one
search on an 880 KB haystack from 53.7 ms to about 3 ms, **17–18x**
([wp15-performance.md](wp15-performance.md#7c-indexof-gets-a-real-algorithm--done)).
#507's first stage gives it a start position, so that a scanner can use it
mid-string.

### 2.2 What does not

A loop that stops at the first interesting byte has an exit that depends on
the data. LLVM 18 does not vectorise it, so it runs one byte per iteration.
These scanners all have that shape:

- **`std/json`.** `jsonEndOfString`, the in-string branch of `jsonEndOfValue`,
  `jsonSkipBlank`, the key compare and `jsonUnescape` each walk the text with
  `charCodeAt`. #507's stage 3 moves the string bodies onto the `memchr`
  search. The structure scan (depth, commas, colons) stays byte-wise.
- **The compiler's lexer.** `src/syntax/lexer.ts` walks comments, identifiers,
  numbers and string literals byte by byte. Each step is a `charCodeAt` in a
  `while` with an early exit. Self-compilation time is the compiler's own
  speed, and nothing gates it today ([wp33](wp33-round-trip.md) §9). §7
  records what the walk costs: about 1% of the front end.
- **`bench/scan.ts`.** This is the hot loop of a bytes-in JSON validator, kept
  as a proxy. As freestanding wasm it scans about 346 MB/s
  ([wp30-bytes-interop.md](wp30-bytes-interop.md)).

### 2.3 The numbers that motivate it

`bench/json` reads `code`, `line` and `message` from each of 100,000 lines
(43.8 MB). Its harness and its report, `docs/BENCHMARKS-json.md`, are on #507's
benchmark branch and not yet on `main`. The report, taken at 0.17.0, gave these
minima:

| Reader | min ms |
| --- | ---: |
| simdjson On-Demand | 36.8 |
| yyjson | 53.4 |
| serde_json, typed | 82.4 |
| gjson | 118.3 |
| Nish `std/json`, `jsonField` ×3 | 122.7 |

#499 measured 156.9 to 130.8 ms on its own machine. #507's plan records
about 90 ms after #500 on the report's machine, and its stage 3 trailer is the
figure that counts. Even at 90 ms simdjson is about 2.4x ahead, and what is
left to Nish is the structure scan, still one byte at a time (§2.2): the part
simdjson does with vectors.

The numeric side shows how much a wider target could buy, because
[BENCHMARKS.md](BENCHMARKS.md) times Rust at both `-O3` and
`-C target-cpu=native`, on the same machine as Nish's baseline build:

| Benchmark | Nish | Rust `-O3` | Rust native | native / `-O3` |
| --- | ---: | ---: | ---: | ---: |
| nbody | 1283 | 1382 | 1221 | 0.88x |
| vec3 | 396 | 436 | 394 | 0.90x |
| spectral | 498 | 460 | 466 | 1.01x |
| sieve | 717 | 1059 | 1076 | 1.02x |

Nish at the baseline already beats Rust `-O3` on three of the four. A wider
target bought Rust about 10–12% on the two float kernels and nothing on the
other two. So `-march` buys a little, and only on some programs (§3.4).

#### S0: the baselines

S0 measured these with `node bench/simd-s0.mjs`, with `main`'s compiler
(`f772bd2`; the branch adds only this note and that script). The scan and
bootstrap rows were taken at `97210d5`, and the `-march` rows at `c4dd861`,
once the script ran the two builds in alternating rounds. Between those
commits the script changed only in how it times, and in a comment. The machine
was an `Intel(R) Xeon(R) Processor @ 2.10GHz` (lscpu: family 6, model 207; 4
vCPUs under KVM; AVX2, FMA and AVX-512 present). Each row is seven runs after
one warm-up, in ms. Every later bar in §7 is a ratio against this table, on
this machine, so a stage that measures elsewhere re-runs the script there
first. The `bench/json` row is the exception: `s1-json` took it on its own
machine, with its own programs, in interleaved rounds against S1's variants,
under the owner's rule for that row
([below](#s1-stdjson-on-indexofany-the-bar-missed)).

| Row | Build | min ms | median ms |
| --- | --- | ---: | ---: |
| `bench/json`, `jsonFields` | `main` at `f33139a`, on another machine ([below](#s1-stdjson-on-indexofany-the-bar-missed)) | 75.7 | 77.7 |
| `bench/scan.ts`, 1,000 passes over 1 MiB | native, `--profile speed` | 1783.2 | 1942.9 |
| `bench/scan.ts`, the same passes | freestanding wasm under Node 22, through `scanBatch` | 2334.6 | 2644.2 |
| nbody | baseline | 1139.8 | 1195.8 |
| nbody | `-march=x86-64-v3` | 1093.5 | 1193.5 |
| vec3 | baseline | 420.0 | 439.1 |
| vec3 | `-march=x86-64-v3` | 408.5 | 440.5 |
| spectral | baseline | 567.4 | 634.4 |
| spectral | `-march=x86-64-v3` | 506.6 | 541.0 |
| `scripts/bootstrap.sh --verify` | seed to stage3 | 150771.2 | 153702.1 |

The scan rows are about 590 MB/s natively and 450 MB/s as wasm. The wasm
figure includes copying the document into linear memory on every pass, as
any host must. Both print the same checksum. Each pass first turns the `1` of
one more piece into a comma, so no pass scans the document the one before it
did.

The `-march=x86-64-v3` rows link the same `.ll` as the baseline rows. Only
clang's CPU changes, for the module (through LTO) and for the runtime alike,
and both binaries print the same checksum. The two binaries run in alternating
rounds, so a slow stretch of the shared machine falls on both columns. The
wider binary uses VEX encodings and `ymm` registers. It has no FMA, because the
IR carries no `contract` flag. The baseline binary has neither.

Both samples were taken at `c4dd861`. In that version the wide build went
first in four of the seven timed rounds, and in eight of the fifteen. The
script now rounds the count up to even, so each build goes first in exactly
half. A second sample of fifteen alternating rounds gave:

| Benchmark | baseline min | x86-64-v3 min | gain | baseline median | x86-64-v3 median | gain |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| nbody | 1089.8 | 1066.0 | 2.2% | 1153.2 | 1106.4 | 4.1% |
| vec3 | 406.8 | 411.5 | −1.2% | 423.6 | 427.9 | −1.0% |
| spectral | 506.2 | 398.4 | 21.3% | 533.4 | 454.2 | 14.8% |

The seven-round table above is S0's baseline: it follows §7's protocol, and
it is the one later stages divide by. The verdict below is read from both
samples, because they disagree on nbody and vec3. Neither one alone is enough
to settle a difference of one or two percent. The two baseline columns
differ by more than that between samples: spectral's baseline minimum was
567.4 ms in one and 506.2 ms in the other.

The first, unalternated run of this script, at `97210d5`, put spectral at 8.0%
and nbody at −3.5%. Alternating the two builds is meant to stop drift on the
machine from landing on one column only, and these rows replace that run.

**For S2's bar the outcome was undecided when S0 was written; §7 records how
`s2-cpu` read it.** The bar is ≥10% at one level on
at least one of nbody, vec3 or spectral, with no loss on the others. Per
benchmark:

- **spectral clears 10% in both alternating samples:** 10.7% on the minimum
  and 14.7% on the median in the first, and 21.3% and 14.8% in the second.
- **nbody does not lose.** It gained 4.1% and 0.2% in the first sample, and
  2.2% and 4.1% in the second.
- **vec3 shows a possible small loss, so "no loss on the others" is not
  clearly met.** It is at or below zero in three of its four figures: −0.3%
  on the median in the first sample, and −1.2% and −1.0% in the second. Only
  its minimum changes sign between the samples (+2.7%, then −1.2%). Its
  median is negative in both.

The bar gives no tolerance, and this note does not add one. Whether a vec3
change of −0.3% to −1.2% counts as a loss is the open question. The owner
answers it, or `s2-cpu` does by measuring vec3 at the level it would ship. It
is not settled here. What is settled is that a CPU level buys a real gain on
one of the three, as Rust's native column showed above, and next to nothing on
the other two.

#### S1: `std/json` on `indexOfAny`, the bar missed

S1's bar was `bench/json` with `jsonFields` from 75.7 ms to about 50. No way
of putting `indexOfAny` into `std/json` was reliably faster than S0, and none
came near 1.5x, so `std/json` is unchanged. The scan has nothing for
a search to jump: inside `bench/json`'s nested values a quote, brace or
bracket comes every 5 to 7 bytes, and the parts of the reader a byte search
could reach are about 37% of its instructions.

**How it was measured.** This row is S0 for S1 alone. It was taken at
`f33139a`, `main` after #507's stage 3 (#532), interleaved with the variants
on one machine as §7 requires: an `Intel(R) Xeon(R) Processor @ 2.80GHz` with
4 vCPUs, so not a ratio against the 2.1 GHz table above. The harness is
§2.3's, from branch `ccr-ee7596b7-up0cqq` at `956506d`, checked out and not
committed. At that commit it names an undefined variable when its input file
is missing, so the input was generated first and put where it looks. It times
`jsonField` ×3 only, so a second program timed `jsonFields` and #507's four
non-benchmark shapes. Each variant was built by the same compiler, and every
one printed S0's checksum on every shape. One warm-up preceded the rounds, and
S0 was also timed against a byte-identical copy of itself, which shows the
noise. In ms, minimum / median, with peak RSS for the whole process:

| Shape | S0 | S0 against its copy |
| --- | ---: | ---: |
| `bench/json`, `jsonFields` (9 rounds) | 75.7 / 77.7, 88.1 MB | +0.3% / +1.1% |
| `bench/json`, `jsonField` ×3, the harness's own program (15 rounds) | 79.9 / 84.7, 88.1 MB | +1.5% / −0.9% |
| a compiler `--json` line, `jsonFields` | 37.8 / 40.3, 42.2 MB | −1.4% / −3.9% |
| 50 keys, the field last, `jsonField` | 164.2 / 170.9, 346 MB | +1.2% / −1.8% |
| 50 keys, a miss, `jsonField` | 163.5 / 170.5, 346 MB | +2.8% / +2.1% |
| short strings only, the last key, `jsonField` | 81.8 / 88.4, 59.6 MB | −0.9% / −4.8% |

Across all twelve rows of the second program's run, both readers on every
shape, S0 and its copy differed by under 3% on most figures, by up to 6.1% on
a minimum (the `--json` line, `jsonField` ×3) and by up to 6.7% on a median
(`bench/json`, `jsonField` ×3). That is the band a variant's figure has to
leave before it says anything. The `--json` line is 100,000 lines drawn from 307
real `build/nish --json` diagnostics of `tests/cases/reject_*`, with the file,
line, column and code varied. The 50-key object has 49 string fields of 4 to
44 bytes, then the field. The short strings are 30 keys of one to three bytes,
each with a value of one to three bytes.

**Four variants.**

- **A**: the depth scan of a nested value jumps from each quote, brace or
  bracket to the next with `indexOfAny(text, "\"[]{}", i + 1)`.
- **B**: the same scan reads up to 8 bytes inline and calls `indexOfAny` only
  past them.
- **C**: `jsonClosingQuote` finds the next quote or backslash with
  `indexOfAny(text, "\"\\", i)`, in place of `indexOf` and a count of the
  backslashes before the quote.
- **D**: C with no inline window, so every string is searched from its first
  byte.

Instructions under callgrind, 20,000 lines, `jsonField`, the whole run:

| Variant | short strings | `--json` line | `bench/json` | 50 keys |
| --- | ---: | ---: | ---: | ---: |
| S0 | 179.7 M | 155.2 M | 222.4 M | 624.4 M |
| A | 179.7 M | 155.2 M | 260.4 M (+17%) | 624.4 M |
| B | 179.7 M | 155.2 M | 229.0 M (+3%) | 624.4 M |
| C | 176.2 M (−2%) | 157.6 M (+2%) | 231.6 M (+4%) | 645.0 M (+3%) |
| D | 279.0 M (+55%) | 167.7 M (+8%) | 251.9 M (+13%) | 596.7 M (−4%) |

On `bench/json`, against S0 in the same rounds, minimum / median (+ is
slower):

| Variant | `jsonFields` | `jsonField` ×3, the harness's program |
| --- | ---: | ---: |
| A | +12.0% / +10.9% | +18.9% / +18.5% |
| B | −2.8% / +1.0% | +7.3% / +5.0% |
| C | +7.5% / +10.9% | +12.8% / +9.3% |
| D | +12.5% / +12.3% | +15.3% / +12.7% |

Every figure of A, C and D is slower or inside the noise band: C's −0.2%
median with `jsonField` ×3 in the second program is inside it. B's −2.8% at
the minimum with `jsonFields` and −3.5% at the minimum with `jsonField` ×3 in
the second program are inside it too. Only one figure leaves the band, B's
−7.6% median with `jsonField` ×3 in the second program, by 0.9 points. It
comes from S0's own median in that row, 94.2 ms against its copy's 87.9 in the
same rounds. No variant is reliably faster, and none comes near the 33% that
1.5x means. In the harness's program the same change is 7.3% slower at the minimum and 5.0% at the median,
and in two runs of the harness's own report, not interleaved, 9.4% and 5.9%
slower at the minimum. Its `indexOfAny` is never called on these lines, so
what B changes is a real cost, the 8-byte window's 3% more instructions on
`bench/json`, plus where the code lands. That second part is visible on the
`--json` line: on 20,000 lines with `jsonFields`, B executes 30,268,909
branches to S0's 30,268,647, and cachegrind's simulated predictor counts
1,141,078 mispredicts to S0's 1,241,360, 8% fewer, which points to a change of
addresses rather than of work. On the three non-benchmark columns of the
callgrind table A and B execute what S0 does, and most of their figures on the
four shapes stay inside the band. Those outside it are A on the `--json` line
(−7.6% at the minimum, −9.5% and −6.9% at the median), on the 50-key object
with `jsonFields` (−7.2% and −6.3% at the minimum, −7.1% at the median) and on
short strings' last key with `jsonField` (−8.2% at the median), and B on the
`--json` line with `jsonFields` (−6.3% and −8.3%), on the 50-key miss (−6.8%
and −8.4% at the median) and one slower median, short strings' last key with
`jsonFields` (+6.8%): layout of the same kind, in both directions. D is 5.8% to
11.6% slower on the 50-key object, outside the band on all four of its medians,
so it fails the shapes' condition as well.

**Why.** Where S0's time goes, under callgrind, for `jsonFields` on 20,000
`bench/json` lines:

| Part of the timed loop | Instructions |
| --- | ---: |
| the member scan's string windows | about 35 M |
| the member scan's depth loop | about 12 M |
| the member scan's blank skip | about 4 M |
| the rest of the member scan, per member | about 27 M |
| key comparisons | 18 M |
| unescaping the values | 17 M |
| `jsonFields`' own loop | 15 M |
| the runtime and libc: copies, allocation, `memchr` | about 10 M |
| **total** | **about 138 M** |

A 1.5x gain takes about 46 M out of the 138 M. The three parts a byte search
could reach add up to 51 M, so even a free search leaves almost no margin, and
the rest is per-member and per-key work. Inside the nested `range` object and
`related` array, the bytes between one quote, brace or bracket and the next
are a colon, a number and a comma: 5 to 7 bytes, about 35 instructions as a
byte loop. A made 379,280 `indexOfAny` calls on 20,000 lines, about 19 a line,
at about 116 instructions each. About 7 of those are `std/text`'s checks and
clamp, which mostly fold away for a constant set. About 106 are this kernel's
AVX2 path, which splats the set into registers on every call and compares a
block against each byte of the set in a loop; that is a cost of how the kernel
is written, and a kernel specialised to a fixed set would pay less. Even so,
the depth loop it would replace is about 12 M in all, and a search that cost
nothing there would take a quarter of the 46 M. The strings already skip their
bodies with `memchr` past 16 inline bytes (#532), and C and D show that
`indexOfAny`'s call costs more than `memchr`'s and stops at every backslash.
The blank skip cannot use it at all: `indexOfAny` finds the first byte *in* a
set, and a blank skip wants the first byte that is not.

Importing `nish/text` into `std/json` would cost a program no names, because
`std/` modules share package `nish`'s namespace and not the importer's
([std/README.md](../std/README.md)). It would cost every program that imports
`nish/json` a compile of `nish/text` and the
[vector unit](wp7-runtime.md#the-vector-unit) in its link. The harness's
binary grew from 16,712 to 19,648 bytes with A.

#### S5: AES-GCM, the baseline

S5 puts AES-GCM on AES-NI and PCLMULQDQ (and ARMv8's AES and PMULL) as a
runtime kernel, as §3.1 describes and §3.3 asks. This is its baseline, taken
before anything is built: `std/crypto/aes.ts` as it is, bitsliced, with
ChaCha20-Poly1305 beside it for scale.

**How it was measured.** `node bench/aes-gcm.mjs --self --runs 15`, twice, on
`ce9d394` (`main`; the branch adds only this note and the bench files), with
`build/nish` built from that commit by the 0.18.0 seed. The machine was an
`Intel(R) Xeon(R) Processor @ 2.80GHz` (lscpu: family 6, model 85; 4 vCPUs
under KVM; AES-NI, PCLMULQDQ and AVX2 present, no VAES), Ubuntu clang 18.1.3.
`bench/aes-gcm.ts` times each workload alone in its process, and every input
changes on every iteration: seal stamps the iteration into the IV's first word
and the plaintext's first word, open cycles through sixteen messages sealed
before its clock starts, and the mask stamps its sample. Every answer is
folded into a printed checksum, which every run must repeat. The 16 KiB
workloads handle 4 MiB each (256 records), the 1,200-byte ones 4.2 MB (3,496
packets), and the mask 65,536 samples. MB/s is 10^6 bytes a second. There is
no `perf` on this machine, so cycles per byte is the time multiplied by the
nominal 2.8 GHz and divided by the bytes: a derived figure, not a counted one.
Each column ran sixteen timed rounds after one warm-up, alternating with a
byte-identical copy of itself. From the first sample:

| Workload | min ms | median ms | MB/s at min | MB/s at median | cycles/B at min | at median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| AES-128-GCM seal, 16 KiB | 76.04 | 83.31 | 55.2 | 50.3 | 50.8 | 55.6 |
| AES-128-GCM open, 16 KiB | 72.86 | 80.52 | 57.6 | 52.1 | 48.6 | 53.8 |
| AES-128-GCM seal, 1,200 B | 76.59 | 82.07 | 54.8 | 51.1 | 51.1 | 54.8 |
| AES-128-GCM open, 1,200 B | 76.45 | 81.77 | 54.9 | 51.3 | 51.0 | 54.6 |
| ChaCha20-Poly1305 seal, 16 KiB | 19.07 | 21.61 | 220.0 | 194.1 | 12.7 | 14.4 |
| ChaCha20-Poly1305 open, 16 KiB | 19.06 | 21.10 | 220.0 | 198.8 | 12.7 | 14.1 |
| ChaCha20-Poly1305 seal, 1,200 B | 20.24 | 21.24 | 207.3 | 197.5 | 13.5 | 14.2 |
| ChaCha20-Poly1305 open, 1,200 B | 20.26 | 21.38 | 207.0 | 196.2 | 13.5 | 14.3 |
| `aesHeaderMask`, 65,536 samples | 45.99 | 48.68 | 22.8 | 21.5 | 122.8 | 130.0 |

So AES-128-GCM runs at about 55 MB/s, a quarter of ChaCha20-Poly1305's
speed. One header mask costs about 702 ns, about 2,000 cycles, because the
bitsliced cipher always encrypts a batch of four blocks, and the mask needs
one.

**The noise band.** Here is the baseline against its own copy, minimum /
median, in both samples. + means the copy was slower:

| Workload | first sample | second sample |
| --- | ---: | ---: |
| AES seal, 16 KiB | −1.2% / +2.0% | −0.2% / +10.6% |
| AES open, 16 KiB | +3.0% / −2.4% | +0.1% / +11.1% |
| AES seal, 1,200 B | +0.7% / +0.7% | −0.1% / +1.0% |
| AES open, 1,200 B | +1.5% / +4.8% | −2.1% / −2.0% |
| ChaCha seal, 16 KiB | −0.2% / −7.8% | +0.1% / −3.9% |
| ChaCha open, 16 KiB | +1.4% / −2.9% | +1.0% / −0.3% |
| ChaCha seal, 1,200 B | +0.9% / −0.4% | −0.1% / +1.4% |
| ChaCha open, 1,200 B | +0.5% / +4.7% | +1.0% / +1.0% |
| `aesHeaderMask` | −0.2% / +1.7% | +0.8% / +0.7% |

A binary differs from itself by up to 3.0% at the minimum and 11.1% at the
median on this machine. A later figure has to leave that band before it says
anything. The minima are the steadier statistic here.

**One real exchange.** The server was `tests/link/net_interop_server`, built
as `tests/interop/server.dockerfile` builds it, plus `-g` so that the profile
can name functions. It served a 1 MiB random file with `serve --www <dir>`
under `valgrind --tool=callgrind`, since `perf` is not installed. Its
counters were zeroed once it had printed its ports, so minting its identity
is left out. Each dump then covers one `curl --http2 -k` GET of the file,
handshake included. The client was curl 8.5.0 with OpenSSL 3.0.13. Unforced,
it negotiated **TLS_AES_256_GCM_SHA384**, the first suite in OpenSSL's
default TLS 1.3 list. Each suite was also forced with `--tls13-ciphers`. The
figures are the server's instructions (Ir), not its cycles:

| Suite | All | the AEAD's module | `TlsRecordProtection.seal` | `http2FrameWritePadded` | P-256 and X25519 |
| --- | ---: | ---: | ---: | ---: | ---: |
| TLS_AES_256_GCM_SHA384 (curl's choice) | 321.5 M | 259.5 M (80.7%) | 28.4 M (8.8%) | 17.8 M (5.5%) | 12.6 M (3.9%) |
| TLS_AES_128_GCM_SHA256 | 272.9 M | 210.9 M (77.3%) | 28.4 M (10.4%) | 17.8 M (6.5%) | 12.6 M (4.6%) |
| TLS_CHACHA20_POLY1305_SHA256 | 113.0 M | 51.0 M (45.1%) | 28.4 M (25.2%) | 17.8 M (15.8%) | 12.6 M (11.2%) |

Under AES-128-GCM, `std/crypto/aes.ts` divides like this. GHASH's
`ghashMultiply` is 48.6 M (17.8% of the server). The bitsliced cipher is
`aesShiftRows` 38.4 M, `aesSbox` 38.1 M, `aesEncryptBatch` 37.3 M,
`aesAddRoundKey` 10.8 M, and `aesTranspose` and `aesPack` 6.9 M. Then come
`aesLoad64` at 15.4 M and `aesGcmCtr` at 13.5 M. The server built without
`-g`, timed natively from `/proc/<pid>/stat` over ten transfers per suite,
used 30 ms of CPU per transfer with AES-128-GCM, 35 ms with AES-256-GCM, and
15 ms with ChaCha20-Poly1305. That is at the clock tick's 10 ms resolution,
which is 1 ms a transfer over ten.

So AES is on the real path. Most of the server's work on a TLS transfer is
AES whenever the client lists an AES suite first. curl does, with AES-256.
Chrome would too: `chooseSuite` (`std/net/tls.ts`) takes the client's first
suite this module negotiates, and BoringSSL lists AES-128-GCM first on a CPU
with AES instructions. ChaCha20-Poly1305 comes first only on a CPU without
them. That ordering is BoringSSL's rule; it was not measured here. QUIC
Initial packets are AES-128-GCM whatever the suite, and so is their header
protection (RFC 9001 §5). So S5's stop rule does not apply. That rule ends
the stage at this measurement, with nothing built, if real clients do not
negotiate AES or AES is a negligible share of the server's CPU. The kernel
has to serve both key sizes, since curl's default is AES-256.

**The bar, set before anything is built.** AES-128-GCM seal on 16 KiB is at
least **5x faster** on x86-64 with AES-NI, measured on this machine, or on
another one after the baseline is re-run there. That is a minimum at or under
15.208 ms for the 4 MiB (76.04 ms / 5), which is 275.8 MB/s or more. And the fallback path, the
bitsliced code a machine without the instructions runs (and
`NISH_AES=soft`), is not slower than this baseline outside the noise band:
3.0% at the minimum and 11.1% at the median, on each of the nine workloads.

#### S5: AES-GCM, the result

**Bar met.** The kernel is `runtime/runtime-aes.c` (#594), on the four seams
#592 cut in `std/crypto/aes.ts`; the compiler calls it behind a branch on
`nish_aes_hw` (`src/features/simd/kernels.ts`), keeping the bitsliced walker called on the
other arm. Measured at `0db1292` with `build/nish` built from it by the 0.18.0
seed, on an `Intel(R) Xeon(R) Processor @ 2.10GHz` (lscpu: family 6, model
207; 4 vCPUs under KVM; AES-NI, PCLMULQDQ, VAES and AVX-512 present; the
kernels use AES-NI, PCLMULQDQ and SSSE3 only), Ubuntu clang 18.1.3. That is
not the machine the baseline above was taken on, so the baseline was re-run
here, as the bar allows: `bench/aes-gcm.ts` built by `main`'s compiler
(`ea34c4e`, the bitsliced code with #592's seams), timed in the same
interleaved rounds as the kernel. Cycles per byte are again derived, at the
nominal 2.1 GHz.

`node bench/aes-gcm.mjs --self --binary <main's build> --env NISH_AES=soft
--runs 16`: sixteen rounds of four columns after one warm-up. Every run
printed the same checksum, 1163276789.

| Workload | kernel min / median ms | MB/s | main's build min / median ms | MB/s | faster, min / median |
| --- | ---: | ---: | ---: | ---: | ---: |
| AES-128-GCM seal, 16 KiB | 1.11 / 1.37 | 3,765.0 / 3,058.4 | 42.76 / 45.37 | 98.1 / 92.4 | **38.5x** / 33.1x |
| AES-128-GCM open, 16 KiB | 1.08 / 1.35 | 3,885.8 / 3,099.0 | 42.58 / 45.44 | 98.5 / 92.3 | 39.4x / 33.7x |
| AES-128-GCM seal, 1,200 B | 1.42 / 1.83 | 2,950.4 / 2,287.2 | 41.47 / 47.32 | 101.2 / 88.7 | 29.2x / 25.9x |
| AES-128-GCM open, 1,200 B | 1.59 / 1.82 | 2,642.2 / 2,309.4 | 42.65 / 47.48 | 98.4 / 88.4 | 26.8x / 26.1x |
| `aesHeaderMask`, 65,536 samples | 0.72 / 0.91 | 1,460.8 / 1,157.4 | 26.90 / 27.99 | 39.0 / 37.5 | 37.4x / 30.8x |

The kernel's own copy, in the same rounds, stayed within 14.1% of it at the
minimum and 2.1% at the median, so every ratio is far outside the band. Seal
on 16 KiB costs 0.5 to 0.7 derived cycles a byte; one header
mask costs 11 to 14 ns, where the bitsliced cipher's batch of four blocks
cost about 410. The ChaCha20-Poly1305 rows are unchanged code and are left
out.

**The fallback.** `NISH_AES=soft node bench/aes-gcm.mjs --compiler <main's
nish> --self --binary <this build> --runs 18`, again with `--runs 24`, and a
third time with `--runs 48` at `493384d` on an otherwise idle machine: the
baseline is `main`'s build, its byte-identical copy gives the band, and this
build runs the bitsliced arm of every branch. A fourth sample, against
`ce9d394` itself on a quieter host, follows these three and meets the bar at
the minimum too. + is slower than `main`:

| Workload | sample 1: soft, min / median | band | sample 2: soft | band | sample 3: soft | band |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| AES seal, 16 KiB | −23.3% / −0.2% | −19.8% / +0.4% | −6.7% / −0.3% | −20.1% / +1.1% | −9.0% / +0.9% | −11.9% / +0.5% |
| AES open, 16 KiB | −0.1% / +1.4% | −17.1% / −0.4% | −7.8% / −5.6% | −21.9% / −0.8% | −15.4% / +0.2% | −1.8% / +0.7% |
| AES seal, 1,200 B | +7.0% / −0.4% | −10.7% / −1.0% | −13.8% / −3.9% | −20.1% / −1.4% | −17.8% / −0.0% | −1.6% / +0.5% |
| AES open, 1,200 B | +0.7% / −0.2% | −14.0% / −1.2% | −17.9% / +1.3% | −9.2% / −1.0% | −15.4% / −0.9% | +2.0% / −0.5% |
| ChaCha seal, 16 KiB | +8.3% / −0.0% | −5.6% / −2.4% | −8.0% / +2.5% | −4.7% / −1.4% | −11.7% / +0.2% | −0.0% / +0.2% |
| ChaCha open, 16 KiB | +9.2% / +5.2% | +5.4% / +2.5% | −19.1% / +1.7% | −5.7% / −2.4% | −14.8% / −0.2% | −0.5% / +0.7% |
| ChaCha seal, 1,200 B | +30.2% / +3.6% | +27.5% / +2.0% | −7.1% / +0.9% | −4.4% / −0.7% | −12.1% / +0.4% | +0.6% / +0.3% |
| ChaCha open, 1,200 B | +13.9% / +1.8% | +12.2% / −0.6% | −9.1% / +0.1% | −6.9% / −0.5% | −13.8% / +0.2% | −1.0% / +1.0% |
| `aesHeaderMask` | +10.9% / −0.7% | +6.6% / +0.0% | +15.5% / −2.5% | +18.7% / −2.0% | −14.1% / −2.4% | −3.7% / −0.9% |

Read against the bar as it was set, 3.0% at the minimum and 11.1% at the
median:

- **At the median the fallback meets it** on all nine workloads in all three
  samples. The worst AES figure is +1.4%, and the worst of all is
  ChaCha20-Poly1305's +5.2%, code this change does not touch.
- **At the minimum the pre-registered band does not hold on this machine.**
  A binary's minimum moved by up to 27.5% against its own byte-identical copy,
  so a 3.0% band at the minimum measures the machine and not the change. Read
  instead against the copy in the same rounds, every AES workload's fallback
  minimum is within the copy's own spread. Two ChaCha20-Poly1305 minima in the
  first sample, code this change does not touch, sit just past it: seal on
  1,200 B at +30.2% against the copy's +27.5%, and open on 16 KiB at +9.2%
  against +5.4%; both are faster than `main` in the second and third samples.
  `aesHeaderMask`'s minimum, +10.9% and +15.5% in
  the first two samples, is −14.1% in the third, the longest, run on an idle
  machine. The arm adds one `nish_aes_hw` call, a compare and a branch to each
  single-block encrypt. That is a few nanoseconds against the ~410 ns the
  bitsliced batch costs, under 2%, so it cannot account for a 10% minimum; the
  first two minima were the machine's scatter.

So the fallback is not slower than `main`: at the median within the
pre-registered band on all nine workloads, and at the minimum, on every AES
workload, within the noise this machine shows.

**Against `ce9d394` itself, a fourth sample.** The three samples above read
the fallback against `main`'s build, not against the commit the bar names. The
fourth reads it against `ce9d394`. `bench/aes-gcm.ts` came after `ce9d394`, so
`main`'s copy of it (byte-identical at `b515c1b`) was built in a `ce9d394`
worktree against that commit's own `std/` and `build/nish`, which the 0.18.0
seed from its `scripts/fetch-seed.sh --force` bootstrapped. It was built with
`--profile speed`, as `bench/aes-gcm.mjs` builds its baseline, and printed
`--check`'s pinned checksum, 2203470130. Then, on `main`'s build at
`b515c1b`:

`NISH_AES=soft node bench/aes-gcm.mjs --self --binary <ce9d394 build> --runs 48`

That is 48 rounds of three columns after one warm-up. Every run printed the
same checksum, 1163276789. The host was the same model as the kernel's above
(family 6, model 207; `nproc` 4 under KVM; Ubuntu clang 18.1.3), with AES-NI
present, which `soft` does not use. The machine was otherwise idle. The load
average was 0.87, 0.49, 0.20 before the run (the tail of `main`'s build had
just finished) and 0.94, 0.56, 0.24 after. The bench prints `ce9d394` against
the fallback; the table reads it the other way, so + means the fallback was
slower than `ce9d394`:

| Workload | soft min / median ms | `ce9d394` min / median ms | soft against `ce9d394`, min / median | band (copy), min / median |
| --- | ---: | ---: | ---: | ---: |
| AES seal, 16 KiB | 34.38 / 45.46 | 35.99 / 47.79 | −4.5% / −4.9% | −0.2% / +3.1% |
| AES open, 16 KiB | 34.26 / 45.87 | 36.07 / 48.14 | −5.0% / −4.7% | +0.2% / +0.3% |
| AES seal, 1,200 B | 36.02 / 47.81 | 37.76 / 50.26 | −4.6% / −4.9% | +0.3% / +0.1% |
| AES open, 1,200 B | 36.68 / 47.86 | 38.03 / 49.56 | −3.5% / −3.4% | −1.4% / +0.9% |
| ChaCha seal, 16 KiB | 10.19 / 13.75 | 10.82 / 14.04 | −5.8% / −2.1% | +0.5% / −2.1% |
| ChaCha open, 16 KiB | 10.22 / 13.52 | 10.75 / 14.05 | −4.9% / −3.8% | +1.0% / +0.3% |
| ChaCha seal, 1,200 B | 11.10 / 14.58 | 11.66 / 15.04 | −4.8% / −3.1% | +1.2% / −0.8% |
| ChaCha open, 1,200 B | 11.22 / 14.60 | 11.61 / 15.04 | −3.4% / −2.9% | +0.3% / −0.3% |
| `aesHeaderMask` | 21.47 / 28.19 | 21.29 / 27.63 | +0.8% / +2.0% | −0.2% / −0.3% |

On this run the byte-identical copy stayed within
1.4% of the baseline at the minimum and 3.1% at the median. So the 3.0% band
measures the change here, not the machine. Against it:

- **At the minimum the fallback meets the pre-registered bar** on all nine
  workloads. Eight are faster than `ce9d394`. The ChaCha20-Poly1305 rows,
  code the change does not touch, are faster by as much as the AES rows,
  so that gain comes from what else moved between `ce9d394` and `b515c1b`,
  not from the fallback. `aesHeaderMask` is +0.8%, inside 3.0%.
- **At the median the bar holds too**: the worst figure is `aesHeaderMask`'s
  +2.0% against 11.1%.

So, against `ce9d394` on a host whose noise stays inside the band, the
fallback is not slower than S5's baseline at the minimum or the median on any
of the nine workloads: the pre-registered bar holds as written.

**What the bar does not settle.** It is a raw comparison with `ce9d394`, and
between `ce9d394` and `b515c1b` the comparator itself moved: the ChaCha20-Poly1305
rows, which the change does not touch, ran 3.4% to 5.8% faster at the minimum
and 2.1% to 3.8% at the median. The four bulk AES rows moved by the same
amount, so on them the fallback's own cost reads as near zero either way.
`aesHeaderMask` did not: it is the workload that isolates the single-block
encrypt, where the arm adds its call and branch, and it is the one row that
went slower. If the same drift applied to it, the fallback's own cost there
would be about 4% to 7% at the minimum, above the 3.0% band, and 4% to 6% at
the median, inside 11.1%. That is above the under-2% estimated for the arm
above. Nothing here shows the drift does apply to a single-block workload, so
this sample leaves the drift-corrected minimum open rather than failing it.
Settling it takes a comparator with the drift removed: `b515c1b` with the arm
taken out, timed against the fallback in the same interleaved rounds.

#### S3a: the bar kernels without a surface

S3's bar (§7) asks whether a kernel written with `nish:simd` is at least 1.5x
faster than the same kernel in fair scalar Nish (§3.2.1), on a numeric
program from `bench/` and on `bench/scan.ts`'s depth counting. S3a answers
that question before any surface exists. It writes each kernel in C's portable
`vector_size(16)` vectors, which lower to the same LLVM vector IR `nish:simd`
would emit, and times that against scalar Nish.
[`bench/simd-s3a.mjs`](../bench/simd-s3a.mjs) builds and times four forms of each
kernel from [`bench/simd-s3a/`](../bench/simd-s3a/) (S3 added a fifth, `nish:simd`; see S3 below):

1. **C vector**, the stand-in for `nish:simd`: `clang -O3 -ffp-contract=off`,
   no `-march`, so x86-64's baseline SSE2.
2. **C scalar**, the same build, written the way the scalar Nish forms are.
3. **Nish checked**: `nish --link --profile speed`, with checked indexing and
   the guards #561 needs to prove each access.
4. **Nish unchecked**: the same, through `uncheckedGet`.

The scalar forms do the vector form's work. Their integer arithmetic wraps
(`wrappingAdd`) where the lanes do, and they keep one accumulator for every
lane, so every form adds in the same order and prints one checksum. The
harness refuses to time a row whose forms disagree. It also refuses a vector
form whose source includes a target intrinsic header or calls a
`__builtin_ia32_`, `__builtin_neon_` or `__builtin_aarch64_` builtin, or whose
`clang -O2` IR calls an `llvm.x86.` or `llvm.aarch64.` intrinsic. Two probes
check that refusal on every run. One is an x86-64 `_mm_sad_epu8`, which lowers
to `llvm.x86.sse2.psad.bw`. The other is an AArch64 `vqtbl1q_u8`, which lowers
to `llvm.aarch64.neon.tbl1` and is compiled with `--target=aarch64-linux-gnu
-ffreestanding`.

The kernels:

- **mat-vec** is the spectral-norm matrix-vector product: `N = 2000`, 100
  rounds, adapted from `bench/spectral.ts`. The vector form computes four
  `i32` indices per step in one `i32x4` and keeps two `f64x2` accumulators.
  The scalar forms keep four `f64` accumulators and compute their indices
  with `wrappingAdd`.
- **depth** is `bench/scan.ts`'s depth counting over a 1 MiB document, 500
  rounds. Each round rewrites one bracket pair, so no round's answer can be
  hoisted. A row is one document. **s0** repeats S0's piece, dense in
  structure. **log** repeats a log-shaped record whose long message holds
  no structural byte. The scalar forms run S0's byte-at-a-time state
  machine. The vector form classifies 16 bytes at once (`"`, `\`, and `{`,
  `}`, `[`, `]` by OR-ing `0x20`). It skips a block in which none of them
  occurs, and otherwise walks the hit mask with `ctz`. That mask is one
operation beyond element-wise arithmetic: the block's `<16 x i1>` compare
result is turned into a 16-bit integer (a bool vector, `ext_vector_type(16)`,
copied into a `uint16_t`, which is a portable `bitcast <16 x i1> to i16` in
the IR). `nish:simd` would need that bitmask as an operation of its own.

Taken at `46a1e4d` in #658, that PR's kernels-and-harness commit; the kernels have not
changed since. The machine was a KVM container on an `Intel(R) Xeon(R)
Processor @ 2.80GHz` (lscpu: family 6, model 85; 4 vCPUs; SSE4.2, AVX2 and
AVX-512F present, none of them used, since no `-march` is given), running
Ubuntu 24.04.5 LTS with Ubuntu clang 18.1.3. The command was `node bench/simd-s3a.mjs --self
--runs 15`: 15 rotating rounds of 5 after one warm-up. `--self` adds a
byte-identical copy of form 3, timed in the same rounds, and its ratio to
form 3 is the noise band. No AArch64 machine was at hand, so **there is no
AArch64 figure**. The AArch64 side was checked only for portability, by
cross-compiling the vector forms' IR, which calls no `llvm.aarch64.`
intrinsic.

| mat-vec (checksum 901781) | min | median |
|---|---:|---:|
| 1 C vector | 381.4 ms | 447.0 ms |
| 2 C scalar | 486.0 ms | 558.3 ms |
| 3 Nish checked | 671.7 ms | 737.8 ms |
| 4 Nish unchecked | 652.5 ms | 747.4 ms |
| 3 Nish checked, copy | 659.3 ms | 717.6 ms |

| depth, s0 (checksum 680640) | min | median |
|---|---:|---:|
| 1 C vector | 397.0 ms | 442.0 ms |
| 2 C scalar | 706.1 ms | 813.7 ms |
| 3 Nish checked | 753.4 ms | 800.0 ms |
| 4 Nish unchecked | 745.5 ms | 804.3 ms |
| 3 Nish checked, copy | 724.3 ms | 822.3 ms |

| depth, log (checksum 176206) | min | median |
|---|---:|---:|
| 1 C vector | 133.6 ms | 172.9 ms |
| 2 C scalar | 667.6 ms | 749.2 ms |
| 3 Nish checked | 531.7 ms | 606.7 ms |
| 4 Nish unchecked | 530.9 ms | 615.1 ms |
| 3 Nish checked, copy | 522.4 ms | 634.2 ms |

Building the depth document without scanning it costs 5.4 ms in C and 5.9 ms
in Nish, about 1% of the smallest Nish row, so it is left in the figures.

| Ratio, min / median | mat-vec | depth s0 | depth log |
|---|---:|---:|---:|
| **1 over 3** (the bar) | **1.76x / 1.65x** | **1.90x / 1.81x** | **3.98x / 3.51x** |
| 1 over 4 | 1.71x / 1.67x | 1.88x / 1.82x | 3.97x / 3.56x |
| 1 over 2 | 1.27x / 1.25x | 1.78x / 1.84x | 5.00x / 4.33x |
| 3 over its copy (the band) | 0.98x / 0.97x | 0.96x / 1.03x | 0.98x / 1.05x |

The band is within 5% on every row. Every ratio of form 1 over form 3 is at
least 1.65x, far outside it.

**Whether the scalar forms vectorised.** Clang reported this with
`-Rpass=loop-vectorize` and `-Rpass=slp-vectorizer` at `-O3`. The Nish forms
were emitted with `nish -g` first, so each remark names a source line. The
plan's way was to grep `opt -O3`'s output for `<2 x double>` in the kernel's
body. That does not work here, because at `-O3` the kernel is inlined into
`nish_main` and no kernel body is left to grep.

- **mat-vec: yes, all three scalar forms.**
  - The SLP vectoriser packs the four accumulators into `<2 x double>` pairs.
    The remark points at the line that sums them (`av[i] = s0 + s2 + (s1 +
    s3)`).
  - The inner loop runs without a bounds check, which is #561's guard at work.
    That is why forms 3 and 4 time the same.
  - The one `loop-vectorize` remark in each form is the driver's
    initialisation loop, not the kernel.
  - What form 1 keeps over them is its index arithmetic. It computes four
    `i32` indices per `i32x4` operation, while the scalar forms compute two
    per `<2 x i32>`.
- **depth: no loop vectorised** in forms 2, 3 or 4. The state machine
  carries the depth, the string state and the escape across every byte.
  Nish's form 3 is faster than the C scalar form on log (531.7 against
  667.6 ms). That is a property of the two builds' code layout, not of the
  bar, which compares against form 3.

**The reading.** Both kernels clear 1.5x at the default target. mat-vec
clears it by 1.65x at the median, even though scalar Nish already vectorises
the loop. The byte scan clears it by 1.81x on a dense document and 3.51x on
a sparse one. Against C scalar (form 2), mat-vec's vector form is only
1.27x / 1.25x faster. Its 1.65x over form 3 is partly a gap of about 1.3x
between scalar Nish and scalar C on the same loop, which this stage does not
diagnose. Both are SLP-vectorised to `<2 x double>`. The bar compares against
form 3 as written, so the verdict stands. The depth kernels clear 1.5x
against form 2 too. By the order decided in §7 (2026-10-16), **S3's design is
written next**. It is written: Q10 decided on 2026-10-30 to build `nish:simd` (§3.2),
and S6c's classifier, which might have covered the byte half, was found not reachable. The figures are x86-64's only.

#### S3: the bar kernels in `nish:simd`, the bar met

S3's last stage writes S3a's two kernels with `nish:simd` and times them as
form 5 in `bench/simd-s3a.mjs`, against the same bar: at least 1.5x over form
3, scalar Nish with checked indexing. The two files are
`bench/simd-s3a/mat-vec-simd.ts` and `bench/simd-s3a/depth-simd.ts`.

- **mat-vec** is form 1's kernel written in Nish:
  - two `f64x2` accumulators over an `i32x4` of indices, which wraps as the
    scalar forms' `wrappingAdd` does;
  - the halving is `shr(…, 1)` rather than a division, which is exact
    because `ij * (ij + 1)` is not negative below N = 2000;
  - each pair of lanes reaches `f64` through `extract` and `toF64`, because
    the surface has no lane conversion;
  - `sum` adds the last pair in lane order, so every form prints checksum
    901781.
- **depth** loads sixteen bytes with `loadU8x16`. It ORs four `eq` masks
  (quote, backslash, and the brackets after folding `[`/`]` into `{`/`}`).
  A block whose `any` is false is skipped. The others walk `bitmask`'s set
  bits, lowest first, with `31 - Math.clz32(bits & (0 - bits))`. The state
  machine stays in locals: in a first draft a heap object carried it, and
  that draft reached only about 1.4x on log. A byte-wise loop finishes the last partial block.
  The checksums are form 3's, 680640 and 176206.

Neither IR calls an `llvm.x86.*` or `llvm.aarch64.*` intrinsic. The script
refuses to time a vector form, C or `nish:simd`, whose source or IR does.

The run was `node bench/simd-s3a.mjs --self --runs 15`: 18 rotating rounds of
six columns after one warm-up, at `199f5436` (rebased from `3424609a`; `bench/simd-s3a/` and its script are unchanged), on an Intel Xeon Processor @
2.30 GHz (x64, 4 vCPUs), Ubuntu clang 18.1.3. All times are in ms.

| kernel | 1 C vector | 3 Nish checked | 5 Nish simd | 3's copy | **5 over 3 (the bar)** | 1 over 5 | met |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| mat-vec | 360.0 / 369.7 | 615.0 / 625.0 | 345.6 / 351.1 | 613.9 / 624.0 | **1.78x / 1.78x** | 0.96x / 0.95x | yes |
| depth s0 | 405.8 / 418.8 | 637.3 / 657.6 | 391.9 / 406.8 | 640.3 / 661.9 | **1.63x / 1.62x** | 0.97x / 0.97x | yes |
| depth log | 129.6 / 131.6 | 527.6 / 543.7 | 140.6 / 142.9 | 528.7 / 561.4 | **3.75x / 3.81x** | 1.08x / 1.09x | yes |

Each cell is min / median. Form 3 over its copy, the noise band, is 1.00x /
1.00x on mat-vec, 1.00x / 1.01x on s0 and 1.00x / 1.03x on log.

**The reading.** All three rows meet the bar, at the minimum and at the
median, by more than the noise band.

- On mat-vec and s0, form 5 is at or a little under form 1's time.
- On log, the sparse document, it is 8 to 9% behind form 1. There most blocks
  are skipped, and the cost left is the per-block `any` test and the
  bit-walk's loop. C's form walks the same mask.
- C vector over Nish checked is 1.69x, 1.57x and 4.13x at the median on this
  machine, against S3a's 1.65x, 1.81x and 3.51x on a Xeon @ 2.80 GHz. The
  ratios move with the machine, and so the bar is read within one run, as
  here. The figures are x86-64's only.

Since the bar is met, no IR comparison is recorded.

### 2.4 `JsonTokenizer` after json-parity: the gap S6 is aimed at

`std/json`'s reader, which S1 measured, is no longer where the JSON gap is.
The json-parity run (#597) moved the work to `nish/json-tokenizer`,
`nish/json-value` and `nish/json-typed`, and measured them against simdjson,
yyjson, RapidJSON, serde_json and Go with `bench/json-compare`. The figures
below are the record at `06645ecf` ([BENCHMARKS.md](BENCHMARKS.md), the
json-compare section, #632). Each is Nish's minimum ns per document; each
factor is that minimum over the comparator's, so 2.00x means the comparator
is twice as fast. The noise band is Nish against a byte-identical copy of
itself in the same rounds.

| Workload | Nish min ns/doc | simdjson | yyjson | serde_json | RapidJSON | band |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| tokenize twitter.json (631,514 bytes) | 1,247,246 | 2.35x | 3.14x | 1.08x | 0.94x | 0.9% |
| tokenize citm_catalog.json (1,727,204 bytes) | 2,397,781 | 1.84x | 2.20x | 1.25x | 1.19x | 2.5% |
| tokenize canada.json (2,251,051 bytes) | 21,986,700 | 3.83x | 6.25x | 3.29x | 2.22x | 6.9% |
| typed, citm_catalog.json | 3,164,937 | 3.63x | — | 1.43x | — | 0.1% |
| serialize, citm_catalog.json | 870,432 | 2.54x | — | 2.12x | — | 1.1% |

None of these paths uses a vector. `JsonTokenizer`'s three run loops,
`jsonTokSkipBlank`, `jsonTokSkipDigits` and `jsonTokSkipPlain`
(`std/json-tokenizer.ts`), read one byte at a time; #614 took the
bounds-checked call out of each byte but kept the loop scalar, and LLVM does
not vectorise a loop that can stop at any byte. `indexOfAny` cannot stand in
for them as it is. It searches a `string`, and the tokenizer reads a `u8[]`.
It finds the first byte *in* a set of at most 16, and the tokenizer wants the
first byte *outside* a class: a string body runs until `"`, `\`, any of the 32
control bytes or a byte of 128 or more, 162 bytes in all. And S1 measured its
call at about 116 instructions, most of it splatting the set on every call
([§2.3](#s1-stdjson-on-indexofany-the-bar-missed)).

Two more things sit behind the factors, and neither is a vector:

- **canada.json is numbers.** At this record `numberF64` took Clinger's fast
  path for at most 15 significant digits and a decimal exponent within ±22,
  and called `parseFloat`, which is glibc's `strtod`, for every other number.
  canada's numbers have 16 to 17 significant digits, so every one took
  `strtod`, and #614 measured it at about 56% of canada's tokenize time; the
  rest alone would run at about 150 MB/s. yyjson and simdjson read such
  numbers with Eisel–Lemire, which needs a 64×64→128-bit multiply and a table
  of 128-bit powers of five. S6b has since put it in `numberF64` (§6, *S6b*).
- **The typed row flatters simdjson.** Its On-Demand reader decodes only
  `performances` and skips the rest of the document (the row says so), while
  Nish's typed decode reads the whole document through the tokenizer. The
  fair comparison is serde_json's 1.43x; simdjson's 3.63x bounds what a
  structural index could buy.

---

## 3. The options

Every option is judged on the same eight questions: cost, what it buys, what
it withdraws, the TypeScript reading, Node, wasm and N-API, constant-time
code, and the rolling freeze. The table is the summary; the subsections give
the reasons.

| | (a) Runtime kernels | (b) `nish:simd` types | (c) Target intrinsics | (d) Auto-vectorisation and `-march` |
| --- | --- | --- | --- | --- |
| Cost | S–M per kernel; a new runtime unit and its ceiling | L: a type family, the checker, emitter, `nish.mjs` | L, and again for every ISA | S for a flag; ongoing for loop shapes |
| Buys | the byte scans of §2.2 | hand-written numeric and byte kernels | everything, on one ISA | ~10% on some float kernels (§2.3) |
| Withdraws on 0.x | nothing | nothing (a new module) | nothing at first; a promise per ISA after | nothing as a flag; the default is not moved |
| TS reading | A: the `std` loop | A, if integer lanes wrap by name | D, or an emulator | A: no source change |
| wasm | the scalar loop, or simd128 | simd128, or scalarised by LLVM | none | `-msimd128` as the wasm level |
| CT checker | outside `expose` unless listed | inside the baseline it reads | outside it (CT-16) | outside it, at any level above the baseline |
| Freeze | `src/` from the next release | `src/` from the next release | — | none |

### 3.1 (a) Runtime kernels, chosen at run time

**What.** These are C functions in the style of `nish_str_index_of`, in a new
translation unit, `runtime/runtime-simd.c` (the name is open). They cannot go
in `runtime/runtime.c`: its ceiling is 3,606 bytes and it measures 3,606
([wp7-runtime.md](wp7-runtime.md#runtime-additions-and-budget)), and wp7's
rule is that a new surface gets its own unit and its own ceiling rather than
borrowing room. Two candidates:

1. **Find the first byte from a small set**, starting at an offset. For JSON
   the set is a quote and a backslash, or the structural bytes. For the lexer
   it is the end of a comment or a string. This is what `memchr` does for one
   byte. It is written once with SSE2 or NEON, which every 64-bit target has,
   so it needs no dispatch at all.
2. **Classify a block.** This gives a 64-bit mask with one bit per byte that
   belongs to a set, which is simdjson's first stage. It is only built if (1)
   misses its bar (§7), which it did. For JSON it answers several masks per
   64-byte block: quotes, backslashes, and the bytes `{}[]:,`. The escaped
   quotes and the bytes inside strings come out of those masks with
   simdjson's bit arithmetic, and a reader walks the set bits with a count of
   trailing zeros, so a structural byte costs a few instructions instead of a
   call.

A wider path (AVX2) is compiled with `__attribute__((target("avx2")))` and
chosen lazily, per kernel, on that kernel's first call. Each kernel is called
through a pointer that starts at a resolver. The resolver asks the CPU
directly, with `cpuid` and `xgetbv`, stores the path it picks and calls it.
It does not use `__builtin_cpu_supports`: that links libgcc's
`__cpu_indicator_init` constructor into every program, which #518 measured
taking `examples/hello.ts` from 4,712 bytes to 10,000 and its run 374
instructions longer (`runtime/runtime-simd.c`,
[wp7-runtime.md](wp7-runtime.md#the-vector-unit)). A later call goes straight to the stored path. Nothing
runs when the program starts, so a program that never calls a kernel pays
nothing, in time or in instructions, and `bench/instructions.json` cannot
move for it. glibc's `memchr` and simdjson also choose their paths at run
time. The binary stays a baseline binary.

**How a program reaches it.** Through a `std/text` function. Its working name
is `indexOfAny(text, bytes, from)`, and the name is open. The function checks
its arguments and clamps `from`, then hands the walk itself to one inner
function, the plain Nish loop over the bytes. The compiler recognises the
exported function by module and name, replaces that one inner call with the
kernel, and emits the rest of the body as written. So the argument checks and
the answer at the edges are the `std` file's, whichever way the program is
compiled. This is `std/threads.ts`'s mechanism. There the compiler replaces
the one call that walks the range (`mapRange` in a map, `reduceBlocks` in a
reduce) with the parallel region (`src/features/parallel/emit.ts`), and the length
check and combine order stay as written
([wp29](wp29-thread-surface.md) §4.1).

**TypeScript reading: class A.** Under Node the loop is the function, so
nothing needs translating and `runtime/nish.mjs` gains nothing. A golden pins
that the native and Node answers agree, as every builtin's does.

**wasm and N-API.** `--profile wasi` compiles the runtime units against wasi-libc.
The kernel there keeps a portable scalar fallback, or gets a `wasm_simd128.h`
path under `-msimd128` (§5). `runtime-wasm.c` has no strings, so freestanding
wasm has nothing to call it with. An N-API addon is built with the speed
flags, so it gets the native kernel unchanged.

**Cost.** The new unit costs what each of its siblings did:
- a ceiling constant in `tests/runtime-budgets.js`, set at the next 256-byte boundary
  above its first measurement, with a row in wp7's budget table and in
  MASTER_PLAN §2's table of units. The AVX2 path and the resolver count
  against that ceiling.
- its place in `scripts/build.sh`'s list of the units that `runtime.c`
  brings with it, for every profile that links strings, wasi included. The
  compiler's `--link` hands `scripts/build.sh` only `runtime/runtime.c`
  (`src/compile.ts`), so the pairing there is the one link change.
- tests that run the scalar, SSE2 or NEON, and AVX2 paths on the same inputs.

`-ffunction-sections -Wl,--gc-sections` drops it from a program that does not
call it, as it does for the other units. The instruction gate pins glibc to its SSE2 routines
(`PINNED_LIBC` in `bench/run.mjs`, [bench/README.md](../bench/README.md)), so
the runtime's own choice of path needs a way to be pinned too, such as an
environment variable the resolver reads. Otherwise a counted program's count depends
on the host.

**What it withdraws.** Nothing. It adds a `std` function, and every existing
program's IR is unchanged.

**What it does not buy.** Numeric code, and any scan whose step is not "find
the next byte from this set".

**CRC-32 on the same seam.** `nish/compress/checksum`'s `Crc32.update` hands
its checked window to one private walker, `crc32Walk`, and the compiler
branches in front of that call on `nish_crc32_hw` (`isCrc32Seam` in
`src/features/simd/kernels.ts`, `emitSumKernelArm` in `src/codegen/emit.ts`), so the
slicing-by-8 tables stay the fallback and the answer at the edges stays the
`std` file's. The kernels are `runtime/runtime-checksum.c`, a unit of its own
with its own ceiling: PCLMULQDQ folding then a Barrett reduction on x86-64
(never SSE4.2's `crc32`, which is CRC-32C), and the ARMv8 CRC32 instructions on
AArch64, found through `AT_HWCAP` or `sysctl`. A PMULL fold in front of the
CRC32 instructions was built and measured on CI's AArch64 runner, then
dropped: 20.6 GB/s at 1 MiB and 21.0 GB/s at 64 KiB, against the instructions'
24.9 and 27.0 GB/s. Each is compiled with
`target(...)` alone. The path is chosen once per process; `NISH_CRC32=soft`
pins the tables. `tests/simd/crc32.c` holds every path to a bit-at-a-time
reference, and `bench/crc32.mjs` measures 64 B to 1 MiB and a gzip round trip
on each path ([bench/README.md](../bench/README.md)). The security record is
[compress.md](security/compress.md) (COMP-13).

Median ns/op from `node bench/crc32.mjs --self --runs 9` (9 rounds of 3 after
a warm-up) on an Intel Xeon at 2.10 GHz, x86-64, the PCLMULQDQ path:

| Workload | `default` (`pclmul`) | `default (copy)` | `soft` (`tables`) | Soft over default |
| --- | ---: | ---: | ---: | ---: |
| CRC-32, 64 B | 16 | 16 | 47 | 2.96x |
| CRC-32, 4 KiB | 188 | 193 | 1,434 | 7.63x |
| CRC-32, 64 KiB | 2,976 | 3,035 | 23,196 | 7.79x |
| CRC-32, 1 MiB | 50,746 | 53,482 | 465,955 | 9.18x |
| gzip compress, 1 MiB | 58,558,905 | 59,432,084 | 59,025,291 | 1.01x |
| gzip decompress, 1 MiB | 4,541,521 | 4,866,916 | 5,066,379 | 1.12x |

`default (copy)` is the same binary again, so the gap between the first two
columns is the noise band: 2 to 7% here. The CRC-32 rows clear it many times
over: about 22 GB/s from 4 KiB up at the median (19.6 to 20.7 GB/s at 1 MiB),
against 2.3 to 2.9 GB/s on the tables. The gzip rows do not: compressing is
match finding, and the 12% on decompressing is about twice the band, a gain
to read as small rather than as measured.

On AArch64, CI's `simd-arm64` job runs the same command each push and prints
its table in the step log. These are its medians at `43c4bbd` (the merge ref
`902ec83`), on the GitHub `ubuntu-24.04-arm` runner, the ARMv8 CRC32 path:

| Workload | `default` (`crc32`) | `default (copy)` | `soft` (`tables`) | Soft over default |
| --- | ---: | ---: | ---: | ---: |
| CRC-32, 64 B | 11 | 11 | 36 | 3.19x |
| CRC-32, 4 KiB | 186 | 187 | 1,172 | 6.30x |
| CRC-32, 64 KiB | 2,494 | 2,496 | 18,589 | 7.45x |
| CRC-32, 1 MiB | 41,826 | 41,819 | 299,178 | 7.15x |
| gzip compress, 1 MiB | 35,006,497 | 35,008,259 | 35,259,514 | 1.01x |
| gzip decompress, 1 MiB | 2,314,526 | 2,313,356 | 2,574,127 | 1.11x |

Here the copy column agrees with the default within 0.6% on every row, so the
band is under 1%. The CRC-32 rows run at 22.0 to 26.3 GB/s from 4 KiB up at
the median, against about 3.5 GB/s on the tables. The 11% on decompressing is
past this band, but it is still a small gain. The PMULL verdict above, 21.0
against 27.0 GB/s at 64 KiB and 20.6 against 24.9 at 1 MiB, measured on this
runner, is a 22% and a 17% gap, from one C-driver run: about twenty times the
bench's band.

(bcrypt's BMI2 and x86-64-v3 kernels were judged by the same bar:
[measured, not built](security/crypto-bcrypt.md#bmi2-and-x86-64-v3-measured-not-built).)

**Adler-32: measured, then shipped (S8).** Whether `adler32Update` would gain from a
vector kernel was measured before anything went near the runtime.
`bench/adler32/kernel.c` holds two candidates beside a scalar C copy of the
Nish loop. The SSSE3 one sums each 32-byte block with `_mm_sad_epu8` for `s1`
and with `_mm_maddubs_epi16` against the taps 32 down to 1 for `s2`. The NEON
one widens with `vpadalq_u8` and multiplies the column sums by the taps with
`vmlal_u16`. Both defer the modulo for NMAX bytes, as the Nish loop does, and
`-O2` builds them with `target("ssse3")` alone; NEON is AArch64's baseline.
`kernel verify` holds each to the scalar reference on every length to 4 KiB at
every offset mod 16, and on lengths about NMAX and its multiples, over random
bytes and all-`0xff` bytes. `bench/adler32.mjs` then times `adler32Update`, a
byte-identical copy of it, the kernel and the scalar C at 64 KiB and 1 MiB
([bench/README.md](../bench/README.md#adler-32)). The bar: the kernel ships on
an architecture only if it is at least 20% faster than `adler32Update` at both
sizes, and the gain is larger than the noise band. The band is the copy's larger
distance from `adler32Update`, taken at the minimum and at the median.

ns/op from `node bench/adler32.mjs --runs 16` (16 rounds of 4 after a warm-up)
at `9046339`, on an Intel Xeon at 2.10 GHz, x86-64, the SSSE3 kernel:

| Size | `adler32Update` min / median | copy min / median | SSSE3 min / median | scalar C median | Gain at the median | Band |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 64 KiB | 18,439 / 22,719 | 17,569 / 22,691 | 2,546 / 3,199 | 20,806 | 610% | 4.7% |
| 1 MiB | 328,254 / 375,586 | 283,355 / 368,880 | 41,652 / 53,562 | 343,377 | 601% | 13.7% |

That is 2.8 to 2.9 GB/s on `adler32Update` against 19.6 to 20.5 GB/s on the
kernel. An earlier run of 12 rounds read 588% (band 26.7%) and 662% (band
3.4%). The scalar C column runs within about 10% of `adler32Update`, so the
gap is the vectors, not the compiler.

On AArch64, CI's `simd-arm64` job runs `--check` and then `--runs 12` on each
push and prints the table in its step log. These figures are from `9046339`
(the merge ref `c916a3f`), on the GitHub `ubuntu-24.04-arm` runner, with the
NEON kernel. It agreed with the scalar reference on all 131,128 cases `verify`
ran then. It now runs 131,144, adding the lengths either side of the kernel's
5,536-byte stretch:

| Size | `adler32Update` min / median | copy min / median | NEON min / median | scalar C median | Gain at the median | Band |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 64 KiB | 21,612 / 21,699 | 21,646 / 21,691 | 2,848 / 2,878 | 33,096 | 654% | 0.2% |
| 1 MiB | 346,255 / 347,110 | 345,911 / 347,366 | 47,337 / 48,164 | 530,742 | 621% | 0.1% |

That is 3.0 GB/s on `adler32Update` against 21.8 to 22.8 GB/s on the kernel.
Here the scalar C copy takes half again as long as `adler32Update`, so on this
runner too the gap is the vectors.

**Verdict.** SSSE3 clears the bar at both sizes, many times over the band,
and NEON clears it at both sizes too, so S8 ships both on CRC-32's seam.
`runtime/runtime-checksum.c` holds the kernels and `nish_adler32_hw`, the
resolver, which answers once per process; `NISH_ADLER32=soft` pins the Nish
loop. On x86-64 it reads CPUID leaf 1, ECX bit 9 (SSSE3); NEON is baseline on
little-endian AArch64, so it asks nothing there; a stub covers wasm32, i686,
ARMv7, big-endian AArch64 and toolchains without the intrinsic headers.
`adler32Update` hands its checked window to a private `adler32Walk`, the call
`isAdler32Seam` finds and `emitSumKernelArm` branches in front of; on wasm no
branch is emitted. `bench/adler32/kernel.c` keeps its own copies of the
kernels, so the measurement above stays reproducible whatever the runtime
becomes.

The tests are CRC-32's: `tests/simd/adler32.c` against a scalar reference
(with a guard page at each end), the `adler32 kernel` section of
`tests/run.js` (`std_compress_adler_paths` and `std_compress_adler_diff` with
`NISH_ADLER32` unset and `soft`, a call counter that proves which path ran,
the Darwin and stub targets compiled, and the wasi build), a runtime budget
(`runtime-checksum.c` to 1,280 bytes of text), COMP-16 in
[compress.md](security/compress.md), and the compression guide page.

`node bench/adler32.mjs --self --runs 9` times what a program gets:
`adler32Update` with `NISH_ADLER32` unset against `soft`, ns/op at the median,
on the same Xeon:

| Size | default | default (copy) | `soft` | `soft` over default |
| --- | ---: | ---: | ---: | ---: |
| 64 KiB | 3,297 | 3,112 | 22,409 | 6.80× |
| 1 MiB | 57,671 | 54,770 | 364,945 | 6.33× |

CI's `simd-arm64` job runs the same `--self` table on AArch64 on each push.

#### S10: ChaCha20 on vectors

ChaCha20 is 32-bit adds, XORs and rotates with no table, so it was the
strongest vector candidate left in `std/crypto` after AES-GCM (S5), SHA-256
(S9) and CRC-32. Both routes were measured first, nothing shipped:
`bench/chacha20.mjs` (the [bench README](../bench/README.md#chacha20-on-vectors)
says how) times ChaCha20-Poly1305 seal and open at 64 B, 1 KiB, 16 KiB and
1 MiB, and each half alone on 16 KiB, with the std AEAD's Nish keystream
(`nish`), a byte-identical copy of that binary (the band), and a copy of the
std file whose keystream loop hands a buffer of four blocks or more to C:
a scalar C copy of the Nish loop, four blocks in portable `vector_size(16)` C
(`vec128`, the IR `nish:simd` would lower to, so §3.2's 1.5x bar is read on
it) and eight in AVX2 behind a CPUID check (the widest path, so §3.1's 20%
bar is read on it). NEON is the fourth path on AArch64. Every path agreed
with the scalar reference on 8,712 cases and RFC 8439 §2.4.2's vector before
any timing.

Two runs of ten interleaved rounds at `e1ae4a85`, on an Intel Xeon at
2.10 GHz (4 vCPU), `--profile speed`, gains over `nish` at the minimum:

| Size | `vec128` run 1 / run 2 | AVX2 run 1 / run 2 | Band run 1 / run 2 |
| --- | ---: | ---: | ---: |
| seal 64 B | 1.06x / 1.00x | 8.2% / 2.5% | 1.9% / 3.3% |
| seal 1 KiB | 1.06x / 1.17x | 48.1% / 44.3% | 3.5% / 3.7% |
| seal 16 KiB | 1.20x / 1.20x | 56.0% / 49.8% | 1.5% / 4.0% |
| seal 1 MiB | 1.11x / 1.20x | 51.0% / 57.8% | 3.8% / 0.7% |
| open 64 B | 1.07x / 0.95x | 2.7% / -3.8% | 7.1% / 2.3% |
| open 1 KiB | 1.24x / 1.15x | 52.8% / 39.2% | 4.9% / 5.5% |
| open 16 KiB | 1.25x / 1.23x | 59.7% / 55.5% | 4.3% / 3.8% |
| open 1 MiB | 1.26x / 1.17x | 55.4% / 41.9% | 4.3% / 4.6% |
| ChaCha20 16 KiB | 1.32x / 1.33x | 96.4% / 96.8% | 3.4% / 0.8% |
| Poly1305 16 KiB | 0.98x / 0.99x | -0.1% / -0.9% | 2.9% / 4.1% |

(The two runs' last line misread its own rows as missing everywhere; the
verdict is now computed from the rows it prints.)

**Verdicts.** The runtime kernel's bar, at least 20% over `nish` beyond the
band in two runs, is met by AVX2 at every AEAD size from 1 KiB, by 39.2% to
59.7% against a band of 0.7% to 5.5%. 64 B is under the kernel's four
blocks, so its row runs the Nish loop in every column and shows no change.
`nish:simd`'s bar, 1.5x over scalar Nish, is missed: four 128-bit lanes reach
1.33x on the keystream alone and 1.26x at most on the AEAD, since ChaCha20's
rows need a shuffle between the column and diagonal rounds and Poly1305's
share is untouched. So a `nish:simd` ChaCha20 is not built, whenever #1064's
rotates land. **Poly1305 is declined**: a C copy of the Nish code is within
the band of it (−2.5% to +3.9%), so the Nish 26-bit limbs are not what a
kernel would beat, and a vector Poly1305 would be a different algorithm with
its own constant-time record, for at most the half of the AEAD that is left.
WP41 S3 has since changed the Nish limbs themselves: on x86-64 and AArch64 they
are 64 bits wide, on `mulHigh`
([wp41-mul-high.md](wp41-mul-high.md#s3-poly1305-on-64-bit-limbs)), so the C
copy this paragraph timed is a copy of the code wasm32 and Node still run.

**Shipped.** `runtime/runtime-chacha20.c` takes `chacha20XorInto`'s
keystream for a window of 256 bytes or more: eight blocks a step in AVX2
(compiled with `target("avx2")` alone, so the binary stays baseline) then
four in 128-bit lanes, or four in NEON on AArch64, with any tail and anything shorter
left on the Nish block. Since 2027-01-02 the kernel takes those too, in a
one-block loop of its own (CHACHAHW-4,
[security/crypto-chacha20-hw.md](security/crypto-chacha20-hw.md)). `nish_chacha20_hw` checks CPUID leaf 7's AVX2 bit and
the OS's YMM state once per process; `NISH_CHACHA20=soft` pins the Nish loop;
wasm32 and big-endian targets get a stub that answers 0. The compiler's
`isChacha20Seam` (`src/features/simd/kernels.ts`) matches only std's function and branches
on the resolver at each call (`emitKernelArm`), so the Nish loop stays the
fallback and the Node reading. The kernel refuses a window past
`INT32_MAX - 64` (CHACHAHW-1) so the Nish code panics where it would have,
and wipes its keystream, state and lanes before it returns; the constant-time
argument and what a wipe cannot reach are
[crypto-chacha20-hw.md](security/crypto-chacha20-hw.md)'s. The shipped
column, one run of twelve interleaved rounds at `98921dcb` on the same
machine, MB/s at the minimum time; the gain over `nish` and the band are of the medians, so at 64 B the two can differ in sign:

| Size | `nish` (soft) | `nish` copy | `vec128` | AVX2 (bench) | Shipped | Shipped over `nish` | Band |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| seal 64 B | 128 | 126 | 133 | 132 | 128 | −1.8% | 5.7% |
| seal 1 KiB | 257 | 257 | 293 | 361 | 545 | 2.09x | 0.2% |
| seal 16 KiB | 277 | 279 | 322 | 416 | 655 | 2.22x | 1.0% |
| seal 1 MiB | 278 | 274 | 326 | 407 | 635 | 2.30x | 3.9% |
| open 64 B | 132 | 130 | 134 | 132 | 130 | +4.3% | 9.0% |
| open 1 KiB | 259 | 257 | 300 | 365 | 542 | 2.14x | 4.0% |
| open 16 KiB | 281 | 279 | 330 | 406 | 646 | 2.29x | 8.0% |
| open 1 MiB | 272 | 269 | 321 | 404 | 615 | 2.27x | 2.4% |
| ChaCha20 16 KiB | 391 | 394 | 507 | 755 | 1,957 | 5.05x | 0.9% |
| Poly1305 16 KiB | 988 | 992 | 995 | 991 | 993 | −0.2% | 1.0% |

The shipped kernel runs the same AVX2 rounds as the bench's, and in a C
harness the two run within 20% of each other, 1.4 to 2.0 GB/s on 16 KiB; the
bench's AVX2 column is slower inside the AEAD for its prototype seam (a
`declare function` in a copy of the std file, the state copied to bytes and
back each call), not its vectors. So the bar was judged on the slower path,
and the shipped one clears it by more. On AArch64, CI's `simd-arm64` job
prints the same table for the NEON path; `NISH_CHACHA20_ARM_ON` in the
runtime file is that verdict, and turns NEON off there if it does not clear
the bar.

### 3.2 (b) `nish:simd`, fixed-width portable vectors

**What.** A builtin module, decided on 2026-10-30 (§8, Q10) and being built
in three stages. It has six vector types: `u8x16`, `u16x8`, `i32x4`, `u32x4`,
`f32x4` and `f64x2`. They are exactly 128 bits wide, the width SSE2, NEON and
wasm simd128 all share, and lower to `<16 x i8>`, `<8 x i16>`, `<4 x i32>`,
`<4 x i32>`, `<4 x float>` and `<2 x double>`. Each is 16 bytes and 16-byte
aligned. **`u16x8` replaces this note's earlier `i16x8`**: Nish has `u16` and
no `i16` scalar, so an `i16x8` lane would have no type to extract to.

Comparisons give one of four mask types by lane width: `mask8x16`, `mask16x8`,
`mask32x4` and `mask64x2`, lowered as `<N x i1>`. **Masks are new here**; the
earlier text said "a mask" without a type. They are separate types so a mask of
one width cannot select lanes of another, and they give LLVM `icmp` or `fcmp`
into `select`, and `llvm.vector.reduce.or`, directly (`pmovmskb` and `ptest` on
x86-64, `umaxv` on AArch64, with no target intrinsic in the IR). They are values
only: a local, a parameter, or the return of an unexported function, and never a
field, array element, generic argument, `Map` key or exported type.

The operations are free functions, because TypeScript has no operator
overloading, and `a + b` on two objects is TS2365 before Nish sees the program.
The type follows from the arguments, except where none carries it.

| Family | Names | Lowering |
| --- | --- | --- |
| construct | `u8x16(a0..a15)` … `f64x2(a0, a1)`, a function named after its type | `insertelement` chain, or a constant vector |
| splat | `splatU8x16(x)` … `splatF64x2(x)` | `insertelement` and `shufflevector` |
| load, store | `loadU8x16(xs, i)` … `loadF64x2(xs, i)`, `store(v, xs, i)` | one check `i >= 0 && i <= len - N`, then an `align 1` vector load or store |
| lanes | `extract(v, k)`, `replace(v, k, x)`, `k` a constant in `0..N-1` | `extractelement`, `insertelement` |
| float arithmetic | `add`, `sub`, `mul`, `div`, `neg`, `abs`, `sqrt` on `f32x4`, `f64x2` | `fadd` … `llvm.fabs`, `llvm.sqrt`, with no `fast` flags and no contraction |
| integer arithmetic | `addWrapping`, `subWrapping`, `mulWrapping` | `add`, `sub`, `mul` without `nsw` or `nuw` |
| shifts, rotates | `shl(v, n)`, `shr(v, n)`, `rotl(v, n)`, `rotr(v, n)` on `u8x16`, `u16x8`, `i32x4` and `u32x4`, `n` an integer literal below the lane width (anything else refused, `reject_simd_shift_count`); `shr` is logical on `u*` and arithmetic on `i32x4` | `shl`, `lshr`, `ashr` by a splat constant; `llvm.fshl`, `llvm.fshr` with the vector as both halves |
| bitwise | `and`, `or`, `xor`, `not` on integer vectors and masks | `and`, `or`, `xor`, `xor` with all-ones |
| min, max | `min`, `max` on every lane type | `llvm.umin`, `smin`, `umax`, `smax`; floats `llvm.minimum`, `llvm.maximum` (NaN-propagating, -0 below +0, as `Math.min`) |
| compare | `eq`, `ne`, `lt`, `le`, `gt`, `ge`, into the lane width's mask | `icmp` (unsigned for `u*`), `fcmp` ordered (`une` for `ne`) |
| select | `select(m, a, b)` | `select` |
| any, all | `any(m)`, `all(m)`, the test a byte scanner makes on every block | `llvm.vector.reduce.or`, `.and` |
| bitmask | `bitmask(m)` to `i32`, the offset once that test has found a hit (§3.2.1 says why they are two operations) | `bitcast <N x i1>` to `iN`, `zext` |
| sums | `sum(v)` for `u8x16` and `u16x8` (to `i32`, exact) and for floats (in lane order 0..N-1, returning the lane type); `sumWrapping(v)` for `i32x4` (returning `i32`) and `u32x4` (returning `u32`) | `zext` and `llvm.vector.reduce.add`; floats `llvm.vector.reduce.fadd` without `reassoc` |
| shuffle | `shuffle(a, b, i0, …)`, indices constants in `0..2N-1` | `shufflevector` |
| bitcast | `asU8x16(v)` … `asF64x2(v)` | `bitcast` |

Each one lowers to LLVM vector IR or a target-independent `llvm.*` intrinsic
such as `llvm.vector.reduce.add`. None lowers to `llvm.x86.*` or
`llvm.aarch64.*`; the `simd` section of `tests/run.js` greps every golden for
both.

**Shifts and rotates by a constant were added to this table** with the ops
stage: ChaCha20, SHA-256 and other add-rotate-xor code is built from them, and
a constant count keeps each one a single instruction with no variable shift.
**Left out, as later work:** conversions between lane types (`sitofp` and the
like), shifts by a variable count, saturating arithmetic, widening multiplies, 256-bit vectors (Q4)
and `Secret<vector>` (§6). The earlier text listed `extract` and `shuffle`
together; `extract` now has `replace` beside it, and the bitwise operations,
`not`, `abs`, `sqrt` and the bitcasts are named where the text had only
"lane-wise arithmetic".

**TypeScript reading.** Under Node a vector is a fresh typed array of its lanes
(`Uint8Array(16)` … `Float64Array(2)`) that no operation mutates. A typed array rounds an `f32` lane
and wraps an integer lane on store, which gives the same class-A reading that `Math.fround` and a
frozen object gave, with no per-operation rounding call. A mask is an
array of `boolean`, and `runtime/nish.mjs` gains the module. It is the third `nish:`
import the prelude resolves, after `nish:unsafe` and `nish:secret`
([RUN_UNDER_NODE.md](RUN_UNDER_NODE.md)). Floats are class A: `f64` lanes are
`number`, and `f32` lanes round through `Float32Array` on every result, as scalar `f32`
does. Integer lanes are the hard part. An LLVM vector `add` wraps, but Nish's
scalar `+` traps on overflow (#426). Making lanes trap would add an
overflow-mask reduction to every operation, which costs the speed the type
exists for. So integer operations wrap, and their names say so (`addWrapping`,
`mulWrapping`), the way `nish:unsafe`'s `wrappingAdd` does. Their reading is
then `| 0`, `Math.imul` or a `& 0xff` mask on each lane: class A, with no
ledger row. Under Node this is slow, an array for every vector. That is the
right side to pay on ([wp33](wp33-round-trip.md) §9).

**wasm and N-API.** With `-msimd128` these lower to simd128 instructions.
Without it, LLVM splits each vector into scalars, which is correct and slow.
Vectors do not cross the host boundary. An exported signature that names one
is refused, the way `wasmSkipReason` (`src/interop/wasm.ts`) already leaves
out the types the loader cannot carry ([wp8](wp8-interop.md)), and the refusal is a negative test.

**Checker rules a type family needs, each with a negative test:**

- a vector in an exported, N-API or wasm signature is refused
- a non-constant or out-of-range lane index to `extract`, `replace` or
  `shuffle` is refused
- mixing lane types without an explicit `bitcast` is refused
- a mask anywhere it would need storage is refused
- `==`, `!=` and the relational operators on vectors are refused
- a `nish:simd` name used without its import is refused
- a vector as a `Map` key is refused
- `Secret<T>` does not take a vector at first (§6)
- an array of vectors gets a layout pinned by `tests/layout`, because it is
  contiguous storage the C header has to describe

**Cost.** Large. It adds a type family across the checker, the emitter, the
side tables, the `.ll` goldens, `nish.d.ts`, `nish.mjs` and the cookbook. It
is also a permanent part of the language: on 0.x a later change to a lane rule
is a breaking minor, and after 1.0 a major.

**What it withdraws.** Nothing. A `nish:` specifier that did not resolve
before now resolves.

**What it buys.** Hand-vectorised kernels that LLVM does not find, such as
mat-vec in `spectral`, ChaCha20's four-lane quarter round, or a 16-byte
compare-and-bitmask scan. Every one of them stays inside the baseline ISA.

### 3.2.1 What a portable-vector benchmark adds

[Erio-Harrison/simd_benchmark](https://github.com/Erio-Harrison/simd_benchmark)
(read at `eb6294a`) compares Rust's portable `std::simd` with hand-written NEON
on an Apple M4, in nine scenarios. Its first version had `std::simd` ranging
from 9x faster than scalar code to 7.7x slower, and the two APIs up to 2.1x
apart on the same scenario. Each gap traced back to the versions doing
different work. The repository now holds both to four rules:
the same elements per iteration, the same number of accumulators, the same
number of horizontal reductions, and the same algorithm. Under those rules
the two APIs run within 5% of each other in eight scenarios and 9% in the
ninth, where the gap comes from the scalar loop around the vectors and its
addressing mode. More than once the portable code compiled to the very
instruction the NEON code names: a stride-3 shuffle to `ld3`, a lane shift
to `ext`, a widen-add-narrow to `shadd`. That is evidence for §3.3's
decline: a portable surface over LLVM's generic vector IR loses nothing to
intrinsics.

It also bears on five parts of (b) that this note had left open. Each was
checked against LLVM 18 or measured on S0's machine (the 2.1 GHz Xeon, family
6, model 207), at `6da23af` with the 0.16.0 seed.

**1. S3's comparator has to wrap when the vector does.** The benchmark's
fourth finding is that the scalar baseline is often vectorised already, so a
ratio means nothing until the baseline's code has been read. Nish has the
opposite trap. A scalar integer reduction under the checked default keeps
its overflow exit and does not vectorise (§2.1), while `nish:simd`'s integer
lanes wrap (Q3). A ratio of the two measures the overflow check, not the
vectors. So the scalar kernel S3 is judged against makes the same overflow
promise as the vector one: it wraps through `nish:unsafe`'s `wrappingAdd` and
its siblings, and the stage records whether that scalar loop vectorises.

**2. A float comparator gets the vector's summation order by having as many
accumulators.** A one-accumulator `f32x4` loop adds in four interleaved
chains, one per lane. A scalar loop with one accumulator cannot be turned
into that, because without `reassoc` LLVM keeps the source's order of
additions. The same order in scalar Nish
is four accumulators:

```ts
const dot4 = (a: f32[], b: f32[]): f32 => {
  let s0: f32 = 0
  let s1: f32 = 0
  let s2: f32 = 0
  let s3: f32 = 0
  for (let i = 0; i < N; i = i + 4) {
    s0 = s0 + a[i] * b[i]
    s1 = s1 + a[i + 1] * b[i + 1]
    s2 = s2 + a[i + 2] * b[i + 2]
    s3 = s3 + a[i + 3] * b[i + 3]
  }
  return s0 + s1 + s2 + s3
}
```

A program timed this kernel against the one-accumulator loop. `N` was 4,096
and the program made 200,000 calls, bumping one element before each call and
folding every answer into a printed checksum. Each build ran seven times at
`--profile speed`. The times are minimum / median, in ms:

| Build | one accumulator | four accumulators | gain |
| --- | ---: | ---: | ---: |
| `--profile speed` | 542 / 563 | 384 / 415 | 1.41x / 1.36x |
| the same, `--unchecked-indexing` | 527 / 559 | 125 / 133 | 4.2x / 4.2x |
| 0.18.0: `if (b.length < n) { return 0 }`, then `i + 3 < n` | — | 411 / 419 | — |
| 0.18.0: the same guard, and every access through `uncheckedGet` | — | 130 / 133 | — |

With unchecked indexing, LLVM turns the four scalar chains into one loop
over a `<4 x float>` accumulator, `mulps` then `addps`: the code a
one-accumulator `f32x4` kernel would be. In C the same four-accumulator loop
compiles to that loop too, and ran at 0.99x the speed of one written with
SSE2 intrinsics and one `__m128` accumulator. With checked indexing, the
bounds check on each element keeps the loop scalar: its optimised IR has no
vector accumulator.

`--unchecked-indexing` is deprecated (NL9014), so the last two rows repeat the
kernel with the compiler built from `main` (0.18.0) and with `n = a.length`.
A guard that the loop's `i + 3 < n` and `b.length >= n` hold does not help:
the range analysis credits a test of the index itself, `i < n`, and learns
nothing from `i + 3 < n`, so all eight accesses keep their checks. NL9007
warns on only two of them, `a[i]` and `b[i]`, because it speaks only for an
index that is a plain local (`checkSurvivingBoundsCheck`, `src/checker/checker.ts`).
The six offset accesses keep their checks without a word. Writing every
access as `uncheckedGet` inside the same guard gives the unchecked speed
without the flag. Crediting an offset index `i + k` from a test
`i + c < n`, with `0 <= k <= c`, would give it with no `nish:unsafe` at all.

**Since #561, it does.** #561 (on `main` after 0.18.0) credits `xs[i + c]`
from a guard on the sum (`offsetIndex` and `belowReach`, `src/analysis/bounds.ts`).
The 0.18.0 rows above predate it. At `5403a55`, the same kernel, with
`const n = a.length`, `if (b.length < n) { return 0 }` and the loop's
`i + 3 < n`, keeps no bounds check in `dotGuarded`. Its `--profile speed`
binary is byte-identical to the one built from the same kernel with every
access through `uncheckedGet`, and `opt -O3` gives it the `<4 x float>`
accumulator. Without the `b.length` guard, the four `b` accesses keep their
checks, NL9007 now warns on each of the four, offset ones included, and the
loop stays scalar. Timed at `--profile speed` on the 2.1 GHz Xeon (4 vCPUs,
AVX2), nine interleaved rounds of 200,000 calls over 4,096 elements, one
element bumped before each call, every answer folded into the printed
checksum 44904233791, minimum / median in ms:

| Build | min | median |
| --- | ---: | ---: |
| guarded, checked indexing | 126.3 | 128.9 |
| its byte-identical copy | 123.9 | 135.1 |
| guarded, `uncheckedGet` (the same bytes) | 122.6 | 131.3 |
| without the `b.length` guard | 153.4 | 163.4 |

The first three are one binary, so they differ only by the machine's noise,
3% at the minimum and 5% at the median. The unguarded build is 21% slower
than the guarded one at the minimum, outside that band.

For a float kernel, then, much of what
S3 could show over scalar Nish is available to scalar Nish already, and the
bounds checks stood in the way until #561. It is (d)'s loop-shape work (§3.4) as much
as (b)'s. S3's float comparator therefore has one scalar accumulator for
every lane of the vector kernel's accumulators, and the stage reports it
under both indexing modes.

**3. 128-bit lanes do not split an accumulator for a program.** In the
benchmark's dot product, `f32x8` on NEON is two registers and so two
independent chains. A hand-written loop with one `f32x4` accumulator was
1.4x to 2.2x slower than one with two, depending on the API and the run.
Under Q4 no `nish:simd` type is wider than 128 bits, and LLVM does not
reassociate a float accumulator into several, so a program gets more chains
only by writing them. On S0's machine, an L1-resident dot product in C with
SSE2 intrinsics, run seven times, took (minimum / median, ms): one
accumulator 119.3 / 123.5, two 62.2 / 63.5, four 51.8 / 53.6. That is 1.9x
from the second accumulator and 2.3x from four. The gain follows the core's
float-add latency, so it differs from machine to machine. The S3 cookbook
entry for a float reduction shows the several-accumulator form, and S3's
numeric kernel and its comparator have the same number of accumulators
(rule 2 of the four).

**4. The per-block test is `any`, not `bitmask`.** Lowered by `llc -O3`
after `opt -O2`, a 16-lane compare followed by each of the two reductions
costs these instructions, not counting the return:

| Operation | AArch64 | x86-64 baseline | x86-64-v3 | wasm simd128 |
| --- | --- | --- | --- | --- |
| compare, `bitcast <16 x i1> to i16` (`bitmask`) | 8: `cmeq`, a constant-pool load, `and`, `ext`, `zip1`, `addv`, … | 2: `pcmpeqb`, `pmovmskb` | 2 | 2: `i8x16.eq`, `i8x16.bitmask` |
| compare, `llvm.vector.reduce.or.v16i1` (`any`) | 4: `cmeq`, `umaxv`, … | 4: `pcmpeqb`, `pmovmskb`, `test`, `setne` | 4 | 2: `i8x16.eq`, `v128.any_true` |

NEON has no `movemask`, so a bitmask is assembled from several instructions,
while an "any lane set?" reduction is one `umaxv`. The benchmark's byte
search runs at about one iteration per cycle by testing `any` on every block
and building the position only on a hit. With `bitmask` as the only
reduction, every block on AArch64 would pay the assembly. The narrowing
shift `runtime/runtime-simd.c` uses on NEON is cheaper, but it gives four
bits a byte rather than one, so it is not `bitmask`. It fits an operation
that answers the index of the first set lane, which S3 adds only if it
measures faster than `bitmask` on AArch64.

**5. A fused multiply-add is not in the baseline.** `llvm.fma.v4f32` lowers
to one `fmla` on AArch64 and one `vfmadd213ps` at `x86-64-v3`. At the x86-64
baseline and on wasm simd128 it becomes **four calls to the C library's
`fmaf`**, one per lane. The
benchmark recommends `mul_add` for Rust, but Nish's default target is the
baseline (Q2) and the language refuses contraction (§9). So (b) offers no
`mulAdd`. A multiply and an add stay two operations, rounded twice, as
scalar `*` and `+` are. One would come back only with a CPU level that has
FMA (S2), and it would have its own rule.

**Q4's cost: a deinterleaving load.** The benchmark's RGB scenario loads 48
bytes and takes every third byte with three shuffles. On AArch64 that
compiles to one `ld3`, the instruction NEON's `vld3q_u8` names. Q4 allows no
48-byte vector, so a `nish:simd` program writes three 16-byte loads and
two-input shuffles, and LLVM does not find the `ld3`:

| The same three lanes, from | AArch64 | x86-64 baseline | x86-64-v3 | wasm simd128 |
| --- | ---: | ---: | ---: | ---: |
| one `<48 x i8>` load and three stride-3 shuffles | 4, with `ld3` | 113 | 18 | 6 `i8x16.shuffle` |
| three `<16 x i8>` loads and two-input shuffles | 23, with 6 `tbl` | 113 | 24 | 6 `i8x16.shuffle` |

On the x86-64 baseline and on wasm the two forms cost the same. AArch64
loses the most, and `x86-64-v3` a little. Q4 stands. This is the price of it, recorded so that an
interleaved-data kernel that misses S3's bar on AArch64 is read correctly.

To reproduce the lowering tables, write each row as a function in a `.ll`
file and run `opt -O2 -mtriple=<t> f.ll -S -o - | llc -O3 -mtriple=<t>`,
with `-mcpu=x86-64-v3` or `-mattr=+simd128` for those columns. The
`bitmask` and `fma` rows are:

```llvm
define i16 @bitmask(<16 x i8> %v, <16 x i8> %w) {
  %c = icmp eq <16 x i8> %v, %w
  %m = bitcast <16 x i1> %c to i16
  ret i16 %m
}
define <4 x float> @fma(<4 x float> %a, <4 x float> %b, <4 x float> %c) {
  %r = call <4 x float> @llvm.fma.v4f32(<4 x float> %a, <4 x float> %b, <4 x float> %c)
  ret <4 x float> %r
}
declare <4 x float> @llvm.fma.v4f32(<4 x float>, <4 x float>, <4 x float>)
```

### 3.3 (c) Explicit target intrinsics

**What.** These would expose `llvm.x86.*` and `llvm.aarch64.*` operations, or
a C-header-style set like `_mm_cmpeq_epi8`, to programs.

**Why not.** Each intrinsic only exists on one instruction set, so a program
that uses one no longer compiles for every `--target` that `src/codegen/target.ts`
knows, and its IR is no longer target-neutral. Its only TypeScript reading is
an emulator of that instruction. That is class D in
[wp33](wp33-round-trip.md) §2's terms, which rule 2 there refuses. The
constant-time checker reads the baseline CPU only. [CT-5 and CT-6](security/ct-verification.md)
record BMI2 and AVX-512 instructions it had to be taught to model although CI,
building for the baseline, never emits them, and CT-16 leaves the rest open.
Every intrinsic above the baseline widens that gap. The one strong case is AES-NI and
PCLMULQDQ for `std/crypto/aes.ts`, which is bitsliced so that no table is ever
indexed. That case belongs under §3.1 as a runtime kernel and §6's rules, and
S5 put it there ([§2.3](#s5-aes-gcm-the-result)) without a language surface.
**Declined** (§9).

### 3.4 (d) Auto-vectorisation, and the `-march` policy

**What.** Two separate things:

1. **Loop shapes.** The checked default keeps an overflow exit in a reduction,
   and a bounds check adds a second exit. Each one blocks the vectoriser
   (§2.1). Every proof that removes one gives a counted loop back, which is
   what WP15's bounds pipeline and the `nsw` proofs of #426 already do. This
   needs no new surface. It is ongoing, and each step is measured on its own.
2. **A CPU level.** This would be an opt-in `--cpu` flag. Its values would be
   levels like `x86-64-v2`, `x86-64-v3` and `armv8.2-a`, plus `native` for a
   binary that never leaves the machine that built it. It passes `-march` to
   clang for the module and the runtime alike.

**TypeScript reading: class A.** The source does not change, and neither does
what any operation means, provided nothing is fused. The emitted IR carries no
`contract` flag, but clang compiles C with `-ffp-contract=on`, so on a level
with FMA `runtime.c`'s float code could round differently. The flag therefore
also passes `-ffp-contract=off` for the runtime. `-ffast-math` stays refused,
as [bench/README.md](../bench/README.md) refuses it for C.

**What it buys.** §2.3 bounds it: about 10–12% on nbody and vec3 for Rust, and
nothing on spectral or sieve.

**What it withdraws.** Nothing, as long as it stays a flag. Making it the
default would withdraw something real: a release binary that dies with
`SIGILL` on an older CPU. §5 refuses that.

---

## 4. The rolling freeze and `src/`

`src/` is built by the last release, so it may use a new construct only from
the release that ships it (CLAUDE.md). For (a), the lexer can call the
`std/text` function from the release after it lands. Until then, `src/`'s
self-compilation time is the place to measure what it would buy:
`scripts/bootstrap.sh --verify`, before and after. That release is 0.18.0,
and S4 was measured there and declined (§7): the lexer is too small a part of
the bootstrap for the call to move it. For (b), the same rule
applies, and the lexer is unlikely to need it if (a) is enough. (d) touches no
source, so `src/` gets its loop shapes on the next bootstrap.

---

## 5. The target policy

- **The default target stays the baseline**: SSE2 on x86-64, ARMv8-A with NEON
  on AArch64. This keeps three things true. A release binary runs on every
  machine of its triple. The instruction gate counts the same code on every
  host. The constant-time checker reads what ships.
- **Wider code is chosen at run time, inside the runtime** (§3.1). This is the
  answer simdjson and glibc give, and the only one that keeps a single binary
  per triple.
- **Asking for a wider target is opt-in, and is a flag** (§3.4). The level a
  binary was built for is recorded where a deployer can read it, such as the
  capability report ([wp35](wp35-capabilities.md)).
- **wasm.** `-msimd128` is a level for the wasm and wasi profiles, behind the
  same flag. Node 22, the version the suite runs, has simd128, but a host that
  lacks it refuses the whole module, so the default stays without it until a
  measured stage says otherwise.
- **The prebuilt `nish` compiler** ([wp12](wp12-release.md)) stays baseline. It
  would get any SIMD speed from (a), not from a wider target, and §7 records
  that its lexer is not where that speed is.

---

## 6. `Secret` and constant-time code

Byte search is variable-time on purpose: it stops at the first match.
`src/features/secret/secret.ts`'s `isPureRuntime` lists the runtime symbols that `expose` may
reach. It already lists `nish_str_index_of`, because the list is about
effects, not about timing. A new kernel goes on that list only with a reason
written beside it, and it is documented as variable-time. `std/crypto` must
not call it on secret data. The asm check only reads the fixtures it names,
so that rule rests on review, as every loop in `std/crypto` does today
([LANGUAGE.md](LANGUAGE.md#constant-time-ctselect-and-cteq)).

(b) is the option that suits constant-time code. A fixed-width lane operation
has no data-dependent exit, and at 128 bits it stays inside the baseline ISA
the checker reads. A wipe cannot reach a vector register, though, so a vector
holding key material would need a record in its area's audit, as ECC-2 and
X509-7 have for scalars. `Secret<T>` does not take a vector until that record
exists. (c) and (d) both leave the checker's reach: CT-16 is open for exactly
that reason. So the `--cpu` flag of (d) ships only once `tests/ct-asm.js`
reads each level the flag accepts (§7 S2), and `tests/ct-asm-runtime.js`
reads the runtime's kernels at it too, since the flag compiles the runtime at
the level. §7 measures what that costs at each level. Refusing the flag for programs
that import `std/crypto` is not offered instead: a package can reach
`std/crypto` through another package, and the checker's reading, not an
import rule, is what the constant-time promise rests on.

---

## 7. Stages, and the bar each must clear

Every stage keeps [wp33](wp33-round-trip.md) §1 rule 6. The `.ll` goldens of
programs that do not use the stage do not move, and `node bench/run.mjs
--instructions --check` passes with `bench/instructions.json` unchanged. Every figure comes
from the same machine, as a minimum and a median of at least seven runs, from
a loop whose input changes on every iteration and whose answer is folded into
a printed checksum.

| Stage | What | Ships only if |
| --- | --- | --- |
| **S0** | Measurement, nothing built. It records the baselines that S1–S3 are judged against: `bench/json` after #507's stage 3, `bench/scan.ts` natively and as wasm, nbody, vec3 and spectral at the baseline and with `-march=x86-64-v3` on the same `.ll`, and `scripts/bootstrap.sh --verify`. | It is written into this note's §2.3 with the commit it was taken at. **Landed (#517)**: [S0: the baselines](#s0-the-baselines), at `97210d5` and `c4dd861`, and `f33139a` for `bench/json` (taken by `s1-json`). |
| **S1** | (a): the find-first-of-a-set kernel, its `std/text` function and the compiler's recognition of it. `std/json`'s structure scan and string skip move onto it. | `bench/json` with `jsonFields` is **at least 1.5x faster** than §2.3's S0 row, on the same machine. None of #507's non-benchmark shapes is slower: a compiler `--json` line, a 50-key object with the field last, a miss, and a line of short strings only. The kernel's three paths agree on a fuzzed corpus. The runtime stays within its budget. **Kernel landed (#518), surface landed (#519)**: `runtime/runtime-simd.c` and `indexOfAny` in `std/text`, with the three paths' agreement test. **`bench/json` bar missed**: no variant was reliably faster than S0 (one median leaves the noise band, from S0's own outlier median in that row), none came near 1.5x, and `std/json` is unchanged ([§2.3](#s1-stdjson-on-indexofany-the-bar-missed)). |
| **S1b** | (a): the block classifier, only if S1 misses its `bench/json` bar | It reaches S1's `bench/json` bar where S1 alone did not, under S1's other conditions. **Superseded by S6c; never built.** S6c re-aimed the same classifier at `JsonTokenizer`, and S6c's callgrind gate and S6d measured it not reachable (below). |
| **S2** | (d): the `--cpu` flag | A **≥10%** gain at one level on at least one of nbody, vec3 or spectral, with no loss on the others. `tests/ct-asm.js` reads every level the flag accepts, and its fixtures pass at each one (§6). **Bar met on a re-measurement**: see below. **Decided 2026-10-16 (Q7)**: `x86-64-v3` only, for the module and the runtime alike; planned in [#650](https://github.com/amritk/nish/pull/650). **Built (`d835d40` in #660)**: `nish --link`, `nish run` and `scripts/build.sh` take `--cpu x86-64-v3` and refuse every other value; `ct_asm` reads x86-64 at that level for the fixtures and the runtime (CT-16, narrowed). **Later levels measured, not built (#1432)**: `x86-64-v4` clears the bar against the baseline but gains nothing over `x86-64-v3`, so it is not built (**Decided 2026-11-12, Q11**), and `armv8.2-a` and `armv8.4-a+crypto` nothing over the AArch64 baseline. |
| **S3** | (b): `nish:simd` | A kernel written with it is **≥1.5x** faster than the same kernel in scalar Nish at the default target. It must do that on a numeric program from `bench/` and on a byte scan that S1's kernel cannot express (`bench/scan.ts`'s depth counting). The scalar kernel does the same work (§3.2.1): its integer arithmetic wraps where the lanes do, it has one accumulator for every lane of the vector kernel's accumulators, and it is timed under both checked and unchecked indexing, with the record saying whether it vectorised. The aligned scalar kernel can be faster than a naive one. In §3.2.1 a four-accumulator scalar dot product ran 4.2x faster than a one-accumulator one under unchecked indexing. Every operation has a golden, a negative test and a Node reading checked by a native round trip. **Decided 2026-10-30 (Q10): build it**, on S3a's figures, with the surface in §3.2. Built in three stages: the types with load, store, splat and lanes; the masks and the rest of the operations; then the two bar kernels written with it and measured against this bar. **Bar met**: see below. Tracking issue #1064. |
| **S3a** | Measurement for S3, nothing built: S3's two bar kernels (a numeric program from `bench/` and `bench/scan.ts`'s depth counting) written in C with portable `vector_size(16)` vectors, the LLVM vector IR `nish:simd` would lower to, against the scalar Nish comparator S3's bar describes. Taken after S7. | It is written into this note's §2.3 with the commit it was taken at, with both indexing modes and whether each scalar loop vectorised. **Landed (#658)**, taken at `46a1e4d` in #658 (§2.3, S3a): the C vector form beats Nish checked by 1.65x on mat-vec and by 1.81x and 3.51x on the two depth documents at the median, outside a noise band within 5%, so both kernels clear 1.5x on x86-64; no AArch64 machine was at hand. |
| **S4** | `src/`'s lexer on S1's function, from the release after S1 | `scripts/bootstrap.sh --verify` is measurably faster, and its fixed point is reached. **Declined for now**: see below. |
| **S5** | (a): AES-GCM as a runtime kernel. `std/crypto/aes.ts`'s key schedule, single block, GCTR and GHASH go to AES-NI and PCLMULQDQ, or ARMv8 AES and PMULL, chosen at run time. The bitsliced code stays as the fallback, the Node reading and the wasm path | AES-128-GCM seal on 16 KiB is **at least 5x faster** on x86-64 with AES-NI than [S5's baseline](#s5-aes-gcm-the-baseline): a minimum of 76.04 ms for 4 MiB, so a minimum at or under 15.208 ms, which is 275.8 MB/s or more. The fallback path is not slower than that baseline, outside the noise band (3.0% at the minimum, 11.1% at the median), on any of `bench/aes-gcm.ts`'s nine workloads. **Baseline measured at `ce9d394`**, before anything is built. A curl `--http2` transfer spends 77% to 81% of the server's instructions in `std/crypto/aes.ts` on the AES suites. So S5's stop rule, which ends the stage with nothing built if real clients do not negotiate AES or AES is a negligible share of the server's CPU, does not apply. **Bar met, at `0db1292`** ([§2.3](#s5-aes-gcm-the-result)): re-run on another Xeon beside the kernel in the same interleaved rounds, AES-128-GCM seal on 16 KiB went from 42.76 ms to 1.11 ms at the minimum, 98.1 to 3,765 MB/s, **38.5x** (33.1x at the median); the bitsliced fallback, run as `NISH_AES=soft`, meets the bar at the median, 11.1%, on all nine workloads (its worst AES figure +1.4%). In those three samples, at the minimum the pre-registered 3.0% band does not hold on that machine, where a binary's minimum moves by up to 27.5% against its own copy, and read against the copy in the same rounds every AES workload's fallback minimum is within that spread (two ChaCha20-Poly1305 minima, code the change does not touch, sit just past it in one sample). **The bar holds at the minimum too, against `ce9d394` itself, at `b515c1b`** ([§2.3](#s5-aes-gcm-the-result)): a fourth sample, 48 rounds on a host where the byte-identical copy stayed within 1.4% at the minimum, puts every workload's fallback minimum within +3.0% of `ce9d394`'s (worst +0.8%) and every median within 11.1% (worst +2.0%). That is the raw comparison the bar names. The untouched ChaCha20-Poly1305 rows ran 3.4% to 5.8% faster than `ce9d394` in the same sample, and corrected for that drift `aesHeaderMask`'s minimum could be 4% to 7% slower, so the drift-corrected minimum is open ([§2.3](#s5-aes-gcm-the-result)). |
| **S6a** | (a): byte-class run kernels on `u8[]` for `JsonTokenizer` and `JsonWriter`: the first index at or after `from`, below `limit`, whose byte is *not* a blank, a digit, or a plain string byte, each class fixed in its kernel, with no set to splat (§7, S6) | On `bench/json-compare` against the `06645ecf` record ([§2.4](#24-jsontokenizer-after-json-parity-the-gap-s6-is-aimed-at)), tokenize on twitter.json and citm_catalog.json are **at least 1.2x** faster at the minimum, and serialize on citm_catalog.json is faster outside its band. No corpus or workload is slower outside its band, and `bench/json-tokenizer`'s 242-byte body is not slower: short runs pay no call. The scalar, 16-byte and 32-byte paths agree on a fuzzed corpus that puts every class boundary at every offset of a block. JSONTestSuite's verdicts, the conformance corpus, the fuzz checksum and #582's mutation-pinned boundaries are unchanged. The unit stays within its ceiling. **Tokenize bar met; serialize not reached by S6a**, recorded at `96899c1` ([BENCHMARKS.md](BENCHMARKS.md#json-against-other-languages), 14 rounds). Against `06645ecf`'s minimums, tokenize on twitter went from 1,247,246 to 737,985 ns (**1.69x**) and on citm from 2,397,781 to 1,468,015 ns (**1.63x**). Against simdjson On-Demand in the same rounds, Nish is now 1.55x behind on twitter (2.20x before S6a) and 1.24x behind on citm (1.59x before), and it trails simdjson by 1.10x on canada. Serialize on citm is 675,503 ns against `06645ecf`'s 870,432, but that gain came before S6a: S6a left `JsonWriter` unchanged, and serialize did not move outside its band against the previous record. The follow-up put `JsonWriter`'s byte writers on a fourth class, `skipJsonPlain`, and found the serialize condition **not reached by the escape scan on citm**: 95.8% of its strings are under the kernel's 16-byte block, so skipping the check for the rest has a ceiling of 1.0139x, inside serialize's 1.4% band by only 0.01 points, and a free check would reach only 1.137x. The next serialize lead is number writing, 37.4% of serialize's instructions, 21.1% in the digit-write loop; see *JsonWriter's byte writers*. In the A/B against the S6b head, canada ran 0.931x, outside the band; see *S6a, the byte-class kernels: what was built*. The host was noisier during this record: every other implementation's minimum rose by 5% to 7% against the previous one, and Nish's bands against its own copy reached 6.6% on citm and 7.3% on typed decode. Measured again after the writer follow-up against main's merge base `3dca351`, with the three class paths' instructions as main's: `bench/json-tokenizer`'s 242-byte body ran 0.99x at the minimum, inside its 0.6% band (the branch against its byte-identical copy); on `bench/json-compare` serialize ran 0.988x, inside its 1.4% band, and two rows ran past theirs, tokenize on citm 0.994x against 0.5% (by 0.1 points) and typed-reuse 0.955x against 4.2% (by 0.3 points). Both run machine code identical to main's, and in typed-reuse the branch's byte-identical copy ran within 0.3% of the base, so the copy band is the evidence for reading them as noise, not a regression. The paths' agreement (`tests/simd/byte-runs.c`), JSONTestSuite, the conformance corpus and the mutation-pinned boundaries pass, and the unit is at 1,303 of 1,536 bytes (1,525 after the writer follow-up, with the three class paths' instructions unchanged). |
| **S6b** | Eisel–Lemire in `numberF64`, in Nish: a 128-bit product of the significand and a table of powers of five, with `parseFloat` kept for more than 19 significant digits. Not a vector; it is here because it is most of canada's gap (§2.4) | Tokenize on canada.json is **at least 1.5x** faster than the `06645ecf` record at the minimum, and twitter and citm are not slower outside their bands. Every `numberF64` answer is bit-for-bit `parseFloat`'s on canada.json, on every JSONTestSuite number, and on at least 10^8 random doubles printed shortest and at 17 digits, and under Node. **Met.** canada 18.0 → 6.5 ms, 2.78x against the branch it was built on and 3.4x against the record; citm 1.17x faster, twitter unchanged. Bit-for-bit on canada's 978,519 numbers, JSONTestSuite and 10^8 random doubles at both widths (2×10^8 strings), natively and under Node, which runs the same Nish code. |
| **S6c** | (a): the block classifier (S1b) re-aimed at `JsonTokenizer`: masks of quotes, backslashes, structural bytes and blanks per 64-byte block, the in-string mask by prefix XOR, and the tokenizer walking set bits | Only after S6a and S6b. Tokenize on twitter.json and citm_catalog.json is **at least 1.5x** faster than the record S6b leaves, and typed decode of citm_catalog.json is faster outside its band. Every error code and `errorAt` offset is unchanged on every JSONTestSuite `n_` file and the conformance corpus. A document's index costs at most one bit a byte plus one block, reused across documents. **Accepted (§8, Q5); gate measured: not reachable** (2026-10-24). With the index priced by a prototype, callgrind leaves twitter at 1.37x and citm at 1.22x; see *S6c, the callgrind gate* below. Nothing is built. |
| **S6d** | Measurement, nothing built: cuts to the per-value work S6c's index keeps (`numberF64`, the depth stack, `stringInto`'s copy, `next`'s entry), each priced by a throwaway prototype under callgrind, for the combination that would let S6c reach 1.5x | A combination whose measured saving out of kept work, with S6c's index and walker as the gate priced them, puts the gate's ceiling at **1.5x or more on twitter.json and on citm_catalog.json**, by the gate's formula and Total. **Measured: not reachable** (2026-10-24, revised 2026-10-25). Seven cuts that save kept work, an integer path in `numberF64`, the innermost container's kind in a field, `stringInto` copying a string with no escape, and the plain runs of one with an escape, whole, a failed state in `next`'s switch, a dispatch fused on the byte and a direct sign read in `numberF64`, save 932,538 instructions an iteration on twitter and 3,720,284 on citm, credited: **1.533x and 1.486x**. citm's best set leaves out the escape path's run copy and stops at **1.490x**, 109,087 instructions short (1.488x on twitter). No set reaches 1.5x on both. A one-comparison limit in `string` saves only setup the index already removes on a string with no escape, so it is not credited. The first five cuts reach 1.490x and 1.443x, and without the run copy 1.448x and 1.447x. See *S6d, the per-value cuts* below. Nothing is built. |
| **S7** | (d), a loop shape: the range analysis credits an offset index `i + k` from a test `i + c < n`, with `0 <= k <= c` and `n` an array's length, so the access keeps no bounds check. No surface | §3.2.1's four-accumulator dot product, with checked indexing and no `nish:unsafe`, reaches the speed of its `uncheckedGet` form within the noise band, and its optimised IR holds the `<4 x float>` accumulator. An access the test does not bound keeps its check, with a negative golden each for `k > c`, a negative `k`, and a test against another array's length. **Met by #561** (Q9): at `5403a55` the guarded kernel compiles to the same `--profile speed` binary as its `uncheckedGet` form, with the `<4 x float>` accumulator; #561's own entry measured it 3.1x faster than before, against a 2.4% band (§3.2.1, and below). |
| **S8** | Measurement, then (a) if it clears: `adler32Update` on an SSSE3 or NEON kernel, on CRC-32's seam (§3.1) | The kernel is **at least 20% faster** than `adler32Update` at 64 KiB and at 1 MiB, by more than the band of a byte-identical copy, from `bench/adler32.mjs`. SSSE3 and NEON each clear it by 601–654% (a 7.0–7.5× speed-up), against a band of at most 13.7% on x86-64 and 0.2% on AArch64. **Shipped** (§3.1): `adler32Update` as a program runs it is 6.3–6.8× faster than under `NISH_ADLER32=soft` on x86-64 (`--self`) |
| **S9** | (a): SHA-256's block function as a runtime kernel. `std/crypto/sha256.ts`'s private `sha256Compress` goes to SHA-NI (with SSSE3 and SSE4.1) or the ARMv8 SHA-256 instructions, chosen once per process, with `NISH_SHA256=soft` pinning the Nish code, which stays the fallback and the wasm path ([crypto-sha256-hw.md](security/crypto-sha256-hw.md)). An SSSE3 or AVX2 message schedule for CPUs without the instructions ships as `NISH_SHA256=simd` only if it is **≥20%** faster than scalar at both 1 KiB and 1 MiB | **Shipped, at `6234e07`**, measured on an Intel Xeon at 2.10 GHz with SHA-NI, nine interleaved rounds of the base (`384371b`), a byte-identical copy of it, the kernel and `NISH_SHA256=soft`, `--profile speed`, minimum and median: SHA-256 at 64 B 79.5 to 188.4 MB/s (2.37x), at 1 KiB 215.9 to 1,234.7 MB/s (5.72x), at 1 MiB 228.5 to 1,442.8 MB/s (6.31x); an HS256 sign and verify of a 132-byte signing input 4,520 to 1,915 ns (2.36x). The soft path is the base's within the copy's band (4.7%, 2.4%, 0.2% and 1.0% at the minimum). **`simd` not built**: in C on the same machine, a one-block SSSE3 schedule was -0.2% to +6.6% over scalar C over four runs, under the bar; only a schedule of two blocks at once in AVX2's two halves came near it, +19.4% to +26.0% at 1 KiB and +21.6% to +26.2% at 1 MiB, which misses it in one run of four and needs a two-block seam `sha256Compress`'s one-block one does not give. **A one-block AVX2 body shipped later, as the default without SHA-NI** ([bench/sha256-block/README.md](../bench/sha256-block/README.md#the-avx2-body)): the schedule four words at a time in an xmm register, W + K stored into the caller's `w`, and the rounds scalar on `rorx` and `andn`, chosen when the CPU has AVX2 and BMI2 and no SHA-NI, with `NISH_SHA256=avx2` forcing it for measurement. Forced on a SHA-NI Xeon at 2.30 GHz, it is 17.0% faster than the Nish body a block on 16 KiB at the minimum (10.7% at `--cpu x86-64-v3`) and 9.0% on a 64 B message (5.0%), and runs 37% fewer instructions a call. It does not meet this row's ≥20% bar for an opt-in `simd` path; it ships because it is a kernel chosen like SHA-NI's, which costs a CPU with SHA-NI and the soft path nothing. |
| **S10** | Measurement, then (a) if it clears: ChaCha20's keystream (`chacha20XorInto` in `std/crypto/chacha20poly1305.ts`) on AVX2 or NEON as a runtime kernel, chosen once per process, with `NISH_CHACHA20=soft` pinning the Nish code, which stays the fallback and the wasm path ([crypto-chacha20-hw.md](security/crypto-chacha20-hw.md)); and (b) measured in `vector_size(16)` C as what `nish:simd` would give. Poly1305 only if a C copy is worth it | The kernel is **at least 20% faster** than the Nish AEAD at 1 KiB, 16 KiB and 1 MiB, beyond the band of a byte-identical copy, in two runs; `nish:simd`'s is **≥1.5x**. **(a) Shipped; (b) and Poly1305 not built** (§3.1, *S10*): on an Intel Xeon at 2.10 GHz, two runs of ten rounds at `e1ae4a85`, AVX2 cleared 20% by 39.2% to 59.7% at every AEAD size from 1 KiB against a band of 0.7% to 5.5%, and `vec128` reached 1.26x at most; a C Poly1305 was within the band of the Nish one. The shipped kernel, at `98921dcb`: seal 257 to 545 MB/s at 1 KiB (2.09x), 277 to 655 at 16 KiB (2.22x), 278 to 635 at 1 MiB (2.30x); 64 B unchanged. |

**S1b: what the classifier could buy. Superseded by S6c, never built.** S6c
re-aimed this classifier at `JsonTokenizer`, where `bench/json-compare` gives
it a record to be judged against. S6c's callgrind gate priced it at 1.37x on
twitter and 1.22x on citm, and S6d's cuts could not lift it to 1.5x on both
(S6c and S6d above), so no classifier is built. The estimate below is the
reasoning that proposed S1b and is kept as written. S1
missed its bar because a per-call search has nothing to jump on `bench/json`
([§2.3](#s1-stdjson-on-indexofany-the-bar-missed)). The classifier
([§3.1](#31-a-runtime-kernels-chosen-at-run-time), the second kernel) takes
the call out of each structural byte. On §2.3's profile it can remove at most
the scan's string windows, depth loop and blank skip, 51 M of the 138 M
instructions, and it keeps a floor of its own. That floor is an estimate, not
a measurement. A `bench/json` line is about 436 bytes, seven blocks to
classify, and holds about 104 bytes from `"{}[]:,\`, one every 4.2 bytes,
those inside strings included. At about 20 instructions to classify a block
and about 3 to walk each bit, that is about 440 instructions a line, about
9 M per 20,000 lines. It leaves about 42 M against the 46 M that 1.5x needs,
a margin well within the estimate's error. So S1b alone may not reach the bar
either: it may also need the per-member work, the key comparisons
(18 M) or the unescaping (17 M) made cheaper, or the bar restated. And
`jsonField` takes the text afresh on every call, so the harness's three calls
would classify each line three times. Where the masks live between calls (a
parsed-line handle, or `jsonFields` only) is an API decision that comes with
S1b. It changes `std/json`'s reader from a member loop over offsets to a loop
over masks, so it is a design to be written and decided before anything is
built.

**S2 was declined on S0's figures, on its own bar.** spectral clears 10% in both of
§2.3's alternating samples (10.7% and 14.7%, then 21.3% and 14.8%, minimum
and median), but vec3 is at or below zero in three of its four figures
(−0.3%, then −1.2% and −1.0%), so "no loss on the others" is not met, and the
bar gives no tolerance. The flag was not built then, `tests/ct-asm.js` read only
the baseline, and LANGUAGE.md gained no rule; it is built now (`d835d40` in #660). It reopens on a re-measurement on
a quieter machine, or on a measurement of the noise itself: one binary timed
against itself, showing vec3's dip lies inside it. `bench/simd-s0.mjs` only
timed the two builds against each other then.

**The noise, measured: S2's bar is met.** `bench/simd-s0.mjs --self` puts a
byte-for-byte copy of the baseline binary into the rotation as a third
column, so the baseline is timed against itself in the same rounds as against
`-march=x86-64-v3`. Two samples of fifteen rounds of three, at `1d16469` on
the same 2.1 GHz Xeon, gave (minimum / median):

| Benchmark | x86-64-v3 against the baseline | the baseline against its copy |
| --- | ---: | ---: |
| spectral | +20.8% / +19.7%, then +21.1% / +20.5% | −0.2% / +0.3%, then 0.0% / +0.1% |
| vec3 | +1.2% / +1.5%, then +1.7% / +1.1% | 0.0% / +0.2%, then +0.2% / −0.3% |
| nbody | +0.3% / +1.1%, then −0.8% / +0.9% | +0.2% / +0.1%, then −1.1% / −0.3% |

- **vec3's dip does not reproduce.** All four of its figures are now gains,
  of 1.1% to 1.7%, while the baseline differs from its own copy by 0.3% at
  most.
- **nbody has one negative figure:** −0.8% on the minimum in the second
  sample. In the same sample the baseline's minimum was 1.1% below its own
  copy's, so that figure is inside the noise. Its medians are gains in both.
- **spectral gains about 20%** on both figures in both samples.

So spectral clears 10%, and nothing else loses by more than a binary loses to
itself. That is the reading this paragraph asked for, and S2's bar is met on
it. The flag was still not built then (it is now, `d835d40` in #660): what it costs is mostly `tests/ct-asm.js`
reading every level it accepts (§6), and whether a gain on one benchmark of
three is worth that is the owner's decision.

**What reading every level costs, measured.** §6 lets the flag ship only once
`tests/ct-asm.js` reads every level it accepts. Whether that is new modelling
or only more runs was measured before anything is built, at `6752a82` with the
0.18.0 seed and Ubuntu clang 18.1.3. The nine `tests/cases/ct_asm_*.ts`
fixtures were compiled to `.ll` as `tests/run.js` compiles them, then to `.s`
with its own `clang -O2 -S` line plus one `-march` or `-mcpu`, and every
`ct-check` function was read with `ctViolations`, 50 readings a target.
`runtime/runtime-aes.c` was compiled with `tests/ct-asm-runtime.js`'s line plus
the same flag and read by that file's checker: its export check, its four
kernels and its two leaky variants, seven readings a target.

| Level | Nish fixtures, 50 readings | `runtime-aes.c`, 7 readings |
| --- | --- | --- |
| baseline, both targets | all pass | all pass |
| `x86-64-v2`, `x86-64-v3`, `x86-64-v4` | all pass | all pass |
| `armv8.2-a`, `armv8.4-a+crypto`, `-mcpu=apple-m1` | all pass | all pass |
| `armv9-a`, `-mcpu=neoverse-v1` (SVE) | **3 fail** | **1 fails** |
| `native` | — | — |

- **The passes read real code above the baseline.** At `x86-64-v3`,
  `ct_asm_x25519`'s listing holds 270 BMI2 and AVX instructions (`mulx`,
  `shlx`, `rorx`, `andn`, `v…`) and `runtime-aes.c`'s holds 196 VEX-encoded
  `vaesenc`, `vpxor`, `vpshufb` and `vpclmulqdq`, where the baseline holds
  none. CT-5, CT-6, CT-17 and CT-18 had already taught the model those
  instructions. A pass says the model finds no violation, not that it is
  complete for VEX and EVEX forms: CT-17's instructions were misread while
  every check passed.
- **The SVE levels fail, though nothing leaks.** `macEqual` and both
  `timingSafeEqual` functions become a loop over the vector length (`cntw`,
  `incw`, `ld1b {z1.s}, p0/z`), so they branch on a public counter, and
  ct-asm.js refuses every branch. `nish_aes_schedule` gains a predicated
  `st1w {z0.s}, p0`, which the model does not follow (`unmodelled`). Reading
  them would need ct-asm-runtime.js's control flow for the Nish fixtures and
  an SVE model for both.
- **`native` cannot be read.** It names whatever CPU builds the program, which
  no CI run has seen. It passes on the machine that measured it, which proves
  nothing about any other, so §6's condition rules it out.
- **No x86-64 level holds AES-NI or PCLMULQDQ.** clang defines neither
  `__AES__` nor `__PCLMUL__` at `x86-64-v2`, `v3` or `v4` (v3 adds AVX2, BMI2
  and FMA; v4 adds AVX-512). So the flag never makes S5's branch on
  `nish_aes_hw` redundant, and gives `std/crypto` nothing. What it buys is
  auto-vectorisation: spectral's 20%.

To reproduce one cell, build a fixture with `build/nish
tests/cases/ct_asm_mac.ts -o mac.ll`, compile it with `clang -O2 -S
-Wno-override-module --target=aarch64-unknown-linux-gnu -march=armv9-a mac.ll
-o mac.s`, and pass `functionBody` of `macEqual` with its `ctSpecs` spec to
`ctViolations` (all three exported by `tests/ct-asm.js`). For the runtime, add
the same flag to `runtimeAsm`'s clang line in `tests/ct-asm-runtime.js` and
call `runtimeChecks`.

**S2: the recommendation (Q7, decided 2026-10-16).** Build the flag with one value,
`--cpu x86-64-v3`, and refuse every other, `native` included. Only `x86-64-v3`
has met the bar; the bar is per level, and a value with no measurement behind
it is a promise without evidence. An AArch64 level or `x86-64-v4` comes later,
each on its own measurement and its own pass of both checkers; both have since
been measured, and neither is built ("S2's later levels", below). The level
applies to the module and the runtime alike, as §3.4 says. Compiling only the
module at the level would leave the runtime's kernels at the baseline, but it
is not exact under the speed profile's LTO, where a baseline runtime function
inlined into a module function is compiled at the module's level.

What it costs, one pull request:

- `src/compile.ts` parses the flag and hands `-march=x86-64-v3` and
  `-ffp-contract=off` to `scripts/build.sh` for every unit; the wasm and wasi
  profiles refuse it; the capability report records the level
  ([wp35](wp35-capabilities.md)).
- `tests/run.js`'s two `ct_asm` sections read x86-64 once more, at the level:
  the fixtures and `runtime-aes.c`. Every later fixture and kernel is read at
  both, for as long as the flag accepts the level.
- Driver tests: the flag builds and runs, and an unknown level and `native` are
  each refused, with a negative test.
- The rule in LANGUAGE.md, the guide's CLI page, and CT-16 in
  [ct-verification.md](security/ct-verification.md) narrowed to the levels
  read.
- No rolling-freeze cost. `src/` gains a flag and uses no new construct, and
  the prebuilt compiler stays baseline (§5). The change still runs `node
  tests/run.js wasi` and `node tests/run.js selfhost` and regenerates the
  checked goldens, as every `src/` change does.

S7, which was to come first, is already built (#561).

**S2's later levels: `x86-64-v4` and AArch64, measured, not built (#1432).**
Each level was put to the same bar on its own machine: `node
bench/simd-s0.mjs --only nbody,vec3,spectral --self --runs 15`, which now takes
`--level` (repeatable) and times every level in the same rotating rounds as the
baseline and its byte-identical copy. The copy's spread is the band; figures are
minimum / median, as a change against the baseline.

`x86-64-v4` was taken at `6074c2fe` on an Intel Xeon at 2.30 GHz with
AVX-512 F, BW, CD, DQ, IFMA, VBMI and VL, with `--level x86-64-v3 --level
x86-64-v4`, in two samples:

| Program | copy | `x86-64-v3` | `x86-64-v4` | v4 against v3 |
| --- | --- | --- | --- | --- |
| spectral | −0.4% / +0.2%; +2.1% / +0.4% | +20.3% / +21.1%; +23.1% / +18.6% | +15.2% / +15.2%; +17.9% / +15.6% | −6.4% / −7.4%; −6.7% / −3.6% |
| vec3 | +2.2% / +0.8%; −3.1% / −0.4% | −0.4% / −1.1%; −2.0% / −2.3% | −1.6% / −2.4%; −2.6% / −3.0% | −1.2% / −1.3%; −0.6% / −0.7% |
| nbody | −1.3% / −0.5%; −0.9% / −0.1% | 0.0% / +0.7%; +1.6% / +2.7% | +0.1% / +0.3%; −1.1% / +1.5% | +0.1% / −0.4%; −2.8% / −1.3% |

Against the baseline, `x86-64-v4` meets S2's bar as written. Spectral's
+15.2% / +17.9% on the minimum clears 10%, and vec3's minima (−1.6%, −2.6%) sit
inside the copy's own spread (+2.2%, −3.1%). Its vec3 medians (−2.4%, −3.0%)
fall outside the copy's (+0.8%, −0.4%), but so do shipped `x86-64-v3`'s
(−1.1%, −2.3%), so that is not what separates the two levels.

What keeps `x86-64-v4` out is a second criterion, which the bar does not
contain: **a level above one that ships is judged against that level, not the
baseline.** Every machine that runs v4 code runs v3 code, and v3 already ships,
so a v4 value of the flag is worth only what it adds over v3. It adds nothing:
spectral is 3.6–7.4% slower than at v3, outside the copy's band of about 2%,
and neither other program gains. **Decided 2026-11-12 (Q11): `x86-64-v4` is
not built.** A level must add over the one already shipped, and v4 is 3.6–7.4%
slower than `x86-64-v3` on spectral.

The AArch64 levels were taken on CI's `ubuntu-24.04-arm` runner (its
`/proc/cpuinfo` names no model) at merge commit `d5b07b8e`, run 43120020334,
with `--runs 15 --level armv8.2-a --level armv8.4-a+crypto`, two samples, in a
step added to the `simd-arm64` job for that run and then taken out. That run's
log is the source of this table, in ms, minimum / median, one sample on each
side of the semicolon:

| Program | baseline | copy | `armv8.2-a` | `armv8.4-a+crypto` |
| --- | --- | --- | --- | --- |
| spectral | 533.1 / 533.4; 533.1 / 533.3 | 533.2 / 533.4; 533.1 / 533.3 | 533.1 / 533.4; 533.1 / 533.3 | 533.1 / 533.3; 533.1 / 533.3 |
| vec3 | 410.9 / 411.3; 411.2 / 411.5 | 411.1 / 411.4; 411.2 / 411.5 | 411.0 / 411.3; 410.9 / 411.4 | 411.0 / 411.5; 410.8 / 411.4 |
| nbody | 1297.2 / 1302.1; 1299.3 / 1301.9 | 1300.0 / 1301.8; 1295.6 / 1301.7 | 1297.4 / 1301.9; 1296.1 / 1301.6 | 1301.5 / 1302.2; 1298.1 / 1302.3 |

Every level is within ±0.3% of the baseline, and the copy is too. The 533.1 ms
in every spectral column is what four binaries running the same instructions
on a quiet machine read: the assembly is the same. `clang -O3
--target=aarch64-unknown-linux-gnu -ffp-contract=off` on each program's `.ll`
gives the same code at `armv8.2-a` as at the baseline, and `armv8.4-a+crypto`
differs only in pointer authentication (`paciasp` and `retaa` for the hint
forms). The baseline already has the 128-bit NEON code these loops vectorise
to, and neither level adds an instruction they use. Neither clears 10%, so
neither is built.

So `--cpu` still accepts `x86-64-v3` alone, `src/` is unchanged, and the
levels `ct_asm` reads are unchanged (CT-16). A later level (an SVE level is
out while the checkers cannot pass it, and `native` stays out for good) comes
on its own measurement, with this command.

**S14: `x86-64-v4` with 256-bit vectors and no gathers, measured, not built
(#2230).** The run above left the cause of v4's loss on spectral open. Two
causes were suspected: 512-bit code, and the gathers and scatters LLVM's
vectoriser emits for AVX-512. `bench/simd-s0.mjs --level` now takes a level
with preferences, so each can be switched off: `+prefer256` is LLVM's target
feature `prefer-256-bit`, and `+nogather` is `prefer-no-gather` with
`prefer-no-scatter`, each given at the compile and at the link. The link needs
them as well: with the gather features only at the compile, the runtime's
functions carry a preference the program's lack, LLVM will not inline one into
the other, and the binaries differ for that reason alone.

The compiler and the programs are `main`'s at `67fab246`; the bench is the
commit that adds this section. The machine is an Intel(R) Xeon(R) Processor @
2.30GHz, 4 CPUs, with the AVX-512 features listed above; no process was pinned.
The command, run twice, was `node bench/simd-s0.mjs --only nbody,vec3,spectral
--self --runs 15 --level x86-64-v3 --level x86-64-v4 --level
x86-64-v4+prefer256 --level x86-64-v4+nogather --level
x86-64-v4+prefer256+nogather`. Seven columns make that 21 rotating rounds a
sample. Figures are ms, minimum / median / maximum, one sample on each side of
the semicolon:

| Column | spectral | vec3 | nbody |
| --- | --- | --- | --- |
| baseline | 380.8 / 399.3 / 465.3; 380.1 / 384.2 / 623.5 | 254.4 / 264.2 / 429.9; 254.7 / 269.4 / 456.8 | 787.5 / 908.1 / 1168.4; 799.5 / 866.1 / 1093.7 |
| copy | 380.3 / 386.2 / 460.5; 380.5 / 387.5 / 410.7 | 255.8 / 263.1 / 373.2; 254.9 / 261.9 / 341.2 | 789.9 / 854.5 / 1143.6; 786.0 / 864.2 / 1130.1 |
| `x86-64-v3` | 379.6 / 393.6 / 465.9; 379.9 / 388.8 / 445.2 | 257.6 / 264.7 / 329.6; 259.3 / 269.2 / 383.5 | 785.3 / 827.6 / 1041.8; 785.2 / 862.6 / 1121.0 |
| `x86-64-v4` | 380.7 / 391.9 / 537.9; 378.6 / 385.9 / 409.8 | 257.6 / 267.4 / 305.0; 258.7 / 267.8 / 458.0 | 792.2 / 832.1 / 1134.6; 787.9 / 831.8 / 1328.4 |
| `x86-64-v4+prefer256` | 379.6 / 396.3 / 447.7; 378.9 / 384.6 / 432.2 | 258.5 / 265.7 / 280.1; 256.9 / 268.5 / 456.9 | 784.7 / 812.7 / 1021.9; 795.2 / 837.3 / 990.9 |
| `x86-64-v4+nogather` | 379.2 / 389.5 / 436.0; 379.9 / 387.6 / 433.1 | 256.6 / 265.1 / 296.4; 259.8 / 269.1 / 460.6 | 787.1 / 816.9 / 1044.3; 795.9 / 841.3 / 1021.8 |
| `x86-64-v4+prefer256+nogather` | 381.6 / 401.5 / 545.6; 375.7 / 390.8 / 514.2 | 261.3 / 271.2 / 300.6; 258.1 / 265.0 / 312.8 | 783.9 / 819.7 / 917.3; 787.9 / 818.4 / 927.9 |

**No variant clears the bar, because no variant is a different program.** On
all three programs the bench reports each variant's binary byte for byte equal
to the plain `x86-64-v4` one, and `objdump` finds no `zmm` register, gather or
scatter in that one. The four v4 rows are therefore one binary timed four
times, and neither suspect is in these programs.

**The preferences do work; there was nothing here for them to change.** A
positive control, not committed, a C loop over `a[i] * c[i] + b[ix[i]] * c[i]`
lowered to a `.ll` with `-ffast-math` and no target attributes, then linked
with `-O3 -flto -march=x86-64-v4`, has 36 gather lines in its `objdump`
listing, and none with `+nogather`. It has no `zmm` line, because LLVM 18
already tunes `x86-64-v4` as `prefer-256-bit`: switching that off (`-Xclang
-target-feature -Xclang -prefer-256-bit`) gives 193 `zmm` lines, and
`+prefer256`'s flags after it give none again.

At the minimum, the baseline against its copy moved 0.1% and 0.1% on spectral,
0.6% and 0.1% on vec3, and 0.3% and 1.7% on nbody. No v4 row beats `x86-64-v3`
by more than that in both samples on any program, and none is as much as 2%
ahead of the baseline at the minimum, where S2 asks for 10%. The constant-time
checkers were not read at the variants' flags, since that read is for a variant
that clears the timing bar. Q11 stands and no new question is filed.

**`x86-64-v3` no longer gains on spectral either.** The table above has it
20.3% and 23.1% ahead at `6074c2fe`; here it is 0.3% and 0.1% ahead, inside the
machine's noise. `nish --cpu x86-64-v3` itself agrees: 381.7 ms against 380.8
ms without the flag, at the minimum of 15 rotating rounds by the same script as
the next table, each built with `nish bench/spectral.ts --number-mode f64
--allow-panics --link <exe>` and timed with its output discarded. The cause is
#3566, which passes `-slp-vectorize-hor=false` in the speed profile to stop
LLVM packing vec3's sums. The same seed packed spectral's divides two at a time
at v3 and v4, and never at the baseline. Linking the same `spectral.ll` with
that one option set back to `true` brings the gain back. To repeat it, change
both `-slp-vectorize-hor=false` in `scripts/build.sh` (the compile's and the
link's) to `true` and run `node bench/simd-s0.mjs --only spectral --self --runs
15 --level x86-64-v3 --level x86-64-v4`. The figures below are from binaries
built that way and timed by a throwaway script, each run whole with its output
discarded: 15 rotating rounds, two samples, ms, minimum / median / maximum,
same machine:

| spectral, seed on | sample 1 | sample 2 |
| --- | --- | --- |
| baseline | 381.5 / 390.2 / 578.5 | 379.6 / 384.0 / 544.9 |
| copy | 380.4 / 384.8 / 463.4 | 380.0 / 387.2 / 496.3 |
| `x86-64-v3` | 303.8 / 309.3 / 328.2 | 300.1 / 305.5 / 544.5 |
| `x86-64-v4` | 321.2 / 337.1 / 502.7 | 321.4 / 331.2 / 565.0 |
| `x86-64-v4`, `vpmullq` replaced | 300.4 / 304.5 / 453.1 | 299.4 / 304.9 / 544.2 |

**What made v4 slower than v3 was one instruction, not width or gathers.** With
the seed on, v3 is 20.4% and 20.9% ahead of the baseline at the minimum, and v4
is 5.7% and 7.1% behind v3. The three variants are again, by `cmp`, the plain
v4 binary, with no `zmm` register and no gather. The packed loop multiplies two
integer lanes, for which v3 uses `vpmuludq` and v4 uses AVX-512DQ's `vpmullq`.
The last row is the v4 binary with its two `vpmullq` instructions overwritten
by the same-length `vpmuludq` (in each one's EVEX encoding, the opcode map
field from 2 to 1 and the opcode byte from `40` to `F4`), which prints the same
output: it is 1.1% and 0.2% ahead of v3, which is no reason for a second level
even without #3566.

vec3 is slower at v3 than at the baseline by 1.3% and 1.8% at the minimum, past
the copy's 0.6% and 0.1%. It is not extra work: `valgrind --tool=cachegrind
--cache-sim=yes --branch-sim=yes` on `build/bench/simd-s0/vec3-baseline` and
`vec3-x86-64-v3` counts 1,900.3M instructions a run at v3 against 2,650.3M at
the baseline, with `D refs` and `Mispredicts` each within 10 of the other's.
What does cost the time was not found.

Whether `x86-64-v3` still earns its place in `--cpu` on these three programs is
not decided here. Its other measured uses are in
[BENCHMARKS.md](BENCHMARKS.md).

**S3: what stands in front of it (Q8, decided).** §3.2.1 already shows scalar
Nish reaching the vector code for a float kernel. A four-accumulator dot
product without bounds checks compiled to the same `<4 x float>` loop a
one-accumulator `f32x4` kernel would be, 4.2x faster than one accumulator, and
its C twin ran at 0.99x the speed of SSE2 intrinsics. What stands in the way is
the bounds check on each offset access, which the range analysis did not
credit from the test `i + 3 < n` until #561. Since #561 it does (§3.2.1), so
S3's numeric half is likely won already, with no surface. Its byte half is a scan `indexOfAny` cannot express, such as
`bench/scan.ts`'s depth counting, which a block classifier (S1b, re-aimed as
S6c) would also have reached, in the runtime; S6c's gate found that classifier out of reach. Against that, S3's surface is large and permanent: six vector types
and four mask types (§3.2; this counted six types and about a dozen families in the earlier
proposal), the operation table's families, the longer refusal list with its negative tests,
a third `nish:` module in `nish.mjs`, `nish.d.ts`, a layout test, a golden for
every operation, its guide page, cookbook entry and LANGUAGE.md rule, and a
breaking change for any later lane rule. About 29 files of `src/` handle
`nish:unsafe` or `nish:secret` today, a rough measure of where a third module
reaches. Under the rolling freeze `src/` could implement it but not use it
before the next release, and it has no use for it (S4 was declined). Each
`src/` pull request of the series also regenerates the checked goldens and
must leave the NL9007 ratchet where it was.

So the order, decided on 2026-10-16, was S3a, then S3 decided on S3a's
figures: if neither of S3a's kernels clears 1.5x, S3 moves to §9; if only the
byte kernel does, S3 is weighed against S6c's classifier on that kernel.

**S3 is decided: build it (Q10, 2026-10-30).** Both of S3a's kernels cleared
1.5x (1.65x on mat-vec, 1.81x and 3.51x on the two depth documents, #658), and
the byte half is not reachable by S6c's classifier, which failed its gate. The
owner chose to build the surface in §3.2 as revised, in three stages: the types
with load, store, splat and lanes; the masks, arithmetic, comparisons, sums,
shuffle and bitcasts; and last S3a's two kernels written with `nish:simd` and
timed against this row's bar. A miss on the bar is recorded with the optimised
IR beside the C vector form's, and the surface stays; whether to change it is
the owner's call. The bar is met: 1.78x on mat-vec, 1.62x and 3.81x on the two depth
documents at the median (§2.3, S3). `src/` implements the module and does not use it, under the
rolling freeze (§4).

**#662, the S7 and S2 acceptance pass.** Of eight criteria, six were met. The
other two were accepted as shipped on 2026-10-30. S7's golden
`arr_bounds_offset_other` panics natively only: `runtime/nish.mjs` does not
check indexing, by design, so under Node it prints `NaN`. S2's baseline
capability report has no `cpu` key, as LANGUAGE.md says; only a `--cpu` build
writes one.

**S4 is declined for now on its own bar.** The lexer is about 1% of the front
end, and the front end's three runs about 2% of `scripts/bootstrap.sh
--verify`, so no change to the lexer, however fast, can make the bootstrap
measurably faster. The figures were taken at `308a8b1`, with stage2 built from
the 0.18.0 seed, on a 4-vCPU cloud container (Intel Xeon at 2.10 GHz).
`bench/lexer.ts` lexed `src/*.ts` concatenated, 2,804,018 bytes, and printed
338,856 tokens per pass; 41% of the bytes are in comment lines. One lex took
9.82 ms at the minimum, about 285 MB/s, and 11.62 ms at the median (nine runs
of 25 passes: the least minimum, and the median of the runs' medians). A
spike, given below, put `skipTrivia`'s two comment loops on `indexOf`. In
alternating rounds it took 9.46 ms and 10.50 ms, 4% faster at the minimum and
10% at the median, with the same checksum and token count, and
`src/dump/tokens.ts` built both ways printed `cmp`-equal output. The comment
loops are the only part of the lexer that was measured on a search.
String-literal bodies have `indexOfAny`'s shape too, since `scanString` runs
until a quote, a line feed or a backslash, but they were not measured;
identifiers and numbers run *while* a byte is in a class, which `indexOfAny`
does not express. None of that changes the reading, which rests on the lexer's
share alone. `build/nish src/compile.ts`, the front end and IR for all of
`src/`, took 919 ms at the minimum and 1,046 ms at the median over fifteen
runs, and 913 and 1,026 ms with the spike: a difference well inside the runs'
own spread of 913 to 1,538 ms. `scripts/bootstrap.sh --verify` reached its
fixed point in 135,556 ms, in one run rather than seven: it serves only as the
denominator of the lexer's share, and a share of 0.02% stays far below a
measurable effect whatever one run's noise. S0's 150,771 ms was taken on
another machine, so what compares is each part's share of a run, not the
times. The bootstrap runs the front end three times, once per stage, so the
lexer is about 30 ms of it, and the spike would save about 1 ms. The spike was
measured and reverted, and `src/` is unchanged. S4 reopens on a front-end
profile that shows a scan-bound loop in `src/`, or on a bar restated in
front-end time.

To reproduce the spike, replace the bodies of the two comment branches of
`Lexer.skipTrivia` in `src/syntax/lexer.ts`, the `this.pos = this.pos + 2` and the
`while` loop after it in each, with these lines:

```ts
// the `//` branch: to the line feed, or the end of the text
const lf = this.source.indexOf("\n", this.pos + 2)
this.pos = lf < 0 ? this.source.length : lf
// the `/*` branch: past the `*/`, or to the end of the text
const close = this.source.indexOf("*/", this.pos + 2)
this.pos = close < 0 ? this.source.length : close + 2
```

Then build `bench/lexer.ts` once against each version of `src/syntax/lexer.ts`, and
run the two binaries over the same `src/*.ts` in alternating rounds, as its
header shows for one; for the front-end figures, build stage2 with `npm run
build` against each version and time `src/compile.ts` with the two in the same
alternation. Revert the spike with `git checkout src/syntax/lexer.ts`.

**S6: putting the JSON tokenizer on vectors.** §2.4 has the gap and the
baseline. S6 is three stages, in order. Each one is its own pull request and
is judged on its own bar against the record the stage before it leaves. Each
one keeps every rule of [S1](#s1-stdjson-on-indexofany-the-bar-missed)'s
measurement: interleaved rounds, a byte-identical copy as the noise band, and
callgrind instruction counts per part of the loop, because S1 showed that a
kernel's call can cost more than the bytes it skips.

*S6a, the byte-class kernels: what was built.* The plan asked for three
kernels, a `std` surface, a short-run guard and four callers. Each part was
built, but the writer was not changed, and three parts differ from the plan:

- **A unit of its own, `runtime/runtime-bytes.c`.** The plan placed the kernels
  in `runtime/runtime-simd.c`. Together they measured 1,960 bytes, which is
  past that file's ceiling. So they have their own unit and ceiling, as the
  AES kernels do: 1,303 bytes of `.text*` against `RUNTIME_BYTES_TEXT_BUDGET`'s
  1,536, with a row in wp7's budget table. The paths and the resolver are
  #518's: scalar, SSE2, NEON or simd128, and AVX2, chosen on the first call
  and pinned by `NISH_SIMD`. The exception is a freestanding wasm32 build,
  which has no libc to read the pin. There the kernels call the base path
  directly, and `scripts/build.sh` adds the unit only when the IR names
  `@nish_bytes_skip_`.
- **The classes.**
  - Blank and digit are as planned.
  - The text class, `skipJsonText`, covers every byte from 0x20 to 0x7f except
    `"` and `\`. It includes 0x7f (DEL), because RFC 8259 lets DEL appear
    unescaped.
  - The text class also covers each well-formed UTF-8 sequence that ends by
    `to` (RFC 3629 §4), checked inside the kernel. So a run continues through
    a non-ASCII text, such as twitter's Japanese, without returning to Nish.
    It stops at the first ill-formed or truncated sequence, and the scalar
    check in `string` then reports that sequence with the same code and offset
    as before.
- **The surface is `nish/bytes` (Q6).** It has `skipBlank`, `skipDigits`,
  `skipJsonText` and a fourth function the plan did not name, `copyBytes`.
  - Each run clamps its range and never panics (`tests/link/std_bytes_runs`).
  - `copyBytes` panics on a range that lies outside its arrays
    (`std_bytes_copy_outside`). Its walk lowers to one `llvm.memmove`, with the
    same alias scopes as an array copy.
  - The runs are on `isPureRuntime`'s list and marked variable-time.
    `std/crypto` does not call them.
- **The guards were measured, not set at 8 to 16 bytes.**
  - `jsonTokSkipBlank` checks two bytes inline. Most gaps between tokens hold
    zero or one blank, so only an indented document's longer runs make a call.
  - `jsonTokSkipDigits` stays a loop. A number's digit runs are too short to
    repay a call.
  - `jsonTokSkipPlain` calls `skipJsonText`.
  - `stringInto` copies each run of plain bytes with `copyBytes` and decodes
    only the escapes.
- **`JsonWriter`'s escape scan, a follow-up.** It needed a fourth class, since
  the writer passes bytes of 128 or more through unescaped without validating
  them: `skipJsonPlain`, every byte from 0x20 to 0xff except `"` and `\`, with
  no UTF-8 check. Its one caller is `JsonWriter`'s `u8[]` writers, `keyBytes`
  and `stringBytes`. The string writers `jsonEncode` calls are unchanged, and on
  citm the escape scan does not reach the row's serialize condition (its
  ceiling is inside the band by 0.01 points); see
  *JsonWriter's byte writers*, below.
- **One finding about measurement.** An early spike ran citm 1.415x faster than
  its base. The built change ran 1.23x to 1.31x on the same IR shape. Rebuilt
  from the built change's IR, the spike measured 1.317x against the built
  change's 1.314x, and callgrind put the two within 1% in instructions. The
  difference was code layout under LTO, not the code. A later stage that
  compares a spike with its built form should rebuild both from the same IR
  before it trusts the gap.

The A/B against `a3935f1`, the S6b head, ran 9 interleaved rounds with a noise
band of about ±3–5%, comparing minima:

| file | `a3935f1` (ns) | S6a speedup |
| --- | ---: | ---: |
| twitter.json | 1,078,537 | 1.476x |
| citm_catalog.json | 1,909,381 | 1.23x–1.31x |
| canada.json | 6,689,513 | 0.931x |

canada is about 7% slower, which is outside the band. Its strings are a few
short keys and its blanks are rare, so it gains almost nothing from the runs.
Its numbers' digits did not move to the kernel. The loss is most likely the
same layout effect, but that is not proven, and it stays recorded as a loss.
The record against `06645ecf`, which is the measure the row's bar uses, is in
[`BENCHMARKS.md`](BENCHMARKS.md#json-against-other-languages) and in the S6a row of §7's
table.

*JsonWriter's byte writers.* The follow-up to S6a's "not done", built after
the record above, at `804120e`.

- **The class.** `skipJsonPlain` (`nish/bytes`) is the set of bytes the writer
  copies as themselves: 0x20 to 0xff except `"` and `\`. Bytes of 0x80 and
  above are in it with no UTF-8 check, and 0x7f is in it, because the writer
  passes both through unchanged today. It is a fourth class in
  `runtime/runtime-bytes.c` with paths of its own: a scalar loop and a 16-byte
  loop on every target (SSE2, NEON, wasm SIMD), behind a pointer of its own
  that the class kernel's resolver sets in the same call. There is no 32-byte
  plain loop: the writer's runs are short, and the 16-byte block is where the
  guard below starts. `tests/simd/byte-runs.c` puts every boundary byte at
  every offset of a block on each path, and checks that each pin resolves
  both pointers.
- **The three existing classes are untouched.** A first build put plain into
  the class paths as a fourth arm. That cost the blank, digit and text loops
  either a class branch in every block or the compiler's unswitching, and the
  tokenizer measured slower for it. The class paths are now the same code as
  on main, and their disassembly at `-O3` was compared instruction by
  instruction against main's (`clang -O3 -c`, x86-64, registers and
  addresses normalised): `nish_run_scalar` 145 instructions, `nish_run_base`
  187, `nish_run_avx2` 182, with none changed, inserted or removed. The file
  is 1,525 bytes of `.text` at `-Oz` against its 1,536-byte ceiling (main:
  1,303). The 222 added bytes are the plain paths (159), the second pointer
  and the resolver's extra store.
- **The caller.** `keyBytes` and `stringBytes`, through
  `jsonWriterPutBytes` and `putJsonBytes` in `std/molecules/json-escape.ts`. A
  window of 16 bytes or more goes to that module's `putJsonRuns`, which copies
  each `skipJsonPlain` run with `tryCopyBytes`
  and writes an escape only where the walker stops; a shorter one keeps the
  byte loop. The output is byte for byte the loop's, the full-buffer rule is
  the same all-or-nothing, and `tests/link/std_json_writer` checks every
  length from 1 to 80 with `"`, `\`, a control byte and bytes of 0x80 and 0xff
  on each side of the guard and at the run boundaries against the rule. The
  walk is variable-time, so it writes text, never key material.
  `jsonWriterPutString`, the string writer `jsonEncode` and every `string`
  key and value use, is unchanged.
- **The guard was measured.** `stringBytes` on plain text, 256 calls a
  repetition, ns per call, the median of 7 rounds, with the guard set to 1
  (every window to the kernel) and to 10^9 (none):

  | Bytes | 4 | 8 | 11 | 13 | 15 | 16 | 18 | 24 | 32 | 48 | 64 |
  | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
  | kernel | 31 | 36 | 37.3 | 38.7 | 42.6 | 19.8 | 24.4 | 36 | 23.6 | 26 | 24 |
  | loop | 18 | 25 | 30.7 | 34.6 | 37.2 | 40.1 | 43.4 | 56 | 74 | 102 | 140 |

  Below 16 bytes the two calls cost more than the loop; from 16, where the
  kernel's first block starts, the kernel wins at every length (the 4, 8, 24,
  48 and 64 byte figures are an earlier 5-round pass). The guard is 16.
- **Why serialize does not meet the row's condition this way.** The profile is
  callgrind on citm's timed `jsonEncode`, 230.0M instructions over 20 passes.
  The output is 452,530 bytes, 43.7% of them string contents:

  | Part of serialize | Instructions |
  | --- | ---: |
  | `jsonWriterPutString`, all of it | 38.8% |
  | &nbsp;&nbsp;its escape check | 12.0% |
  | &nbsp;&nbsp;its byte copy | 12.1% |
  | &nbsp;&nbsp;its loop control | 5.6% |
  | &nbsp;&nbsp;per call | 9.2% |
  | `i64` numbers | 37.4% |
  | &nbsp;&nbsp;the digit-count loop | 11.1% |
  | &nbsp;&nbsp;the digit-write loop | 21.1% |
  | Structure (commas, braces, keys' framing) | 21.9% |
  | `jsonEncode`'s dispatch | 1.9% |

  | String length | Strings | String bytes |
  | --- | ---: | ---: |
  | 0 to 7 | 48.9% | 34.8% |
  | 8 to 15 | 46.9% | 53.8% |
  | 16 to 31 | 3.7% | 9.6% |
  | 32 or more | 0.4% | 1.7% |

  So 95.8% of citm's strings, and 88.6% of their bytes, sit under the
  16-byte guard. The Amdahl ceilings on the whole of serialize:

  | If… | Ceiling |
  | --- | ---: |
  | the escape check cost nothing at all | 1.137x |
  | bytes in strings of 8 or more ran at copy speed | 1.085x |
  | strings of 16 or more lost the whole loop | 1.035x |
  | strings of 16 or more skipped the check (the guard this caller uses) | 1.0139x |

  The last is the escape scan at the guard the measurement set, and 1.39% is
  inside serialize's 1.4% band on the minimums (BENCHMARKS.md) by 0.01
  points, a margin too thin to call either way. Even a free
  check reaches only 1.137x. So the escape scan does not reach the serialize
  condition on citm in any way a measurement could tell apart from noise, and `jsonWriterPutString` stays as it is, and the next
  serialize lead is number writing: 37.4% of the instructions, 21.1% in the
  loop that writes an integer's digits.
- **The A/B against `804120e`**, the branch's base, built by a compiler built
  from it with its own `std/`, in interleaved rounds beside a byte-identical
  copy of the branch's binary. Every checksum matched. The only modules whose
  IR differs between the two builds are `json` and `bytes`.

  `bench/json-compare`, 12 rounds, minimum ms per run:

  | Workload | `804120e` | branch | branch speedup | copy against branch |
  | --- | ---: | ---: | ---: | ---: |
  | tokenize, twitter | 291.3 | 293.0 | 0.994x | 0.1% |
  | tokenize, citm | 212.4 | 215.7 | 0.985x | 4.0% |
  | tokenize, canada | 694.2 | 707.3 | 0.981x | 4.0% |
  | typed, citm | 284.9 | 289.8 | 0.983x | 1.1% |
  | typed-reuse, citm | 248.0 | 248.5 | 0.998x | 0.5% |
  | serialize, citm | 306.6 | 310.2 | 0.988x | 0.3% |

  None of these runs the changed code: tokenize and typed never write, and
  serialize writes through `jsonWriterPutString`. Every minimum is within
  1.9% of the base. Three sit past their own copy's band: twitter by 0.5
  points (0.994x against 0.1%), typed by 0.6 (0.983x against 1.1%) and
  serialize by 0.9 (0.988x against 0.3%; the re-run below gives it 0.988x
  against 1.4%, inside). On code that did not change that is layout, as the
  S6a note above found; the medians moved by up to 16% between the copies.

  `JsonDocument.write`, the one in-tree caller of `stringBytes` and
  `keyBytes`: each corpus parsed once and written back with a `JsonWriter`,
  128 MiB of output a run, ns per document. Beside the branch, a second run
  had a build of the branch with the guard at 10^9, so the kernel is never
  called and only the code's shape differs:

  | Corpus | `804120e` min | branch min | branch speedup | copy against branch | guard-off build (second run) |
  | --- | ---: | ---: | ---: | ---: | ---: |
  | twitter | 1,186,914 | 798,283 | **1.487x** | 0.4% | 0.980x (branch 1.430x) |
  | citm | 1,592,723 | 1,542,261 | 1.033x | 2.7% | 1.015x (branch 1.067x) |
  | canada | 7,859,242 | 5,744,462 | 1.368x | 2.2% | 1.449x (branch 1.400x) |

  Twitter's gain is the kernel's: its tweets' text is long and the guard-off
  build runs at the base's speed. citm's strings are short and its gain is
  small. canada's gain is not the kernel's: canada is numbers and short keys,
  and the guard-off build is as fast, so it is the shape of the code around
  the writer under LTO, and it is not claimed.

  `bench/json-tokenizer`'s 242-byte body (`measure.mjs --before`, 16
  interleaved rounds, twice) ran 0.92x and then 0.97x against the base at the
  minimum, against bands of 2.2% and 1.5% (the branch against its
  byte-identical copy, the band every A/B here uses), and 1.00x and 0.98x at the median.
  That build had plain as a fourth arm of the class paths. It does not call
  the kernel or the writer: its `main` and `json-tokenizer` IR are
  byte-identical to the base's, and `bytes` differs only by `skipJsonPlain`'s
  two functions, which it never calls. But its blank and digit runs went
  through class paths that had changed.

  With the class paths restored to main's instructions (above), the same
  measure against main's merge base, `3dca351`, built by a compiler built
  from it, ran **0.99x at the minimum** (1,282 against 1,275 ns a body)
  and 0.98x at the median: 0.55% slower, inside its 0.6% band, the branch
  against its byte-identical copy at the minimum (the base against its own
  copy moved 2.0%). The branch's
  binary is 296 bytes larger, the plain paths and the second pointer, which
  the resolver keeps live.

  `bench/json-compare` against the same base, 12 interleaved rounds, minimum
  ms per run, with the band as the branch against its byte-identical copy.
  Every checksum matched. Only the `json` and `bytes` modules' IR differ:

  | Workload | `3dca351` | branch | branch speedup | copy against branch |
  | --- | ---: | ---: | ---: | ---: |
  | tokenize, twitter | 295.4 | 288.2 | 1.025x | 0.7% |
  | tokenize, citm | 214.0 | 215.2 | 0.994x | 0.5% |
  | tokenize, canada | 745.7 | 711.5 | 1.048x | 0.3% |
  | typed, citm | 297.1 | 296.3 | 1.003x | 0.9% |
  | typed-reuse, citm | 245.5 | 257.0 | 0.955x | 4.2% |
  | serialize, citm | 297.3 | 300.9 | 0.988x | 1.4% |

  Serialize is inside its band this time. Two rows are past theirs, so the
  row's "nothing slower outside its band" is not met to the letter: tokenize
  on citm, 0.994x against a 0.5% band, by 0.1 points, and typed-reuse, 0.955x
  against a 4.2% band, by 0.3 points. Both run machine code identical to
  main's. Neither runs changed
  code: the tokenizer's IR and its blank, digit and text paths' instructions
  are main's, and typed-reuse never writes. In typed-reuse, the copy (the
  same bytes as the branch) ran within 0.3% of the base, so that row is the
  host's noise. Tokenize on twitter and canada ran faster than the base, by
  more than their bands, through the same unchanged code. With identical
  loops, a gap in either direction here is layout, and none is claimed.

*S6b, the float parser.* What it needs:

- **Eisel–Lemire, after Lemire's fast_float.** It parses at most 19
  significant digits into a `u64`, multiplies it by a 128-bit power of five
  from a table that covers decimal exponents −342 to 308 (about 10 KB of
  `u64` pairs), and rounds. It falls back to `parseFloat` only when the
  significand has more than 19 digits: Mushtak and Lemire proved the product
  always decides the rounding for at most 19 digits ("Fast Number Parsing
  Without Fallback"), and fast_float has dropped its own fallback on it.
- **Written in Nish, in `std/json-tokenizer.ts`.** It is not a runtime
  kernel: it has no vector to gain. Node runs the same Nish code, so Node's
  `numberF64` is checked by the same tests rather than being `parseFloat`.
- **A 64×64→128 high product.** Nish has none, and `jsonTokMulHigh` builds it
  from four 32×32→64 products in `u64`. A `mulHigh` builtin is a separate,
  measured change, proposed only if callgrind shows the four-product version
  is a material part of what remains. `std/` may use a new builtin
  immediately; `src/` may not (the rolling freeze).
- **The table is generated.** `scripts/gen-json-pow5.mjs` computes it with
  BigInt, and `tests/run.js` checks the region in `std/json-tokenizer.ts` is
  byte for byte what it writes.
- **Licensing.** fast_float's table and algorithm are a port, at commit
  `0de7a21`, taken under BSL-1.0 (`std/LICENSE-fast-float`). The code keeps
  its upstream notice and has a row in THIRD_PARTY_NOTICES.md
  (.claude/licensing.md).
- **Exactness.**
  - The result is bit-for-bit `parseFloat`'s, checked as S6b's bar says.
  - Its edges each get a native check: subnormals, the largest finite value,
    the first overflow to Infinity, `-0`, 19 and 20 significant digits, and
    halfway cases on both sides.
  - The security record notes the run time is bounded per number: two table
    reads and at most two products, and the slow path is the existing
    `parseFloat` call, so nothing new is unbounded.

*S6c, the structural index: the design (Q5).* S1b is re-aimed here. It is
built only after S6a and S6b, and only if callgrind shows the bar reachable.
It was written on 2026-10-23, with S6a and S6b landed, and the owner accepted
it as recommended on 2026-10-24 (§8, Q5). The gate that followed found the bar
out of reach (*S6c, the callgrind gate* below), so nothing in it is built. It decides each point the plan left open, and each decision comes with
its alternative and the measurement that would overturn it.

- **What it replaces.** After S6a, `next()` reads the bytes between tokens one
  at a time. A string makes one kernel call, however short, and the dispatch
  on each token's first byte is a Nish `switch`. simdjson's stage 1 instead
  finds every structural byte of a block in one pass, and its stage 2 jumps
  from one to the next. The rest of twitter's and citm's gap is that
  difference: a call per string and a step per byte between tokens, against
  a `ctz` per token. S6c's first step measures this: callgrind on the S6a
  head splits the instructions between the dispatch and skips the index would
  remove and the per-value work it would not. **If what can be removed cannot
  buy the bar's 1.5x on both files, the stage stops with nothing built**, as
  S5's stop rule would have stopped it.
- **The index is one bitmap: one `u64` per 64-byte block, one bit per byte.**
  A bit is set at each byte where the walker must stop:
  - a structural byte, `{ } [ ] : ,`, outside a string;
  - a quote that opens or closes a string;
  - outside a string, a byte that is neither a blank nor structural and
    follows a blank, a structural byte or a closing quote, or that begins the
    window. This is simdjson's pseudo-structural byte, and it marks where a
    number or a literal starts, together with any stray byte;
  - inside a string, every backslash and every control byte below 0x20.

  The alternative is simdjson's list of `u32` positions. It takes up to four
  bytes per input byte on a dense document, so it breaks the row's limit of
  one bit a byte plus one block. A per-block bit array keeps the limit and is
  what the walker reads.
- **It is built in chunks, ahead of the walker, not for the whole document.**
  - The tokenizer owns a fixed buffer: 64 words, the bits for 4,096 input
    bytes, plus one block of carry. It refills the buffer when the walker
    runs past it.
  - The kernel carries five pieces of state across refills:
    - whether the cut falls inside a string;
    - whether the cut follows an odd run of backslashes;
    - the class of the last byte;
    - an unfinished UTF-8 sequence;
    - the first ill-formed offset.
  - So the memory is fixed, 512 bytes plus the state, whatever the document's
    size. It is allocated once and kept across `reset`, so a server that
    parses one request after another allocates nothing.
  - A caller that stops early, such as `jsonFields` once it has its fields,
    indexes only the chunks it reads.
  - The chunk size is chosen by measurement. 4,096 is where the measurement
    starts.
  - The alternative is to index the whole window up front, which is
    simdjson's choice. It costs up to 2 MiB at the default 16 MiB total limit,
    and a full pass even when the caller stops early. It is measured beside
    the chunked index only if the chunked walker's refill check shows up in
    callgrind.
- **The kernel never decides an error.** The bitmap is a hint. The walker's
  position stays the truth, and every error is still found by today's scalar
  code, at today's offset. The walker keeps a cursor: the current word, with
  the bits below `pos` cleared. Each step does one of three things:
  - If the byte at `pos` is marked, it is the next token.
  - If the byte at `pos` is a blank, the next set bit is the next non-blank
    byte. This holds because a non-blank byte that follows a blank is always
    marked. The walker jumps to that bit with `ctz`, refilling at the end of
    a chunk.
  - Otherwise the byte at `pos` is unmarked and not a blank, as in `12é`, and
    today's code runs from `pos` and reports the error it reports now.

  After a token, the scalar code may have moved `pos` past several bits, as it
  does for a number or for a string that took the slow path. The cursor then
  clears the bits below the new `pos`.
- **What changes for each kind of token.**
  - **String.** At an opening quote `q`, the next set bit `c` decides.
    - When `c` is a quote, the string holds no escape and no control byte.
      When `c` also lies before the first ill-formed UTF-8 offset, the string
      is valid. Its decoded length is then `c - q - 1`, since a well-formed
      UTF-8 sequence decodes to itself. `string` checks that length against
      `maxStringBytes` and emits.
    - Anything else falls back to S6a's scan from `q`: a backslash, a control
      byte, an ill-formed byte, or a string longer than the limit. The
      fallback runs at S6a's speed and reports the error S6a reports.
  - **Number and literal.** These keep their scalar code, entered at the
    marked byte. S6b's parser is unchanged.
  - **Object and array.** `open` and `close` run as today, so the depth stack
    and the limit are untouched.
  - **`skipValue`.** It uses the same cursor and checks what it checks now.
- **The limits are untouched.** `reset` refuses the window and the total limit
  before any indexing happens. The depth limit is in `open`. The string limit
  is checked as described above. The number limit is in `number`.
- **The in-string mask.**
  - It is a prefix XOR over the mask of quotes that are not escaped, computed
    as a carry-less multiply by all ones on PCLMULQDQ or PMULL, with the
    in-string carry from the previous block.
  - S5's detection already asks for PCLMULQDQ and PMULL. But
    `runtime-aes.c`'s probe, `nish_aes_cpu`, asks for them in the same test
    as AES (and, on x86-64, SSSE3), and `nish_aes_hw` also applies the
    `NISH_AES` pin. So the carry-less-multiply test becomes a probe of its
    own, and both units call it. `nish_aes_hw` keeps its answer, and the
    classifier asks the new probe alone. This shares S5's detection rather
    than adding a second `cpuid` path.
  - Elsewhere, including wasm simd128, which has no carry-less multiply, the
    prefix XOR is six shifts and XORs on a `u64`.
- **Escaped quotes.** A quote is escaped when an odd run of backslashes
  precedes it. That is found with simdjson's carry arithmetic over the
  backslash mask, carrying across blocks.
  - simdjson is Apache-2.0 or MIT. A port of this routine keeps its notice and
    gets a row in `THIRD_PARTY_NOTICES.md` (`.claude/licensing.md`).
- **UTF-8.** The kernel validates the chunk with the Keiser–Lemire lookup
  ("Validating UTF-8 In Less Than One Instruction Per Byte"), as simdjson
  does, and records only the first ill-formed offset, as one `i32`.
  - That one offset is enough. Strings are bounded by ASCII quotes, and no
    UTF-8 sequence contains an ASCII byte. So every string that ends before
    the first ill-formed offset is well-formed, and any string past it takes
    the fallback.
  - The alternative is to mark every byte of 128 or more inside a string. It
    has no lookup tables, but it marks most of a CJK string, and twitter's
    text is such strings. Both are measured, and the lookup is kept only if
    it is faster on twitter and not slower on citm.
- **No body fed in pieces today.** `JsonTokenizer` takes one window, through
  `reset`, and nothing more. The chunk carry is the state a future feed would
  pass across a cut, but this design adds no feed.
- **The kernel and its meaning.**
  - It is one function in `runtime/nish.h`, which indexes the blocks of
    `[from, to)` into a buffer of words and updates a small state record.
    Its contract is `0 <= from <= to <= length`, with the output buffer large
    enough for the chunk.
  - It is a private walker in `std/json-tokenizer.ts`, recognised by module
    and name as S6a's walks are, so there is no public surface. The bitmap's
    layout and its carry are internals of the tokenizer, and a public function
    would freeze them.
  - Node runs the Nish walker. It is the meaning, and the kernel must agree
    with it on a fuzzed corpus, like `tests/simd/byte-runs.c`'s. That corpus
    puts every class boundary, every backslash run and every UTF-8 sequence at
    every offset of a block and at every chunk cut.
  - The kernel goes in its own unit, `runtime/runtime-json-index.c`, with its
    own ceiling. `runtime-bytes.c` has 233 bytes left, and the classifier will
    not fit in them. It is paired on freestanding wasm as `runtime-bytes.c`
    is.
  - It is variable-time, so it goes on `isPureRuntime`'s list with that
    marked, and `std/crypto` does not call it.
- **The bar.** It is the S6c row's bar, measured against the record S6a and S6b
  leave, which is the `bench/json-compare` record this design was written
  with.
  - Tokenize on twitter and citm is at least 1.5x faster at the minimum.
  - Typed decode of citm is faster, outside its band.
  - Canada and every other workload are not slower outside their bands.
  - Every error code and `errorAt` offset is unchanged on every JSONTestSuite
    `n_` file and the conformance corpus.
  - The verdicts, the fuzz checksum and #582's mutation-pinned boundaries are
    unchanged.
  - The order of work is S6a's: callgrind, then a spike rebuilt from the same
    IR as its built form, then the build.

This is not the C JSON parser §9 declines. The kernel answers masks; the
grammar, the limits, the errors and every value stay in `std/json-tokenizer.ts`.

*S6c, the callgrind gate (2026-10-24): not reachable.* Callgrind counts the
instructions of the tokenize loop on main's head (`2f10882`), splits them
into the work the index removes and the work it keeps, and prices the index
with a C prototype. The best the design can buy is 1.37x on twitter and 1.22x
on citm, short of 1.5x on both, so the stage stops here with nothing built.

- **The runs.** The benchmark is built and counted as follows; a second build
  adds `-g` for the per-line split. Each file runs at 0 and 20 iterations, and
  an iteration costs the difference over 20. `at` is the file's digit (twitter
  631463, citm 1727118).

  ```sh
  build/nish bench/json-compare/main.ts -o cg/ --link cg/main --profile speed
  valgrind --tool=callgrind --dump-instr=yes --callgrind-out-file=cg-$n-$it.out \
    cg/main tokenize bench/json-compare/cache/corpus/$n.json $it $at
  ```

  | File | 0 iterations | 20 iterations | Per iteration |
  | --- | ---: | ---: | ---: |
  | twitter.json | 15,386,749 | 261,195,055 | 12,290,415 |
  | citm_catalog.json | 28,903,021 | 541,546,320 | 25,632,165 |

- **The split.** Per-line self cost from the `-g` build (12,398,099 and
  25,482,062 an iteration, within 1% of the build above). A string counts as
  removable only when its next mark is the closing quote: no escape, so
  twitter's 312 strings with an escape (12.5% of its string bytes) and citm's
  one stay scalar. `string`'s loop lines split by the share of calls, its
  kernel calls by the share of bytes. `string`'s limit test after the loop
  (`if (i > limit)`) is removable on the same strings: the walker's string
  fast path does it, and its 8 instructions a mark count it, so it is not
  counted again among the kept work. The instructions callgrind gives no
  line (line 0) split in proportion to each function's removable and kept
  cost.

  | Part of tokenize | twitter | | citm | |
  | --- | ---: | ---: | ---: | ---: |
  | *Removable* | | | | |
  | Blank runs between tokens (`jsonTokSkipBlank` and its kernel calls) | 1,621,911 | 13.1% | 4,546,822 | 17.8% |
  | Strings whose next mark is the closing quote (`string`'s limit setup, loop and limit test, `jsonTokSkipPlain`, the kernel call) | 2,686,398 | 21.7% | 2,057,725 | 8.1% |
  | The bounds test on each token's first byte in `next`, `value` and `key` | 473,533 | 3.8% | 1,439,390 | 5.6% |
  | Their share of line 0 | 499,189 | 4.0% | 1,142,168 | 4.5% |
  | **Removable** | **5,281,031** | **42.6%** | **9,186,105** | **36.0%** |
  | *Kept* | | | | |
  | `stringInto` and its `memcpy` | 2,405,454 | 19.4% | 2,046,683 | 8.0% |
  | `next`, `value` and `key`: the grammar switch (`next`'s switch on what it wants, `value`'s and `key`'s tests of the first byte) | 757,526 | 6.1% | 1,739,696 | 6.8% |
  | `next`, `value` and `key`: the rest (entry, `number`'s scan, `open`, `emit`, the inlined `top` and `close`) | 717,579 | 5.8% | 3,493,039 | 13.7% |
  | `string` per string (entry, emit), and all of every string with an escape | 837,231 | 6.8% | 559,166 | 2.2% |
  | `numberF64` (S6b) | 396,611 | 3.2% | 4,140,040 | 16.2% |
  | `literal` | 391,655 | 3.2% | 97,251 | 0.4% |
  | The depth stack (`top`, `close`) | 204,588 | 1.7% | 757,908 | 3.0% |
  | The loop harness and the fold (`tokenizeOnce`) | 953,786 | 7.7% | 2,260,956 | 8.9% |
  | Their share of line 0 | 452,744 | 3.7% | 1,201,297 | 4.7% |
  | **Kept** | **7,117,174** | **57.4%** | **16,296,036** | **64.0%** |

- **The kernel.** A throwaway C prototype of the design's kernel, not
  committed: AVX2 nibble lookups for blanks and structural bytes, the
  backslash carry, PCLMUL prefix XOR for the in-string mask, the
  pseudo-structural marks, and Keiser–Lemire UTF-8 validation behind an
  ASCII test per block. It builds 4 KiB chunks of 64 bitmaps into one fixed
  buffer, pads the tail block with blanks, and folds the bitmaps so the work
  is kept. Built `clang -O3 -mavx2 -mpclmul` and counted the same way (0 and
  20 passes), it costs **1,299,916 instructions a pass on twitter (2.06 a
  byte) and 3,277,635 on citm (1.90 a byte)**. twitter is dearer a byte
  because 23% of its blocks hold a non-ASCII byte and take the full UTF-8
  check; citm has 0.3%. It marks 74,585 positions on twitter and 162,590 on
  citm.
- **The walker.** Assumed at **8 instructions a mark**: the bit test at the
  cursor, `tzcnt`, adding the block's base, clearing the bit, the compare
  and refill, the byte load, and the string fast path's quote and limit
  test. That is 596,680 on twitter and 1,300,720 on citm.
- **The ceiling.** Per file, total ÷ (kept + walker + kernel), with the kept
  share of the `-g` split applied to the benchmark build's total:

  | | twitter | citm |
  | --- | ---: | ---: |
  | Total | 12,290,415 | 25,632,165 |
  | Kept | 7,055,297 | 16,391,978 |
  | Walker (8 a mark) | 596,680 | 1,300,720 |
  | Kernel | 1,299,916 | 3,277,635 |
  | **Ceiling** | **1.37x** | **1.22x** |
  | The record's time at that ceiling | 537,522 ns | 1,201,021 ns |
  | The bar | 491,990 ns | 978,677 ns |
  | With the index and the walker free | 1.74x | 1.56x |
  | With the kernel free | 1.61x | 1.45x |
  | Walker at 4 / 16 a mark | 1.42x / 1.29x | 1.26x / 1.15x |
  | If the first-byte bounds test stays | 1.30x | 1.14x |
  | If the grammar switch went too | 1.499x | 1.33x |

  The verdict is on instruction counts, as the gate defines it, not on wall
  time. The two can part either way: the removed work is branchy (blank
  loops, a call per string, the first-byte switch) and takes its
  mispredicts with it, and the kernel's instructions are wide, so time could
  improve more than the count does; the walker's branch on each mark's kind
  is a new place to mispredict, so it could improve less. How firm the
  verdict is differs by file. citm stays under the bar even with the kernel
  free (1.45x), and even with the grammar switch gone as well (1.33x),
  though the walker keeps it: it still dispatches on each mark's kind. twitter's
  verdict rests on the kernel's cost: it reaches 1.5x only with the kernel at
  or under 541,633 instructions a pass, against the 1,299,916 measured, and
  1.61x with the kernel free.
- **What would have to move.** Reaching 1.5x needs a further 758,283
  instructions out of twitter's kept work (10.7% of it) and 3,882,223 out of
  citm's (23.7%), with the index priced as above. On twitter that is a third
  of `stringInto` and its `memcpy`, or all of the grammar switch; on citm it
  is three quarters of `next`, `value` and `key` together (more than twice
  the switch alone), or nearly all of `numberF64`. None of these is index
  work. Each is its own stage, and S6c is worth re-measuring only once one of
  them lands.

*S6d, the per-value cuts (2026-10-24, revised 2026-10-25): not reachable
on citm.* The gate's last point asks for 758,283 instructions an iteration
out of twitter's kept work and 3,882,223 out of citm's. S6d looks for them.
It splits the kept work finer, prices each cut by a throwaway prototype
under callgrind, and puts the best combination into the gate's formula.
twitter reaches 1.5x: A, G, C2, C, H2, D and N3 below leave it at
**1.533x**. citm does not: its best set, A, G, C, H2, D and N3, leaves it
at **1.490x**, 109,087 instructions short. No measured set reaches 1.5x on
both files.

- **The runs.** The gate's method, on main at `4fee600`. Main's tokenize
  loop counts 12,323,582 instructions an iteration on twitter and 25,694,851
  on citm, 0.27% and 0.24% above the gate's Total. `std/json-tokenizer.ts`,
  `std/bytes.ts`, the native runtime and the benchmark are unchanged since
  `2f10882`, so the difference is the compiler's. Each prototype edits
  `std/json-tokenizer.ts` in a scratch tree, rebuilds the benchmark
  `--profile speed`, and is counted at 0 and 20 iterations on both files. It
  counts only if it prints main's checksums (`tokenize 11911328685591958912
  29573 …` on twitter, `tokenize 1527999386216249920 85035 …` on citm). A
  cut's saving is main's count less the prototype's, and it comes out of the
  gate's kept work. The verdict rests on the speed build. The `-g` build
  inlines differently and once disagreed on the sign of a cut, so it is used
  only to say where a saving fell.
- **The finer split.** Per function, from the `-g` build of main (an
  iteration, self cost, with the inlined helpers where the build kept them
  apart):

  | Function | twitter | citm |
  | --- | ---: | ---: |
  | `next` | 2,317,373 | 6,778,149 |
  | `value` | 635,230 | 3,452,703 |
  | `key` | 181,215 | 224,010 |
  | `string` | 1,674,988 | 2,352,068 |
  | `stringInto` | 2,160,402 | 1,676,959 |
  | its `memcpy` | 245,052 | 369,723 |
  | `numberF64` | 396,611 | 4,140,040 |
  | `literal` | 391,655 | 97,251 |
  | `top` | 148,140 | 301,032 |
  | `close` | 56,448 | 456,876 |
  | `jsonTokSkipBlank` (removable) | 444,420 | 903,096 |

  - **`numberF64`.** citm's 14,392 numbers are all integers: 13,485 have 9 to
    15 digits and 907 have 8 or fewer, 126,927 digits in all. Its general
    digit loop costs 2,936,314 instructions, 23.1 a digit. The rest costs
    1,203,726, 83.6 a number, for 287.7 a number in all. twitter has 2,109
    numbers: 1,911 integers of at most 15 digits, 197 of 16 or more (S6b's
    product path), and one with a fraction.
  - **Strings.** twitter has 13,345 keys, 9,276 of them under 16 bytes, and
    4,754 string values: 2,418 under 16 bytes, 1,462 of 16 to 63, and 874 of
    64 or more. Those 874 hold 136,150 of the values' 201,944 bytes. 312
    values have an escape. citm has 25,869 keys (24,960 under 16 bytes), 735
    values, and one escape.
  - **Tokens.** twitter has 1,264 objects, 1,050 arrays, 12,345 commas and
    4,737 literals. citm has 10,937 objects, 10,451 arrays, 25,086 commas
    and 1,263 nulls. citm's grammar work is a key, a colon and an integer or
    an opener, repeated.
  - **`stringInto` and its `memcpy`, by length** (the gate's row of
    2,405,454 on twitter and 2,046,683 on citm). A string with no escape
    costs `stringInto` a fixed 63.0 instructions, whatever its length: one
    range test and one `copyBytes`, 10 fewer for an empty string, which
    calls nothing. Its `memcpy` is glibc's `__memcpy_avx_unaligned_erms`,
    priced at each length the corpus holds by a C loop calling `memmove`
    under callgrind. Those prices, times each length's count, give 244,934
    on twitter and 369,724 on citm, against 245,052 and 369,723 measured.
    Under 64 bytes a copy is 11 to 16 instructions, whatever its length. At
    64 or more it is a 32-byte vector loop, 32.6 a call here. A string with
    an escape takes the byte loop instead, 22.6 instructions a byte. So the
    cost scales with the number of strings, except in the escape path:

    | Strings | twitter: count, bytes | `stringInto` | `memcpy` | citm: count, bytes | `stringInto` | `memcpy` |
    | --- | ---: | ---: | ---: | ---: | ---: | ---: |
    | No escape, under 16 bytes | 11,694, 92,052 | 735,292 | 164,850 | 25,244, 189,457 | 1,590,372 | 354,499 |
    | No escape, 16 to 63 | 5,523, 140,457 | 347,949 | 61,510 | 1,359, 31,883 | 85,617 | 15,225 |
    | No escape, 64 or more | 570, 90,532 | 35,910 | 18,574 | 0 | 0 | 0 |
    | With an escape | 312, 46,104 | 1,041,369 | 0 | 1, 41 | 970 | 0 |

    The no-escape rows are priced at 63.0 a call (53.0 for an empty
    string); the escape row is the escape path's lines as measured. So
    twitter's `stringInto` column sums to 2,160,520, 118 over the measured
    2,160,402 above; citm's sums exactly.

    A cut to the copy has to lower the 63-instruction call (C saves 0.9 a
    string on twitter, 1.0 on citm) or the escape path's byte loop (C2).
    The per-byte work is only in the escape path.
  - **`next`, `value` and `key`, by part** (the gate's grammar-switch and
    rest rows, 757,526 + 717,579 = 1,475,105 on twitter and 1,739,696 +
    3,493,039 = 5,232,735 on citm). Each source line of the three goes to
    one part. Line 0, the blank skip and the first-byte bounds test stay
    out, as in the gate. Main's `-g` build counts these lines 6.4% and 5.8%
    above the gate's two rows together. "On the gate's rows" scales each
    part to that total, rounded so the column sums to it exactly. The gate drew the line between its two rows with
    the first-byte load in the switch row, so the parts are mapped onto
    the rows' sum, not onto each row:

    | Part | twitter | a token | on the gate's rows | citm | a token | on the gate's rows |
    | --- | ---: | ---: | ---: | ---: | ---: | ---: |
    | Dispatch: `next`'s switch on what it wants and its tests of the byte, `value`'s and `key`'s tests of the first byte | 464,226 | 15.7 | 436,154 | 1,537,176 | 18.1 | 1,452,989 |
    | Entry and the first byte's load in each of the three | 581,744 | 19.7 | 546,565 | 1,605,118 | 18.9 | 1,517,210 |
    | The calls on: the colon's to `value`, the comma's to `key` or `value`, `string`, `literal` | 281,293 | 9.5 | 264,283 | 514,374 | 6.0 | 486,203 |
    | `number`'s scan | 109,054 | 51.7 a number | 102,459 | 1,080,757 | 75.1 a number | 1,021,567 |
    | `open`, inlined | 30,082 | 13.0 an opener | 28,263 | 278,044 | 13.0 an opener | 262,816 |
    | `emit`, inlined | 29,241 | | 27,473 | 247,175 | | 233,638 |
    | `top` and `close`, inlined | 74,407 | | 69,908 | 273,279 | | 258,312 |
    | Together | 1,570,047 | 53.1 | 1,475,105 | 5,535,923 | 65.1 | 5,232,735 |

    twitter's 29,573 tokens are 13,345 keys, 4,754 strings, 2,109 numbers,
    4,737 literals, 2,314 openers and 2,314 closers. citm's 85,035 are
    25,869 keys, 735 strings, 14,392 numbers, 1,263 nulls, 21,388 openers
    and 21,388 closers. Dispatch, entry and the calls on, 35 to 45
    instructions a token, are the largest part on both files. D below
    is aimed at them. citm's number scan is 8.5 instructions a digit.
- **The cuts.** Each saving is measured against the set named before it,
  in instructions an iteration:

  | Cut | What it changes | Measured on top of | twitter | citm |
  | --- | --- | --- | ---: | ---: |
  | A | `numberF64`: an integral token of at most 15 digits accumulates with no per-digit test and converts exactly (10^15 < 2^53) | main | 112,488 | 2,538,377 |
  | G | The innermost container's kind kept in a field that `open` and `close` set, so the comma path and `close` read no stack | A | 187,271 | 308,644 |
  | C2 | `stringInto`'s escape path copies each plain run whole with `copyBytes`, not a byte at a time | A, G | 223,820 | −79,452 |
  | C | `stringInto`'s path for a string with no escape: one `copyBytes` after one range test | A, G, C2 | 16,036 | 26,600 |
  | H2 | `fail` sets a sixth state, so `next` drops its sticky-error test and its switch answers it | A, G, C2, C | 165,321 | 409,329 |
  | D | The fused dispatch: `next` switches on the byte first and tests what it wants inside each case, so a quote, colon, comma or closer takes one switch and one test; anything else goes to the old switch on what it wants | A, G, C2, C, H2 | 261,558 | 549,212 |
  | N3 | `numberF64` reads the sign byte directly after one bounds test of the token, not through `jsonTokByteAt` | D | 6,859 | 57,569 |
  | E2 | `string`'s room and limit: a field `stringFrom`, set wherever `end` is, says from where a string cannot outgrow `maxStringBytes`, so one comparison picks the limit | D, N3 | 144,788 | 202,045 |

  Where each saving fell, by the `-g` build against main: A's is in
  `numberF64` (111.3 a number on citm, from 287.7). G's is `top` and the
  stack read in `close`. C2's and C's are `stringInto` (−830,547 on twitter)
  less the run kernel C2 now calls (+515,461); C2's part is in strings
  with an escape, which stay scalar under the index. On citm C2 costs more
  than it saves: its one escaped string pays nothing back for the longer
  loop. H2's is `next`'s entry. D's is `next`'s and `key`'s dispatch, but
  not all of it is kept work. D moves removable lines too, which the gate
  already credits to the index, and its credit leaves out their net,
  40,815 on twitter and 89,995 on citm:

  | Removable line D moves | twitter | citm |
  | --- | ---: | ---: |
  | `key`'s first-byte bounds test, no longer run | −72,486 | −89,604 |
  | `next`'s first-byte bounds test, now run for those tokens instead | +69,958 | +67,734 |
  | `next`'s blank test and skip (`jsonTokSkipBlank`'s lines) | −77,070 | −152,865 |
  | The blank kernel those skips call | +38,783 | +84,740 |
  | **Net, not credited** | **−40,815** | **−89,995** |

  So `next`'s first-byte bounds test did move: it took over most of
  `key`'s, and only the net of the two is left out. The rest of D's
  saving, 220,743 and 459,217, is credited. N3's is in `numberF64`, kept
  work.

  `numberF64` after A costs about 54 instructions a number on citm, none of
  them per digit: entry 8, the kind test 2, the field loads 3, the sign
  byte through `jsonTokByteAt` 11, the length and integral tests 12, the
  conversion 7 and the return 10. N3 takes the sign byte's call out; the
  rest is a function's entry, its tests and its result. `string`, per
  string on twitter with D and N3: entry about 7, room and limit about 11,
  the emit about 7, the closing quote's tests about 4.

  Not credited:

  - **E2**, `string`'s room and limit in one comparison. It saves 144,788
    on twitter and 202,045 on citm on top of D and N3 (−144,789 and
    −191,263 in `string` by the `-g` build, about 8 of `string`'s 11
    instructions a string for its room and limit). That setup runs once a
    string, and on a string with no escape the gate counts it as removable
    (`string`'s limit setup, in the strings row): the walker's 8
    instructions a mark pay for it. Only strings with an escape keep it,
    312 of twitter's 18,099 strings and 1 of citm's 26,604. Split by the
    share of calls, as the gate split `string`'s lines, E2's kept share is
    2,496 on twitter and 8 on citm, too little to move either ceiling, so
    E2 is left out of every set below. It was also measured as built, with
    `end - 1 - maxStringBytes`, which overflows when `maxStringBytes` is
    near the i32 maximum; an exact comparison would save no more.
  - **K**, a key's token consumes the colon after it, so `next` is not
    called for the colon. It saves 146,794 on twitter and 284,559 on citm
    on top of A, G, C2, C and H2, but all of that saving is removable
    work: the blank test and the first-byte bounds test at the colon,
    which the gate already credits to the index. K2 keeps those tests and
    drops only the call, the entry and the switch. It costs 98,296 *more*
    on twitter and 139,776 more on citm, because the inlined `emit` grows.
  - **M**, a value's token consumes a comma right after it. It costs
    87,140 more on twitter and 93,678 more on citm, on top of K.

  Rejected:

  - **F**, `literal` compared as bytes, not through `charCodeAt`. It costs
    149,414 more on twitter and 58,415 more on citm, on top of A and G.
    The `-g` build showed an 89k saving on twitter: this is the
    disagreement the runs bullet names.
  - **B**, `number`'s scan accumulating the mantissa for `numberF64`. It
    costs 122,563 more on twitter and 336,501 more on citm, on top of A,
    G, C2 and C. The scan loop grows by more than A's loop costs.
  - **A2**, A as an early exit at `numberF64`'s top. Measured with G, C2
    and C, it saves 13,190 more than A on twitter but costs 121,560 more
    on citm: its loop keeps a bounds test, 7.3 a digit against 6.5.
  - **O**, eight digits at a time by SWAR in A's path. It costs 714,041
    more on citm and 14,596 more on twitter, on top of A, G, C2, C and
    H2. `getU64LE` reads its eight bytes with a checked load each.
  - **N**, A's path moved to `numberF64`'s top, ahead of the sign byte and
    the slow path's set-up, on top of D. It costs 4,747 more on twitter
    and 418,590 more on citm: its loop costs 1,214,303 on citm against
    A's 824,497.
  - **N2**, N3's direct sign read with the bounds test moved ahead of it,
    on top of D. It costs 9,539 more on twitter and 361,021 more on citm.
    The fixed cost stays 54.0 a number (777,168 on citm), but the loop
    loses the fact that its index is not negative and goes from 6.5 to 9.3
    a digit.
  - **E**, `string`'s emit written out inline, on top of D and N3. It
    costs 36,198 more on twitter and 53,210 more on citm.
- **The arithmetic.** Gate Total ÷ (kept − credited saving + walker +
  kernel), with the gate's Total, kept, walker and kernel as recorded
  above. Each saving is measured against main; the credited saving takes
  D's removable share out (D's share was measured with C2, and is taken as
  the same without it):

  | Combination | Credited, twitter | Credited, citm | Ceiling, twitter | Ceiling, citm |
  | --- | ---: | ---: | ---: | ---: |
  | None (the gate) | 0 | 0 | 1.37x | 1.22x |
  | A | 112,488 | 2,538,377 | 1.390x | 1.391x |
  | A, G | 299,759 | 2,847,021 | 1.421x | 1.414x |
  | A, G, C2, C | 539,615 | 2,794,169 | 1.461x | 1.410x |
  | A, G, C, H2 | 464,794 | 3,256,351 | 1.448x | 1.447x |
  | A, G, C2, C, H2 | 704,936 | 3,203,498 | 1.490x | 1.443x |
  | A, G, C2, C, H2, D | 925,679 | 3,662,715 | 1.531x | 1.481x |
  | **A, G, C2, C, H2, D, N3** | **932,538** | 3,720,284 | **1.533x** | 1.486x |
  | **A, G, C, H2, D, N3** | 692,396 | **3,773,136** | 1.488x | **1.490x** |
  | Needed for 1.5x | 758,283 | 3,882,223 | 1.5x | 1.5x |

  The two N3 rows were built and run whole: 11,350,229 and 21,884,572
  an iteration, against main's 12,323,582 and 25,694,851, and 11,590,371
  and 21,831,720 without C2. Every build's checksums match main's.
  twitter, with C2: 12,290,415 ÷ (7,055,297 − 932,538 + 596,680 +
  1,299,916) = 12,290,415 ÷ 8,019,355 = 1.533x, 174,255 over; without
  C2, ÷ 8,259,497 = 1.488x, 65,887 short. citm, without C2: 25,632,165 ÷
  (16,391,978 − 3,773,136 + 1,300,720 + 3,277,635) = 25,632,165 ÷
  17,197,197 = 1.490x, 109,087 short; with C2, ÷ 17,250,049 = 1.486x,
  161,939 short. C2 helps twitter and costs citm, so no set between the
  two does better on citm than the set without it.
- **Verdict: not reachable.** No measured set reaches 1.5x on both files.
  twitter's best, A, G, C2, C, H2, D and N3, reaches 1.533x; citm's best,
  A, G, C, H2, D and N3, stops at 1.490x, 109,087 instructions short,
  0.43% of its Total. That is more than main's drift since the gate was
  measured (62,686 instructions, 0.24%), but the verdict is taken on the
  gate's pinned Total either way. Every cut left out above costs citm or
  saves only removable work, so no set of the cuts measured here reaches
  S6c's bar, and there is no set for a build stage to build. The largest
  kept pool left open on citm is the second walk over a number's digits
  after A: `number`'s scan at 8.5 instructions a digit, then A's loop at
  6.5, about 1,904,000 over citm's 126,927 digits. citm's 109,087 gap is
  about 5.7% of it. Every merge of the two walks tried here (B, O, N and
  N2) cost more, so it stays a lead, and a future attempt would have to
  crack it.

**What was built of S6d's cuts (2026-11-14).** S6d priced them and built none; the tokenize-gap work (#1584) took most of them later, with no index. #1588 added the UTF-8 block check to the string-run kernel. #1590 built A (the integral path in `numberF64`) and N3 (the direct sign read), the one-pass number, and the eight-digit SWAR step. #1600 built G (the innermost container's kind in a field), H2 (the failed state), D (dispatch fused on the byte), E2 (`stringFrom`) and C2 and C (`stringInto`'s whole runs and its no-escape copy). The record in `docs/BENCHMARKS.md`, taken at `fb4b625e` (plus the generator), puts Nish against yyjson on tokenize at **1.64x** on twitter, **1.20x** on citm and **1.34x** on canada, from **2.02x, 1.60x and 2.18x** at `96899c11`. The noise bands on the minimums are 0.3%, 0.1% and 0.3%.

**What S6 does not do.** It does not move the default target (§5), add
`nish:simd` (S3 stays on its own bar), or touch `std/json`'s older reader,
which S1 measured. Serialize beyond the escape scan is out of scope: its
remaining gap is per-value work, not a byte scan. On citm the escape scan does
not reach the serialize condition: its best ceiling is inside the band by 0.01
points (*JsonWriter's byte writers*, above), and
the next lead is number writing: 37.4% of serialize's instructions, 21.1% in
the loop that writes an integer's digits.

**S7: met by #561 (Q9).** It was to come first, as the cheapest way to more
vector code this note had found: no surface, nothing withdrawn, and, per
§3.2.1, the bounds checks it removes were what kept a scalar float kernel from
the vector loop LLVM would otherwise build. #561 had already built it, as
WP15's bounds pipeline taking one more shape: a guard `i + c < w.length`, or
`i + c < n` with `n <= w.length`, records how far past `i` the length reaches,
and `w[i + k]` is proven for every `k` up to that reach. §3.2.1 gives the
measurement against its row's bar, and the bar is met: the guarded kernel is
the same binary as its `uncheckedGet` form. Of the negative cases the row
names, #561 pins two, a reach too short for `k`
(`tests/cases/arr_bounds_offset_reach`) and a sum that may be negative
(`arr_bounds_offset_floor`), and a third of its own, `--wrapping`
(`arr_bounds_offset_wrap`). The row's third, a guard on one array's length
indexing another, has no golden: the unguarded control in §3.2.1 shows the
four checks stay, and the plan adds the golden as its first stage.

**S17: the loop recipe, measured.** `bench/reduce-recipe.ts` times each loop
shape against the form it would replace, in one binary with the rows rotated
round by round, and `bench/reduce-recipe.mjs` reads the `-O2` IR of every
kernel (each marked `noinline`, so clang keeps it apart) for its vector types
and panic calls. S16 has not shipped, so every row is the default build's
strict IEEE order; once it ships, the float rows below hold under
`--strict-float`, and the others everywhere. The bench is the one merged in
[#3332](https://github.com/amritk/nish/pull/3332); each table gives the fastest round and the median, in ms, and the ratio
at the minimum, with the rows' copy of themselves as the A-vs-A band.

x86-64, Intel(R) Xeon(R) Processor @ 2.30GHz, Ubuntu clang 18.1.3: 24 rounds
of 4 for the sum and add rows and 21 of 3 for the reverse and stencil rows,
after one warm-up, two samples.

| Row | Form | Sample 1 min / median | Sample 2 min / median | Over the replaced form, min |
| --- | --- | --- | --- | --- |
| f64 sum | one accumulator | 425.3 / 438.2 | 425.0 / 432.6 | |
| f64 sum | four accumulators | 110.1 / 113.9 | 109.7 / 112.7 | 3.86x, 3.88x |
| f64 sum | `f64x2` | 109.4 / 112.5 | 109.5 / 112.5 | 3.89x, 3.88x |
| f32 sum | one accumulator | 427.0 / 434.8 | 425.0 / 432.9 | |
| f32 sum | four accumulators | 109.9 / 114.1 | 110.7 / 113.9 | 3.89x, 3.84x |
| f32 sum | `f32x4` | 104.2 / 107.0 | 104.6 / 108.3 | 4.10x, 4.06x |
| forward add | checked | 73.7 / 75.8 | 72.7 / 79.8 | |
| forward add | guard before | 71.2 / 75.4 | 71.5 / 78.5 | 1.04x, 1.02x |
| forward add | chunks of 64 | 90.7 / 94.8 | 89.5 / 93.9 | 0.81x, 0.81x |
| reverse | checked | 223.1 / 234.6 | 222.1 / 236.0 | |
| reverse | guard before | 61.9 / 65.4 | 61.1 / 64.6 | 3.60x, 3.63x |
| stencil | `i + 1 < n` | 166.7 / 170.9 | 166.0 / 171.1 | |
| stencil | `i < n - 1` | 71.2 / 75.8 | 71.0 / 75.8 | 2.34x, 2.34x |

The A-vs-A band at the minimum was 0.97x to 1.00x in both samples (the add
row's copy, 0.98x and 0.97x, the widest).

AArch64, an Arm core of part 0xd49 (Neoverse N2) on the `simd-arm64` CI job's
runner, Ubuntu clang 18.1.3: the bench's default 8 rounds of 4 and 9 of 3,
after one warm-up, two samples.

| Row | Form | Sample 1 min / median | Sample 2 min / median | Over the replaced form, min |
| --- | --- | --- | --- | --- |
| f64 sum | one accumulator | 483.3 / 483.4 | 483.1 / 483.3 | |
| f64 sum | four accumulators | 304.7 / 304.9 | 304.8 / 304.9 | 1.59x, 1.59x |
| f64 sum | `f64x2` | 123.3 / 123.4 | 123.3 / 123.5 | 3.92x, 3.92x |
| f32 sum | one accumulator | 483.3 / 483.7 | 483.2 / 483.7 | |
| f32 sum | four accumulators | 274.6 / 274.7 | 274.7 / 274.9 | 1.76x, 1.76x |
| f32 sum | `f32x4` | 123.3 / 123.4 | 123.3 / 123.5 | 3.92x, 3.92x |
| forward add | checked | 86.0 / 86.6 | 86.5 / 87.0 | |
| forward add | guard before | 86.3 / 86.3 | 86.4 / 88.2 | 1.00x, 1.00x |
| forward add | chunks of 64 | 111.8 / 111.9 | 112.0 / 112.1 | 0.77x, 0.77x |
| reverse | checked | 222.2 / 222.3 | 222.2 / 222.5 | |
| reverse | guard before | 58.8 / 58.9 | 58.8 / 59.0 | 3.78x, 3.78x |
| stencil | `i + 1 < n` | 318.9 / 319.1 | 319.1 / 319.3 | |
| stencil | `i < n - 1` | 92.8 / 92.9 | 92.8 / 92.9 | 3.44x, 3.44x |

The A-vs-A band at the minimum was 1.00x to 1.01x (the add row's copy in
sample 1, the widest). Four accumulators clear the bar on AArch64 by less than
on x86-64, at 1.59x for `f64`: LLVM there loads eight elements at a time, splits
them into four strided pairs and adds each pair to its sum with an in-order
`llvm.vector.reduce.fadd`, so the gain is four independent chains of adds,
not vector lanes, where `loadF64x2` adds each pair lane by lane and runs
3.92x. (Read from `opt -O2 -mtriple=aarch64-unknown-linux-gnu` of the same
module, whose vector types match the CI run's: `<8 x double>` x18.)

The IR verdicts were the same in both samples on each target, and the same
across the targets but for one: on AArch64 the one-accumulator sums hold a
vector type, an in-order `llvm.vector.reduce.fadd` with no `reassoc` that
adds each lane in turn and runs no faster than the scalar loop, where on
x86-64 they hold none. The `tests/run.js` check below reads the x86-64 IR.
The checked reverse loop and the `i + 1 < n` stencil hold no vector type on
either; the four-accumulator sums, `f64x2`, `f32x4`, the guarded reverse loop
and the `i < n - 1` stencil hold one and no panic call. The checked forward add is
already vectorised: its trip count is the `umin` of the lengths, behind a
`vector.memcheck` overlap test, with its two bounds checks left in the scalar
loop that finishes it. That is why a guard before it gains nothing, and the
chunked form, whose per-chunk guard the bounds prover does not credit (its
inner indexes stay NL9007), keeps five panic calls and loses about a fifth of
the speed (0.81x on x86-64, 0.77x on AArch64). A neighbour read bounded `i + 1 < n` and a four-wide step bounded
`i + 3 < n` each add an overflow-checked addition to every pass, an exit that
keeps the loop scalar; `i < n - 1` and `i < n - 3` compute the bound once.

So the recipe clears the 1.5x bar on both targets for four accumulators
(as fast as `f64x2` and `f32x4` on x86-64, under half their gain on AArch64),
one guard before a loop that counts down,
and a bound written `i < n - c`. The chunked loop and the guard before a
forward loop miss it and are measured, not recommended. An integer sum keeps
its overflow exit and is outside this stage. The guide's "Writing loops that
vectorise" section and the cookbook's reverse-loop entry quote these figures,
and the `tests/run.js` check "reduce-recipe: after opt -O2 each recommended
loop holds a vector and no panic call, and each form it replaces holds no
vector" pins the x86-64 IR verdicts.

**S15: `--cpu simd128` for the `wasi` profile, measured, not built (#2231).**
`scripts/build.sh --cpu simd128` adds `-msimd128` to the program and to the
runtime's C, but the compiler's own `--cpu` takes only the x86-64 level and
refuses this one. wasm has no run-time feature detection, so a module built
with it is refused whole by a host without it, and S15 asked S3's bar of it before offering it: at least 1.5x at the minimum on at
least one kernel in both samples, no kernel slower beyond the band, and the
size growth within the `wasm-size` budgets.

`bench/wasm-simd128.mjs` compiles each program once and links its IR twice with
`build.sh --profile wasi`, with and without the level, at the default `-Oz` the
CLI links with. The third side is a byte-identical copy of the module without
it. The compiler and the programs are `main`'s at `06466e28`; the bench is the
commit that adds this section. The machine is an Intel(R) Xeon(R) Processor @
2.80GHz, 4 CPUs, with Node 22.24.0 and LLVM 18, and every process was pinned
to CPU 2. The command, run twice, was `WASI_SYSROOT=/usr taskset -c 2 node
bench/wasm-simd128.mjs --runs 6`: 6 rotating rounds a sample after a warm-up.
`index-of-any`, `index-of-byte`, `mat-vec-*` and `depth-*` are the committed
bench programs, the `skip-*` rows call the shipped `nish/bytes` functions from
a loop the bench wrote, over runs of 1024 bytes and of 12, and the `regex-*`
rows are `bench/regex/main.ts`'s own time for a pass over 64 KB. Figures are
ms, minimum / median / maximum, one sample on each side of the semicolon. "At
the minimum" is the module without the level over the one with it, so above 1
is a gain, and the band is the copy's largest move, at the minimum or the
median:

| Row | base | copy | simd128 | at the minimum | copy's band |
| --- | --- | --- | --- | --- | --- |
| index-of-any | 320.0 / 350.1 / 368.6; 321.0 / 363.0 / 386.7 | 313.8 / 335.2 / 361.4; 321.3 / 346.8 / 386.6 | 41.0 / 43.2 / 45.6; 37.7 / 39.4 / 43.7 | 7.80x; 8.52x | 4.2%; 4.4% |
| index-of-byte | 138.1 / 138.6 / 139.0; 138.3 / 141.2 / 144.3 | 138.1 / 139.3 / 145.1; 139.4 / 140.8 / 145.2 | 66.5 / 67.2 / 69.2; 66.9 / 67.6 / 70.2 | 2.08x; 2.07x | 0.5%; 0.8% |
| skip-blank-1024 | 54.7 / 55.3 / 61.3; 54.4 / 54.5 / 59.6 | 54.5 / 55.3 / 56.8; 54.1 / 54.5 / 62.8 | 12.3 / 12.5 / 13.3; 12.0 / 12.5 / 13.5 | 4.45x; 4.52x | 0.4%; 0.5% |
| skip-blank-12 | 77.0 / 77.3 / 78.8; 77.1 / 77.7 / 78.5 | 77.9 / 78.4 / 79.8; 76.8 / 77.5 / 80.0 | 35.6 / 36.5 / 37.8; 35.3 / 36.1 / 37.1 | 2.16x; 2.18x | 1.3%; 0.5% |
| skip-digits-1024 | 27.0 / 27.1 / 27.4; 27.0 / 27.1 / 27.5 | 27.0 / 27.1 / 27.3; 26.8 / 27.0 / 27.2 | 11.3 / 11.5 / 12.2; 11.2 / 11.3 / 13.0 | 2.39x; 2.40x | 0.1%; 0.7% |
| skip-digits-12 | 55.7 / 56.2 / 58.6; 55.9 / 56.3 / 57.7 | 55.9 / 56.2 / 56.8; 55.8 / 56.4 / 57.9 | 34.1 / 34.4 / 35.2; 34.4 / 34.6 / 35.0 | 1.64x; 1.62x | 0.3%; 0.2% |
| skip-json-text-1024 | 54.6 / 55.1 / 55.5; 54.7 / 55.2 / 64.9 | 55.0 / 55.1 / 56.5; 54.8 / 55.1 / 56.2 | 14.1 / 14.3 / 14.5; 13.8 / 14.2 / 14.3 | 3.87x; 3.95x | 0.6%; 0.2% |
| skip-json-text-12 | 78.7 / 78.8 / 78.9; 77.9 / 78.6 / 79.2 | 78.5 / 79.0 / 80.0; 78.7 / 78.9 / 81.4 | 39.6 / 40.0 / 40.6; 39.0 / 39.9 / 40.7 | 1.99x; 1.99x | 0.3%; 1.0% |
| skip-json-utf8-1024 | 67.3 / 67.9 / 68.4; 67.2 / 67.6 / 67.9 | 67.3 / 67.8 / 68.2; 67.2 / 67.5 / 67.8 | 49.9 / 49.9 / 52.7; 49.8 / 49.9 / 50.6 | 1.35x; 1.35x | 0.2%; 0.1% |
| skip-json-utf8-12 | 94.3 / 94.7 / 96.7; 94.4 / 94.8 / 95.6 | 94.6 / 94.9 / 95.6; 94.3 / 95.1 / 95.5 | 91.1 / 91.6 / 94.3; 91.3 / 92.4 / 93.5 | 1.04x; 1.03x | 0.3%; 0.3% |
| skip-json-plain-1024 | 44.8 / 45.1 / 46.8; 45.5 / 45.8 / 47.2 | 44.7 / 45.0 / 46.8; 45.3 / 45.6 / 46.4 | 8.478 / 8.548 / 8.796; 8.800 / 8.858 / 9.122 | 5.28x; 5.17x | 0.3%; 0.4% |
| skip-json-plain-12 | 68.5 / 68.9 / 72.1; 69.1 / 69.6 / 69.9 | 68.8 / 69.5 / 70.0; 68.7 / 68.9 / 69.9 | 32.3 / 32.5 / 33.4; 32.8 / 33.1 / 34.1 | 2.12x; 2.11x | 0.9%; 0.9% |
| regex-literal | 0.237 / 0.242 / 0.255; 0.234 / 0.246 / 0.254 | 0.237 / 0.252 / 0.256; 0.235 / 0.238 / 0.251 | 0.081 / 0.085 / 0.095; 0.078 / 0.087 / 0.095 | 2.94x; 2.99x | 4.1%; 3.3% |
| regex-class | 0.301 / 0.308 / 0.320; 0.308 / 0.317 / 0.331 | 0.304 / 0.309 / 0.315; 0.303 / 0.316 / 0.336 | 0.151 / 0.160 / 0.176; 0.151 / 0.164 / 0.170 | 2.00x; 2.05x | 1.0%; 1.7% |
| regex-alternation | 0.365 / 0.370 / 0.380; 0.369 / 0.376 / 0.392 | 0.360 / 0.375 / 0.380; 0.366 / 0.375 / 0.383 | 0.230 / 0.238 / 0.251; 0.232 / 0.247 / 0.257 | 1.59x; 1.59x | 1.3%; 0.8% |
| regex-group | 0.434 / 0.447 / 0.454; 0.446 / 0.446 / 0.450 | 0.435 / 0.443 / 0.445; 0.433 / 0.437 / 0.445 | 0.432 / 0.443 / 0.456; 0.436 / 0.441 / 0.451 | 1.00x; 1.02x | 1.0%; 2.8% |
| regex-exec | 1.302 / 1.312 / 1.339; 1.303 / 1.333 / 1.379 | 1.304 / 1.309 / 1.315; 1.296 / 1.304 / 1.334 | 1.308 / 1.318 / 1.351; 1.294 / 1.317 / 1.378 | 1.00x; 1.01x | 0.2%; 2.2% |
| regex-icase-ascii | 0.297 / 0.301 / 0.311; 0.302 / 0.310 / 0.313 | 0.294 / 0.298 / 0.306; 0.295 / 0.298 / 0.313 | 0.144 / 0.156 / 0.163; 0.150 / 0.160 / 0.168 | 2.06x; 2.01x | 0.9%; 3.8% |
| regex-property | 1.156 / 1.164 / 1.185; 1.155 / 1.169 / 1.189 | 1.154 / 1.162 / 1.181; 1.153 / 1.174 / 1.234 | 1.155 / 1.167 / 1.186; 1.151 / 1.180 / 1.197 | 1.00x; 1.00x | 0.2%; 0.4% |
| mat-vec-checked | 1670.5 / 1689.3 / 1712.4; 1665.1 / 1679.6 / 1696.6 | 1665.3 / 1685.3 / 1716.8; 1667.8 / 1694.9 / 1706.7 | 1810.9 / 1827.1 / 1911.4; 1799.2 / 1814.9 / 1846.0 | 0.92x; 0.93x | 0.3%; 0.9% |
| mat-vec-simd | 866.7 / 873.5 / 878.4; 858.1 / 873.9 / 886.5 | 859.6 / 868.4 / 888.1; 863.0 / 865.8 / 2275.7 | 673.3 / 683.3 / 706.6; 616.5 / 685.1 / 704.5 | 1.29x; 1.39x | 0.8%; 0.9% |
| depth-s0-checked | 2313.4 / 2326.1 / 2339.9; 2322.3 / 2334.9 / 2365.6 | 2322.2 / 2338.0 / 2362.5; 2314.6 / 2333.3 / 2345.5 | 2122.6 / 2134.1 / 2149.7; 2121.6 / 2143.2 / 2171.0 | 1.09x; 1.09x | 0.5%; 0.3% |
| depth-log-checked | 2357.8 / 2364.6 / 2390.1; 2356.4 / 2373.8 / 2389.1 | 2349.1 / 2367.1 / 2405.2; 2354.7 / 2361.4 / 2397.7 | 1984.5 / 1997.7 / 2009.4; 1984.3 / 2011.1 / 2043.0 | 1.19x; 1.19x | 0.4%; 0.5% |
| depth-s0-simd | 2314.0 / 2341.1 / 2441.9; 2303.9 / 2313.9 / 2334.2 | 2323.3 / 2327.9 / 2440.0; 2302.6 / 2311.6 / 2322.7 | 1317.5 / 1332.3 / 1365.4; 1313.7 / 1324.4 / 1327.3 | 1.76x; 1.75x | 0.6%; 0.1% |
| depth-log-simd | 1472.9 / 1501.2 / 1703.6; 1466.6 / 1474.2 / 1479.8 | 1475.7 / 1505.9 / 1551.6; 1469.5 / 1473.6 / 1489.5 | 484.0 / 491.5 / 619.9; 482.8 / 483.9 / 492.1 | 3.04x; 3.04x | 0.3%; 0.2% |

**The speed clause is met with room to spare.** Sixteen of the 25 rows pass
1.5x in both samples: `indexOfAny` at 7.80x and 8.52x, the `nish/bytes` runs of
1024 bytes other than the two-byte text at 2.39x to 5.28x, the regex literal
at 2.94x and 2.99x, and the `nish:simd` depth scans at 1.75x to 3.04x.

**The "no kernel slower" clause is not.** `mat-vec-checked`, the scalar matrix
kernel, is 8.4% and 8.1% slower at the minimum in the two samples, against a
band of 0.3% and 0.9%. (`regex-exec` is 0.5% slower in the first sample against
a band of 0.2%, and faster in the second.) The cause is V8's baseline
tier, not the kernel. The wasm of the hot loop is the same on both sides but
for the numbering of its locals; what the level adds is a `v128` local and one
`v128.store` where the array's header took two `i64.store`s. The loop runs in a function
called once, which V8 never moves out of baseline (Liftoff) code. Held to that
tier with the bench's `--no-wasm-tier-up` the module is as slow; with its
`--no-liftoff`, which times optimized code alone, the time comes back. One
sample of 6 rounds each:

| mat-vec-checked | base | copy | simd128 | at the minimum | copy's band |
| --- | --- | --- | --- | --- | --- |
| `--no-wasm-tier-up` | 1666.7 / 1672.3 / 1688.2 | 1664.1 / 1676.1 / 1688.2 | 1793.6 / 1799.5 / 1810.1 | 0.93x | 0.2% |
| `--no-liftoff` | 639.1 / 643.8 / 654.9 | 637.0 / 644.9 / 658.1 | 638.4 / 647.3 / 656.1 | 1.00x | 0.3% |

That explains the miss and does not turn it into a pass: a program run under
Node gets the baseline code. In the full `--no-liftoff` run fourteen rows still pass 1.5x, and two
others are slower beyond their band, `regex-property` by 0.6% against 0.3% and
`skip-json-utf8-12` by 0.1 ms in 102.6, the last digit the run prints; its
times are not comparable with the first table's, since each also counts the
optimizing compile.

**The size clause is not met either, by 50 bytes.** The timed modules move
between -541 and +776 bytes, at most 2.7%. Of the five programs
`WASM_HOST_SIZE_BUDGETS` holds, linked under `--profile wasm-host` as the
`wasm-size` test links them, four are the same size with the level and one
grows past its ceiling, which is today's size exactly, raw and under gzip. Bytes, raw / gzip -9 /
brotli:

| Budgeted module | without | with simd128 | ceiling |
| --- | --- | --- | --- |
| `examples/add.ts` | 122 / 127 / 126 | 122 / 127 / 126 | 122 / 127 / 126 |
| `examples/arrays.ts` | 2249 / 1182 / 1077 | 2249 / 1182 / 1077 | 2249 / 1182 / 1077 |
| `examples/results.ts` | 82 / 99 / 76 | 82 / 99 / 76 | 82 / 99 / 76 |
| `examples/label.ts` | 13046 / 11786 / 11297 | 13046 / 11786 / 11297 | 13046 / 11786 / 11297 |
| `examples/wasm-arena/client.ts` | 10995 / 5355 / 4956 | 11045 / 5399 / 4951 | 10995 / 5355 / 4956 |

So `nish` refuses `--cpu simd128` as before, and `scripts/build.sh --cpu
simd128` stays the way to build such a module. Two of the bar's three clauses
fail, one on a tiering effect and one on 50 bytes, beside gains of 1.6x to 8.5x
on most of the byte kernels. Whether those gains are worth a different bar is the owner's
question, not this stage's.

**S19: a WASI build takes `--cpu simd128`. Built (#3712).** On
2026-12-22 the owner had the level judged as an opt-in flag and not as a
default: the size ceilings of default builds do not apply to it, and a slower
row is documented, not disqualifying. This stage measures nothing new. `nish`
takes it with `--profile wasi`, where `--link` passes it to `scripts/build.sh`, and with
`--target wasm32-wasi` when there is no `--link`. Native builds, `nish run` and
`--link` without `--profile wasi` refuse it with exit 2: that last command links
a native executable whatever the wasm target, which is a follow-up of its own.
The slower rows above, and the host without simd128 that refuses the whole
module, are in the user guide
([Interop](guide/using-nish/interop.md#simd-in-a-wasi-build)). NL9029 and NL9030
stay silent on wasm with the level as without it.

S0 comes first, because every later bar is a ratio against it. S1 comes before
S3 because it is cheaper, withdraws nothing, and is aimed at the gap that was
measured. S2 is independent and can be taken at any point after S0. S3 waits
for S1, because S1's result says whether the byte half of S3 is needed at all.
S6a and S6b are independent of each other and of S2 and S3, and either can go
first; S6c waits for both, because its bar is a ratio against what they leave.

**S11: `checksum.ll` may move for every importer. Decided and measured.** S8's
Adler-32 seam sits in `std/compress/checksum.ts`, so the `checksum.ll` that
every importer of `nish/compress` writes changed, whether or not the program
calls `adler32Update`. The owner ruled on it on 2026-12-21
([#1494](https://github.com/amritk/nish/issues/1494)): the move stays accepted
on condition that an importer's linked `.text` and wasm32 module size are
quoted at both commits, and that the wasi row is read from a CI shard log on
`main` built with a sysroot. If either size grows, the seam goes to a module
of its own. The `speed`, `size` and wasm32 builds below did not grow. `debug`
did, and the owner ruled on #1494 on 2026-12-22 that `debug` does not count. So
the seam stays in `checksum.ts`, and a `debug` build of either importer below
stays 3,584 bytes larger.

The sizes are bytes at #1451's squash commit, `da11874f`, and at its parent,
`98a8decd`, on x86-64 with LLVM 18. `bench/gzip/main.ts` and `bench/crc32.ts`
never call `adler32Update`, so the condition is on them; `bench/adler32.ts`
does, and is there for contrast.

| Program | `speed` `.text`, before → after | `size` `.text`, before → after | `wasi` module, before → after |
| --- | ---: | ---: | ---: |
| `bench/gzip/main.ts` | 59,823 → 59,823 | 58,668 → 58,668 | 90,242 → 90,242 |
| `bench/crc32.ts` | 58,623 → 58,623 | 55,875 → 55,875 | 87,652 → 87,652 |
| `bench/adler32.ts` | 7,731 → 8,466 | 6,132 → 6,525 | 42,560 → 42,559 |

Neither size grew for the two importers: each linked file has the same SHA-256
at both commits, while the `checksum.ll` it was linked from differs. The
commands, run in a checkout of each commit with `$program` and `$profile` set:

```bash
bash scripts/fetch-seed.sh 0.38.0
NISH_BOOTSTRAP=$PWD/build/seed/bin/nish bash scripts/bootstrap.sh
# add --profile wasi to this line, and WASI_SYSROOT=/usr to the next, for wasi
build/nish "$program" -o out/ir/
bash scripts/build.sh out/ir/*.ll runtime/runtime.c -o out/exe --profile "$profile"
llvm-size-18 -A out/exe   # .text, native
stat -c %s out/exe        # the wasm32 module
sha256sum out/exe
```

The `debug` profile does grow, by 3,584 bytes of `.text` on both importers
(258,258 → 261,842 and 258,882 → 262,466). It links without section GC, so it
keeps every function. By function, and the same on both importers:

| What `debug` gained | Bytes |
| --- | ---: |
| `adler32Update`, 716 bytes before the split, now `adler32Update` (114) and `adler32Walk` (676), 790 together | 74 |
| the six `nish_adler32_*` functions of `runtime/runtime-checksum.c` | 3,440 |
| padding between functions | 70 |

The function sizes are a diff of this command's output at the two commits, on
the `debug` executables the commands above build. The padding is what they leave
of the 3,584:

```bash
llvm-nm-18 -S out/exe | awk '$3 ~ /^[tT]$/ {print $4, $2}' | sort   # sizes in hex
```

`debug` links the runtime's functions wherever the seam sits, so moving the seam
would not win back the 3,440 bytes.

`wasi` is the only wasm32 profile in the table. For the freestanding ones, this
importer went from 17,912 to 17,911 bytes under `wasm` and from 4,156 to 4,155
under `wasm-host`, at the same two commits. It takes the commands above with
`--target wasm32-unknown-unknown` on the `build/nish` line and
`runtime/runtime-wasm.c` in place of `runtime/runtime.c`:

```ts
import { crc32 } from "nish/compress/checksum"

export const sum = (n: i32): u32 => {
  const buf: u8[] = new Array<u8>(n)
  for (let i: i32 = 0; i < n; i++) {
    buf[i] = toU8(i & 255)
  }
  return crc32(buf, 0, n)
}
```

The sizes above are from local builds. The wasi row the ruling asks for is the
suite's pass or fail line for the Adler-32 kernel under `--profile wasi`, on
`tests/link/std_compress_adler_paths`, and it carries no size. It is from
`main` at `67fab246`,
[job 157124503618](https://github.com/amritk/nish/actions/runs/50901874405/job/157124503618),
`test (ubuntu-latest, shard 2/9)`, with `WASI_SYSROOT=/usr`:

```
2026-12-21T21:35:30.8209164Z PASS  adler32 kernel: --profile wasi compiles std_compress_adler_paths to IR and a .wasm that reference no nish_adler32_ symbol, and it prints its expected.out
```

That shard reports 8,090 passed, 0 failed and 10 skipped. The wasi row is not
among the skips; the NEON path of Adler-32 is, because the runner cannot run an
AArch64 binary.

#### S12: `Math.sign` on floats

S12 changes no lowering. #1043 recorded `bench/math`'s `sign-float` 4 to 5%
behind C (347 to 352 ms against 334), on a CPU it does not name and that was
not retested here. At `67fab246`, this stage's base commit, on an
Intel(R) Xeon(R) Processor @ 2.30GHz (family 6 model 167, KVM, 4 vCPUs), the
same kernel is 15% ahead of C at the minimum, and no other lowering tried beats
it outside the band. Twenty-five interleaved rounds pinned to CPU 2, user and
system CPU time in ms; Nish is built with `--profile speed` and C with clang
18.1.3 `-O3 -s`, as `bench/run.mjs` builds them:

| `sign-float` | min | median | spread |
| --- | ---: | ---: | --- |
| Nish, base `67fab246` | 170.4 | 193.7 | 170.4 to 292.9 |
| Nish, a copy of the base | 171.1 | 197.0 | 171.1 to 293.1 |
| C `-O3` | 201.3 | 208.0 | 201.3 to 426.7 |
| C `-O3`, a copy of it | 201.3 | 265.1 | 201.3 to 426.5 |
| scale by 2^537 twice, then clamp to ±1 | 187.2 | 211.1 | 187.2 to 351.8 |
| `fabs(x)` against the smallest subnormal | 190.5 | 242.4 | 190.5 to 382.8 |
| C's two compares and two selects | 202.4 | 236.1 | 202.4 to 403.1 |
| integer compare on the bits | 204.5 | 252.3 | 204.5 to 373.1 |

The Nish row is the compiler at that base commit, not at this stage's own
commit; the stage changes no compiler source. The band, one build against its
copy, is 0.7 ms on the minimum and 3.3 ms on the median for Nish, and 0.0 ms
and 57.1 ms for C. The machine is shared, and C's median band is wider than
most of the gaps between medians, so only the minimums are compared here. The
rows below C's copy are hand-edited IR of the same program, and each prints the
checksum C prints (`sign-float 1439546821`).

LLVM turns the lowering's compare and select into one branch round the
`andpd`/`orpd` pair, and C's twin into two masks with no branch. Each side is
the load and the sign; the rest of a pass, the checksum and the loop, is left
out:

```asm
; Nish: 5 of a pass's 17 instructions     ; C: 13 of a pass's 25
movsd   xmm3, [r12+rdx*8]                 movsd    xmm3, [rcx+rdi*8]
ucomisd xmm2, xmm3   ; 0 or NaN?          movapd   xmm4, xmm3
je      next         ; keep the operand   cmpltsd  xmm4, xmm0   ; x < 0
andpd   xmm3, xmm0   ; its sign,          movapd   xmm5, xmm4
orpd    xmm3, xmm1   ; on 1.0             andnpd   xmm5, xmm3
                                          andpd    xmm4, xmm1
                                          orpd     xmm4, xmm5
                                          xorpd    xmm5, xmm5
                                          cmpltsd  xmm5, xmm3   ; 0 < x
                                          movapd   xmm3, xmm5
                                          andnpd   xmm3, xmm4
                                          andpd    xmm5, xmm2
                                          orpd     xmm5, xmm3
```

Under cachegrind the whole run is 2,714,810,068 instructions for Nish and
4,000,377,680 for C, over 160,000,000 passes. The price is the branch: the
simulated predictor misses 1,882,048 times for Nish and 6,773 for C.
The bench puts its special values at every sixteenth element, so the same
kernels were also timed with them placed by the generator's low bits instead,
25 rounds: Nish 171.1 (its copy 171.3), C 201.1, the clamp 184.0 at the
minimum.

A costlier branch on the CPU #1043 used would explain its gap, but that is a
guess. If the gap shows again, the clamp is the branch-free form to try first,
at 9.9% more here. That it answers what `Math.sign` does rests on one checksum,
the bench's: its inputs hold `-0`, NaN and the infinities but no subnormal, and
it hashes each answer rounded to an `f32`. Run `tests/cases/math_sign` against
it before adopting it.

#### S13: the SSE4.1 rounding, measured

**S13: the ten `bench/math` kernels against their twins, and the whole suite
before and after the rounding change (#1044).** `Math.floor`, `ceil`, `trunc`
and `round` have used `roundsd` on a CPU with SSE4.1 since #960 (squash commit
`384371b5`; its parent on `main` is `71e3f387`). Both runs are from one
machine: 4 virtual CPUs reporting "Intel(R) Xeon(R) Processor @ 2.30GHz", clang
18.1.3, rustc 1.97.0, go 1.27.5. The binaries are the ones `bench/run.mjs`
builds. Because its `--interleaved` mode refuses `math`, a driver of its own
timed them, and [the script below](#s13-running-the-measurements-again) repeats
its method: every side once per round, in an order that rotates, after one
warm-up round. The cells are the median and the quartiles in
milliseconds. A single-threaded row is user plus system CPU time under
`taskset -c 2`; a `par` row is wall time on all four CPUs. The band is the gap
between two byte-identical copies of the first column. Every side of a row
printed the same answer in every table.

**The ten kernels**, 18 rounds, at `7f3af1cb`. S12 had not merged, but it
changes no lowering.

| Kernel | Nish | Nish, a copy | C | Rust | Rust, native CPU | Go | band | against the fastest of C, Rust and Go |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `atan2` | 234.5 (222.5 to 304.5) | 244.1 (223.0 to 269.8) | 378.0 (369.9 to 419.3) | 353.3 (340.7 to 390.9) | 348.8 (341.2 to 383.7) | 331.7 (318.0 to 380.5) | 4.1% | -29.3%, Go |
| `tan` | 248.3 (238.7 to 298.7) | 271.5 (244.7 to 303.5) | 348.1 (292.0 to 413.6) | 322.1 (267.1 to 386.0) | 247.3 (240.2 to 278.0) | 225.3 (221.1 to 236.4) | 9.4% | +10.2%, Go |
| `hypot` | 85.4 (69.7 to 97.9) | 81.3 (67.7 to 93.8) | 119.2 (107.9 to 146.7) | 113.0 (93.9 to 138.9) | 120.2 (93.0 to 138.2) | 82.2 (74.8 to 124.3) | 4.8% | +3.9%, Go |
| `sign-int` | 172.5 (168.9 to 177.9) | 170.4 (168.8 to 177.5) | 172.5 (169.1 to 175.6) | 170.3 (169.2 to 174.8) | 173.1 (169.0 to 176.8) | 187.5 (170.9 to 195.4) | 1.2% | +1.3%, Rust |
| `sign-float` | 173.5 (172.6 to 226.3) | 176.5 (172.6 to 227.7) | 215.2 (203.7 to 295.1) | 179.5 (171.4 to 216.2) | 172.0 (169.4 to 185.1) | 576.2 (565.8 to 708.8) | 1.8% | -3.4%, Rust |
| `imul` | 171.2 (168.9 to 176.9) | 171.1 (169.2 to 175.9) | 169.9 (169.1 to 173.9) | 171.6 (170.3 to 174.8) | 172.3 (169.5 to 177.3) | 186.4 (185.0 to 196.1) | 0.1% | +0.8%, C |
| `round` | 298.2 (293.1 to 337.3) | 307.0 (297.2 to 348.3) | 370.1 (313.6 to 475.1) | 513.1 (481.1 to 672.5) | 222.0 (205.9 to 258.9) | 1071 (1039 to 1095) | 2.9% | -19.4%, C |
| `min` | 191.5 (179.0 to 270.4) | 240.1 (180.1 to 279.0) | 193.4 (178.2 to 293.3) | 240.3 (227.1 to 340.4) | 219.9 (213.7 to 293.9) | 453.0 (438.3 to 604.2) | 25.4% | -1.0%, C |
| `max` | 183.3 (174.3 to 198.8) | 178.9 (175.5 to 189.5) | 185.3 (175.5 to 233.4) | 253.7 (239.9 to 301.3) | 218.7 (211.6 to 247.0) | 507.3 (440.5 to 680.6) | 2.4% | -1.1%, C |
| `f32-to-bits` | 172.3 (171.4 to 174.2) | 172.5 (171.6 to 179.6) | 171.9 (171.7 to 173.9) | 174.5 (172.9 to 177.1) | 173.9 (172.5 to 180.7) | 179.8 (173.2 to 189.2) | 0.1% | +0.2%, C |

- **Six of the ten have a median at or below the fastest of C, Rust and Go,
  or are above it by less than the band.** `atan2`, `sign-float`, `round`,
  `min` and `max` are at or below it; `hypot` is 3.9% above Go in a 4.8% band.
  `min`'s own copy was 25.4% off in this run, so its median says little; the
  fastest round of each was 176.5 ms for Nish and 175.7 for C.
- **`tan` is 10.2% behind Go, past its 9.4% band.** It does more work: 125.8
  instructions a call against Go's 106.8, under cachegrind. It is ahead of C
  and of baseline Rust. #960 did not cause it: `tan` cost 113.9 instructions a
  call with #960's compiler and costs 125.8 at `7f3af1cb`. `atan2` went from
  152.2 to 157.2 and `hypot` from 49.3 to 50.2 over the same range, in which
  `std/math.ts`, which holds all three, was edited. The commit that did it was
  not looked for.
- **`sign-int` is 1.3% behind Rust, past a 1.2% band**: 12.0 instructions a call
  against Rust's 11.5, and the same 12.0 as C.
- **`imul` and `f32-to-bits` are 0.8% and 0.2% behind C, past bands of 0.1%.**
  Nish and C execute the same 8.5 and 8.0 instructions a call, and about 57,000
  more in the whole process. Two copies of the C binary differ by 1.5% and
  0.5%, more than either gap, and the fastest rounds are 168.4 ms against C's
  168.3 and 170.8 against 171.1.
- **`sign-float`'s old 22 ms gap to `main` is not there.** The two copies are
  173.5 and 176.5 ms here, and in the whole-suite run below #960 is 0.2% under
  its parent.
- A Rust build for the native CPU is not a same-baseline twin. Nish is
  34.3% behind it on `round`, where it inlines `roundsd`, and the comparison
  column leaves it out.

**The whole suite, #960 against its parent.** One run of 9 rounds timed all 61
rows. For `fib`, `nbody`, `spectral`, `sieve`, `strbuild`, `vec3`, `result` and
the map benches the two compilers build **byte-identical executables**, so #960
cannot have moved them, and what the table shows is this machine's noise. It
reaches 13.9% on a row whose band is 2.1%:

| Row | parent | parent, a copy | #960 | band | #960 against the parent |
| --- | ---: | ---: | ---: | ---: | ---: |
| `fib` | 439.9 (407.2 to 482.5) | 415.0 (402.7 to 476.8) | 425.9 (404.4 to 487.0) | 5.6% | -3.2% |
| `nbody` | 839.3 (805.4 to 923.6) | 802.3 (783.5 to 949.3) | 891.8 (794.0 to 959.4) | 4.4% | +6.2% |
| `spectral` | 378.8 (378.3 to 392.6) | 378.8 (377.7 to 391.4) | 385.9 (378.0 to 389.9) | 0.0% | +1.9% |
| `sieve` | 706.8 (683.2 to 739.7) | 716.4 (693.6 to 852.7) | 715.9 (686.7 to 929.3) | 1.4% | +1.3% |
| `strbuild` | 11.9 (11.7 to 14.4) | 11.6 (11.2 to 12.5) | 11.7 (11.3 to 13.8) | 2.7% | -1.7% |
| `vec3` | 281.2 (279.5 to 293.6) | 281.4 (280.4 to 301.8) | 284.9 (279.2 to 292.9) | 0.1% | +1.3% |
| `result` | 232.3 (231.2 to 251.8) | 233.9 (232.2 to 241.3) | 235.3 (231.4 to 252.6) | 0.7% | +1.3% |
| `map-proto-ordered@65536` | 295.0 (252.1 to 333.2) | 293.8 (247.2 to 299.8) | 290.8 (270.7 to 318.3) | 0.4% | -1.4% |
| `map-proto-ordered-fp@65536` | 249.8 (180.7 to 255.9) | 243.2 (183.0 to 252.9) | 242.6 (195.0 to 252.0) | 2.6% | -2.9% |
| `map-proto-ordered-fp32@65536` | 221.3 (186.4 to 231.1) | 217.5 (170.2 to 220.7) | 216.3 (186.0 to 231.5) | 1.7% | -2.3% |
| `map-proto-unordered@65536` | 218.1 (197.5 to 231.9) | 225.7 (212.2 to 236.5) | 200.3 (180.5 to 202.4) | 3.5% | -8.2% |
| `map-wordcount:fused@65536` | 28.4 (27.9 to 30.9) | 28.3 (27.1 to 33.5) | 28.5 (27.7 to 30.4) | 0.3% | +0.2% |
| `map-wordcount:double@65536` | 35.9 (35.0 to 37.3) | 37.1 (35.8 to 46.0) | 37.4 (36.1 to 39.1) | 3.4% | +3.9% |
| `map-presize:grow@65536` | 37.9 (34.5 to 38.9) | 37.0 (35.6 to 39.4) | 37.1 (35.2 to 44.1) | 2.3% | -2.1% |
| `map-presize:reserve@65536` | 30.2 (28.2 to 36.2) | 28.9 (26.5 to 34.2) | 30.3 (27.8 to 40.5) | 4.3% | +0.3% |
| `map-vs-stringmap:map@65536` | 241.3 (228.1 to 282.6) | 240.9 (231.3 to 276.4) | 236.9 (228.3 to 245.3) | 0.2% | -1.8% |
| `map-vs-stringmap:stringmap@65536` | 89.2 (81.1 to 102.8) | 97.0 (81.3 to 101.1) | 97.5 (82.0 to 103.2) | 8.7% | +9.3% |
| `map-proto-ordered@1048576` | 10387 (9814 to 12965) | 12222 (10045 to 13326) | 11045 (10031 to 12315) | 17.7% | +6.3% |
| `map-proto-ordered-fp@1048576` | 8290 (6935 to 10651) | 8205 (7925 to 11262) | 8986 (8302 to 10487) | 1.0% | +8.4% |
| `map-proto-ordered-fp32@1048576` | 8867 (7431 to 9046) | 8406 (7328 to 8833) | 9078 (7849 to 9351) | 5.2% | +2.4% |
| `map-proto-unordered@1048576` | 6560 (6344 to 8027) | 6701 (6431 to 7526) | 7474 (6890 to 7723) | 2.1% | +13.9% |
| `map-wordcount:fused@1048576` | 1144 (1037 to 1339) | 1191 (1088 to 1234) | 1224 (1121 to 1504) | 4.1% | +7.0% |
| `map-wordcount:double@1048576` | 2104 (1531 to 2209) | 2094 (1283 to 2167) | 1906 (1608 to 2222) | 0.5% | -9.4% |
| `map-presize:grow@1048576` | 868.1 (760.2 to 928.9) | 843.8 (783.6 to 906.4) | 801.8 (741.6 to 882.3) | 2.8% | -7.6% |
| `map-presize:reserve@1048576` | 815.6 (672.2 to 845.6) | 784.7 (635.5 to 835.6) | 805.4 (689.0 to 827.9) | 3.8% | -1.3% |
| `map-vs-stringmap:map@1048576` | 11581 (10675 to 12877) | 12033 (11000 to 15378) | 11912 (11229 to 13330) | 3.9% | +2.9% |
| `map-vs-stringmap:stringmap@1048576` | 3818 (3580 to 4410) | 3844 (3611 to 5009) | 4077 (3753 to 4241) | 0.7% | +6.8% |

The other 34 rows are `bench/math` and the parallel benches, whose executables
do differ: `std/threads.ts` rounds too, and each gains the constructor that
picks the routine. They were timed again for 24 rounds. The last column is
cachegrind's count for the whole process. A bold figure is slower by more than
the band:

| Row | parent | parent, a copy | #960 | band | #960 against the parent | instructions, parent to #960 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `math atan2` | 230.0 (224.0 to 264.3) | 231.8 (223.3 to 299.7) | 225.5 (221.9 to 285.5) | 0.8% | -1.9% | 3044287978 to 3044291388 |
| `math tan` | 202.9 (200.5 to 223.2) | 202.5 (200.5 to 233.6) | 205.2 (200.3 to 231.2) | 0.2% | **+1.1%** | 2277237158 to 2277240582 |
| `math hypot` | 66.1 (65.0 to 73.3) | 66.3 (65.0 to 75.8) | 65.6 (65.2 to 74.1) | 0.3% | -0.7% | 985655305 to 985658715 |
| `math sign-int` | 169.2 (168.8 to 175.5) | 169.7 (168.8 to 173.5) | 169.8 (168.8 to 177.0) | 0.3% | **+0.3%** | 1920430550 to 1920433946 |
| `math sign-float` | 172.1 (171.0 to 179.6) | 171.8 (171.2 to 178.4) | 171.8 (171.2 to 184.3) | 0.2% | -0.2% | 2714805571 to 2714808981 |
| `math imul` | 169.2 (168.7 to 171.2) | 169.5 (168.5 to 171.6) | 170.4 (168.8 to 172.4) | 0.1% | **+0.7%** | 1360430550 to 1360433946 |
| `math round` | 308.3 (306.0 to 349.0) | 308.2 (305.2 to 336.7) | 290.1 (288.3 to 306.7) | 0.0% | -5.9% | 5278555567 to 4957933978 |
| `math min` | 175.9 (174.8 to 177.9) | 176.9 (174.3 to 182.9) | 180.5 (176.7 to 205.4) | 0.5% | **+2.6%** | 3675430567 to 3675433991 |
| `math max` | 178.7 (175.6 to 199.4) | 176.8 (175.4 to 189.2) | 177.1 (175.1 to 228.6) | 1.1% | -0.9% | 3834180566 to 3834183990 |
| `math f32-to-bits` | 171.9 (171.1 to 173.2) | 171.6 (171.1 to 172.6) | 171.6 (171.2 to 172.6) | 0.2% | -0.2% | 1280430548 to 1280433972 |
| `par-compute seq` | 677.9 (667.9 to 701.4) | 671.2 (667.3 to 716.8) | 670.2 (665.5 to 711.6) | 1.0% | -1.1% | 935883318 to 935884621 |
| `par-compute par` | 202.4 (194.5 to 208.7) | 201.1 (189.7 to 207.6) | 200.0 (189.9 to 206.0) | 0.6% | -1.2% | 929600872 to 929602175 |
| `par-alloc seq` | 167.4 (148.0 to 196.1) | 150.4 (145.7 to 166.2) | 151.6 (146.6 to 187.2) | 10.2% | -9.4% | 2981479314 to 2981482226 |
| `par-alloc par` | 47.9 (44.8 to 54.5) | 48.5 (44.9 to 52.3) | 49.3 (46.0 to 53.3) | 1.2% | **+3.0%** | varies, below |
| `par-nbody seq` | 141.1 (140.4 to 143.5) | 140.6 (140.4 to 142.7) | 140.7 (140.3 to 143.8) | 0.3% | -0.3% | 1183280387 to 1183281685 |
| `par-nbody par` | 48.8 (47.5 to 51.9) | 49.6 (48.6 to 50.7) | 49.6 (48.3 to 53.6) | 1.6% | **+1.7%** | 1183160108 to 1183161415 |
| `par-short seq` | 46.9 (46.4 to 59.2) | 47.1 (46.4 to 60.3) | 46.7 (46.4 to 57.3) | 0.5% | -0.5% | 521429174 to 521430963 |
| `par-short par` | 49.2 (48.1 to 61.3) | 49.4 (47.8 to 60.3) | 50.6 (47.8 to 62.1) | 0.5% | **+2.9%** | 562323650 to 562325439 |
| `par-regions seq` | 453.8 (450.9 to 486.1) | 453.8 (450.8 to 495.6) | 455.4 (452.4 to 474.6) | 0.0% | **+0.4%** | 8259135402 to 8259138337 |
| `par-regions par` | 52.9 (50.2 to 59.4) | 52.0 (49.7 to 58.5) | 54.8 (50.6 to 60.3) | 1.7% | **+3.6%** | 1971368555 to 1971347234 |
| `par-histogram seq` | 18.8 (18.7 to 19.4) | 18.8 (18.7 to 19.5) | 18.7 (18.7 to 19.2) | 0.2% | -0.5% | 103495459 to 103498149 |
| `par-histogram par` | 543.6 (427.5 to 658.6) | 789.4 (749.9 to 1019) | 506.8 (449.2 to 634.2) | 45.2% | -6.8% | 118730502 to 118733250 |
| `par-histogram-atomic seq` | 16.2 (16.1 to 16.8) | 16.2 (16.0 to 16.5) | 16.2 (16.1 to 16.3) | 0.1% | -0.1% | 70694426 to 70696859 |
| `par-histogram-atomic par` | 228.3 (215.8 to 269.7) | 224.9 (202.5 to 262.9) | 219.7 (200.7 to 257.1) | 1.5% | -3.8% | 86729387 to 86731831 |
| `par-heavy seq` | 2192 (2147 to 2231) | 2201 (2156 to 2326) | 2237 (2168 to 2394) | 0.4% | **+2.0%** | 30891382669 to 30891385581 |
| `par-heavy par` | 957.9 (865.5 to 1052) | 963.2 (936.2 to 1018) | 982.7 (927.3 to 1014) | 0.5% | **+2.6%** | 30555966400 to 30555965245 |
| `par-heavy-fold seq` | 1974 (1909 to 2068) | 1998 (1915 to 2109) | 2008 (1940 to 2195) | 1.2% | **+1.7%** | 30471952789 to 30471955724 |
| `par-heavy-fold par` | 737.5 (641.5 to 795.3) | 717.2 (643.5 to 781.6) | 724.1 (675.2 to 787.3) | 2.8% | -1.8% | 30136519934 to 30136615824 |
| `par-heavy4 seq` | 10033 (9787 to 10257) | 9954 (9827 to 10468) | 9805 (9521 to 10163) | 0.8% | -2.3% | 94812575317 to 94812578243 |
| `par-heavy4 par` | 3142 (2965 to 3268) | 3140 (2920 to 3299) | 3228 (3153 to 3296) | 0.0% | **+2.7%** | 120985759504 to 120985687866 |
| `par-scale seq` | 565.8 (436.7 to 617.0) | 529.4 (444.2 to 569.5) | 541.5 (483.1 to 656.0) | 6.4% | -4.3% | 3378321020 to 3378323932 |
| `par-scale par` | 349.1 (302.6 to 389.4) | 368.4 (295.1 to 416.5) | 333.6 (292.9 to 400.3) | 5.5% | -4.4% | 3042864763 to 3042859118 |
| `par-single seq` | 260.8 (234.2 to 282.6) | 259.4 (238.7 to 279.9) | 269.2 (244.0 to 281.0) | 0.5% | **+3.2%** | 939813079 to 939816005 |
| `par-single par` | 246.9 (221.6 to 257.4) | 250.6 (225.4 to 259.5) | 234.4 (214.1 to 254.3) | 1.5% | -5.0% | 872713092 to 872715985 |

`par-alloc par` hands out work as threads ask for it, and its count moves with
the schedule: 1.73 to 3.01 billion on the parent and 1.46 to 3.01 billion on
#960 over six runs of each. `par-histogram par`'s 45.2% band followed the
length of the executable's path and not the compiler: under a longer
name each compiler's binary slowed, the parent's from 661.2 ms to 1009 and
#960's from 661.2 to 973.2. With paths of one length the two copies of the
parent were 12.7% apart and #960 1.2% slower.

**`round` gains 5.9%, with 6.1% fewer instructions, and it is the one kernel
#960 speeds up.** Every other single-threaded row executes the parent's
instructions and 1,298 to 3,424 more for the whole process, at most 0.0034%.
So no row does measurably more work per call. Fourteen rows are past the band
in this run. Twelve of the same 34 were in the first run, of 9 rounds:

| Row | parent | parent, a copy | #960 | band | #960 against the parent |
| --- | ---: | ---: | ---: | ---: | ---: |
| `math atan2` | 239.0 (223.1 to 345.5) | 261.7 (226.7 to 339.6) | 330.7 (254.2 to 356.3) | 9.5% | **+38.4%** |
| `math tan` | 240.9 (200.4 to 276.1) | 254.0 (200.4 to 264.7) | 228.7 (200.8 to 261.6) | 5.5% | -5.0% |
| `math hypot` | 65.7 (64.7 to 90.4) | 66.4 (64.9 to 90.6) | 67.7 (65.0 to 92.1) | 1.2% | **+3.1%** |
| `math sign-int` | 172.0 (168.8 to 178.2) | 173.0 (169.3 to 177.3) | 169.5 (169.2 to 178.9) | 0.6% | -1.4% |
| `math sign-float` | 195.7 (171.3 to 231.2) | 175.9 (171.5 to 184.7) | 172.5 (171.4 to 186.9) | 10.1% | -11.8% |
| `math imul` | 169.9 (168.9 to 177.5) | 170.5 (168.8 to 177.9) | 169.5 (169.2 to 178.0) | 0.3% | -0.2% |
| `math round` | 331.8 (307.3 to 457.4) | 456.3 (311.2 to 471.7) | 310.6 (289.2 to 430.7) | 37.5% | -6.4% |
| `math min` | 177.6 (174.2 to 293.1) | 186.0 (175.6 to 289.4) | 190.7 (176.3 to 300.1) | 4.7% | **+7.4%** |
| `math max` | 189.2 (175.3 to 311.8) | 190.3 (175.3 to 318.5) | 212.8 (175.2 to 314.9) | 0.6% | **+12.5%** |
| `math f32-to-bits` | 173.8 (171.2 to 178.6) | 175.7 (173.4 to 178.3) | 176.2 (173.4 to 178.9) | 1.1% | **+1.4%** |
| `par-compute seq` | 668.6 (665.6 to 669.9) | 675.7 (664.8 to 681.3) | 673.5 (664.7 to 679.4) | 1.0% | +0.7% |
| `par-compute par` | 208.1 (197.2 to 210.9) | 205.5 (199.5 to 207.3) | 205.5 (204.5 to 208.6) | 1.2% | -1.2% |
| `par-alloc seq` | 153.6 (147.5 to 161.3) | 149.9 (147.8 to 153.2) | 147.6 (146.3 to 154.5) | 2.4% | -4.0% |
| `par-alloc par` | 47.9 (46.1 to 52.3) | 48.7 (45.3 to 53.3) | 48.6 (46.0 to 51.9) | 1.7% | +1.4% |
| `par-nbody seq` | 141.7 (140.1 to 141.9) | 141.3 (140.2 to 143.3) | 142.2 (141.5 to 145.1) | 0.3% | **+0.4%** |
| `par-nbody par` | 48.0 (47.7 to 49.2) | 48.0 (47.8 to 49.2) | 47.9 (47.5 to 51.5) | 0.1% | -0.3% |
| `par-short seq` | 46.6 (46.3 to 47.3) | 47.3 (46.4 to 51.1) | 47.3 (46.4 to 52.7) | 1.5% | **+1.6%** |
| `par-short par` | 48.8 (47.9 to 56.5) | 48.2 (48.1 to 48.8) | 48.3 (47.9 to 48.9) | 1.1% | -1.0% |
| `par-regions seq` | 481.7 (453.7 to 546.2) | 459.5 (451.4 to 567.1) | 545.3 (453.2 to 605.1) | 4.6% | **+13.2%** |
| `par-regions par` | 52.9 (51.0 to 55.6) | 52.2 (50.3 to 55.2) | 55.1 (53.4 to 55.5) | 1.4% | **+4.1%** |
| `par-histogram seq` | 18.7 (18.6 to 19.5) | 18.8 (18.6 to 20.4) | 18.7 (18.6 to 20.0) | 0.9% | +0.4% |
| `par-histogram par` | 554.0 (545.8 to 561.5) | 917.5 (881.6 to 972.9) | 572.2 (556.9 to 596.7) | 65.6% | +3.3% |
| `par-histogram-atomic seq` | 16.2 (16.1 to 18.4) | 16.2 (16.0 to 18.5) | 16.3 (16.1 to 19.0) | 0.1% | **+0.8%** |
| `par-histogram-atomic par` | 266.9 (242.0 to 285.9) | 262.9 (228.9 to 285.9) | 265.4 (249.9 to 274.1) | 1.5% | -0.6% |
| `par-heavy seq` | 2361 (2217 to 2757) | 2327 (2264 to 2533) | 2371 (2331 to 2571) | 1.4% | +0.4% |
| `par-heavy par` | 995.5 (987.1 to 1073) | 1032 (1015 to 1111) | 1069 (1044 to 1091) | 3.7% | **+7.4%** |
| `par-heavy-fold seq` | 1979 (1940 to 2154) | 2078 (2064 to 2136) | 2068 (1975 to 2451) | 5.0% | +4.5% |
| `par-heavy-fold par` | 736.9 (706.3 to 798.5) | 759.4 (682.5 to 819.5) | 694.9 (681.7 to 775.4) | 3.0% | -5.7% |
| `par-heavy4 seq` | 9868 (9856 to 10026) | 10447 (10055 to 10619) | 9879 (9635 to 9963) | 5.9% | +0.1% |
| `par-heavy4 par` | 3292 (3226 to 3330) | 3351 (3097 to 3441) | 3265 (3257 to 3286) | 1.8% | -0.8% |
| `par-scale seq` | 573.1 (465.4 to 616.0) | 588.2 (462.6 to 678.7) | 602.3 (462.5 to 723.0) | 2.6% | **+5.1%** |
| `par-scale par` | 343.0 (304.6 to 417.2) | 350.2 (317.0 to 365.7) | 325.1 (318.3 to 383.3) | 2.1% | -5.2% |
| `par-single seq` | 276.6 (273.9 to 282.0) | 278.6 (271.6 to 292.7) | 274.2 (261.9 to 289.2) | 0.7% | -0.9% |
| `par-single par` | 240.4 (230.2 to 241.9) | 238.1 (233.8 to 256.2) | 236.2 (221.4 to 242.9) | 1.0% | -1.7% |

Only four rows are bold in both tables: `math min`, `par-regions seq`,
`par-regions par` and `par-heavy par`. Those four were run a third time, for 40
rounds, with a second copy of #960:

| Row | parent | parent, a copy | #960 | #960, a copy |
| --- | ---: | ---: | ---: | ---: |
| `math min` | 174.8 (173.9 to 180.0) | 174.8 (174.0 to 177.0), +0.0% | 176.2 (175.7 to 177.8), +0.8% | 176.3 (175.8 to 178.3), +0.9% |
| `par-regions seq` | 451.5 (450.1 to 455.2) | 452.0 (450.1 to 454.9), +0.1% | 450.8 (449.9 to 453.4), -0.2% | 451.5 (450.1 to 468.6), -0.0% |
| `par-regions par` | 49.2 (47.0 to 53.9) | 50.2 (46.9 to 54.7), +1.9% | 52.9 (49.4 to 57.1), +7.4% | 53.8 (50.0 to 56.4), +9.4% |
| `par-heavy par` | 827.3 (779.0 to 890.8) | 814.4 (771.6 to 876.5), -1.6% | 842.8 (778.1 to 880.8), +1.9% | 845.0 (784.3 to 903.4), +2.1% |

The three that stayed slower were then checked for code placement, with 42
rounds of six builds: two copies of each compiler's, and one of each padded so
its code sits at the other's addresses. The padding also changes the form of
the calls into shared libraries; `min`'s loop makes none.

| Row | parent | parent, a copy | #960 at the parent's addresses | parent at #960's addresses | #960 | #960, a copy |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `math min` | 175.6 (174.4 to 201.8) | 179.5 (174.4 to 192.3), +2.2% | 175.4 (174.2 to 196.3), -0.1% | 177.4 (176.1 to 181.5), +1.0% | 176.4 (176.0 to 180.7), +0.4% | 177.0 (176.2 to 180.4), +0.8% |
| `par-regions par` | 53.0 (49.8 to 57.9) | 54.2 (49.3 to 60.0), +2.2% | 54.0 (50.1 to 58.7), +1.8% | 55.9 (51.7 to 61.6), +5.4% | 54.3 (51.5 to 58.5), +2.3% | 54.6 (51.3 to 58.6), +3.0% |
| `par-heavy par` | 969.6 (879.6 to 1021) | 939.8 (878.4 to 993.5), -3.1% | 939.2 (861.8 to 1026), -3.1% | 963.1 (917.9 to 1019), -0.7% | 950.0 (878.5 to 1033), -2.0% | 956.9 (856.6 to 1031), -1.3% |

**The regressions, by name:**

- **`math min`: about 0.8% slower, and the cause is where its loop lands.** The
  loop is the same instructions, 272 bytes further on: its head moved from 16
  to 32 bytes past a 64-byte boundary. The first quartiles split by address and
  not by compiler: 174.2 to 174.4 ms for the three builds at the parent's
  addresses, 176.0 to 176.2 for the three at #960's.
- **`par-regions par`: slower in all four runs**, by 4.1%, 3.6%, 7.4% and 2.3%.
  Its code is the parent's, 160 bytes further on, plus the constructor, and its
  instruction count is inside what repeats of one binary differ by. The parent
  at #960's addresses is slower too, by 5.4%, and #960 at the parent's is
  inside the band, which points to placement. The quartiles overlap, so this run
  does not prove it.
- **`par-heavy par` is not established.** It was past the band in the first
  three runs, by 7.4%, 2.6% and 1.9%, and 2.0% faster than the parent in the
  fourth, where two copies of the parent were 3.1% apart. Its instruction count
  is inside what repeats of one binary differ by.
- `par-regions seq` was level in the third run. No other row was past its band
  in both of the first two.
- **The other ten bold rows of the 24-round table are not established as
  slower.** cachegrind finds almost no extra work in nine: each whole process
  is at most 3,424 instructions above the parent's (`tan`, of 2.3 billion), and
  `par-heavy4 par` is below it. A call costs 113.9 instructions for `tan` and
  8.5 for `imul` with either compiler. The tenth, `par-alloc par`, has a count
  that follows the schedule, so it says nothing either way. All ten, and
  `round`, were timed again for 24 rounds with a second copy of #960, the
  single-threaded ones on CPU 2:

  | Row | parent | parent, a copy | #960 | #960, a copy |
  | --- | ---: | ---: | ---: | ---: |
  | `math tan` | 200.8 (200.2 to 207.1) | 202.5 (200.6 to 206.8), +0.8% | 201.6 (200.6 to 217.9), +0.4% | 201.9 (200.9 to 217.3), +0.5% |
  | `math sign-int` | 174.1 (168.9 to 179.6) | 175.1 (169.1 to 178.9), +0.6% | 171.4 (168.7 to 178.3), -1.5% | 173.1 (168.9 to 177.9), -0.6% |
  | `math imul` | 169.4 (168.8 to 170.4) | 168.9 (168.7 to 171.6), -0.3% | 169.1 (168.6 to 170.9), -0.2% | 169.3 (168.8 to 170.4), -0.1% |
  | `math round` | 308.0 (306.8 to 312.0) | 307.3 (306.0 to 317.5), -0.2% | 289.0 (288.4 to 292.3), -6.2% | 289.3 (287.9 to 292.8), -6.1% |
  | `par-alloc par` | 47.7 (46.5 to 51.0) | 46.7 (44.5 to 48.8), -2.1% | 47.3 (44.4 to 49.3), -0.8% | 48.3 (45.4 to 50.9), +1.3% |
  | `par-nbody par` | 50.3 (48.5 to 53.5) | 51.0 (48.9 to 57.4), +1.3% | 50.3 (48.8 to 58.2), -0.1% | 49.5 (48.3 to 52.1), -1.6% |
  | `par-short par` | 48.4 (47.7 to 49.8) | 50.0 (47.9 to 52.9), +3.2% | 49.5 (48.1 to 52.5), +2.3% | 48.4 (47.8 to 52.5), -0.1% |
  | `par-heavy seq` | 2334.1 (2216.5 to 2639.5) | 2343.6 (2238.3 to 2493.3), +0.4% | 2367.3 (2205.0 to 2436.4), +1.4% | 2266.6 (2213.9 to 2627.2), -2.9% |
  | `par-heavy-fold seq` | 2206.4 (1989.6 to 2506.2) | 2079.9 (1991.1 to 2337.1), -5.7% | 2132.4 (1971.9 to 2323.5), -3.4% | 2008.6 (1958.7 to 2395.7), -9.0% |
  | `par-heavy4 par` | 3028.0 (2944.0 to 3141.9) | 3067.9 (2933.3 to 3188.3), +1.3% | 3034.6 (2919.3 to 3171.4), +0.2% | 3031.6 (2952.0 to 3188.0), +0.1% |
  | `par-single seq` | 256.7 (244.3 to 284.1) | 265.3 (244.1 to 276.0), +3.3% | 254.2 (244.2 to 270.3), -0.9% | 262.5 (250.9 to 273.0), +2.3% |

  Nine of the ten are inside their band or faster than the parent. The first
  copy of #960's `par-heavy seq` is 1.4% slower, past its 0.4% band, but the
  second, the same bytes, is 2.9% faster, so that row is not settled. What made
  the ten slower in the 24-round table was not found: more work per call is
  ruled out for the nine, and no layout check was run on any.
- **The eight rows bold only in the first run** (`atan2`, `hypot`, `max`,
  `f32-to-bits`, `par-nbody seq`, `par-short seq`, `par-histogram-atomic seq`
  and `par-scale seq`) are all at or below the parent in the 24-round table,
  whose last column has the instruction counts of both sides. No cause was
  looked for.

#### S13: running the measurements again

The recorded tables came from a driver outside the repository. This script
repeats its method: the same builds, the same rotation after one warm-up round,
the same pinning and the same medians. `kernels` times `bench/math` and its
twins, `suite` two compilers against each other with a copy of each,
`placement` adds the two padded builds, and `count` prints cachegrind's
instruction count for the whole process, twice for each compiler. It needs
Linux on x86-64, clang, `taskset`, and four CPUs for the `par` rows; `kernels`
needs `rustc` and `go`, `count` needs `valgrind`, and `placement` needs
`objdump`.

It was copied out of this page and run on the same machine. At `7f3af1cb` it
builds the same bytes for Nish's `bench/math` as the binary the kernel table
timed. `suite`, for 24 rounds, gave the eleven-row table above, with `round`
6.2% faster where the 24-round run here has 5.9%. `count` gave 6.1% fewer
instructions for `round` again. `kernels` ran for 9 rounds, `tan` again behind
Go and `round` again ahead of C, and `placement` for 24 rounds on `math min`
alone. That machine was noisier by then: two copies of the parent's `min` were
6.1% apart, so that run neither confirms nor contradicts the 0.8%. The other
rows were not timed again with this copy.

```sh
git worktree add --detach /tmp/s13/a 71e3f387 # the parent of #960
git worktree add --detach /tmp/s13/b 384371b5 # #960
for tree in /tmp/s13/a /tmp/s13/b; do
  (cd $tree && bash scripts/fetch-seed.sh 0.26.0 &&
    NISH_BOOTSTRAP=$PWD/build/seed/bin/nish bash scripts/bootstrap.sh)
done
sed -n '/^\/\/ node s13.mjs/,/^```$/p' docs/wp38-simd.md | sed '$d' > /tmp/s13/s13.mjs
cd /tmp/s13
node s13.mjs kernels <a checkout with build/nish built> --rounds 18
node s13.mjs suite a b --rounds 9
node s13.mjs suite a b --rounds 24 --rows '^(math|par-)'
node s13.mjs suite a b --rounds 40 --rows '^(math min|par-regions|par-heavy par)'
node s13.mjs placement a b --rounds 42 --rows '^(math min|par-regions par|par-heavy par)$'
node s13.mjs count a b --rows '^(math|par-)'
```

```js
// node s13.mjs kernels|suite|placement|count <tree>... [--rounds N] [--rows REGEX]
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const argv = process.argv.slice(2)
const flag = (name, fallback) => {
  const at = argv.indexOf(name)
  return at < 0 ? fallback : argv.splice(at, 2)[1]
}
const rounds = Number(flag("--rounds", "24"))
const only = new RegExp(flag("--rows", "."))
const [mode, ...given] = argv
const trees = given.map((tree) => path.resolve(tree))
const work = fs.mkdtempSync(path.join(os.tmpdir(), "s13-"))
const env = { ...process.env }
delete env.NISH_SIMD
const run = (exe, args, opts = {}) => execFileSync(exe, args, { env, encoding: "utf8", maxBuffer: 1e9, stdio: "pipe", ...opts })

const KERNELS = "atan2 tan hypot sign-int sign-float imul round min max f32-to-bits".split(" ")
const PLAIN = "fib nbody spectral sieve strbuild vec3 result".split(" ")
const PAR = "compute alloc nbody short regions histogram histogram-atomic heavy heavy-fold heavy4 scale single".split(" ")
const MAPS = [
  ...["ordered", "ordered-fp", "ordered-fp32", "unordered"].map((name) => [`map-proto-${name}`, ["time"]]),
  ...["fused", "double"].map((how) => ["map-wordcount", ["time", how]]),
  ...["grow", "reserve"].map((how) => ["map-presize", ["time", how]]),
  ...["map", "stringmap"].map((how) => ["map-vs-stringmap", ["time", how]]),
]
// [row, program, its arguments, a size for the map benches]
const SUITE = [
  ...PLAIN.map((name) => [name, name, []]),
  ...KERNELS.map((kernel) => [`math ${kernel}`, "math", [kernel]]),
  ...["65536", "1048576"].flatMap((n) =>
    MAPS.map(([name, args]) => [`${[name, ...args.slice(1)].join(":")}@${n}`, name, args, n])
  ),
  ...PAR.flatMap((name) => ["seq", "par"].map((how) => [`par-${name} ${how}`, `par-${name}`, [how]])),
]

// Each side is a directory with a two-letter name, so every path of a row has
// one length: par-histogram's time follows the length of its own path.
const exeOf = (side, program, size = "") => path.join(work, side, program + size)
const built = new Set()
const link = (tree, side, program, size, pad = 0) => {
  const exe = exeOf(side, program, size)
  if (pad === 0 && built.has(exe)) return exe
  built.add(exe)
  fs.mkdirSync(path.dirname(exe), { recursive: true })
  const lines = fs.readFileSync(`${tree}/bench/${program}.ts`, "utf8").split("\n")
  const source = `build/bench/src/${program}.ts`
  fs.mkdirSync(`${tree}/build/bench/src`, { recursive: true })
  const resize = (line) => (size && line.includes("bench:n") ? line.replace(/\b\d+\b/, size) : line)
  fs.writeFileSync(`${tree}/${source}`, lines.map(resize).join("\n"))
  const argsFile = `${tree}/bench/${program}.args`
  const extra = fs.existsSync(argsFile) ? fs.readFileSync(argsFile, "utf8").trim().split(/\s+/) : []
  // A compiler that holds a package to no panic by default refuses bench/math.ts.
  if (run(`${tree}/build/nish`, ["--help"]).includes("--allow-panics")) extra.push("--allow-panics")
  const cc = pad ? { CC: `${work}/cc`, PAD: String(pad) } : {}
  const opts = { cwd: tree, env: { ...env, ...cc } }
  run(`${tree}/build/nish`, [source, ...extra, "--link", exe, "--profile", "speed"], opts)
  return exe
}
const copy = (from, to) => {
  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.copyFileSync(from, to)
  return to
}

// Wall and CPU milliseconds of one child, from wait4.
fs.writeFileSync(
  `${work}/timeit.c`,
  `#include <stdio.h>
#include <sys/resource.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>
#define MS(t, sub, per) ((t).tv_sec * 1e3 + (t).sub / per)
int main(int c, char **v) {
  struct timespec a, b; struct rusage u; int st;
  clock_gettime(CLOCK_MONOTONIC, &a);
  pid_t p = fork();
  if (!p) { execv(v[1], v + 1); _exit(127); }
  wait4(p, &st, 0, &u);
  clock_gettime(CLOCK_MONOTONIC, &b);
  fprintf(stderr, "%.3f %.3f\\n", MS(b, tv_nsec, 1e6) - MS(a, tv_nsec, 1e6),
          MS(u.ru_utime, tv_usec, 1e3) + MS(u.ru_stime, tv_usec, 1e3));
  return WIFEXITED(st) ? WEXITSTATUS(st) : 1;
}
`
)
run("clang", ["-O2", `${work}/timeit.c`, "-o", `${work}/timeit`])
const threaded = (row) => row.endsWith(" par")
const once = (row, exe, args) => {
  const pin = threaded(row) ? [] : ["taskset", "-c", "2"]
  const [cmd, ...rest] = [...pin, `${work}/timeit`, exe, ...args]
  const r = spawnSync(cmd, rest, { env, encoding: "utf8", timeout: 300000 })
  if (r.status !== 0) throw new Error(`${row}: ${exe} exited ${r.status}: ${r.stderr}`)
  const [wall, cpu] = r.stderr.trim().split("\n").at(-1).split(" ").map(Number)
  return { ms: threaded(row) ? wall : cpu, out: r.stdout }
}
const quantile = (values, p) => {
  const sorted = [...values].sort((a, b) => a - b)
  const at = (sorted.length - 1) * p
  const low = Math.floor(at)
  return sorted[low] + (sorted[Math.ceil(at)] - sorted[low]) * (at - low)
}
// rows: [{ row, args, sides: { label: exe } }]; the first side is the base.
const time = (rows) => {
  const ms = new Map()
  const answers = new Map()
  for (let round = -1; round < rounds; round++)
    for (const { row, args, sides } of rows) {
      const labels = Object.keys(sides)
      const first = (round + labels.length) % labels.length
      for (const label of [...labels.slice(first), ...labels.slice(0, first)]) {
        const one = once(row, sides[label], args)
        // The map benches print their own timings to stderr, not here.
        if (!answers.has(row)) answers.set(row, one.out)
        if (answers.get(row) !== one.out) throw new Error(`${row}: ${label} printed another answer`)
        const key = `${row}/${label}`
        if (round >= 0) ms.set(key, [...(ms.get(key) ?? []), one.ms])
      }
    }
  const labels = Object.keys(rows[0].sides)
  console.log(`${rounds} rounds, ${os.cpus()[0].model}, ms: median (quartiles), change of the median from ${labels[0]}\n`)
  console.log(`| Row | ${labels.join(" | ")} |\n| --- |${" ---: |".repeat(labels.length)}`)
  for (const { row } of rows) {
    const base = quantile(ms.get(`${row}/${labels[0]}`), 0.5)
    const cells = labels.map((label) => {
      const [q1, mid, q3] = [0.25, 0.5, 0.75].map((p) => quantile(ms.get(`${row}/${label}`), p))
      const change = (mid / base - 1) * 100
      return `${mid.toFixed(1)} (${q1.toFixed(1)} to ${q3.toFixed(1)}), ${change < 0 ? "" : "+"}${change.toFixed(1)}%`
    })
    console.log(`| \`${row}\` | ${cells.join(" | ")} |`)
  }
}

const picked = SUITE.filter(([row]) => only.test(row))
if (mode === "kernels") {
  const [tree] = trees
  const at = (side) => exeOf(side, "math")
  link(tree, "n1", "math", "")
  for (const side of ["c1", "r1", "v1", "g1"]) fs.mkdirSync(path.dirname(at(side)), { recursive: true })
  run("clang", ["-O3", "-s", `${tree}/bench/math.c`, "-lm", "-o", at("c1")])
  const rust = "-C opt-level=3 -C panic=abort -C codegen-units=1 -C strip=symbols".split(" ")
  run("rustc", [...rust, `${tree}/bench/math.rs`, "-o", at("r1")])
  run("rustc", [...rust, "-C", "target-cpu=native", `${tree}/bench/math.rs`, "-o", at("v1")])
  run("go", ["build", "-trimpath", "-ldflags=-s -w", "-o", at("g1"), `${tree}/bench/math.go`])
  const sides = {
    Nish: at("n1"),
    "Nish, a copy": copy(at("n1"), at("n2")),
    C: at("c1"),
    "C, a copy": copy(at("c1"), at("c2")),
    Rust: at("r1"),
    "Rust, native CPU": at("v1"),
    Go: at("g1"),
  }
  time(KERNELS.filter((row) => only.test(row)).map((row) => ({ row, args: [row], sides })))
} else if (mode === "suite") {
  const [parent, change] = trees
  const rows = picked.map(([row, program, args, size]) => {
    const [a, b] = [link(parent, "a1", program, size), link(change, "b1", program, size)]
    if (fs.readFileSync(a).equals(fs.readFileSync(b))) console.log(`${row}: both compilers build the same bytes`)
    const [a2, b2] = [copy(a, exeOf("a2", program, size)), copy(b, exeOf("b2", program, size))]
    return { row, args, sides: { parent: a, "parent, a copy": a2, change: b, "change, a copy": b2 } }
  })
  time(rows)
} else if (mode === "count") {
  // The whole process's instructions, twice for each tree.
  const count = (exe, args) => {
    const tool = ["--tool=cachegrind", "--cache-sim=no", "--cachegrind-out-file=/dev/null"]
    const r = spawnSync("valgrind", [...tool, exe, ...args], { env, encoding: "utf8", timeout: 3600000 })
    if (r.status !== 0) throw new Error(`${exe}: ${r.stderr}`)
    return r.stderr.match(/I\s+refs:\s+([\d,]+)/)[1].replaceAll(",", "")
  }
  for (const [row, program, args, size] of picked) {
    const exes = trees.map((tree, i) => link(tree, `t${i}`, program, size))
    console.log(row, ...exes.flatMap((exe) => [count(exe, args), count(exe, args)]))
  }
} else if (mode === "placement") {
  // CC links an object of PAD bytes of int3 ahead of the program's own code.
  fs.writeFileSync(
    `${work}/cc`,
    `#!/bin/bash
case " $* " in *" -o "*) ;; *) exec clang "$@" ;; esac
printf '.section .text.pad,"axR",@progbits\\n.p2align 4\\n.skip %s,0xcc\\n' "$PAD" > ${work}/pad.s
clang -c ${work}/pad.s -o ${work}/pad.o && exec clang ${work}/pad.o "$@"
`,
    { mode: 0o755 }
  )
  // The hot loop's address: its last minsd in math, its last imul elsewhere.
  const loopAt = (program, exe) => {
    const op = program === "math" ? "minsd" : "imul"
    const lines = run("objdump", ["-d", "--no-show-raw-insn", exe]).split("\n")
    return Number.parseInt(lines.findLast((line) => new RegExp(`:\\t${op}`).test(line)), 16)
  }
  const [parent, change] = trees
  const padded = (tree, side, program, target) => {
    const off = target - loopAt(program, link(tree, side, program, "", 16))
    const exe = link(tree, side, program, "", 16 + (((off % 4096) + 4096) % 4096))
    if ((loopAt(program, exe) - target) % 4096 !== 0) throw new Error(`${program}: ${side} is misaligned`)
    return exe
  }
  const rows = picked.map(([row, program, args]) => {
    const [a, b] = [link(parent, "a1", program, ""), link(change, "b1", program, "")]
    const sides = {
      parent: a,
      "parent, a copy": copy(a, exeOf("a2", program)),
      "change at the parent's addresses": padded(change, "b3", program, loopAt(program, a)),
      "parent at the change's addresses": padded(parent, "a3", program, loopAt(program, b)),
      change: b,
      "change, a copy": copy(b, exeOf("b2", program)),
    }
    return { row, args, sides }
  })
  time(rows)
} else throw new Error(`unknown mode ${mode}`)
fs.rmSync(work, { recursive: true })
```

**S18: fast-math as the default, measured.** Nish emits strict float
operations, so a reduction stays scalar unless the source spells its lanes, and
a multiply and an add never fuse. S18 asks what LLVM's fast-math flags would
buy if the default build carried them, and how many programs would stop
printing what Node prints. **Verdict: the bar is missed. Neither set ships, S16
is not built, and §9's decline stands with these figures.**

| Set | Flags | What it is |
| --- | --- | --- |
| R | `reassoc contract` | reductions vectorise, and a multiply and an add fuse where the level has FMA |
| F | `reassoc contract arcp afn nsz` | `fast` without `nnan` and `ninf`, and the set that had to clear the bar |
| X | `fast` | the ceiling, for information only |

`bench/fast-math.mjs` writes a set into the emitted `.ll` just before clang
reads it: on every `fadd`, `fsub`, `fmul`, `fdiv`, `frem` and `fneg`, and on
every float intrinsic call. It leaves alone every operation of a `std/`
function, in its own module or copied into a program's, and the `fadd x, 0.0`
that stores a `-0` key as `+0`. The bar was at least 10% at the minimum on
one float program in both samples, and no program slower than the copy's band.

What the two samples say:

- **The gains are real, and R has most of them.** At the baseline, R and F
  alike take 37% off spectral and 74% off the sum and dot reductions of
  `bench/fast-math.ts`, the loops a strict build cannot vectorise. At
  `x86-64-v3`, spectral is 49% faster, `par-nbody` 50% on one thread and 46% to
  48% on all of them, and the reductions 82% to 90%.
- **F adds to R on vec3**: -9% against no change at the baseline, and -29% against
  -15% at `x86-64-v3`. That is beyond the band, so F is the set the bar judges,
  and R is not the fallback. Bounce is also 5% to 6% faster under F, but it runs
  the strict build's instruction count, so that is not counted as the flags' gain.
- **F is slower on nbody**: 4.7% and 5.5% at the baseline against bands of 0.5%
  and 0.2%. At `x86-64-v3` it is 0.4% and 0.3% slower, just past bands of
  0.4% and 0.2%.
- **F breaks a program.** Mandelbrot of Are We Fast Yet checks its own answer
  and fails that check under F at both levels, and under R at `x86-64-v3`. So R
  would miss at that level too.
- **X would add** vec3, 43% faster at the baseline and 56% at `x86-64-v3`, and
  4% to 5% on three `math` rows: `round` at the baseline, `tan` and `hypot` at
  `x86-64-v3`. On `max` at the baseline it adds 1%. At `x86-64-v3` it is also 19% to 22% slower on `atan2` and `round`.
  It pays with answers wrong in the third digit on
  `par-nbody` (5.3e-3) and on the dot product (3.2e-3) at `x86-64-v3`, where R
  and F stay within 2.6e-11 on every float row.

The tables give, for each side, the median in ms and its spread, then the change
of the minimum from the strict build. The first line of a cell is sample 1 and
the second is sample 2. The band is a byte-identical copy's distance from the
strict build, at the minimum or at the median, whichever is more. Intel(R) Xeon(R) Processor @ 2.30GHz, Ubuntu clang 18.1.3, 10
interleaved rounds after one warm-up, single-threaded rows under
`taskset -c 2`, with the compiler of b29ba072d. A row is held to its band
before either is rounded, so a cell can print the same figure as its band and
still be past it. The bench's process helpers were refactored after these
samples. A `--suite --runs 1` run at the baseline then gave the same verdicts,
and `--drift` at the baseline the same output; the tables were not timed again.
X is in every table for information: the bar does not judge it.

Float programs, baseline:

| Row | strict | band | R | F | X |
| --- | ---: | ---: | ---: | ---: | ---: |
| `nbody` | 788.5 (1.7%)<br>782.4 (0.9%) | 0.5%<br>0.2% | 786.8 (1.2%), 0.0%<br>782.9 (1.1%), +0.5% | 825.3 (8.7%), +4.7%<br>822.2 (0.4%), +5.5% | 823.0 (1.1%), +4.9%<br>821.9 (7.1%), +5.3% |
| `spectral` | 380.7 (0.8%)<br>380.1 (0.3%) | 0.1%<br>0.1% | 241.0 (0.5%), -36.7%<br>240.8 (0.4%), -36.8% | 241.0 (0.4%), -36.7%<br>241.3 (0.5%), -36.6% | 241.2 (0.9%), -36.7%<br>241.1 (0.3%), -36.6% |
| `vec3` | 256.6 (1.0%)<br>255.5 (0.4%) | 0.1%<br>0.1% | 256.2 (6.1%), -0.4%<br>255.5 (1.2%), +0.1% | 232.8 (2.7%), -9.4%<br>231.9 (0.3%), -9.1% | 145.9 (3.2%), -43.4%<br>145.1 (0.4%), -43.2% |
| `par-nbody/seq` | 143.4 (1.2%)<br>143.6 (8.9%) | 0.1%<br>0.2% | 143.5 (0.9%), -0.4%<br>142.9 (7.0%), -0.4% | 142.8 (1.3%), -0.4%<br>142.8 (2.5%), -0.5% | 143.2 (14.7%), -0.7%<br>143.1 (3.6%), -0.7% |
| `par-nbody/par` | 46.3 (62.3%)<br>64.5 (44.7%) | 19.0%<br>9.7% | 47.0 (40.8%), -0.2%<br>70.3 (48.6%), -7.9% | 48.3 (65.6%), -4.6%<br>67.5 (50.2%), -7.8% | 43.8 (76.4%), -4.8%<br>66.9 (50.9%), -6.9% |
| `fast-math/sum` | 621.4 (0.3%)<br>621.2 (4.1%) | 0.1%<br>0.1% | 162.3 (0.6%), -73.9%<br>162.4 (8.5%), -73.9% | 162.4 (1.0%), -74.0%<br>161.9 (1.3%), -73.9% | 162.3 (1.4%), -73.9%<br>162.6 (6.8%), -73.9% |
| `fast-math/dot` | 631.9 (1.3%)<br>633.2 (4.8%) | 0.4%<br>0.3% | 166.1 (1.2%), -73.8%<br>166.0 (77.5%), -73.7% | 165.3 (0.8%), -73.8%<br>166.4 (64.0%), -73.7% | 166.4 (3.4%), -73.8%<br>167.2 (53.6%), -73.8% |

Float programs, `x86-64-v3`:

| Row | strict | band | R | F | X |
| --- | ---: | ---: | ---: | ---: | ---: |
| `nbody` | 787.5 (6.5%)<br>783.3 (0.8%) | 0.4%<br>0.2% | 755.8 (0.6%), -3.5%<br>756.3 (1.4%), -3.5% | 789.1 (1.5%), +0.4%<br>792.2 (1.8%), +0.3% | 786.9 (2.4%), +0.3%<br>789.3 (3.0%), +0.4% |
| `spectral` | 381.9 (30.2%)<br>381.5 (1.3%) | 0.1%<br>0.1% | 193.7 (0.9%), -49.3%<br>194.0 (4.3%), -49.2% | 193.3 (0.9%), -49.3%<br>193.6 (0.6%), -49.2% | 194.4 (16.7%), -49.4%<br>193.7 (1.4%), -49.2% |
| `vec3` | 259.3 (23.0%)<br>259.0 (1.4%) | 0.3%<br>0.1% | 220.4 (7.3%), -15.4%<br>219.3 (8.9%), -15.5% | 183.5 (6.2%), -29.4%<br>187.2 (7.5%), -29.2% | 114.5 (8.9%), -56.0%<br>114.8 (6.3%), -55.8% |
| `par-nbody/seq` | 143.0 (0.9%)<br>143.1 (44.2%) | 0.1%<br>0.2% | 71.4 (33.0%), -50.0%<br>71.3 (21.5%), -50.1% | 71.4 (5.8%), -50.3%<br>71.4 (1.4%), -50.4% | 71.6 (0.9%), -50.1%<br>71.6 (3.9%), -50.2% |
| `par-nbody/par` | 44.7 (76.8%)<br>60.1 (57.7%) | 5.1%<br>5.5% | 28.7 (58.9%), -46.6%<br>29.2 (61.4%), -46.2% | 25.5 (66.0%), -47.7%<br>36.6 (45.3%), -46.6% | 23.4 (67.6%), -47.9%<br>37.0 (40.7%), -43.2% |
| `fast-math/sum` | 624.0 (3.6%)<br>625.7 (6.1%) | 0.1%<br>0.3% | 66.0 (0.8%), -89.5%<br>66.2 (22.9%), -89.5% | 66.1 (1.0%), -89.4%<br>66.3 (29.4%), -89.4% | 66.5 (1.2%), -89.4%<br>66.2 (49.2%), -89.4% |
| `fast-math/dot` | 636.4 (0.7%)<br>637.4 (0.8%) | 0.6%<br>0.1% | 117.0 (2.5%), -81.7%<br>116.9 (2.2%), -81.7% | 115.7 (4.8%), -81.9%<br>115.8 (2.9%), -81.9% | 117.0 (1.9%), -81.7%<br>116.7 (0.8%), -81.7% |

The `math` bench calls `std/math.ts`, which stays strict, so R and F leave its
executable as it was. X does not, and it adds only `nnan` and `ninf` to F.
Baseline:

| Row | strict | band | R | F | X |
| --- | ---: | ---: | ---: | ---: | ---: |
| `math/atan2` | 335.4 (5.9%)<br>333.2 (5.4%) | 1.2%<br>2.0% | 332.7 (13.0%), +0.7%<br>331.0 (1.7%), +2.7% | 333.8 (19.4%), +1.3%<br>333.7 (2.1%), +2.6% | 335.4 (3.3%), +1.4%<br>332.4 (2.3%), +2.7% |
| `math/tan` | 259.8 (6.1%)<br>261.2 (6.6%) | 4.3%<br>1.0% | 261.4 (20.6%), +2.3%<br>261.7 (5.2%), +0.1% | 260.7 (4.2%), +1.4%<br>257.1 (4.8%), +1.0% | 259.2 (9.3%), -1.4%<br>258.6 (3.2%), +2.2% |
| `math/hypot` | 69.3 (10.1%)<br>69.7 (3.0%) | 0.1%<br>0.6% | 70.0 (15.8%), +0.4%<br>69.8 (9.6%), -0.1% | 69.6 (3.4%), -0.5%<br>69.0 (2.8%), +0.1% | 68.8 (1.8%), -0.4%<br>69.0 (16.6%), 0.0% |
| `math/sign-int` | 171.6 (1.3%)<br>171.8 (1.2%) | 0.1%<br>0.3% | 171.5 (2.0%), 0.0%<br>171.5 (0.5%), 0.0% | 171.9 (1.4%), -0.2%<br>171.5 (6.7%), 0.0% | 171.6 (0.9%), 0.0%<br>171.4 (5.6%), 0.0% |
| `math/sign-float` | 173.9 (3.6%)<br>174.1 (1.0%) | 0.1%<br>0.1% | 174.0 (3.5%), 0.0%<br>173.7 (4.9%), -0.1% | 173.7 (0.8%), -0.1%<br>173.8 (0.7%), -0.1% | 174.3 (5.6%), +0.1%<br>174.6 (2.2%), +0.3% |
| `math/imul` | 171.4 (0.6%)<br>171.5 (0.4%) | 0.1%<br>0.1% | 171.7 (0.8%), 0.0%<br>171.4 (0.8%), -0.2% | 171.6 (0.9%), +0.1%<br>171.6 (1.3%), -0.3% | 171.7 (1.1%), -0.1%<br>171.5 (0.6%), -0.2% |
| `math/round` | 290.0 (1.1%)<br>291.6 (5.7%) | 0.1%<br>0.3% | 290.5 (0.8%), 0.0%<br>293.5 (50.0%), -0.1% | 290.4 (0.9%), 0.0%<br>292.8 (50.2%), 0.0% | 279.0 (0.7%), -3.7%<br>281.2 (49.3%), -3.8% |
| `math/min` | 176.5 (115.1%)<br>179.2 (84.0%) | 0.3%<br>2.1% | 176.5 (0.9%), +0.3%<br>178.8 (26.7%), -0.1% | 176.5 (0.5%), +0.2%<br>182.4 (15.9%), +0.3% | 176.4 (1.0%), +0.2%<br>179.9 (9.6%), -0.3% |
| `math/max` | 178.8 (1.1%)<br>181.5 (13.4%) | 0.2%<br>0.4% | 178.8 (1.5%), 0.0%<br>181.4 (3.4%), -0.1% | 179.0 (0.9%), -0.1%<br>180.8 (100.6%), +0.2% | 176.8 (0.9%), -1.1%<br>179.7 (102.6%), -0.6% |
| `math/f32-to-bits` | 174.5 (0.9%)<br>175.9 (54.0%) | 0.2%<br>0.4% | 174.5 (0.9%), +0.1%<br>176.4 (54.7%), -0.1% | 174.3 (1.5%), +0.1%<br>175.1 (49.6%), -0.4% | 174.3 (1.2%), 0.0%<br>174.5 (5.0%), -0.4% |

`x86-64-v3`:

| Row | strict | band | R | F | X |
| --- | ---: | ---: | ---: | ---: | ---: |
| `math/atan2` | 257.5 (11.7%)<br>254.5 (6.8%) | 1.3%<br>2.1% | 254.2 (18.4%), -0.4%<br>260.8 (29.4%), +1.0% | 253.9 (2.4%), -0.5%<br>259.2 (5.4%), +1.4% | 303.8 (3.2%), +19.8%<br>304.0 (3.4%), +18.8% |
| `math/tan` | 250.6 (15.6%)<br>250.3 (4.9%) | 2.1%<br>1.5% | 252.8 (64.9%), +0.4%<br>253.1 (30.0%), +0.3% | 250.6 (3.9%), -0.9%<br>252.0 (17.4%), +0.9% | 240.8 (1.9%), -3.8%<br>240.8 (43.7%), -4.9% |
| `math/hypot` | 77.3 (11.7%)<br>76.1 (16.2%) | 2.1%<br>1.7% | 76.0 (7.1%), +2.6%<br>74.6 (11.8%), +1.7% | 77.7 (100.1%), +2.6%<br>76.8 (17.8%), +3.9% | 68.9 (3.4%), -4.8%<br>68.9 (3.7%), -4.5% |
| `math/sign-int` | 171.5 (2.8%)<br>171.5 (1.1%) | 0.1%<br>0.1% | 171.9 (18.7%), 0.0%<br>171.4 (2.5%), -0.2% | 172.2 (25.3%), +0.2%<br>171.5 (1.4%), 0.0% | 172.8 (3.0%), +0.2%<br>171.6 (7.9%), -0.2% |
| `math/sign-float` | 172.3 (38.4%)<br>172.5 (29.7%) | 0.2%<br>0.6% | 172.6 (26.9%), +0.1%<br>171.8 (34.8%), +0.1% | 172.1 (2.1%), 0.0%<br>172.3 (82.2%), 0.0% | 172.1 (3.0%), -0.1%<br>171.8 (1.4%), +0.1% |
| `math/imul` | 171.5 (1.3%)<br>171.5 (1.2%) | 0.1%<br>0.2% | 171.9 (3.2%), -0.1%<br>171.7 (1.2%), +0.1% | 171.7 (2.0%), +0.1%<br>171.4 (1.3%), +0.2% | 171.9 (2.3%), 0.0%<br>171.4 (0.8%), 0.0% |
| `math/round` | 225.5 (1.9%)<br>224.8 (53.2%) | 0.3%<br>0.7% | 223.8 (15.3%), -0.2%<br>223.4 (2.1%), +0.1% | 228.0 (27.1%), +0.1%<br>223.3 (1.1%), 0.0% | 272.5 (0.9%), +21.9%<br>272.6 (2.0%), +21.9% |
| `math/min` | 177.7 (28.7%)<br>177.1 (81.4%) | 0.3%<br>0.2% | 177.0 (12.7%), -0.2%<br>177.7 (31.6%), 0.0% | 177.0 (45.2%), 0.0%<br>177.5 (40.8%), +0.4% | 176.6 (75.8%), -0.1%<br>177.2 (2.9%), -0.3% |
| `math/max` | 175.5 (10.2%)<br>176.1 (6.9%) | 0.1%<br>0.6% | 175.8 (1.9%), 0.0%<br>175.9 (65.1%), 0.0% | 175.5 (1.5%), -0.2%<br>175.3 (1.7%), 0.0% | 177.7 (21.8%), +0.9%<br>177.3 (92.4%), +0.9% |
| `math/f32-to-bits` | 173.9 (1.1%)<br>173.6 (0.8%) | 0.2%<br>0.2% | 173.9 (3.8%), 0.0%<br>173.4 (1.5%), -0.1% | 174.4 (5.1%), -0.1%<br>173.7 (1.2%), -0.1% | 173.8 (1.4%), +0.2%<br>173.6 (3.6%), 0.0% |

The other programs `node bench/run.mjs` times. 30 of them have
byte-identical IR under every set, so they are not timed: the integer, string,
`Map`, `Result` and crypto programs. Baseline:

| Row | strict | band | R | F | X |
| --- | ---: | ---: | ---: | ---: | ---: |
| `par-compute/seq` | 661.4 (0.6%)<br>667.1 (17.9%) | 0.8%<br>0.4% | 660.2 (0.7%), -0.1%<br>661.9 (7.0%), -0.1% | 660.2 (0.7%), -0.2%<br>663.2 (6.4%), 0.0% | 660.3 (0.8%), -0.2%<br>663.1 (16.3%), -0.4% |
| `par-compute/par` | 177.8 (23.9%)<br>212.9 (11.3%) | 0.3%<br>2.6% | 175.7 (13.1%), -0.4%<br>213.4 (9.3%), -2.5% | 176.2 (24.9%), -0.3%<br>217.7 (7.8%), -0.6% | 175.9 (25.9%), -0.4%<br>218.8 (8.7%), +1.5% |
| `awfy/Permute` | 561.8 (26.5%)<br>606.1 (22.5%) | 0.4%<br>6.8% | 560.3 (13.7%), -0.2%<br>565.0 (21.7%), 0.0% | 559.0 (0.4%), -0.2%<br>568.8 (21.4%), 0.0% | 558.8 (2.0%), -0.4%<br>563.5 (44.7%), -0.2% |
| `awfy/Queens` | 193.3 (4.0%)<br>194.2 (4.3%) | 0.7%<br>0.4% | 192.8 (2.5%), +0.2%<br>193.9 (10.6%), +1.4% | 190.8 (6.1%), -2.0%<br>191.3 (3.8%), -0.9% | 189.9 (4.7%), -2.7%<br>191.1 (24.1%), -2.2% |
| `awfy/Towers` | 383.5 (15.0%)<br>385.4 (4.4%) | 3.4%<br>0.8% | 383.6 (30.5%), +3.5%<br>389.0 (9.3%), +0.3% | 385.4 (1.1%), +4.0%<br>387.5 (7.4%), +0.2% | 384.6 (3.0%), +1.6%<br>387.7 (23.2%), +0.2% |
| `awfy/List` | 495.4 (2.1%)<br>497.3 (3.9%) | 0.6%<br>0.5% | 491.3 (1.8%), 0.0%<br>496.5 (10.3%), -0.5% | 484.2 (1.4%), -1.0%<br>504.7 (30.1%), -0.8% | 484.6 (1.1%), -0.7%<br>485.9 (36.0%), -0.8% |
| `awfy/Bounce` | 424.9 (3.3%)<br>432.5 (3.8%) | 0.2%<br>0.5% | 425.0 (3.9%), -1.1%<br>430.4 (23.7%), -0.1% | 405.1 (17.7%), -5.7%<br>409.9 (5.6%), -5.0% | 406.8 (3.8%), -5.0%<br>411.6 (40.8%), -5.0% |
| `awfy/Mandelbrot` | 960.0 (1.1%)<br>962.7 (6.6%) | 4.4%<br>0.5% | 960.9 (1.1%), 0.0%<br>963.9 (1.2%), 0.0% | fails its check<br>fails its check | fails its check<br>fails its check |
| `awfy/Storage` | 1869.3 (45.0%)<br>1886.1 (16.4%) | 2.5%<br>0.7% | 1858.9 (45.0%), +0.3%<br>1904.9 (21.1%), -0.6% | 1916.2 (44.3%), +1.0%<br>1890.4 (3.2%), 0.0% | 1897.8 (44.3%), +1.1%<br>1901.9 (9.4%), +1.0% |

`x86-64-v3`:

| Row | strict | band | R | F | X |
| --- | ---: | ---: | ---: | ---: | ---: |
| `par-compute/seq` | 659.3 (4.5%)<br>658.4 (7.1%) | 0.2%<br>1.1% | 464.8 (0.4%), -29.5%<br>466.4 (11.6%), -28.6% | 465.2 (0.5%), -29.4%<br>473.0 (16.8%), -28.6% | 464.9 (0.8%), -29.5%<br>466.5 (4.7%), -28.5% |
| `par-compute/par` | 64.4 (27.4%)<br>66.2 (11.7%) | 1.4%<br>13.9% | 54.2 (49.9%), -24.4%<br>67.6 (21.8%), -16.3% | 54.2 (50.4%), -25.0%<br>54.7 (48.2%), -33.4% | 54.3 (48.7%), -24.7%<br>64.4 (22.9%), -16.4% |
| `awfy/Permute` | 561.0 (17.6%)<br>560.3 (2.4%) | 0.5%<br>0.1% | 562.4 (1.6%), +0.2%<br>561.5 (9.2%), +0.1% | 562.6 (1.6%), +0.1%<br>561.5 (14.3%), +0.1% | 562.3 (7.9%), +0.1%<br>560.7 (26.6%), 0.0% |
| `awfy/Queens` | 189.2 (8.5%)<br>189.0 (26.5%) | 0.2%<br>0.4% | 190.3 (5.9%), +0.4%<br>189.4 (12.9%), +0.8% | 189.8 (37.4%), +0.4%<br>189.2 (13.7%), +0.3% | 191.3 (29.4%), +0.6%<br>188.6 (6.6%), +0.1% |
| `awfy/Towers` | 385.1 (8.3%)<br>381.0 (56.2%) | 0.7%<br>0.2% | 384.4 (2.7%), +0.1%<br>381.1 (3.6%), +0.5% | 387.5 (3.6%), -0.1%<br>381.1 (1.0%), +0.3% | 383.6 (4.9%), -0.2%<br>381.4 (38.9%), +0.5% |
| `awfy/List` | 498.7 (48.8%)<br>493.4 (3.4%) | 0.4%<br>0.3% | 497.9 (23.3%), -0.3%<br>490.7 (3.1%), +1.2% | 493.1 (44.3%), +0.3%<br>493.7 (10.2%), +0.1% | 494.9 (16.5%), +0.7%<br>491.7 (7.4%), -0.1% |
| `awfy/Bounce` | 432.3 (11.0%)<br>418.4 (2.4%) | 0.9%<br>0.2% | 430.7 (4.3%), -0.2%<br>418.9 (5.2%), +0.5% | 413.2 (20.9%), -5.2%<br>397.9 (3.2%), -4.9% | 411.5 (66.5%), -5.0%<br>397.1 (3.0%), -5.5% |
| `awfy/Mandelbrot` | 972.3 (9.2%)<br>971.1 (10.0%) | 0.1%<br>0.4% | fails its check<br>fails its check | fails its check<br>fails its check | fails its check<br>fails its check |
| `awfy/Storage` | 1864.7 (11.1%)<br>1913.1 (26.1%) | 0.1%<br>1.2% | 1863.2 (3.7%), -0.2%<br>1895.5 (5.6%), +0.4% | 1878.9 (5.5%), +0.3%<br>1866.3 (46.8%), +0.2% | 1867.9 (9.2%), -0.3%<br>1906.8 (8.0%), 0.0% |

**The regressions, by name:**

- **nbody under F, both samples and both levels.** At the baseline `nsz` causes
  it: timed alone in two more samples of 12 rounds, R with `nsz` is 3.6% and
  4.2% slower and F 4.8% and 4.2%, while R, and R with `arcp` and `afn`, stay
  within the copy's 1.2%. The flag was not isolated at `x86-64-v3`. Under cachegrind the baseline
  build runs the same instructions under R, and under R
  with `arcp` and `afn`, as it does strictly (93.9M at 200,000 steps), and 90.5M once `nsz`
  is added. So it runs 3.6% fewer instructions in more time. At the
  baseline it is not placement: with 16 to 2064 bytes of padding ahead of the code, F is 4% to 5%
  slower at all six addresses. The likely mechanism is a longer dependency
  chain. The unrolled loop falls from 467 to 450 instructions, its stack loads
  rise from 11 to 21, and `llvm-mca` gives its Ice Lake model 27% more cycles
  while the block's throughput improves. The model overstates the size, and it
  orders the two the other way if it may assume no aliasing, so it supports the
  chain and does not prove it. At `x86-64-v3`, F runs 25% fewer instructions than
  strict (5.16G against 6.88G) and 10% more data references (3.34G against
  3.04G).
- **Mandelbrot has no time under F.** At the baseline `arcp`, which
  lets a division become a multiply by the reciprocal, fails its check alone. At
  `x86-64-v3` `contract`, which lets a multiply and an add fuse, does.
- **Four more cells are past the band in both samples, and no flag explains
  them.** They are `math/atan2` under F at the baseline (1.3% and 2.6%),
  `math/hypot` at `x86-64-v3` under R (2.6% and 1.7%) and F (2.6% and 3.9%), and
  Queens at `x86-64-v3` under R (0.4% and 0.8%). The `math` executables hold the
  strict build's instructions at the strict build's addresses under R and F at
  both levels. Queens runs within 14 instructions and 2 mispredictions of strict
  in 13.4M.
- **The rows past it in one sample** are at most 4.0% (Towers at the baseline).
  The Are We Fast Yet ones run within 60 instructions of strict in 13M to 40M
  at both levels. At the baseline R leaves that executable as it was, and its
  Towers row is still 3.5% slower in sample 1. That is the machine's movement,
  and one copy understates it.

**The outputs that move.** `--drift` compiles the 1225 programs the differential
harness runs, from `tests/cases` and its own corpus. The rewrite changes the IR
of 149, and each of those prints the same in two strict runs. The counts are the
same at both levels:

| Set | Print something else | Moved away from Node | Already differed from Node | No Node recording |
| --- | ---: | ---: | ---: | ---: |
| R | 2 | 1 | 0 | 1 |
| F | 3 | 1 | 0 | 2 |
| X | 6 | 1 | 1 | 4 |

Built strictly, 20 of the 149 agree with Node, 4 do not, and 125 have no
recording, so "moved away" is a count out of 20. The one program is
`corpus/f64_arith`. Under F, `0.20000000000000004` prints as `0.2`. Under R,
`7.485470860550343` prints as `7.4854708605503415` at the baseline and as
`7.485470860550345` at `x86-64-v3`: one source gives two answers by CPU level,
which is what §9 declines. Under X, `math_round_negzero` prints `Infinity 0 0`
where it printed `Infinity NaN -Infinity`: `Math.round` loses `NaN` and the
negative infinity. Two programs built with `--deterministic`
are set aside, and `ffi_handle_positions` did not compile here and is not counted.

S17's recipe above was written for a build that S16 would change. It will not,
so its float rows hold for every build.

The commands, two samples of each timing:

```sh
npm run build
node bench/fast-math.mjs --suite --pin 2   # every table above
node bench/fast-math.mjs --drift           # the outputs that move
```

The side measurements on nbody and the suite's rows were made by hand:

- **One flag at a time.** Build `bench/nbody.ts` with `--number-mode f64
  --allow-panics --profile speed --link <program>` and `CC` set to a script that passes each
  `.ll` through `withFastMath(text, flags)`, which `bench/fast-math.mjs`
  exports, before it calls clang. The timings use the program as it is.
- **Instructions.** The same build with `N` at 200,000, under `valgrind
  --tool=cachegrind --cache-sim=yes --branch-sim=yes`. For a suite row, run it
  over the executables the bench leaves in `build/bench/fast-math/`.
- **Placement.** The script also links an object ahead of the program whose
  `.text.pad` section is `.skip <bytes>,0xcc`, with `N` at 2,000,000.
- **The chain.** Cut the loop with the ten `sqrtsd` out of `objdump -d
  --no-show-raw-insn`, and run `llvm-mca -mcpu=icelake-server -iterations=200`
  on it with `-noalias=true` and with `-noalias=false`.

#### S20: one 256-bit vector against a pair of 128-bit ones, the bar missed

Q4 (§8) fixed `nish:simd` at 128 bits. S20 measures what that costs, in C's
portable vectors and with no compiler change. The bar, set before the run, has
two halves:

- at `x86-64-v3`, one 256-bit vector is at least 1.5x faster than the same
  kernel written with two 128-bit vectors, at the minimum, on a numeric kernel
  or the byte scan, in both of two samples;
- at the default target, the 256-bit form is no slower than the pair, beyond
  the noise band.

**The kernels.** Each has two forms in
[`bench/simd-s3a/`](../bench/simd-s3a/) that do the same work per step and
differ only in the width of the vector.

- **mat-vec** is S3a's. The pair is its form 1, two `f64x2` accumulators
  (`mat-vec-vector.c`), and the wide form is one `f64x4`.
- **depth** is S3a's scan over the same two documents, in blocks of 32 bytes.
  The pair classifies a block as two 16-byte vectors and the wide form as one
  of 32. Both walk the same hit mask.
- **mandelbrot** is `bench/blood/mandelbrot.ts`'s bitmap at N = 4000, eight
  pixels at a time: four `f64x2` against two `f64x4`, which is two pairs.
  Both forms run all eight lanes until the last escapes.

Both forms are built with `clang -O3 -ffp-contract=off -fno-vectorize
-fno-slp-vectorize`, with and without `-march=x86-64-v3`. The
auto-vectorisers are off because they can join a pair into `ymm` registers,
which would time one width twice. The script checks that too: it refuses a run
in which the pair computes in `ymm`, or in which the wide form at `x86-64-v3`
does not. S3a's checks also hold: every form of a row prints one checksum, and
no form uses a target intrinsic.

**The runs.** Two samples of `node bench/simd-s3a.mjs --width --self --runs
12`: 12 rotating rounds of six columns after one warm-up, at `b29ba072d` plus
this stage's files in `bench/`. The machine was a cloud VM on an Intel Xeon
Processor @ 2.30GHz (x64, 4 vCPUs, AVX2 present) with Ubuntu clang 18.1.3.
Times are in ms and each cell is min / median. The ratios are computed from
the printed times. Above 1, the 256-bit form is faster. The band is the same
ratio for the pair over a byte-identical copy of itself.

| sample 1 | target | 128-bit pair | its copy | 256-bit | **256-bit over the pair** | the band |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| mat-vec | default | 286.6 / 287.8 | 286.8 / 287.4 | 287.3 / 288.2 | **0.998x / 0.999x** | 1.001x / 0.999x |
| mat-vec | x86-64-v3 | 254.0 / 254.6 | 253.9 / 254.5 | 211.7 / 212.4 | **1.200x / 1.199x** | 1.000x / 1.000x |
| depth s0 | default | 200.2 / 205.1 | 202.6 / 204.3 | 198.7 / 201.7 | **1.008x / 1.017x** | 1.012x / 0.996x |
| depth s0 | x86-64-v3 | 207.0 / 208.8 | 207.8 / 209.0 | 180.3 / 182.4 | **1.148x / 1.145x** | 1.004x / 1.001x |
| depth log | default | 69.1 / 70.1 | 69.3 / 70.0 | 67.5 / 68.3 | **1.024x / 1.026x** | 1.003x / 0.999x |
| depth log | x86-64-v3 | 69.1 / 69.9 | 69.1 / 69.8 | 62.2 / 64.2 | **1.111x / 1.089x** | 1.000x / 0.999x |
| mandelbrot | default | 218.2 / 219.4 | 217.9 / 218.3 | 220.7 / 222.1 | **0.989x / 0.988x** | 0.999x / 0.995x |
| mandelbrot | x86-64-v3 | 222.0 / 222.8 | 222.1 / 222.9 | 142.1 / 143.6 | **1.562x / 1.552x** | 1.000x / 1.000x |

| sample 2 | target | 128-bit pair | its copy | 256-bit | **256-bit over the pair** | the band |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| mat-vec | default | 287.3 / 291.7 | 288.0 / 292.5 | 289.5 / 292.1 | **0.992x / 0.999x** | 1.002x / 1.003x |
| mat-vec | x86-64-v3 | 254.7 / 256.9 | 255.2 / 271.2 | 212.6 / 215.0 | **1.198x / 1.195x** | 1.002x / 1.056x |
| depth s0 | default | 204.2 / 206.3 | 203.1 / 206.1 | 198.4 / 204.6 | **1.029x / 1.008x** | 0.995x / 0.999x |
| depth s0 | x86-64-v3 | 207.7 / 211.1 | 207.2 / 210.8 | 179.1 / 183.2 | **1.160x / 1.152x** | 0.998x / 0.999x |
| depth log | default | 69.3 / 70.3 | 69.8 / 71.2 | 66.8 / 69.9 | **1.037x / 1.006x** | 1.007x / 1.013x |
| depth log | x86-64-v3 | 69.9 / 72.6 | 69.4 / 71.3 | 62.4 / 64.9 | **1.120x / 1.119x** | 0.993x / 0.982x |
| mandelbrot | default | 217.6 / 218.6 | 218.5 / 219.2 | 221.0 / 222.1 | **0.985x / 0.984x** | 1.004x / 1.003x |
| mandelbrot | x86-64-v3 | 221.5 / 226.2 | 221.5 / 222.8 | 141.7 / 142.5 | **1.563x / 1.587x** | 1.000x / 0.985x |

**The reading: a miss, on the second half.**

- **At `x86-64-v3`, only mandelbrot reaches 1.5x**, and it does so in both
  samples: 1.562x and 1.563x at the minimum. mat-vec reaches 1.20x. The byte
  scan reaches 1.15x and 1.16x on s0, and 1.11x and 1.12x on log.
- **At the default target, mandelbrot's 256-bit form is slower than its
  pair**: 0.989x and 0.985x at the minimum, 1.2% and 1.6% slower at the median,
  against bands of 0.999x and 1.004x. The gap is small, and it is outside the
  band in both samples. Clang splits each `f64x4` into two `xmm` halves there,
  and then allocates and spills registers differently from the pair.
- **The gap persists at three loop alignments, and its size moves with them.**
  Both forms were rebuilt by hand with `-falign-loops=16`, `32` and `64` added to
  the flags above. The pair and the 256-bit form took 216.3 and 220.1 ms, 217.0
  and 221.6 ms, and 214.0 and 225.9 ms at the minimum (0.983x, 0.979x and
  0.947x). That is one sample of 12 rotating rounds after one warm-up, with no
  copy to give a band, so it does not rule out code layout as the cause.
- mat-vec and the byte scan are within 1% of their pairs or faster at the
  default target.

So the width is worth 1.56x to one numeric kernel on an AVX2 build, and it
costs that kernel between 1% and 2% at the default target. By the bar as written,
256-bit types are not built.

**Not measured.** ARM, because no AArch64 machine was at hand; NEON's vectors
are 128 bits wide, so a 256-bit type would be split there as it is at x86-64's
default target. wasm was not run either: `simd128` has no 256-bit vector. Other
x86-64 machines were not measured. `nish:simd` itself was not, since it has no
256-bit type to time.

---

## 8. Decisions

Q1 to Q4 were accepted on 2026-10-09, each as recommended. Q5 and Q6 came with S6. Q6 was accepted on 2026-10-23 and Q5 on 2026-10-24, each as recommended; Q5's callgrind gate then found the bar out of reach, so S6c is not built. Q7 to Q9 came with §7's measurement of what S2's flag costs, and the owner took them on 2026-10-16, each as recommended; Q9's stage turned out to be built already. Q10 came with S3a's figures, and the owner took it on 2026-10-30. Q11 came with S2's later levels, and the owner took it on 2026-11-12. Q12 is what S16 would have built on, answered on 2026-11-24 before S18 measured it. The reason
beside each is the one the recommendation gave, and it is the reason the
decision stands on: a stage that finds it untrue comes back here before it
builds anything else.

| # | Question | Options | Decided |
| --- | --- | --- | --- |
| Q1 | The SIMD surface | (a) runtime kernels behind `std`; (b) `nish:simd` types; (c) target intrinsics; (d) auto-vectorisation and a CPU flag | **(a) first, (d) beside it, (b) on its bar, (c) declined.** (a) is S1, (d)'s flag is S2 and ships only on its bar, (b) is S3 and waits for S1's result (§7), and (c) is in §9. |
| Q2 | The default target | baseline; a newer level (`x86-64-v2`); `native` | **Baseline.** Wider code is chosen at run time in the runtime, or by an opt-in flag. |
| Q3 | Integer lanes in (b) | wrap, named so; trap, as scalars do | **Wrap, named so.** A trapping lane costs a mask reduction per operation, and wrapping by name keeps the reading class A. |
| Q4 | Vector width in (b) | 128 bits only; 128 and 256; scalable | **128 only.** It is the width every target shares, simd128 included. Wider work is the runtime's job (§3.1). |
| Q5 | S6c's structural index | a bitmask per block kept beside the document; a list of `u32` positions; not built | **Accepted as recommended** (2026-10-24): the design in §7 (*S6c, the structural index: the design*), with one bitmap per 64-byte block, built in 4 KiB chunks into a fixed buffer the tokenizer keeps across documents. The kernel only gives hints, and every error is still the scalar code's. It was to be built only if callgrind showed the bar reachable, and it did not: the ceilings are 1.37x on twitter and 1.22x on citm (*S6c, the callgrind gate*), so it is not built. |
| Q6 | Where S6a's functions live | `nish/text`, beside `indexOfAny`; a new `nish/bytes` for `u8[]` scans | **`nish/bytes`** (2026-10-23), as recommended, because `nish/text` is about `string`s and these functions read `u8[]`. It holds `skipBlank`, `skipDigits`, `skipJsonText`, `skipJsonPlain` and `copyBytes` ([LANGUAGE.md](LANGUAGE.md#byte-runs-skipblank-skipdigits-skipjsontext-skipjsonplain-and-copybytes-in-nishbytes)). |
| Q7 | S2's `--cpu` flag | build it with `x86-64-v3` only; build it with §3.4's levels; defer | **`x86-64-v3` only, for the module and the runtime alike** (2026-10-16). It is the one level that met the bar, and both constant-time checkers already read it cleanly; `native` can never be read, and the SVE levels fail today. Planned in [#650](https://github.com/amritk/nish/pull/650). |
| Q8 | S3, `nish:simd` | S7, then S3a, then decide; build S3 now; decline it now | **S3a, then decide** (2026-10-16). S7 was already built (#561), so scalar Nish reaches the vector loop for a float kernel with checked indexing; the byte half overlaps S6c's classifier; the surface is large and permanent. S3a is planned in [#650](https://github.com/amritk/nish/pull/650). |
| Q9 | S7, the offset-index credit | build it ahead of S2 and S3; leave it to WP15 | **Ahead of both** (2026-10-16), and found built: #561 had landed it on 2026-10-10 (§7, S7). |
| Q10 | S3, `nish:simd`, on S3a's figures | build it with §3.2's surface; decline it into §9 | **Build it** (2026-10-30). Both bar kernels cleared 1.5x in S3a (#658), and the byte half is not reachable by S6c's runtime classifier (§7, S6c). The surface is §3.2 as revised: `u16x8` for `i16x8`, four value-only mask types and the operation table. Built in three stages, the last measuring S3's bar (§7, S3). |
| Q11 | `x86-64-v4` for `--cpu`, which clears S2's bar against the baseline but not against `x86-64-v3` | build it; keep it out | **Keep it out** (2026-11-12). A level must add over the one already shipped, and v4 is 3.6–7.4% slower than `x86-64-v3` on spectral and gains on neither nbody nor vec3 (§7, *S2's later levels*). |
| Q12 | Fast-math as the default ([#2232](https://github.com/amritk/nish/issues/2232)): which flags, and what turns them off | `reassoc contract` (R); `reassoc contract arcp afn nsz` (F); `fast` (X). Off under `--deterministic` only, or under a flag of its own | **F, falling back to R if F adds nothing over R beyond the band, and a new `--strict-float`, implied by `--deterministic` and passed by the differential harness** (2026-11-24). `nnan` and `ninf` are never emitted: they make an operation on NaN or infinity poison, so `x !== x`, `Number.isNaN` and `isFinite` fold to constants, and the bounds prover's guarantees would rest on user floats. **Both lapsed on 2027-01-01**: S18 missed the bar (§7, *S18*), so neither is built and §9's decline stands. |

**Q4, measured in S20: 128 only stands.** One 256-bit vector was timed against
a pair of 128-bit ones, in C, on mat-vec, the byte-depth scan and mandelbrot
(§7, S20). At `x86-64-v3` mandelbrot is 1.56x faster at the minimum in both
samples, above the 1.5x bar. mat-vec is at 1.20x and the byte scan at 1.11x to
1.16x. The bar also asks that the 256-bit form lose nothing at the default
target. There mandelbrot is 1.2% and 1.6% slower at the median, beyond the
noise band in both samples, so the bar is missed and no 256-bit type is built.
ARM and wasm are unmeasured. A later stage that finds the default target's loss
gone, or that asks for the types at `--cpu x86-64-v3` only, has its `x86-64-v3`
figures in S20.

---

## 9. Declined

- **Target intrinsics as a language surface** (§3.3). They are class D, and
  they are tied to one ISA.
- **A wider default target** (§5). It breaks the release binary on older
  machines, and the instruction gate and constant-time checker with it.
- **`-ffast-math` or contraction under any flag.** Its answers change with the
  optimiser, which no TypeScript reading can match. S18 measured it as the
  default (§7): at the baseline spectral is 37% faster and a plain sum 74%, but
  nbody is 5% slower under the set the owner chose, Mandelbrot fails its own check, and one
  of the 20 test programs that agree with Node stops agreeing.
- **A C JSON parser in the runtime.** The kernels in §3.1 are byte primitives
  any scanner can use. A whole parser in C would put `std/json` beside the
  language rather than in it, and help nothing else.
