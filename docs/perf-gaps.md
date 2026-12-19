# Performance gaps: where Nish loses, and why

This page lists every headline, par and JSON row where Nish is slower than
a gate column by more than the row's A-vs-A band, and gives the measured
cause where the evidence shows one. It is the attribution step of the
fastest-benchmarks plan
([#3442](https://github.com/amritk/nish/issues/3442)). The tables come from
the interleaved harness:
- `node bench/run.mjs --interleaved` for the headline and par rows;
- `node bench/json-compare/run.mjs --gate` for JSON.

Each table follows the rules in
[`bench/README.md`](../bench/README.md#the-interleaved-verdict-table).

**Compiler and bench code.** The Nish side was compiled by `main` at
`15fdf477` (the PR that adds this page changes no `src/` or `std/` file). The
timed tables were printed by this page's PR's harness and twins at its branch
commit `89e555e4`. A squash merge drops that commit, and S9's record names the
squash commit that holds the same bench code. The harness has moved since
`89e555e4`: later commits changed `bench/run.mjs`, `bench/par-reading.mjs`,
`bench/json-compare/run.mjs` and `bench/README.md`. They changed how the
gate refuses, reads escalations and judges a row, and added `--judge`. Two
of them change a build. `bench/run.mjs --base` now also builds the par twins
with the base compiler, and no table below was run with `--base`.
`bench/json-compare/run.mjs` now clears `RUSTFLAGS` and
`CARGO_ENCODED_RUSTFLAGS` from the shell before it builds serde_json, so a
flag set there no longer reaches the portable build. Whether the shell that
printed the json tables set either is not recorded. No check pins that the
other timed programs and their build commands are unchanged: this reading
comes from `git diff 89e555e4` on those files. The cachegrind and IR
attribution below was run on the same compiler, with the binaries built as
each section says.

**Machine.** CPU: Intel(R) Xeon(R) Processor @ 2.10GHz (Emerald Rapids,
AVX-512), 4 logical cores, Linux 6.18. Each table below says whether its run
was pinned:
- headline rows ran on CPU 2 (`taskset -c 2`, which the table's CPU line
  records);
- the JSON run's record names no pinned CPU, so it is quoted as unpinned;
- par rows ran unpinned on all 4 cores, with 4 threads per side.

**Toolchains.** C uses clang 18 `-O3`. Rust uses rustc 1.97.0 (LLVM 22),
built `-O3`, and with `-C target-cpu=native` for the "native" columns. Go is
1.24.7.

**What a verdict is.** For each column, the ratio is Nish's median over that
column's median. A ratio past the band is a verdict: *slower* when Nish's
median is higher, *faster* when it is lower; inside the band the row is
*level*. The band is the widest gap between any binary's median and the
median of its byte-identical copy in the same run.

**Cachegrind figures.** Instruction counts are cachegrind `I refs` with
`--cache-sim=no`. A count is for the whole program unless the text gives it
per call. A per-document figure is (I(21 iterations) − I(1 iteration)) / 20,
which removes the setup cost. The bench binaries are stripped, so loops were
read with `objdump -d`.

## Escalation

Without escalation, `node bench/run.mjs --gate` (the headline rows; the par
rows with `--gate --only par`) and `node bench/json-compare/run.mjs --gate`
fail a row that is slower than any gate column past its band, and a row no
gate column was measured against.
An escalated row is held only to `--base` instead: it fails when it is slower
than the `--base` compiler's build, and fails with "needs --base" when no
`--base` is given. An escalation is one line at the start of a line, read
with the pattern ``/^escalated: `([^`]+)`/``, outside fenced blocks (so the
example below marks nothing):

```text
escalated: `<row>` <why, and the stage that owns it>
```

A name that is no row the gate can time (a single-kernel headline row, a par
kernel with twins, or a `json` case) fails the gate, so a typo cannot hold
nothing.

This stage escalates the five rows whose fix is in no later stage's files,
or whose cause the evidence does not establish. Each line says why; the
row's section has the evidence.

escalated: `sieve` the fix is `boolean[]` element type (`src/types.ts`, which no stage owns, and `src/emit-arrays.ts`), outside S4's files

escalated: `vec3` no cause in the counts; the candidate flag is in `scripts/build.sh`, outside S4's files and in no stage's todo

escalated: `par-nbody` the instruction gap is the bench's class-reference layout; the time gap is not attributed

escalated: `par-histogram` the loss did not reproduce here, and the mutex hypothesis needs a quiet host

escalated: `json serialize, citm_catalog.json` the fix is integer formatting in `std/bytes.ts`, outside S8's files

The other slower rows keep their gate. fib (S2), result (S3), par-compute
and par-histogram-atomic (S6) each name a fix in their stage's files. json
typed (S8) is unattributed: S8's attribution todo splits it first.

## Level and faster rows: no stage work

| Row | Verdict |
| --- | --- |
| nbody | faster than C, Rust, Go; level with Rust native |
| spectral | level with C, Rust and Rust native; faster than Go |
| strbuild | faster than every column |
| par-regions | faster than every column |
| json tokenize (twitter, citm, canada) | gate passes. The gate columns are simdjson full, serde_json (generic and native) and Go; simdjson On-Demand, yyjson and RapidJSON are shown but are not in `GATE_COLUMNS` (`bench/json-compare/rounds.mjs`), so their ratios fail nothing. The losses to them still fall under S7's goal, which is to run at or below simdjson, yyjson, rapidjson, serde_json and Go, or within the band. They are quoted from S7's run (pinned, 18 rounds), in which S7's classifier runs twitter at 0.94x and citm at 0.93x of the `774ac937` tokenizer, and canada level. Against those three non-gate columns: slower than simdjson On-Demand on twitter (1.31x) and than yyjson on all three (1.70x, 1.07x, 1.21x); faster than simdjson On-Demand on citm (0.97x) and canada (0.60x), and than RapidJSON on all three (0.66x, 0.93x, 0.43x) |
| json typed-reuse (citm) | gate passes (Nish against its copy only) |

In every other headline row, Nish is level with or faster than the columns
its section does not name.

The tables behind those verdicts come from the same runs as the sections
below: the headline run (9 rounds, `taskset -c 2`), the par run (33 pooled
samples, unpinned, 4 threads) and the JSON run (unpinned). Each run's setup
is given where its first slower row is described: fib, par-compute and json
typed. The ratios are the harness's own. They are taken from unrounded
medians, so a ratio worked out from the rounded medians shown can differ in
the last digit.

**nbody.** A-vs-A band ±7.7%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 880.0 ms | 13.7% | | |
| C -O3 | 975.1 ms | 11.1% | 0.902 | faster |
| Rust -O3 | 1001.7 ms | 18.4% | 0.878 | faster |
| Rust -O3 native | 937.5 ms | 9.2% | 0.939 | level |
| Go | 1547.5 ms | 18.9% | 0.569 | faster |

**spectral.** A-vs-A band ±3.5%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 451.4 ms | 9.5% | | |
| C -O3 | 450.5 ms | 18.4% | 1.002 | level |
| Rust -O3 | 444.6 ms | 18.0% | 1.015 | level |
| Rust -O3 native | 436.8 ms | 20.7% | 1.033 | level |
| Go | 538.1 ms | 38.4% | 0.839 | faster |

**strbuild.** A-vs-A band ±4.2%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 13.1 ms | 29.5% | | |
| C -O3 | 28.3 ms | 53.2% | 0.462 | faster |
| c-strbuild-naive | 15.7 ms | 48.3% | 0.833 | faster |
| Rust -O3 | 14.1 ms | 51.6% | 0.931 | faster |
| Rust -O3 native | 14.1 ms | 47.5% | 0.926 | faster |
| Go | 22.0 ms | 44.4% | 0.596 | faster |

**par-regions.** A-vs-A band ±3.6%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 65.5 ms | 44.3% | | |
| Rust `thread::scope` | 156.5 ms | 61.1% | 0.419 | faster |
| Rust `thread::scope` native | 131.9 ms | 45.3% | 0.497 | faster |
| Rust Rayon | 108.0 ms | 54.9% | 0.607 | faster |
| Rust Rayon native | 75.7 ms | 58.8% | 0.866 | faster |
| Go | 343.7 ms | 66.1% | 0.191 | faster |

**json tokenize (twitter, citm, canada), after S7.** The three tables below
come from S7's run, not from the unpinned JSON run above. The command was
`taskset -c 2 node bench/json-compare/run.mjs --rounds 5 --gate --base
<base>/build/nish`: 18 interleaved rounds per case, 128 MB of input per run,
on CPU "Intel(R) Xeon(R) Processor @ 2.30GHz". The after side is this PR's squash
commit; the run itself was taken at the branch commit `57a87ce6`, whose
`std/json-tokenizer.ts` that squash commit carries unchanged.

`<base>` is a worktree of `main` at `774ac937`, with that commit's compiler
copied to `build/nish`. The compiler reads `std/` from its own package root,
the parent of its directory, so the base row runs the old
`std/json-tokenizer.ts`. A `--base` compiler kept elsewhere in this checkout
reads the new `std/`, and its row then compares only compilers.

S7 adds a 16-byte `nish:simd` probe at the start of each string body
(`jsonTokSkipPlain`). Strings dominate twitter and citm, so those two move.
canada is almost all numbers, and its number scan is unchanged, so it stays
level.

**json tokenize, twitter.json.** 18 rounds, 213 documents per run. A-vs-A
band ±0.3%.

| Implementation | ns/doc median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 521,870 | 7.8% | 1.00x | - |
| simdjson 4.4.2 On-Demand (not a gate column) | 399,093 | 21.6% | 1.31x | slower |
| yyjson 0.12.0 (not a gate column) | 306,266 | 19.3% | 1.70x | slower |
| RapidJSON Reader, SAX (not a gate column) | 794,707 | 10.7% | 0.66x | faster |
| Nish (byte-identical copy) | 520,323 | 5.7% | 1.00x | the A-vs-A band |
| serde_json 1.0.154 | 785,596 | 6.6% | 0.66x | faster |
| serde_json 1.0.154 native | 797,660 | 5.6% | 0.65x | faster |
| Go encoding/json | 9,435,696 | 10.9% | 0.06x | faster |
| Nish, `std/` at `774ac937` | 553,801 | 6.4% | 0.94x | faster |

**json tokenize, citm_catalog.json.** 18 rounds, 78 documents per run.
A-vs-A band ±0.5%.

| Implementation | ns/doc median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 1,015,579 | 6.1% | 1.00x | - |
| simdjson 4.4.2 On-Demand (not a gate column) | 1,051,151 | 9.3% | 0.97x | faster |
| yyjson 0.12.0 (not a gate column) | 950,737 | 21.2% | 1.07x | slower |
| RapidJSON Reader, SAX (not a gate column) | 1,097,772 | 16.7% | 0.93x | faster |
| Nish (byte-identical copy) | 1,020,414 | 7.2% | 1.00x | the A-vs-A band |
| serde_json 1.0.154 | 1,471,672 | 36.1% | 0.69x | faster |
| serde_json 1.0.154 native | 1,426,265 | 5.0% | 0.71x | faster |
| Go encoding/json | 15,085,582 | 6.8% | 0.07x | faster |
| Nish, `std/` at `774ac937` | 1,089,837 | 7.1% | 0.93x | faster |

**json tokenize, canada.json.** 18 rounds, 60 documents per run. A-vs-A
band ±0.2%.

| Implementation | ns/doc median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 3,134,562 | 6.3% | 1.00x | - |
| simdjson 4.4.2 On-Demand (not a gate column) | 5,249,434 | 8.0% | 0.60x | faster |
| yyjson 0.12.0 (not a gate column) | 2,596,453 | 15.1% | 1.21x | slower |
| RapidJSON Reader, SAX (not a gate column) | 7,247,563 | 5.4% | 0.43x | faster |
| Nish (byte-identical copy) | 3,129,223 | 5.6% | 1.00x | the A-vs-A band |
| serde_json 1.0.154 | 5,068,425 | 5.7% | 0.62x | faster |
| serde_json 1.0.154 native | 4,695,405 | 6.5% | 0.67x | faster |
| Go encoding/json | 48,625,502 | 7.4% | 0.06x | faster |
| Nish, `std/` at `774ac937` | 3,137,517 | 8.6% | 1.00x | level |

**What S7 tried and did not keep.**

The candidates below were each timed against this branch's head `ab1b302d`
with `taskset -c 2 node bench/json-compare/run.mjs --only nish --compiler
<candidate>/build/nish --base <head>/build/nish`, both sides worktrees with
their own compiler in `build/nish`, interleaved, on CPU "Intel(R) Xeon(R)
Processor @ 2.30GHz". Instruction counts are cachegrind's per document:
`(I(15 iterations) - I(5 iterations)) / 10` on `bench/json-compare/main.ts
tokenize`, built `--profile speed`.

- *A 16-lane digit mask before the number scan (candidate B).* The number
  scan already reads eight digits a word at a time: `number()` in
  `std/json-tokenizer.ts` folds them with `jsonTokLoad8`,
  `jsonTokEightDigits` and `jsonTokParseEight`, and `numberF64` converts up
  to 19 digits with the Eisel-Lemire fast path, `jsonTokEiselLemire`. Both
  were there at `774ac937`, so S7 has no SWAR or Eisel-Lemire change to make.
  `std/json-number.ts` is imported only by `std/json-equal.ts`, so it is not
  on the tokenize path. Candidate B classified 16 bytes with `nish:simd`
  (`lt` `0x30` or `ge` `0x3a`), took the run length from the mask, and folded
  one or two eight-digit words without their per-word check. It was slower
  on all three corpora, canada by 1.12x, so it is not kept:

  *tokenize, twitter.json.* 6 rounds, 213 documents per run. A-vs-A band ±0.2%.

  | Implementation | ns/doc median | spread | ratio | verdict |
  | --- | ---: | ---: | ---: | --- |
  | Nish with candidate B | 524,617 | 7.0% | 1.00x | - |
  | Nish (byte-identical copy) | 523,829 | 4.8% | 1.00x | the A-vs-A band |
  | Nish, branch head `ab1b302d` | 520,476 | 5.1% | 1.01x | slower |

  *tokenize, citm_catalog.json.* 6 rounds, 78 documents per run. A-vs-A band ±0.3%.

  | Implementation | ns/doc median | spread | ratio | verdict |
  | --- | ---: | ---: | ---: | --- |
  | Nish with candidate B | 1,066,490 | 7.4% | 1.00x | - |
  | Nish (byte-identical copy) | 1,070,004 | 7.2% | 1.00x | the A-vs-A band |
  | Nish, branch head `ab1b302d` | 1,020,776 | 5.5% | 1.04x | slower |

  *tokenize, canada.json.* 6 rounds, 60 documents per run. A-vs-A band ±0.2%.

  | Implementation | ns/doc median | spread | ratio | verdict |
  | --- | ---: | ---: | ---: | --- |
  | Nish with candidate B | 3,491,379 | 2.7% | 1.00x | - |
  | Nish (byte-identical copy) | 3,498,281 | 3.5% | 1.00x | the A-vs-A band |
  | Nish, branch head `ab1b302d` | 3,119,542 | 5.1% | 1.12x | slower |

- *A whitespace mask in `jsonTokSkipBlank` (candidates A, A2 and A3).*
  `jsonTokSkipBlank` checks two bytes, then hands a longer run to
  `skipBlank` from `nish/bytes`, whose native kernel
  `nish_bytes_skip_blank` (`runtime/runtime-bytes.c`) already steps 16 or
  32 bytes at a time. Candidate A classified the next 16 bytes (space, tab,
  newline, carriage return) with `nish:simd` and answered the first
  non-blank lane, calling the kernel only past a fully blank block. It was
  faster on twitter (0.89x) and slower on citm and canada:

  *tokenize, twitter.json.* 6 rounds, 213 documents per run. A-vs-A band ±0.8%.

  | Implementation | ns/doc median | spread | ratio | verdict |
  | --- | ---: | ---: | ---: | --- |
  | Nish with candidate A | 459,648 | 4.3% | 1.00x | - |
  | Nish (byte-identical copy) | 463,338 | 4.8% | 0.99x | the A-vs-A band |
  | Nish, branch head `ab1b302d` | 517,063 | 5.4% | 0.89x | faster |

  *tokenize, citm_catalog.json.* 6 rounds, 78 documents per run. A-vs-A band ±0.4%.

  | Implementation | ns/doc median | spread | ratio | verdict |
  | --- | ---: | ---: | ---: | --- |
  | Nish with candidate A | 1,005,819 | 5.8% | 1.00x | - |
  | Nish (byte-identical copy) | 1,001,898 | 5.3% | 1.00x | the A-vs-A band |
  | Nish, branch head `ab1b302d` | 993,994 | 5.2% | 1.01x | slower |

  *tokenize, canada.json.* 6 rounds, 60 documents per run. A-vs-A band ±0.6%.

  | Implementation | ns/doc median | spread | ratio | verdict |
  | --- | ---: | ---: | ---: | --- |
  | Nish with candidate A | 3,081,224 | 5.9% | 1.00x | - |
  | Nish (byte-identical copy) | 3,098,690 | 6.5% | 0.99x | the A-vs-A band |
  | Nish, branch head `ab1b302d` | 3,051,924 | 5.9% | 1.01x | slower |

  Candidate A2 first answered a third non-blank byte with no vector load.
  twitter kept its gain (0.91x), but citm, and typed decoding of citm, stayed
  slower past their bands:

  *tokenize, twitter.json.* 12 rounds, 213 documents per run. A-vs-A band ±0.0%.

  | Implementation | ns/doc median | spread | ratio | verdict |
  | --- | ---: | ---: | ---: | --- |
  | Nish with candidate A2 | 462,405 | 4.8% | 1.00x | - |
  | Nish (byte-identical copy) | 462,510 | 5.3% | 1.00x | the A-vs-A band |
  | Nish, branch head `ab1b302d` | 508,084 | 4.1% | 0.91x | faster |

  *tokenize, citm_catalog.json.* 12 rounds, 78 documents per run. A-vs-A band ±0.7%.

  | Implementation | ns/doc median | spread | ratio | verdict |
  | --- | ---: | ---: | ---: | --- |
  | Nish with candidate A2 | 1,032,452 | 5.8% | 1.00x | - |
  | Nish (byte-identical copy) | 1,039,454 | 7.2% | 0.99x | the A-vs-A band |
  | Nish, branch head `ab1b302d` | 1,018,539 | 6.9% | 1.01x | slower |

  *tokenize, canada.json.* 12 rounds, 60 documents per run. A-vs-A band ±0.0%.

  | Implementation | ns/doc median | spread | ratio | verdict |
  | --- | ---: | ---: | ---: | --- |
  | Nish with candidate A2 | 3,094,428 | 4.0% | 1.00x | - |
  | Nish (byte-identical copy) | 3,093,323 | 5.1% | 1.00x | the A-vs-A band |
  | Nish, branch head `ab1b302d` | 3,093,579 | 2.6% | 1.00x | level |

  *typed, citm_catalog.json.* 12 rounds, 78 documents per run. A-vs-A band ±0.5%.

  | Implementation | ns/doc median | spread | ratio | verdict |
  | --- | ---: | ---: | ---: | --- |
  | Nish with candidate A2 | 1,434,547 | 3.0% | 1.00x | - |
  | Nish (byte-identical copy) | 1,441,332 | 4.8% | 1.00x | the A-vs-A band |
  | Nish, branch head `ab1b302d` | 1,404,191 | 4.6% | 1.02x | slower |

  The cause on citm is instructions, not memory: A2 ran 21,956,903 per
  document against the head's 20,967,965 (+4.7%), with the same D1 and LL
  data misses. citm's indentation runs are longer than 16 bytes, so they pay
  the vector block and then the kernel call. On twitter A2 ran 9,957,730
  against 10,134,395 (-1.7%). Candidate A3 kept stepping 16 lanes in Nish
  instead of calling the kernel; cachegrind still put citm at 21,520,018
  (+2.6%), twitter at 10,056,605 (-0.8%) and canada level (117,194,771
  against 117,194,785). A3 was not timed, since its citm count was already a
  rise. None of A, A2 or A3 is kept: citm is a gate corpus. A and A2
  timed slower on it, and A3 ran more instructions on it.
- *A whole-document 64-byte stage 1, as simdjson builds it.* This was not
  attempted. [wp38](wp38-simd.md) S6c designed one for
  `JsonTokenizer`: a bitmap per 64-byte block, built ahead of the token
  loop. Its callgrind gate priced the ceiling at 1.37x on twitter and 1.22x
  on citm, short of that stage's 1.5x bar. S6d found that no set of
  per-value cuts lifted both corpora to 1.5x, so S6c was not built. S7 did
  not re-measure those figures. It took the scalar-side win instead: a
  16-byte probe in the string scan, which needs no index. `src/bounds.ts`
  proves every lane access in it, under the guard `i <= n - 16`.

These losses remain under S7's goal and are not closed: twitter against
simdjson On-Demand (1.31x), and yyjson on all three corpora (1.70x, 1.07x,
1.21x).

**json typed-reuse, citm_catalog.json.** 12 rounds, 78 documents per run.
A-vs-A band ±2.1%.

| Implementation | ns/doc median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish, decoding into the same objects | 1,393,138 | 21.0% | 1.00x | - |
| Nish (byte-identical copy) | 1,364,043 | 35.0% | 1.02x | the A-vs-A band |

## fib: slower than C (1.035) and Rust native (1.072)

`taskset -c 2 node bench/run.mjs --interleaved --rounds 9` (9 rounds, 1
warm-up, rotated order). A-vs-A band ±3.3%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 309.3 ms | 16.7% | | |
| C -O3 | 298.7 ms | 21.6% | 1.035 | slower |
| Rust -O3 | 304.1 ms | 14.7% | 1.017 | level |
| Rust -O3 native | 288.4 ms | 11.1% | 1.072 | slower |
| Go | 494.0 ms | 22.6% | 0.626 | faster |

**Cachegrind.** fib(40) makes 331,160,281 calls.

| side | I refs | per call |
| --- | ---: | ---: |
| Nish | 4,549,101,468 | 13.74 |
| C | 3,643,050,653 | 11.00 |
| Rust | 3,643,194,452 | 11.00 |
| Rust native | 3,643,194,474 | 11.00 |

**Against C: 2.7 more instructions per call.** Nish's `+` is a
checked `i32` add. `src/accumulate.ts` and `src/emit-accumulate.ts` turn the
recursion into a loop with an accumulator. That loop keeps three extra
things that C's `lea; call; lea; add; cmp $3; ja` does not have:
- the overflow check (`add; jo` to the panic);
- the `(last | sum) < 0` "cold" test (`or; test; jns`);
- a branch that leaves the loop for the recursive call on a negative sum.

The count is measured. That these instructions set the 1.035 is a
hypothesis: no build without them was timed.

**Against Rust native: not instructions.** Rust and Rust native run the
same number of instructions, yet native is 5% faster than Rust. Code
placement is the hypothesis for that gap. It rests only on the equal
counts: no run varied placement. The headline run does not separate how
much of Nish's 1.072 is the extra 2.7 instructions and how much is
something else.

**Route.** The panic on overflow is the language's semantics, so the check
stays. The cold test exists only so the loop can panic exactly where the
recursion would. Narrowing it to the sign of the sum, or proving the sum
cannot go negative on that path, is the candidate change. It lands in
`src/emit-accumulate.ts`; the proof beside that emitter says what must hold.
This is not yet measured.

## sieve: slower than C (1.090)

Same run as fib. A-vs-A band ±3.6%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 947.1 ms | 21.1% | | |
| C -O3 | 869.2 ms | 19.0% | 1.090 | slower |
| Rust -O3 | 1117.6 ms | 14.6% | 0.847 | faster |
| Rust -O3 native | 1163.3 ms | 13.6% | 0.814 | faster |
| Go | 1121.5 ms | 10.6% | 0.845 | faster |

**Cachegrind (whole program).**

| side | I refs |
| --- | ---: |
| Nish | 2,939,215,984 |
| C | 2,403,882,047 |
| Rust | 6,943,033,836 |

Nish runs 1.22x C's instructions.

**The instruction gap: the clear and count loops, because `boolean[]`
elements are LLVM `i1`.** `bench/sieve.ts` and `bench/sieve.c` are the same three loops.
They run 20 passes over 10,000,001 bytes. The counts come from cachegrind on
`-g` builds of both programs: Nish 2,939,215,263 instructions in all, C
2,403,881,326. Each loop's figure is the sum of its source lines in
`cg_annotate`.

| Loop (20 passes) | Nish I refs | C I refs |
| --- | ---: | ---: |
| clear (`composite[i] = false`) | 250.0M | 200.0M, all in `memset` |
| mark (`composite[j] = true`) | 1,828.0M | 1,828.0M |
| count (`if (!composite[i])`) | 800.0M | 375.0M |

Valgrind counts `memset` at about one instruction per byte, so C's clear
figure overstates what its native stores cost. C's count loop is SSE2 code
that compares 16 bytes at a time; Nish's tests one byte per iteration.

Two causes, read from the optimisation remarks and from hand-edited copies of
Nish's `.ll` built through the `scripts/build.sh` speed pipeline:
- **`i1` elements.** A `boolean[]` element is LLVM `i1`, so loop-idiom
  recognition forms no `memset`, and the vectoriser's cost model refuses the
  loops ("cost-model indicates vectorization is not beneficial" at
  `bench/sieve.ts` 8:5, 13:9 and 18:3).
- **Index checks.** The bounds-check exits are folded only late, so the
  vectoriser first sees loops whose trip count it cannot compute ("could not
  determine number of loop iterations").

| `.ll` variant | whole-program I refs |
| --- | ---: |
| as compiled | 2,939,215,263 |
| elements as `i8` | 2,631,402,166 |
| index checks removed | 2,738,961,208 |
| `i8` and no index checks | 2,353,961,807 |
| C | 2,403,881,326 |

Only the two changes together go below C. These are instruction counts; no
variant was timed.

**Route, and why the row is escalated.** The element type is chosen in
`src/types.ts` (`llvmType`, `case T_BOOL: return "i1"`) and used by the
array emitter in `src/emit-arrays.ts`. Neither file is in S4's files;
`src/emit-arrays.ts` is S6's, but `src/types.ts` is in no stage's files. The
index-check half belongs to S4's `src/bounds.ts` and `src/ranges.ts`, but
alone it saves 200M of the 535M gap. Proving the indexes in the source
(the length written as a literal) made it worse in the speed build:
3,653M in all, because the mark loop's `composite[j]` line rose from 457M to
1,371M with its index check kept inside the loop. The row is escalated above until a stage owns
the element type.

Rust executes 2.4x Nish's instructions and is still slower, so instruction
count alone does not set this row.

## vec3: slower than C (1.053)

Same run as fib. A-vs-A band ±4.3%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 322.1 ms | 22.4% | | |
| C -O3 | 305.9 ms | 22.3% | 1.053 | slower |
| Rust -O3 | 343.5 ms | 22.2% | 0.938 | faster |
| Rust -O3 native | 354.3 ms | 9.5% | 0.909 | faster |
| Go | 391.6 ms | 19.4% | 0.823 | faster |

**Cachegrind (whole program).**

| side | I refs |
| --- | ---: |
| Nish | 2,450,264,129 |
| C | 2,800,297,587 |
| Rust | 2,300,433,565 |

**No cause in the counts.** Both loops keep their values in registers,
with no divide and one `sqrtsd` each. The figures are from cachegrind with
`--cache-sim=yes` and from `llvm-mca` on each loop's assembly.

| | Nish | C |
| --- | ---: | ---: |
| instructions per iteration | 49 | 56 |
| D refs | 50,067,149 | 50,080,347 |
| D1 misses | 1,721 | 1,997 |
| LLd misses | 1,543 | 1,733 |
| llvm-mca cycles per iteration, Skylake-X | 27.05 | 28.05 |
| llvm-mca cycles per iteration, Ice Lake server | 26.05 | 28.05 |

Nish runs fewer instructions, the same loads and no more misses, and the
static model predicts C as the slower side. The one difference in shape is
that LLVM's SLP vectoriser packs Nish's x and z lanes into `mulpd`/`addpd`,
which puts `unpckhpd`/`shufpd` shuffles into the loop-carried chains. A
relink with SLP off gave the same program output (its printed result),
2,650,291,375 instructions against the 2,450,264,129 of Nish's row above,
and 24.05 predicted cycles per iteration on both models. That is a hypothesis:
no build was timed against it.

The gap is 1.0 point past the band with a 22% spread on both sides. The flag
that would test the hypothesis is in `scripts/build.sh` (the speed profile's
clang flags), outside S4's files. S3 owns that file for result's tuning, but
the flag would change every program's build and no stage's todo covers it.
The row is escalated for a timed run on a quiet host against
`-fno-slp-vectorize`.

## result: slower than Rust native (2.670)

Same run as fib. A-vs-A band ±4.1%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 277.8 ms | 9.3% | | |
| C -O3 | 502.4 ms | 20.5% | 0.553 | faster |
| Rust -O3 | 277.1 ms | 11.8% | 1.003 | level |
| Rust -O3 native | 104.1 ms | 20.1% | 2.670 | slower |
| Go | 655.8 ms | 24.0% | 0.424 | faster |

**Cachegrind.** The loop runs 200,000,000 iterations.

| side | I refs | per iteration |
| --- | ---: | ---: |
| Nish | 1,700,260,421 | 8.50 |
| Rust | 1,700,431,311 | 8.50 |
| Rust native | 1,480,431,335 | 7.40 |
| C | 2,400,287,528 | 12.0 |

**Cause, as a hypothesis: a `cmov` on the loop-carried chain.** Nish and
generic Rust run the same 8.5 instructions per iteration and take the same
time. Neither of Nish's emitters writes a select: `emitDiscriminantTest`
(`src/emit-result.ts`) writes the tag test and the `if` emitter writes a
`br`. SimplifyCFG folds that diamond into a select, and `llc` lowers it to a
`cmovne` on the accumulator. The loop is unrolled x2, with one half on a
`cmov` and the other on a branch. The `Err` side is taken on all but one
iteration in a million.

```asm
test $0x1,%cl
mov  $0xffff,%edi
cmovne %edi,%edx
```

rustc's native build starts from IR that still holds the selects. Its
backend turns them into branches, unrolled x5, and its loop runs 7.40
instructions per iteration.

Each variant below is Nish's `.ll` with one change, built through the
`scripts/build.sh` speed pipeline and counted with cachegrind at 1M and 3M
iterations (instructions per iteration are the difference over 2M):

| Variant | per iteration | `cmov` in the loop |
| --- | ---: | --- |
| as compiled | 8.5 | yes |
| `llvm.expect.i1(isErr, false)` on the tag test | 8.0 | no |
| `llvm.expect.i1(isErr, true)` on the tag test | 7.0 | no |
| `!prof` 1:1 on the folded branch | 8.5 | yes |
| `!prof` 1:1, 1:2000, 2000:1 on `half`'s branch | 8.5, 12.0, 11.0 | yes, or more code |
| `!unpredictable` on `half`'s branch | 8.5 | yes |
| both branches weighted, rare or hot | 13.0, 12.0 | no |
| `llc -x86-cmov-converter-force-all=true` | 7.5 | no, and it removes all six `cmov`s in the binary, the runtime's included |
| `llc -x86-cmov-converter=false` | 9.0 | yes |
| `--cpu x86-64-v3` | 6.5 | no, unrolled x4 like Rust native |

No variant was timed, so that the `cmov`'s latency on the chain sets the
time is a hypothesis.

**Route (S3).** Emit `llvm.expect.i1` on the discriminant test in
`emitDiscriminantTest` (`src/emit-result.ts`), and confirm it with an
interleaved timed run. The `x86-64-v3` result is the alternative, a target
choice in `scripts/build.sh`. `-x86-cmov-converter-force-all` is an internal
LLVM option and changes every `cmov` in the binary, so it is not a route.

## par-compute: slower than Rayon (1.043) and Rayon native (1.046)

`node bench/run.mjs --interleaved --only par`: 3 runs of 11 rounds each
(the run log shows each run as 1 warm-up plus 11 rounds), pooled, so 33
samples per side; the table's own header line names the headline
`--rounds`, 7, which the par twins do not use. Unpinned, 4 cores,
`NISH_NUM_THREADS`, `RAYON_NUM_THREADS`, `GOMAXPROCS` and `PAR_THREADS` all set to 4. A-vs-A band
±3.7%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 222.7 ms | 30.7% | | |
| Rust `thread::scope` | 221.3 ms | 38.4% | 1.006 | level |
| Rust `thread::scope` native | 222.8 ms | 32.6% | 1.000 | level |
| Rust Rayon | 213.6 ms | 30.9% | 1.043 | slower |
| Rust Rayon native | 213.0 ms | 36.4% | 1.046 | slower |
| Go | 220.8 ms | 28.4% | 1.009 | level |

**Cachegrind (whole program, `par`).**

| side | I refs |
| --- | ---: |
| Nish | 929,601,766 |
| Rust scope | 896,220,142 |
| Rayon | 896,238,551 |

Nish runs 1.037x Rayon's instructions.

**Cause: an allocation Rayon does not make.** Per function, from
cachegrind:

| self I refs | Nish | Rayon |
| --- | ---: | ---: |
| the kernel | 887.10M | 887.10M |
| `memset` | 33,554,593 | 0 |
| program | 929.65M | 896.33M |

The kernels are the same count. The difference is the zero-fill of
`new Array<f64>(n)` (`bench/par-compute.ts`), which the array emitter
writes as a `memset` (`src/emit-arrays.ts`, the `NodeKind.New` branch).
Rust's twin gets its zeroed buffer from `calloc`. Timed with an
`LD_PRELOAD` shim over five runs, the fill takes 12.7 to 14.6 ms, on the main
thread before the tasks start. Page faults are equal on both sides.

**Route (S6).** `src/emit-arrays.ts` drops the fill when every element is
written before any read. If proving that needs analysis outside S6's files,
or a change to the runtime allocator, the row is escalated then.

## par-nbody: slower than Rayon (1.076) and Rayon native (1.115)

Same par run. A-vs-A band ±1.8%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 56.8 ms | 30.0% | | |
| Rust `thread::scope` | 56.0 ms | 57.8% | 1.014 | level |
| Rust `thread::scope` native | 56.8 ms | 64.4% | 1.000 | level |
| Rust Rayon | 52.8 ms | 35.6% | 1.076 | slower |
| Rust Rayon native | 51.0 ms | 42.4% | 1.115 | slower |
| Go | 117.4 ms | 18.0% | 0.484 | faster |

The 1.115 is the harness's ratio of unrounded medians; the rounded medians
shown give 56.8 / 51.0 = 1.114.

**Cachegrind (whole program, `par`).**

| side | I refs |
| --- | ---: |
| Nish | 1,183,164,181 |
| Rust scope | 1,132,393,988 |
| Rayon | 1,131,874,075 |

Nish runs 1.045x Rayon's instructions.

**Instructions: the bench's data layout.** The kernel's self count is
1,158,976,176 for Nish and 1,108,747,444 for Rayon. The difference, 50,228,732, is
about one instruction per pair step (49,152 steps × 1,024 is 50,331,648):
the
`mov r10,[r8+r9*8]` that loads each `Body` reference: Nish's port keeps the
bodies as class references, so its loop body is 23 instructions to Rayon's
22. That is the bench's port, which `bench/run.mjs` discloses, not code a
compiler stage would change.

**Time: not attributed.** Scope and Rayon run the same instructions, yet
Rayon is faster, and Nish is level with scope. There are two suspects,
neither measured here. One is scheduling. The other is the one
`bench/README.md` names: the cost of each claim since
[#731](https://github.com/amritk/nish/pull/731), which cuts a divided
region into up to eight pieces per thread. Scheduler statistics showed a contended host during the run:
Rayon's workers had 886 to 979 involuntary context switches against Nish's
33 to 50. Settling it needs `perf sched` on a quiet host, so the row is
held to `--base`. If a cause is shown, the route is S5's `runtime/runtime-parallel.c`.

## par-histogram: slower than every Rust column (1.12 to 1.17) and Go (1.822)

Same par run. A-vs-A band ±5.0%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 523.7 ms | 99.3% | | |
| Rust `thread::scope` | 466.8 ms | 57.7% | 1.122 | slower |
| Rust `thread::scope` native | 446.5 ms | 53.5% | 1.173 | slower |
| Rust Rayon | 453.9 ms | 39.1% | 1.154 | slower |
| Rust Rayon native | 448.5 ms | 43.1% | 1.167 | slower |
| Go | 287.4 ms | 43.3% | 1.822 | slower |

**Cachegrind (whole program, `par`).**

| side | I refs |
| --- | ---: |
| Nish | 118,740,087 |
| Rust scope | 116,245,906 |
| Rayon | 115,814,798 |
| Go | 112,578,751 |

**Not instructions.** Nish runs 118.7M instructions, 2.1% above Rust scope
(116.2M), 2.5% above Rayon (115.8M) and 5.5% above Go (112.6M), while its
time ratios are 1.12x to 1.82x. Divided over the 3.2M lock operations
(16 rounds × 4 tasks × 50,000 values), the whole program is 37.1
instructions per operation for Nish and 35.2 to 36.3 for the others. That
is the whole program, setup and pool included: no profile here splits out
the lock path.

**The mutex.** Nish's mutex (`nish_mutex_wait`,
`runtime/runtime-parallel.c`) spins 64 loads and then calls `sched_yield`.
It never parks on a futex. `strace -c -f` counts:

| side | `futex` | `sched_yield` |
| --- | ---: | ---: |
| Nish | 244 (the pool's waits) | 557 |
| Rust scope | 3,135 | 0 |
| Rayon | 3,651 | 793 |
| Go | 554 | 19, and 655 `nanosleep` |

**The loss did not reproduce.** Run here outside the harness, Nish won
every run: unpinned 120 to 134 ms against Rust's 210 to 255 ms, and on
`taskset -c 3` 25 ms against 50 to 56 ms. The hypothesis is that
spin-then-yield waiters burn CPU when the lock holder is preempted on a busy
host. The fix would be S5's or S6's (park on a futex after N yields), but a
fix for a loss that does not reproduce cannot be measured, so the row is
held to `--base` until a quiet-host run.

## par-histogram-atomic: slower than every column (1.11 to 1.67)

Same par run. A-vs-A band ±7.5%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 194.1 ms | 68.0% | | |
| Rust `thread::scope` | 121.4 ms | 50.2% | 1.599 | slower |
| Rust `thread::scope` native | 116.3 ms | 45.1% | 1.669 | slower |
| Rust Rayon | 127.2 ms | 69.6% | 1.526 | slower |
| Rust Rayon native | 123.0 ms | 55.4% | 1.578 | slower |
| Go | 174.2 ms | 48.9% | 1.114 | slower |

**Cachegrind (whole program, `par`).**

| side | I refs |
| --- | ---: |
| Nish | 86,740,322 |
| Rust scope | 50,644,281 |
| Rayon | 50,218,076 |
| Go | 74,167,604 |

Nish runs 1.73x Rayon's instructions.

`bench/README.md` records this row as level with Rust, 0.93x to 1.06x on
the minimum and 1.00x to 1.04x on the median, from earlier sessions' runs.
This run puts it 1.53x to 1.67x behind, unpinned, with spreads of 45% to
70%. The two records disagree on the time, and this page does not settle
which one a quiet host would repeat. The instruction gap below does not
depend on the host. S6's timed run settles the time.

**The instruction gap: every `add` reloads the array and checks its index.**

| | Nish | Rust |
| --- | ---: | ---: |
| kernel self I refs | 86,401,466 | 49.6M |
| per add | 27.0 | 15.5 |

There are 3,200,000 adds: 16 rounds × 4 tasks × 50,000. (27.0 − 15.5) ×
3.2M is 36.8M, which matches the 36.5M whole-program difference from Rayon.
Rust's loop increments its bin with one `lock incl`. Around the same
`lock incl`, Nish's adds two `jo` overflow tests and reloads, on every add,
`Job.bins`, the array (`src/emit-parallel.ts`, `loadField`), its length
(`src/emit-arrays.ts`, `baseLength`), the data pointer (`elementPointer`)
and `j.count`, and runs an index check. The chain is `emitAtomicBody`
(`src/emit-parallel.ts`) → `checkedFieldElement` (`src/emit-arrays.ts`) →
`emitRangeCheck`, which is unconditional: it never consults the prover's
proven-index set. The seq_cst `atomicrmw` stops LLVM from hoisting the
loads. The bins share no cache line with other data: the array is 64-byte
aligned.

That these instructions explain the time gap is a hypothesis; the count
difference is measured.

**Route (S6).** Let `src/bounds.ts` prove `v & 15 < 16` against
`new AtomicI32Array(16)` and emit a body that skips `emitRangeCheck` for a
proven index (routed through `src/parallel.ts`), and mark the reloaded
loads `!invariant.load` so they can leave the loop.

## json typed, citm_catalog.json: slower than simdjson full (2.47x)

`node bench/json-compare/run.mjs --rounds 9 --mb 128 --gate`, unpinned. 14 rounds, 78
documents per run. A-vs-A band ±1.5%.

| Implementation | ns/doc median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 1,646,054 | 53.9% | 1.00x | - |
| simdjson 4.4.2 partial scan (not a gate column) | 670,530 | 41.8% | 2.45x | slower |
| simdjson 4.4.2 full | 665,611 | 24.6% | 2.47x | slower |
| Nish (byte-identical copy) | 1,671,145 | 22.2% | 0.98x | the A-vs-A band |
| serde_json 1.0.154 | 1,909,776 | 23.8% | 0.86x | faster |
| serde_json 1.0.154 native | 1,980,368 | 29.1% | 0.83x | faster |
| Go encoding/json | 12,885,795 | 25.7% | 0.13x | faster |

**Cachegrind, per document.**

| side | I refs per document |
| --- | ---: |
| Nish | 24,169,541 |
| simdjson full | 9,482,861 |

Instructions are 2.55x simdjson's, close to the time ratio of 2.47x.

**Cause: not attributed.** The instruction count is the measured symptom.
Which code holds the 24M per document has not been split out, because the
binary is stripped. The split could put it in the tokenizer or in the
decoder. One fact points away from the tokenizer: the tokenize citm row
above passes the gate. Its gate columns are serde_json (0.79x) and
serde_json native (0.77x); that table has no simdjson full row, and its
1.07x against simdjson On-Demand is not a gate column. If so, the extra cost is in the decoder built on it:
`JsonDecoder` (`std/json-typed.ts`) and the code `src/emit-json.ts` and
`src/json-typed.ts` emit for each field. Nish already beats serde_json on
this row.

**Route (S8).** S8's attribution todo profiles this row on a `-g` build,
split per function, against the same-work columns. Its candidates are key
matching, allocation per object and number conversion, in
`src/emit-json.ts`, `src/json-typed.ts` or `std/json-typed.ts`. If the split
shows the tokenizer holds the cost (for example, the byte-at-a-time scan
that simdjson's 64-byte SIMD stage 1 replaces), the change is S7's, in
`std/json-tokenizer.ts`. Until the split, no fix is named.

S8's attribution sits in its `fb-s8-typed` todo, which runs only once WP61
(#1869) and WP62 S1 (#1915) have merged or released the files it changes.
Until then S8 ships serialize alone, and this row can stay unattributed in
this run. A split that lands after S7 has merged and puts the cost in the
tokenizer goes to a follow-up issue under #3442, which the run's lead files
and owns.

## json serialize, citm_catalog.json: slower than serde_json (1.28x) and serde_json native (1.05x)

Same JSON run. 12 rounds, 297 documents per run. A-vs-A band ±0.5%.

| Implementation | ns/doc median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 390,471 | 32.3% | 1.00x | - |
| simdjson 4.4.2 builder (not a gate column) | 169,367 | 34.3% | 2.31x | slower |
| Nish (byte-identical copy) | 388,468 | 61.0% | 1.01x | the A-vs-A band |
| serde_json 1.0.154 | 305,788 | 48.0% | 1.28x | slower |
| serde_json 1.0.154 native | 370,681 | 32.9% | 1.05x | slower |
| Go encoding/json | 765,329 | 29.0% | 0.51x | faster |

**Cachegrind, per document.** Counted per function on a `-g` build, whose
code is byte-identical to the build without `-g`. These figures are from
the branch's bench code; the timed run's count, 9,476,968, came from an
earlier commit of it.

| I refs per document | Nish | serde_json | difference |
| --- | ---: | ---: | ---: |
| whole serialize | 9,428,533 | 8,061,633 | +1,366,900 |
| the output checksum the bench adds | 2,602,548 | 2,602,307 | +241 |
| the writer | 6,825,985 | 5,459,326 | +1,366,659 (1.25x) |

serde_json native was not counted: its AVX-512 code stops valgrind with an
illegal instruction. The native build is slower than the generic one in the
timed run, so the generic one is the one this row loses to more.

**Where the writer's instructions go.**

| work | Nish | serde_json |
| --- | --- | --- |
| 13,042 integers | `JsonWriter.i64` 2,143,428, about 164 each, 1.78M of it in `std/bytes.ts` | `itoa` 753,276, about 58 each, plus about 180k in `memcpy` |
| keys and strings | about 2.92M (`keyQuoted` 2,744,279) | about 3.22M (`serialize_str` 2,805,768, plus `memcpy`) |
| structure | about 1.76M (`runSerialize` 1,588,032, `jsonWriterOpen` 171,563) | 1,304,498 (`main` self) |

So the gap is integers +1.21M, structure +0.455M and strings −0.30M.

**The instruction gap: integer formatting.** 12,799 of the integers take the `i32` path
and 243 the `u64` one. `putDecimalI32`, `bytesPutDigits32` and
`bytesDigitCount32` (`std/bytes.ts`) count the digits, check the span, and
then write two digits per iteration, testing `k >= 2 && k <= dst.length`
each time. `itoa` writes four digits per iteration with no checks. The
writer's state tracking in `std/json.ts` (`jsonWriterValueDue` and its bit
stacks) adds about 28 instructions per integer.

**Route.** Both files are outside S8's files: `src/emit-json.ts` could
only route the calls elsewhere. The row is escalated above until a stage
owns `std/bytes.ts`.
