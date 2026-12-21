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
commit `89e555e4`. A squash merge drops that commit; S9's record re-times the
headline rows at `main` `28151d57` instead (see "S9's record" below). The harness has moved since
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

**S9's record.** The "Now" paragraphs of fib, sieve and result, vec3's
"At `main` `28151d57`" paragraph (its "Now" is #3490's run), and
the headline table in `docs/BENCHMARKS.md`, come from one run at `main`
`28151d57`: both the compiler and the bench code are that commit's (S9's
branch changes only docs). That run was pinned to CPU 3 (`taskset -c 3`),
5 rounds after one warm-up, with `--base` set to a copy of the same
compiler. The tables under "Before" headings are the attribution stage's.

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

The attribution stage escalated four rows whose fix was in no later
stage's files, or whose cause the evidence did not establish. S9, the
record, adds result, whose stage merged and left a residual gap. Each line
says why; the row's section has the evidence and its cachegrind figure on
both sides. vec3's escalation is gone: #3490 closed it (its section has the
run).

escalated: `par-histogram` the loss did not reproduce here, and the mutex hypothesis needs a quiet host

escalated: `json serialize, citm_catalog.json` the fix is integer formatting in `std/bytes.ts`, outside S8's files

escalated: `result` 1.137 × Rust native after S3's hint ([#3464](https://github.com/amritk/nish/pull/3464)); closing it needs a `cmov` conversion that reaches one loop, or profile data, because the whole-module tune that does it slows nbody and the `speed-flags` check pins the speed profile untuned

The other rows that were slower when this page was written:
- **fib** is closed. S2's loop rotation
  ([#3458](https://github.com/amritk/nish/pull/3458)) runs it 5% faster
  than C and Rust native with the overflow check kept; its section has the
  run.
- **par-compute and par-histogram-atomic** (S6) and **json typed** (S8)
  keep their gate. Their stages were not built in this run of the plan, so
  each goes to a follow-up issue with its section below as the evidence.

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

S9's headline run at `main` `28151d57` (5 interleaved rounds, `taskset -c 3`,
[table](BENCHMARKS.md#interleaved-headline-run-main-28151d57)) gives the same
verdicts for nbody, spectral and strbuild. nbody: faster than C (0.949), Rust
(0.921) and Go (0.587), level with Rust native (1.000, band ±0.9%).
spectral: level with C, Rust and Rust native, faster than Go (0.836, band
±0.3%). strbuild: faster than every column (band ±4.2%).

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

## fib: 5% faster than C and Rust native, overflow check kept

**Now.** Closed by [#3458](https://github.com/amritk/nish/pull/3458). S9's
headline run at `main` `28151d57`, 5 interleaved rounds after one warm-up,
`taskset -c 3`, A-vs-A band ±0.5%: Nish 245.8 ms (spread 0.6%) against C
258.9 ms (0.949), Rust 260.3 ms (0.944), Rust native 259.5 ms (0.947) and Go
422.8 ms (0.581), faster than every column
([table](BENCHMARKS.md#interleaved-headline-run-main-28151d57)). The PR's own
gate run follows.

`node bench/run.mjs --interleaved --only fib --rounds 7 --base build/base-nish
--gate`, pinned with `taskset -c 2` on an "Intel(R) Xeon(R) Processor @
2.10GHz" (4 logical cores). 7 rounds after 1 warm-up, rotated order. The Nish
side is the compiler built at 63ee1008, the PR's last commit to touch the
emitter; the PR's squash commit lands the same `src/`, and is the commit this
table names. `--base` is `main` at 774ac937. A-vs-A band ±0.2%. The gate
passes (exit 0).

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 245.3 ms | 0.6% | | |
| C -O3 | 258.3 ms | 1.8% | 0.950 | faster |
| Rust -O3 | 258.6 ms | 0.9% | 0.949 | faster |
| Rust -O3 native | 258.6 ms | 0.6% | 0.949 | faster |
| Go | 422.3 ms | 4.5% | 0.581 | faster |
| Nish at 774ac937 (`--base`) | 275.2 ms | 3.2% | 0.892 | faster |

Rust's build has no overflow check (`rustc -C opt-level=3` without
`-C debug-assertions`, as in a release profile), and C's `int` add has none
either; Nish's `+` panics on overflow, and that check is kept. The sections
below are how the row got here: the unrotated loop first, then the rotation.

### Before the rotation

The same gate at b52da925, the loop tested at its head. A-vs-A band ±0.3%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 260.3 ms | 0.9% | | |
| C -O3 | 258.5 ms | 0.9% | 1.007 | slower |
| Rust -O3 | 258.6 ms | 0.9% | 1.007 | slower |
| Rust -O3 native | 259.0 ms | 1.4% | 1.005 | slower |
| Go | 421.7 ms | 0.7% | 0.617 | faster |
| Nish at 774ac937 (`--base`) | 275.3 ms | 1.4% | 0.946 | faster |

That gate failed: Nish was 1.3 to 1.8 ms slower than C and Rust, past the
±0.3% band.

**Cachegrind.** fib(40) makes 331,160,281 calls.

| side | I refs | per call | branches per call |
| --- | ---: | ---: | ---: |
| Nish | 3,808,604,572 | 11.50 | 2.00 |
| Nish at 774ac937 | 4,549,101,468 | 13.74 | 1.81 |
| C | 3,643,050,667 | 11.00 | 1.00 |
| Rust | 3,643,194,452 | 11.00 | |
| Rust native | 3,643,194,460 | 11.00 | |

**What the 0.50 instructions and the one branch are.** Only the
`X + fib(n - 2)` step is the accumulator loop: `fib(n - 1)` stays a call. The
loop carries the sum's headroom below `i32` MAX and takes each step's
`llvm.usub.with.overflow` borrow (`sub; jae`) as its exit to the checked
replay, beside the `n < 2` test (`cmp $1; jle`). In the disassembly, C fuses
the `n < 2` test into its latch and runs one branch per call; Nish runs one
more. The leaf exit adds the last value with a checked add (`xor; add; jo`).
Read from the disassembly, those are where the extra 0.50 instructions per
call come from; cachegrind's totals above do not split them by line. The
borrow is the only guard when an intermediate sum passes MAX and the wrapped
sum would come back into range (`tests/cases/fb_s2_fib_overflow.ts`, run 1).

**Without the check, slower.** A build of the same loop with the borrow and
the checked leaf add removed has C's shape and runs 3,603,935,417
instructions (10.88 per call), yet it is slower. 9 rounds interleaved,
`taskset -c 2`; each side beside a byte-identical copy, A-vs-A band ±0.1%.

| side | median | spread | copy median | copy spread |
| --- | ---: | ---: | ---: | ---: |
| Nish | 260.3 ms | 0.4% | 260.2 ms | 1.2% |
| Nish, no check | 288.3 ms | 0.7% | 288.4 ms | 0.3% |
| C -O3 | 258.5 ms | 0.6% | 258.2 ms | 0.7% |
| Nish at 774ac937 | 273.7 ms | 0.9% | | |

**A separate sum phi, slower.** Carrying the sum and the headroom as two
phis instead of deriving the sum from the headroom: 9 rounds interleaved,
`taskset -c 2`, A-vs-A band ±0.2%.

| side | median | spread | copy median | copy spread |
| --- | ---: | ---: | ---: | ---: |
| Nish | 261.0 ms | 2.4% | 260.5 ms | 7.9% |
| Nish, separate sum phi | 307.2 ms | 1.6% | 307.5 ms | 1.3% |
| C -O3 | 258.9 ms | 0.8% | 258.7 ms | 0.4% |

**Callgrind, per branch.** `valgrind --tool=callgrind --branch-sim=yes` on
the same three binaries, fib(40). Bc is conditional branches executed, Bcm
the simulator's mispredicts; per-address counts read from `--dump-instr=yes`.

| side | branch | Bc | Bcm |
| --- | --- | ---: | ---: |
| Nish | loop head, `n < 2` (`cmp $1; jle`) | 331,160,281 | 89,582,122 |
| Nish | step borrow, the check (`sub; jae`) | 165,580,140 | 16 |
| Nish | leaf add, the check (`add; jo`) | 165,580,141 | 0 |
| Nish | total | 662,379,120 | 89,587,750 |
| C -O3 | entry, `n < 2` (`cmp $2; jge`) | 165,580,141 | 29,860,723 |
| C -O3 | latch (`cmp $3; ja`) | 165,580,140 | 9 |
| C -O3 | total | 331,223,277 | 29,866,874 |
| Rust -O3 native | entry | 165,580,141 | 29,860,725 |
| Rust -O3 native | latch | 165,580,140 | 7 |
| Rust -O3 native | total | 331,247,872 | 29,868,001 |

The check's two branches run 16 simulated mispredicts between them. The
extra branches and mispredicts are the `n < 2` test: C and Rust rotate the
loop (one test before it, one at its latch), while Nish's loop tests at its
head, and LLVM does not rotate it because the latch already exits to the
checked replay. Callgrind's predictor is a model, not this CPU's, so the
counts name the branch; the timing below measures it.

**Rotated by hand, with the check kept.** The same function's IR, edited by
hand to the rotated shape: `entry` tests `n < 2` and returns `n`; the loop
body makes the call, takes `n - 2` and the borrow (to the checked replay on a
borrow); a latch tests the new `n < 2` and leaves through the same checked
leaf add. Both checks are kept; only the test's place moves. 9 rounds
interleaved, `taskset -c 2`, each side beside a byte-identical copy,
A-vs-A band ±0.2%.

| side | median | spread | copy median | copy spread |
| --- | ---: | ---: | ---: | ---: |
| Nish | 260.6 ms | 0.6% | 260.2 ms | 0.7% |
| Nish, rotated by hand | 245.6 ms | 0.6% | 246.1 ms | 3.9% |
| C -O3 | 259.1 ms | 1.8% | 259.4 ms | 1.2% |
| Rust -O3 native | 259.1 ms | 1.2% | 259.5 ms | 1.2% |

**The emitter writes it rotated.** The gap was the loop's layout, not the
overflow check. LLVM's loop rotation declines this loop because its latch
already exits to the checked replay, so the emitter writes the rotated shape
itself (`src/features/accumulate/emit.ts`, "Rotation"): `entry` tests a copy of the
body's `n < 2` and goes to a clone of the base side with the first values put
in, so its checked add of 0 folds; `rec.body` keeps the test at the latch.
The borrow, its `usub.with.overflow` and the cold replay in `rec.call` are
kept. `tests/cases/fb_s2_fib_edges` pins the answer at n = 0, 1, 2, at MAX and
past it, and its `tests/run.js` checks pin the shape and the panic at the
latch's base.

Two emitted forms came before the one gated above, each the same gate:

| emitted form | Nish median | spread | C -O3 | band | verdict |
| --- | ---: | ---: | ---: | ---: | --- |
| guard into the latch's base, one shared exit (1c1de9d2) | 301.1 ms | 0.5% | 258.7 ms | ±0.2% | slower |
| base side cloned for the guard (547f3b02) | 266.0 ms | 0.9% | 259.5 ms | ±0.3% | slower |
| cloned base, `%rec.prev` spelled `MAX - (last + room)` (63ee1008) | 245.3 ms | 0.6% | 258.3 ms | ±0.2% | faster |

The shared exit kept the base's checked add live on the guard's path. The
cloned form's IR after `opt -O3` matched the hand-rotated loop's but for
block order, phi operand order and one operand order: the cold block's
`%rec.prev`, written `%rec.sum - %rec.last`, came out as `add %8, %5` where
the hand version had `add %v5, %v8`. Reordering the blocks alone changed
nothing; with the add's operands swapped, or `%rec.prev` written as
`MAX - (%rec.last + %rec.room)`, the same value with the same wrap, `llc`
stopped tail-merging the loop exit's `add; jo` into the cold block, which had
put a taken `jmp` on every exit of a call with n ≥ 2. The written form's
disassembly differs from the hand version's only in a block-label comment.

## sieve: slower than C (1.034 at `main` `28151d57`), escalated

**Now.** S9's headline run at `main` `28151d57`, 5 interleaved rounds after
one warm-up, `taskset -c 3`, A-vs-A band ±0.9%: Nish 689.2 ms (spread 4.4%)
against C 666.8 ms (spread 4.3%), 1.034, slower; faster than Rust (0.748),
Rust native (0.751) and Go (0.800). The full table is in
[`docs/BENCHMARKS.md`](BENCHMARKS.md#interleaved-headline-run-main-28151d57).
Cachegrind on that run's binaries, per pass over 10,000,001 elements (20
passes): Nish 146,960,765 instructions (2,939,215,298 in all), C 120,194,071
(2,403,881,421), the same 1.22x as below. The fix, `boolean[]` elements as
`i8` with early index guards, is S4's
[#3457](https://github.com/amritk/nish/pull/3457), unmerged when this was
recorded; until it lands, the `i1` element type `src/checker/types.ts` chooses keeps
the clear and count loops scalar, as below.

### Before S9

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
`src/checker/types.ts` (`llvmType`, `case T_BOOL: return "i1"`) and used by the
array emitter in `src/codegen/arrays.ts`. Neither file is in S4's files;
`src/codegen/arrays.ts` is S6's, but `src/checker/types.ts` is in no stage's files. The
index-check half belongs to S4's `src/analysis/bounds.ts` and `src/analysis/ranges.ts`, but
alone it saves 200M of the 535M gap. Proving the indexes in the source
(the length written as a literal) made it worse in the speed build:
3,653M in all, because the mark loop's `composite[j]` line rose from 457M to
1,371M with its index check kept inside the loop. S4 below takes both
halves.

Rust executes 2.4x Nish's instructions and is still slower, so instruction
count alone does not set this row.

**S4: both halves landed, sieve level with C.** S4 stores a `boolean[]`
element as an `i8` slot in `src/codegen/arrays.ts`: a store widens the `i1`
with `zext`, a load reads the byte with `!range !{i8 0, i8 2}` and
truncates it, and a `boolean` scalar stays `i1`. The byte in memory is the
same 0 or 1 as before. It moves the golden IR of the 13 `tests/cases`
and 2 `tests/link` programs that index a `boolean[]` (from
`arr_bounds_returned` to `tests/link/thread_task_string`), regenerated with
the suite's tooling.

For the index checks, `src/analysis/bounds.ts` (`countedLoop`) recognises a counted
`for` loop (`v <= L` or `v < L`, stepped by `++` or `+= s`) whose limit and
step are literals or locals the loop does not write, and `emitIndexGuards`
in `src/codegen/arrays.ts` computes one flag in the preheader: `may = first < 0 | step < 0 | limit >= len` for `<=` (`>` for
`<`). Each in-loop check of an array indexed by the counter becomes
`br i1 may, bounds.test, bounds.ok`, and `bounds.test` runs the full check:
no check is dropped, and the loop still panics on the pass that reaches a bad
index (`tests/cases/fb_s4_counted_panics`, and `fb_s4_counted_i64` with an
`i64` counter). A loop that pushes or pops its array keeps the plain check,
because no guard is computed for it (`tests/cases/fb_s4_counted_resize`). LLVM unswitches the loop on the
flag and counts the clear copy. A unit-step `<` loop is left alone, because
LLVM already counts it and the guard stops `arr_sum` vectorising at `-O2`
(`tests/cases/fb_s4_counted_kept`).

Under cachegrind (`--cache-sim=no`, whole program, one round each), the
compiled sieve runs 2,364,216,617 instructions, against C's 2,403,881,326
and main's 2,939,215,996: a 19.6% fall from main. `node bench/run.mjs
--instructions --check`, the harness behind `bench/instructions.json`, counts
its own sieve row 26.865% lower than at base `774ac937` in the same container;
the two figures come from different harnesses and are not
compared. Timed, interleaved, 7 rounds after 1 warm-up,
pinned to CPU 2 (taskset) of an Intel(R) Xeon(R) Processor @ 2.30GHz with
AVX-512. The bench code is `main`'s at `774ac937` (S4 changes no `bench/`
file); the compiler is S4's branch, which its squash commit lands whole:

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 801.7 ms | 27.3% | | |
| C -O3 | 813.1 ms | 33.3% | 0.986 | level |
| Rust -O3 | 1060.9 ms | 24.8% | 0.756 | faster |
| Rust -O3 native | 1061.7 ms | 25.1% | 0.755 | faster |
| Go | 895.4 ms | 30.1% | 0.895 | faster |
| main's compiler | 833.1 ms | 34.7% | 0.962 | level |

A-vs-A band ±5.1%. The gate passes for this row, so its `escalated:` line is
gone. Every side's spread is 25 to 35%, wider than any gap in the table, so
the verdicts above are medians only. The gain over main's compiler rests on
the instruction counts above (2,364M against main's 2,939M), not on its timed
0.962.

## vec3: 5% faster than C, SLP's horizontal-reduction seed off

**Now.** #3490 turns off one seed of LLVM's SLP vectoriser, the
horizontal-reduction one (`-slp-vectorize-hor=false`), in the speed
profile's compile and in its LTO link (`scripts/build.sh`; clang's driver
hands `-mllvm` to neither half for the other, and either half left on still
packs vec3's loop). The seed packed vec3's loop into the shuffled
`mulpd`/`addpd` chains described below; SLP's other seeds stay on. Packed
double instructions in the stripped binaries (`objdump -d`, mnemonics ending
in `pd`): vec3 19 against `main`'s 39, none of them left in the loop; nbody
315 against 395, at the same time and the same instruction count (below). `node bench/run.mjs --interleaved
--rounds 7 --base <main's compiler>`, 7 rounds after one warm-up,
`taskset -c 3` on an `Intel(R) Xeon(R) Processor @ 2.30GHz` (4 logical
cores), clang 18.1.3. Both sides run the bench code of `main` `2409abc8`.
The before side is `main` `2409abc8`'s compiler and `scripts/build.sh`; the
after side is this PR's squash commit.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish, seed off | 252.8 ms | 2.6% | | |
| C -O3 | 266.5 ms | 5.9% | 0.949 | faster |
| Rust -O3 | 297.1 ms | 5.8% | 0.851 | faster |
| Rust -O3 native | 299.3 ms | 15.0% | 0.845 | faster |
| Go | 336.4 ms | 5.6% | 0.752 | faster |
| Nish at `main` (`--base`) | 281.8 ms | 6.2% | 0.897 | faster |

A-vs-A band ±1.7%. The other rows of the same run, against `--base`:

| row | A-vs-A band | seed off | `--base` | ratio | binaries |
| --- | ---: | ---: | ---: | ---: | --- |
| fib | ±0.4% | 245.0 ms (4.2%) | 244.8 ms (2.1%) | 1.001 | byte-identical |
| nbody | ±0.9% | 784.7 ms (2.1%) | 788.2 ms (2.4%) | 0.996 | differ |
| spectral | ±0.7% | 379.9 ms (2.6%) | 378.6 ms (2.6%) | 1.003 | byte-identical |
| sieve | ±31.6% | 878.3 ms (62.6%) | 980.4 ms (53.4%) | 0.896 | differ |
| strbuild | ±5.4% | 10.6 ms (4.7%) | 9.7 ms (3.3%) | 1.086 | byte-identical |
| result | ±1.1% | 102.4 ms (9.2%) | 102.5 ms (7.5%) | 0.998 | byte-identical |

(spreads in brackets; "binaries" is `md5sum` of the two `build/bench/`
builds). strbuild's 1.086 is past its band, but its two binaries are the same
bytes, so the gap is between copies of one program, not this change. Every
changed binary prints the same output on both sides (vec3 `99a68ad5…`, nbody
`74c95ef4…`, sieve `7869b692…`, md5 of stdout). Cachegrind
(`--cache-sim=no`) on the same binaries:

| row | seed off | `--base` |
| --- | ---: | ---: |
| vec3 | 2,650,264,140 | 2,450,264,143 |
| nbody | 9,360,263,916 | 9,360,263,854 |
| sieve | 2,364,216,724 | 2,364,216,591 |

vec3 runs 4 more instructions per iteration and 10% less time: the scalar
chains are shorter than the packed ones with their shuffles, which is S4's
finding below. nbody's and sieve's counts move by under 200 instructions.

**Why a profile flag and not a compiler decision.** LLVM has no function
attribute that turns SLP or one of its seeds off, so the module cannot ask
for it; the choice is the speed profile's. It is not tuned to the bench: it
applies to every program the speed profile links, sets no CPU and relaxes no
floating point (the `speed-flags` check in `tests/run.js` pins both halves,
and that no `-march`, `-mtune` or fast-math flag is added). Turning all of
SLP off, the alternative S4 timed below, costs nbody 12%; the seed alone
leaves nbody level.

### Before #3490

**At `main` `28151d57`.** S9's headline run at `main` `28151d57`, 5 interleaved rounds after
one warm-up, `taskset -c 3`, A-vs-A band ±0.2%: Nish 282.8 ms (spread 0.3%)
against C 268.1 ms (spread 0.4%), 1.055, slower; faster than Rust (0.940),
Rust native (0.930) and Go (0.837). The full table is in
[`docs/BENCHMARKS.md`](BENCHMARKS.md#interleaved-headline-run-main-28151d57).
The quieter run confirms the loss this section first read as 1.0 point past
a ±4.3% band. Cachegrind on that run's binaries, 50,000,000 iterations: Nish
2,450,263,457 instructions (49.0 per iteration), C 2,800,296,961 (56.0), so
Nish is slower while running fewer instructions. S4's timed run below
finds SLP packing the cost, and the per-program switch that would turn it
off sits in `scripts/build.sh`'s speed profile, which no stage of this plan
owns.

### Before S9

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

**S4: timed, SLP is the cost.** S4 relinked the speed build through a
`clang` wrapper that adds `-fno-slp-vectorize` and `-mllvm -vectorize-slp=false`
to the link (`scripts/build.sh` unchanged), which leaves 19 packed-double
instructions in the binary against 39, and timed it against the normal build
with `bench/run.mjs --interleaved --base <wrapper>`: 7 rounds after 1 warm-up,
pinned to CPU 2 (taskset) of an Intel(R) Xeon(R) Processor @ 2.30GHz with
AVX-512, with `main`'s bench code at `774ac937` and S4's compiler.

| program | SLP on | spread | SLP off | spread | on / off | A-vs-A band |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| vec3 | 280.1 ms | 2.7% | 251.7 ms | 1.4% | 1.113 | ±1.6% |
| nbody | 788.2 ms | 4.1% | 882.8 ms | 2.5% | 0.893 | ±0.7% |
| spectral | 378.6 ms | 2.0% | 379.0 ms | 0.8% | 0.999 | ±0.1% |

In the same run C ran vec3 in 262.5 ms (spread 4.5%): with SLP off Nish's
vec3 runs 4.1% under C, inside C's own 4.5% spread, so level rather than
faster. Turning SLP off for every program costs nbody 12%, so the fix is a
per-program choice, not a flag. LLVM has no function attribute that turns SLP
off, so the choice sits in the speed profile's link flags in
`scripts/build.sh`, outside S4's files; the row stays escalated on that.

In S4's gate run (same CPU and code, 7 rounds) vec3 measured 279.5 ms
(spread 3.4%) against main's compiler at 275.2 ms (4.1%), 1.016 against a
±0.8% band. The two binaries are byte-identical (`cmp`) and run
2,450,264,129 and 2,450,264,143 instructions under cachegrind, so that gap is
between copies of one program, not a change S4 made.

## result: 1.137 × Rust native after the Ok hint, escalated

**Now.** S3's hint ([#3464](https://github.com/amritk/nish/pull/3464))
took result from 2.670 × Rust native to 1.137. Its gate run, 7 interleaved
rounds, `taskset -c 2`, the CPU above, A-vs-A band ±1.3% (the full table is
under "S3: the hint alone, every row" below):

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish, with the hint | 101.2 ms | 6.5% | | |
| Rust -O3 native | 89.0 ms | 6.1% | 1.137 | slower |
| Nish at the base compiler (`--base`) | 235.6 ms | 4.0% | 0.430 | faster |

S9's headline run at `main` `28151d57` gives the row again in
[`docs/BENCHMARKS.md`](BENCHMARKS.md#interleaved-headline-run-main-28151d57).

**Cachegrind at `main` `28151d57`** (`--cache-sim=no`, the headline run's
own binaries in `build/bench/`, 200,000,000 iterations):

| side | I refs | per iteration |
| --- | ---: | ---: |
| Nish, with the hint | 1,600,259,738 | 8.00 |
| Rust -O3 native | 1,480,430,649 | 7.40 |

The hint took Nish from 8.50 to 8.00 instructions per iteration, the figure
the `llvm.expect.i1(isErr, false)` variant gave under "Before the hint"
below. The 0.60 left is the `cmov` chain Rust native keeps and Nish does not.

**Why it is escalated.** The `Err` side that the Ok hint lays out of line is
the side this bench takes on all but one iteration in a million, so the loop
jumps out and back on every iteration (see "So the `cmov` chain is the
cause" below). Expecting `Err` would win this bench and lose every program
whose errors are rare. The tune that removes the `cmov` without a hint,
`"tune-cpu"` on every function, slows nbody by 7% to 29% (the "whole-module
tune" table below), and the `speed-flags` check in `tests/run.js` pins that
`--profile speed` adds no `tune-cpu`, `target-cpu`, `-march` or `-mtune`.
What is left is a `cmov` conversion that reaches only this loop, or profile
data (`scripts/build.sh --pgo-use`); no stage of this plan owns either.

### Before the hint

The attribution run, the same run as fib's attribution. A-vs-A band ±4.1%.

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
(`src/codegen/result.ts`) writes the tag test and the `if` emitter writes a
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

**S3: timed.** Seven interleaved rounds, each binary pinned to one core
(`taskset -c 2`), on an `Intel(R) Xeon(R) Processor` (4 cores, AVX-512).
Every binary prints 15873. A-vs-A: `as compiled`, built twice, differs by
0.2% (233.2 ms and 232.8 ms, spreads 0.8% and 0.6%).

| Variant | median | spread | vs Rust native |
| --- | ---: | ---: | ---: |
| as compiled | 233.2 ms | 0.8% | 2.64 |
| `llvm.expect.i1`, Ok expected (`emitDiscriminantTest`, as S3 ships it) | 101.2 ms | 11.5% | 1.14 |
| `llvm.expect.i1(isErr, true)` | 90.4 ms | 0.6% | 1.02 |
| as compiled, `"tune-cpu"="icelake-server"` on every function | 83.2 ms | 1.7% | 0.94 |
| Rust -O3 | 233.6 ms | 1.2% | 2.64 |
| Rust -O3 native | 88.5 ms | 2.5% | 1.00 |

This is the variants run; the `--base` gate run below is a separate run of
the shipped hint and records the same median, 101.2 ms, at a 6.5% spread.

So the `cmov` chain is the cause: each change that takes it out of the loop
takes 57% to 64% off the time. The Ok-expected hint lays the `Err` side,
which this bench takes on almost every iteration, out of line: the x2
unrolled loop jumps out to `mov $0xffff` and back, four taken branches per
two iterations, and that is the 14% left to Rust native. Expecting `Err`
would win this bench and lose every program whose errors are rare, so the
hint stays Ok-expected.

**No overflow checks in the loop.** `nish_main`'s loop calls no panic or
overflow function: the `& 0xffff` masks bound every addition, and the prover
discharges them. The gap is not the checks.

**Speed-profile tuning that cannot reach the module.**

- `-mtune` in `scripts/build.sh`: `clang -mtune=skylake` and
  `-mtune=icelake-server` build a byte-identical binary. The flag sets
  attributes on the C clang compiles, not on a `.ll` it reads.
  `-mtune=znver3` moves only the runtime's code.
- lld has no LTO tuning option, and `llc` has none either.
- The tuning that does move the loop is the `"tune-cpu"` function
  attribute: `haswell`, `skylake` and `x86-64-v3` give the same bytes, with
  the loop's `cmov` gone; `sandybridge` and `generic` give the base's bytes.
  The module's function attributes come from `src/codegen/target.ts`.
- `-x86-cmov-converter-threshold` at 0, 1, 2, 3 and 8, passed to LTO
  codegen with `-Wl,-mllvm`, leaves the binary byte-identical: the threshold
  is not a lever.
- SLP: `-fno-slp-vectorize` and `-Wl,-mllvm,-vectorize-slp=false` build a
  byte-identical result and vec3. `-fno-slp-vectorize` changes nbody's
  binary; that change is not timed yet.
- `llc -x86-cmov-converter-force-mem-operand` leaves the loop's `cmov`.
  `-x86-cmov-converter-force-all=true` takes it out, but it converts every
  `cmov` in the binary, the runtime's and constant-time code's included, so
  it is not a speed-profile flag.
- The pass that splits the tuned and untuned loops is `x86-cmov-conversion`:
  `-print-after-all` shows the untuned loop keeps its `cmov` after it and the
  `x86-64-v3` one keeps none. Its cost model reads the scheduling model, which
  only `"tune-cpu"` changes.

**S3: a whole-module tune slows other rows.** `"tune-cpu"` set on every
attribute group of the `.ll` the speed profile hands clang, `target-cpu` left
at `x86-64`. `--profile speed`, `taskset -c 2`, the CPU above.
`x86-64-v3` against the untuned base, `node bench/run.mjs --interleaved
--no-regress`, 5 rounds (result 7), bench code of commit 2777c9ed (unchanged by S3):

| row | A-vs-A band | tuned | base | ratio |
| --- | ---: | ---: | ---: | ---: |
| result | ±0.4% | 86.0 ms (1.7%) | 233.0 ms (1.1%) | 0.369 |
| fib | ±0.5% | 275.2 ms (1.5%) | 276.6 ms (0.8%) | 0.995 |
| nbody | ±0.5% | 1013.8 ms (4.6%) | 785.2 ms (2.7%) | 1.291 |
| spectral | ±0.7% | 300.4 ms (2.4%) | 378.3 ms (2.8%) | 0.794 |
| sieve | ±1.6% | 896.8 ms (5.5%) | 874.9 ms (7.8%) | 1.025 |
| strbuild | ±4.7% | 10.9 ms (5.1%) | 10.2 ms (5.7%) | 1.071 |
| vec3 | ±0.2% | 282.3 ms (0.4%) | 282.1 ms (0.8%) | 1.001 |

(spreads in brackets). nbody across tunes, 7 interleaved rounds, rotated
order, base built twice as its A-vs-A (772.3 and
772.4 ms):

| nbody tune | median | spread |
| --- | ---: | ---: |
| none (base) | 772.3 ms | 1.4% |
| `x86-64-v3` | 986.5 ms | 3.0% |
| `skylake` | 823.8 ms | 3.9% |
| `icelake-server` | 826.5 ms | 3.5% |
| `znver3` | 996.2 ms | 2.4% |

`generic` and `x86-64-v2` give the base's bytes for every row, so they cannot
move result. nbody's loss is not the JCC-erratum branch alignment: with it
padded on both sides the medians are 785.7 and 1000.8 ms. Every tune that
takes result's `cmov` out slows nbody past its band, so the speed profile
ships untuned, and a `tests/run.js` check (`speed-flags`) pins that it adds
no `tune-cpu`, `target-cpu`, `-march`, `-mtune` or fast-math flag.

**S3: the hint alone, every row.** `build/nish` with the Ok-expected hint
against the base compiler, same CPU and core, `--no-regress`, 5 rounds
(result 7), bench code of commit 4d30a370. This gate run is separate from the
variants run above, whose shipped-hint row also has a 101.2 ms median but an
11.5% spread:

| row | A-vs-A band | hint | base | ratio |
| --- | ---: | ---: | ---: | ---: |
| result | ±1.3% | 101.2 ms (6.5%) | 235.6 ms (4.0%) | 0.430 |
| fib | ±0.7% | 276.4 ms (2.9%) | 277.2 ms (2.5%) | 0.997 |
| nbody | ±3.8% | 791.3 ms (1.1%) | 786.6 ms (1.3%) | 1.006 |
| spectral | ±0.6% | 380.6 ms (2.8%) | 381.3 ms (3.7%) | 0.998 |
| sieve | ±20.6% | 870.7 ms (23.8%) | 676.7 ms (38.3%) | 1.287 |
| strbuild | ±5.0% | 12.3 ms (14.4%) | 12.3 ms (11.0%) | 0.996 |
| vec3 | ±0.8% | 273.8 ms (4.3%) | 275.7 ms (3.3%) | 0.993 |

sieve holds no `Result`, and its binary is byte-identical on both sides
(`cmp` of the two `--profile speed --allow-panics` builds of `bench/sieve.ts`,
one by `build/nish` built at this branch's merge of `main`, 3ca0dc4e, and one
by the base compiler of 2777c9ed: both SHA-256 `d72b6796…`), so its row is the run's noise (both spreads above 20%), not the
hint. The par rows are level (ratios 0.975 to 1.003, each inside its band)
and json-fields is level (27.73 against 27.78 ns per object, band 0.5%).

**Which tests carry the hint.** `emitDiscriminantTest` is the only site
that adds it, so it reaches only the `isOk()` and `isErr()` tests. The other
readers of the Ok flag do not pass through it and stay unhinted: `packObject`,
`armsForObject`, `.ok`, `emitOrReturn` (`orReturn()`, the `?` propagation),
`emitUnwrapOr` and `emitExpect`. An `unwrapOr` (or any of those) on a
loop-carried `Result` can still fold to the `cmov` chain this section
measures; none of them is timed.

**#3490: no hint strength reaches both.** The Ok hint is
`llvm.expect.i1`. #3490 swapped it in `bench/result.ts`'s `.ll`, by
`--profile speed` of this branch's compiler, for
`llvm.expect.with.probability.i1(isErr, false, p)`, then built each variant
through `scripts/build.sh --profile speed` (clang 18.1.3):

| p | binary | `cmov` in the binary |
| --- | --- | ---: |
| the shipped `llvm.expect.i1` | `97796e5f…` | 5 |
| 0.9995 | `97796e5f…`, the shipped bytes | 5 |
| 0.995 | `97796e5f…`, the shipped bytes | 5 |
| 0.9 | `d9c8611e…` | 6 |
| no hint (the call replaced by its argument) | `d9c8611e…`, p = 0.9's bytes | 6 |

(md5 of the stripped binaries.) A strong hint builds the shipped bytes, with
the `Err` side out of line. A weak one gives back the sixth `cmov`, which is
the loop's. That fits SimplifyCFG's 99% predictable-branch threshold, which
decides whether the diamond folds to a select, but no build here isolated
that threshold. No probability tried both keeps the branch and keeps the
`Err` side in line. These variants were not timed: the first three
are the shipped bytes, and p = 0.9 builds the no-hint bytes, the `cmov` loop
that the S3 table above times at 233.2 ms.

**#3490's headline run** (the vec3 section's run: 7 rounds, `taskset -c 3`,
A-vs-A band ±1.1%) has result at 102.4 ms (spread 9.2%) against Rust
native's 88.8 ms (6.0%), 1.153, slower; `--base` 102.5 ms (7.5%), and the
two result binaries are byte-identical, so the SLP change does not reach
it. The row stays open and escalated.

**Left open.** result runs at 101.2 ms with the hint against Rust native's
89.0 ms in the same run (1.137): the `Err` side the hint lays out of line is
the side this bench takes. Reaching Rust native needs a tune that leaves
nbody where it is, which needs the `cmov` conversion to reach the one loop
rather than the whole module, or profile data (`scripts/build.sh --pgo-use`).

#3567 tried the hint shapes and five codegen shapes below at 825f2acb.
None that could ship closes the gap (the one that times level, expecting
`Err`, stays rejected). The row is still 1.156 × Rust native there (129.7 ms
against 112.2 ms). Against Rust -O3 built for the same untuned target, Nish
already runs fewer instructions (8.00 per iteration against 8.50) and is
faster: untuned Rust's loop carries a `cmov` on the running sum. The unroll
alone is not the gap. A Nish build tuned for this host unrolls five times
like Rust native and runs fewer instructions (7.60), but it is slower, and it
still lays `Err` out of line
([the unroll cause](#3567-why-rust-unrolls-five-times-and-nish-twice)).

### #3567: reproduction at 825f2acb

`taskset -c 3 node bench/run.mjs --interleaved --only result --rounds 7
--base build/base-nish` on "Intel(R) Xeon(R) Processor @ 2.10GHz", pinned to
CPU 3, base and head both `main` at 825f2acb (A-vs-A band ±1.3%):

| side | median | spread | Nish ratio |
| --- | ---: | ---: | ---: |
| Nish | 129.7 ms | 14.7% | |
| Rust -O3 native | 112.2 ms | 36.5% | 1.156, slower |
| Rust -O3 | 287.4 ms | 5.9% | 0.451 |
| C -O3 | 521.9 ms | 12.0% | 0.249 |
| Go | 707.7 ms | 7.1% | 0.183 |
| `--base` | 129.1 ms | 4.0% | 1.005, level |

The hot loops, read with `objdump -d`: Nish unrolls the loop twice and
tests `test $0x1; jne` with the `Err` side (`mov $0xffff; jmp back`) laid
after the loop exit, so an `Err` iteration takes two branches. Rust native
unrolls five times and lays `Err` as the fall-through of `je ok` and a
`jmp merge`, one taken branch per iteration.

### #3567: the shapes tried

Cachegrind at 825f2acb gives Nish 8.00 instructions per iteration against
Rust native's 7.40 (1,600,260,424 and 1,480,431,335 over the 200M
iterations). Each shape below is `bench/result.ts`'s `.ll` from `--profile
speed` at 825f2acb with one change to `combine`'s tag test, built through
`scripts/build.sh --profile speed`. Every binary prints 15873. The times
come from 9 interleaved rounds under `taskset -c 3` on the same host, where
the shipped `.ll` built twice gave 128.2 ms and 131.5 ms (A-vs-A 2.6%,
spreads 33%: the host was noisy).

| Shape | per iteration | `cmov` in the binary | median | spread | kept |
| --- | ---: | ---: | ---: | ---: | --- |
| shipped: `llvm.expect.i1(isErr, false)` | 8.00 | 5 | 128.2 ms | 33.4% | yes |
| no hint, `call void asm sideeffect ""` in the `Err` arm | 9.00 | 5 | 146.0 ms | 27.0% | no |
| the hint and that barrier | 10.00 | 5 | 162.3 ms | 23.7% | no |
| `llvm.expect.with.probability.i1(isErr, false, 0.99)` | 8.50 | 6 | not timed | | no |
| `llvm.expect.i1(isErr, true)` | 7.00 | 5 | 111.6 ms | 24.1% | no |
| Rust -O3 native | 7.40 | | 115.6 ms | 42.8% | |

- **The barrier** is an empty side-effecting asm, meant to stop SimplifyCFG
  speculating the `Err` arm so the diamond stays a branch with no weight and
  block placement keeps `Err` in line. It keeps the branch (five `cmov`, as
  shipped), but it costs one more instruction per iteration (two with the
  hint). Both medians are above the shipped one by more than the run's A-vs-A
  (146.0 and 162.3 ms against 128.2 ms), but inside its 33% spread, so the
  timing does not show them faster and only the counts show them costlier.
  Their block layout and unroll were not read from the binary here.
- **p = 0.99** folds to the `cmov` loop: 8.50 per iteration and a sixth
  `cmov`, the same `cmov` count #3490 found at 0.9 and with no hint. That
  fits SimplifyCFG's 99% predictable-branch threshold, but no build here
  isolated it.
- **Expecting `Err`** runs fewest instructions of any shape, 7.00 per
  iteration against Rust native's 7.40. Its 111.6 ms against Rust's 115.6 ms
  is inside both sides' spreads, so the timing shows it level, not faster. It
  biases every `Result` test toward `Err`, which the section above argues
  loses where errors are rare (not measured in this run), so it stays
  rejected.
- **A per-function `"tune-cpu"`** on functions that test a tag is pinned
  out: the `speed-flags` checks in `tests/run.js` fail on any tuned group in
  `res_basic.ts`'s `.ll` ("the module's own .ll is left untuned").

None of the four hint shapes tried closes the gap without biasing the hint
toward `Err`. The row stays open, with the leading hypothesis for what is
left under [the unroll cause](#3567-why-rust-unrolls-five-times-and-nish-twice).

### #3567: the hot loop, op by op

Post-`opt -O3` IR of the loop body at 825f2acb, Nish (`--profile speed`'s
`.ll` through `opt -O3`) against rustc `-C opt-level=3 -C
target-cpu=native` (`--emit=llvm-ir`). Rust's body is read from its first
unrolled copy. `half` and `combine` are inlined on both sides.

| op | Nish | Rust native |
| --- | ---: | ---: |
| `add` (`i + acc`, `+ combine`, `i + 1`) | 3 | 3 |
| `and` (the two `& 0xffff`, the parity bit) | 3 | 3 (`& 32767` after the shift, in place of Nish's `& 65535` before it) |
| `lshr exact` (`n / 2`) | 1 | 1 |
| `icmp` (parity, trip count) | 2 | 2 |
| scalar `select` (the `-1` from `combine`) | 1 | 1 |
| `insertvalue { i1, i32, i32 }` (`half`'s two arms) | 2 | 0 |
| `select { i1, i32, i32 }` (`half`'s return) | 1 | 0 |
| `extractvalue` (tag and `Ok` slot in `combine`) | 2 | 0 |

- **Result packing.** The five aggregate ops are all Nish has beyond Rust.
  Rust's `Result<i32, i32>` is already gone by this point.
- **Sign fixups.** Neither side keeps one. `(i + acc) & 0xffff` is known to
  be non-negative, so InstCombine turns `srem` into `and 1` and `sdiv` into
  `lshr exact` on both sides. In this loop, `src/bounds.ts` has nothing
  left to prove.
- **Overflow checks.** Neither side has a `*.with.overflow` intrinsic.
  Nish's `acc + combine(...)` is a plain `add nsw` before `opt`.
- **Machine code.** In the one disassembly read (the shipped `--profile
  speed` binary at 825f2acb), the aggregate ops leave no instruction behind:
  each unrolled copy of the loop body is `test $0x1; jne` to an out-of-line
  `mov $0xffff; jmp back`, then the `Ok` path's `shr`, `add` and `movzwl`.
  What stays beyond Rust's code is one `lea` and one `dec` in the first copy,
  where Rust uses a single `lea` with a negative offset, and the block layout
  `Err` takes (named in the reproduction above).

So the only ops a codegen change in `src/codegen/result.ts` can remove are
the five aggregate ones. They cost nothing after ISel, but they do cost in
the loop-size estimate below.

### #3567: why Rust unrolls five times and Nish twice

The factor comes from the target CPU, not from Nish's ops. The unroller's
threshold and its runtime-unroll preferences are per subtarget:

- `opt -O3 -mcpu=x86-64` on Nish's LTO module unrolls twice;
  `-mcpu=emeraldrapids` (this host's `native`) unrolls five times.
- rustc with `-C target-cpu=x86-64` unrolls twice; with `native`, five
  times.

Loop sizes, read from a sweep of the partial-unroll threshold T in steps of
2, with the factor taken from `-pass-remarks=loop-unroll` (opt 18 has no
`-debug-only` here):

- Nish, under opt 18.1.3: `opt -mtriple=x86_64-pc-linux-gnu -mcpu=x86-64
  -unroll-partial-threshold=T -passes='lto-pre-link<O3>'` on the
  `--profile speed` `.ll`. Shape A is the same on its `.ll` (below).
- Rust, under rustc's own LLVM 22.1.6 (opt 18 cannot read rustc's IR):
  `rustc -C opt-level=3 -C target-cpu=x86-64 -C
  llvm-args=-unroll-partial-threshold=T -C remark=loop-unroll`.

| side | LoopSize | no unroll | x2 | x4 | x5 | x8 | at T = 120 |
| --- | ---: | --- | --- | --- | --- | --- | --- |
| Nish, shipped | 14 | T ≤ 24 | T 26–48 | T 50–60 | T 62–96 | T 98–120 | x8 |
| Nish, shape A | 13 | T ≤ 22 | T 24–44 | T 46–56 | T 58–88 | T 90–100 | x10 |
| Rust | 11 | T ≤ 18 | T 20–36 | T 38–46 | T 48–72 | T 74–76 | x10 |

The sweep's largest T is 120. Above x5 it was sampled, not stepped by 2:
Nish at 98, 100 and 120, shape A at 90, 92, 100 and 120, Rust at 74, 76,
100 and 120.

Every row fits one rule: the count is ⌊(T − 2)/(LoopSize − 2)⌋, lowered
until it divides the trip count. The trip count is 200,000,000 = 2⁹ · 5⁸,
so no multiple of 3 is picked, nor 7, and a computed 3 runs as 2 (Nish at
T = 48, Rust at T = 36, shape A at T = 44). This rule is inferred from the sweep; it
was not checked against LLVM 18's `LoopUnrollPass` source. The LoopSize is
the value that makes the rule reproduce every swept T.

**The generic threshold.** It was not read from the source or the TTI. Its
range follows from the x2 both sides get at `-mcpu=x86-64`: Nish's row puts
it in T 26–49 and Rust's in T 20–37. Both hold together for T0 in 26–37,
if both LLVM versions use the same generic threshold, which was not checked.
Reaching x4 at T0 needs (T0 − 2)/(LoopSize − 2) ≥ 4, so a LoopSize of at
most 8 (T0 = 26) to 10 (T0 = 37). Rust's loop, which has no aggregate ops,
is 11. Removing Nish's aggregate ops alone would likely still leave x2.

**How LoopSize costs the aggregate ops.** Not one unit each. The loop body
just before `LoopUnrollPass` (`-print-before=loop-unroll
-filter-print-funcs=main`) has five aggregate ops in the shipped build
(two `insertvalue`, one `select { i1, i32, i32 }`, two `extractvalue`) and
19 lines in all, counting the two phis and the `br`. Shape A's has two (one
`select` of two constant aggregates and one `extractvalue`) and an extra
`xor`, in 16 lines. Three fewer IR instructions lower the LoopSize by one,
14 to 13. The per-op cost the TTI gives each of them was not read.

The unroll factor does not decide the order at either target. At
`-mcpu=x86-64` both sides unroll twice and Nish is faster (129 ms against
289 ms). Tuned for this host, both unroll five times and Nish is slower
(201 ms against 111 ms). Times are wall ms, 7 interleaved rounds
under `taskset -c 3` on "Intel(R) Xeon(R) Processor @ 2.10GHz", spread
being (max − min) / median. Counts are cachegrind over the 200M iterations.

| binary | per iteration | unroll | median | spread |
| --- | ---: | --- | ---: | ---: |
| Nish shipped (`--profile speed`) | 8.00 | x2 | 129 ms | 15.5% |
| the same `.ll` built again (A-vs-A) | | x2 | 127 ms | 7.9% |
| Nish, `-march=native` (measurement only) | 7.60 | x5 | 201 ms | 21.9% |
| Rust -O3 native | 7.40 | x5 | 111 ms | 12.6% |
| Rust -O3 | 8.50 | x2 | 289 ms | 7.3% |

The A-vs-A medians differ by 1.6%.

- **Untuned Rust** loses on its loop, not on its count. Its first unrolled
  copy tests the parity bit and takes the `-1` with a `cmovne` (`test
  $1,%dl; mov $0xffff,%esi; cmovne %esi,%ecx`) before the `add` and `movzwl`
  into the sum. That puts the `cmov` on the sum's dependent chain each
  iteration; Nish's chain has no `cmov`. Cycles were not counted (`perf`
  is not in this container), so the run gives only the times: 289 ms
  against 129 ms.
- **Nish tuned for the host** was built with the speed profile's clang
  command plus `-march=native`, on the shipped `.ll` and the runtime. It
  unrolls five times and folds the `dec` into `lea -k(%r15,%r14)`, but each
  copy's `Err` still goes to an out-of-line `mov $0xffff; jmp` stub: two
  taken jumps on an `Err` iteration, where Rust native has one (`Err` is the
  fall-through of `je` and one `jmp merge`). It runs 1,520,291,948
  instructions, 5% fewer than the shipped build, and is 56% slower
  (201 ms against 129 ms).

**`Err` is this bench's hot arm.** `half` answers `Err` exactly when
`i + acc` is odd. After the first iteration it always is: `Err` makes
`combine` answer −1, so `acc` falls by 1 as `i` rises by 1 and the sum's
parity never changes. Every iteration but the first takes the arm both Nish
builds lay out of line. The C3 count agrees: its `Err` path is 12
instructions and its `Ok` path 13, and it runs 12.00 per iteration.

**Open: the tuned Nish build is slower than the shipped one.** Same `.ll`,
fewer instructions, 56% more time. The run does not explain it. Nothing
here counted taken branches or cycles per build.

**The leading hypothesis** for the gap to Rust native is the layout of
`Err` under the host tuning: Rust native runs the hot `Err` arm as the
fall-through of `je` with one `jmp merge`, and tuned Nish takes two jumps
per copy to and from its stub. No build here had `Err` in line together
with the 5x unroll, and B and C1 show that a layout edit in the `.ll` does
not reach the binary, so this is not shown. Tests that would settle it:
the tuned Nish build with `Err` expected (the hint shape above that runs
7.00 per iteration), timed against tuned Nish and Rust native in one
interleaved run; and taken-branch and cycle counts (`perf stat -e
cycles,instructions,branches`) for each, on a host that has `perf`.

Even if the hypothesis holds, the tuning is out of
bounds here: #3567's bar is "Faster than or level with Rust native, with
runtime checks on, no `-march` and no fast-math. Closing it needs a codegen
change to the `Result` shape or its branch layout, not a hint or a flag."

### #3567: the codegen shapes

Five shapes of `src/codegen/result.ts`'s output, kept or rejected by the
cachegrind count over the 200M iterations (`valgrind --tool=cachegrind
--cache-sim=no`; per iteration = I refs / 200M). Each one is a hand edit of
`bench/result.ts`'s `.ll` from `--profile speed` at 825f2acb, built with
`scripts/build.sh X.ll runtime/runtime.c --profile speed`. Shape A was also
built through the compiler, with the change made in `result.ts`. Every
binary prints 15873. The shipped `.ll` built the same way runs
1,600,260,424 (8.00).

| Shape | where in `result.ts` | I refs | per iteration | kept |
| --- | --- | ---: | ---: | --- |
| shipped | | 1,600,260,424 | 8.00 | yes |
| A: one payload slot for both arms | `armsForArm`, `armsForObject`, `unpackArms` | 2,900,260,432 | 14.50 | no |
| B: `!prof` branch weights 1:2000 on the tag `br` in place of `llvm.expect.i1` | `emitDiscriminantTest` | byte-identical binary | 8.00 | no change |
| C1: `half`'s `Ok` block laid before its `Err` block | `armsForArm`'s callers | byte-identical binary | 8.00 | no change |
| C2: an `Err`-cold weight on the constructor's branch in `half`, and the hint | the constructor site | 2,600,260,439 | 13.00 | no |
| C3: the constructor weight alone, no hint in `combine` | the constructor site | 2,400,260,440 | 12.00 | no |

Each shape's edit to the shipped `.ll`, as a diff:

- **A** writes `Ok` and `Err` to field 1 and never writes field 2. The
  object form selects the payload by tag:

  ```diff
   if.then:
  -  %2 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %n, 2
  +  %2 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %n, 1
  ...
  -  %13 = extractvalue { i1, i32, i32 } %8, 2
  +  %13 = extractvalue { i1, i32, i32 } %8, 1
  ...
  -  %22 = insertvalue { i1, i32, i32 } %17, i32 %21, 1
  -  %23 = insertvalue { i1, i32, i32 } %22, i32 %19, 2
  +  %sh = select i1 %16, i32 %21, i32 %19
  +  %23 = insertvalue { i1, i32, i32 } %17, i32 %sh, 1
  ```

  `combine`'s `extractvalue … %r, 2` moves to field 1 the same way. It
  removes one `insertvalue` lane, but the shared slot hands InstCombine
  `select(odd, n, n >> 1)`, which it folds into a variable shift:
  `n >> (odd ^ 1)` (`mov %r8d,%ecx; xor $1,%cl; shr %cl,%edx`). The loop is
  still unrolled twice and runs about six more instructions per iteration.
  The compiler build (2,900,260,432) matches the hand prototype
  (2,900,260,420).
- **B** replaces the hint in `combine` with the weight it lowers to:

  ```diff
  -  %9 = call i1 @llvm.expect.i1(i1 %8, i1 false)
  -  br i1 %9, label %if.then, label %if.end
  +  br i1 %8, label %if.then, label %if.end, !prof !{!"branch_weights", i32 1, i32 2000}
  ```

  It gives the same binary because `LowerExpectIntrinsic` already turns the
  hint into that `!prof` before any pass that reads it. B gives the same
  binary, so shape A built with B is shape A's binary.
- **C1** moves `half`'s `if.end` (`Ok`) block above its `if.then` (`Err`)
  block, with no other change (its values renamed `%h0`–`%h4`). It gives the
  same binary: block placement reorders `half`'s arms after inlining,
  whatever order the emitter writes.
- **C2** is C1 with a weight on `half`'s parity test, and `combine`'s hint
  kept:

  ```diff
  -  br i1 %1, label %if.then, label %if.end
  +  br i1 %h1, label %if.then, label %if.end, !prof !{!"branch_weights", i32 1, i32 2000}
  ```

- **C3** is C2 with `combine`'s hint removed:

  ```diff
  -  %9 = call i1 @llvm.expect.i1(i1 %8, i1 false)
  -  br i1 %9, label %if.then, label %if.end
  +  br i1 %8, label %if.then, label %if.end
  ```

**C2 and C3** weight the branch where `half` builds the `Result`, so
SimplifyCFG keeps it a branch and the tag becomes a phi of constants. The
tag is then tested again in `combine`, which jump threading does not merge
with the first test, and the loop is no longer unrolled (`inc` and
`cmp $0xbebc200` on every iteration). C2 tests it with a branch, C3 with a
`cmove`:

```text
C2                                     C3
18e0: lea    (%rax,%rcx,1),%edx        18e0: lea    (%rax,%rdx,1),%edi
18e3: test   $0x1,%dl                  18e3: test   $0x1,%dil
18e6: jne    1907                      18e7: jne    1909
18e8: movzwl %dx,%edx                  18e9: movzwl %di,%edi
18eb: shr    $1,%edx                   18ec: shr    $1,%edi
18ed: mov    $0x1,%dil                 18ee: mov    $0x1,%r8b
18f0: test   $0x1,%dil                 18f1: test   $0x1,%r8b
18f4: je     190f                      18f5: cmove  %ecx,%edi
18f6: add    %eax,%edx                 18f8: add    %eax,%edi
18f8: movzwl %dx,%eax                  18fa: movzwl %di,%eax
18fb: inc    %ecx                      18fd: inc    %edx
18fd: cmp    $0xbebc200,%ecx           18ff: cmp    $0xbebc200,%edx
1903: jne    18e0                      1905: jne    18e0
1905: jmp    1916 (loop exit)          1907: jmp    190e (loop exit)
1907: xor    %edi,%edi (the Err arm)   1909: xor    %r8d,%r8d (the Err arm)
1909: test   $0x1,%dil                 190c: jmp    18f1
190d: jne    18f6
190f: mov    $0xffff,%edx
1914: jmp    18f6
```

Both `Ok` paths are 13 instructions. The `Err` paths differ: C2's runs
`lea`, `test`, `jne`, then `xor`, `test`, `jne`, `mov`, `jmp` and the five
from `add` on, 13 in all; C3's goes back into the loop at `18f1` after
`xor` and `jmp`, where its `cmove` supplies the −1, 12 in all. Every
iteration but the first is `Err` (above), so C2 runs 13.00 per iteration
and C3 12.00.

None of the five closes the gap. The aggregate ops are free after ISel,
and the cost of removing them from the loop-size estimate is a fold that
costs more than it saves (A). The layout shapes (B, C1) do not reach the
binary, and weighting at the constructor (C2, C3) loses the unroll.

### #3567: the headline gate run

`taskset -c 3 node bench/run.mjs --interleaved --only
fib,nbody,spectral,sieve,strbuild,vec3,result --rounds 7 --base
build/base-nish --gate` (exit 0), on "Intel(R) Xeon(R) Processor @
2.10GHz", pinned to CPU 3. Both sides are the compiler at `main`'s
825f2acb: this branch changes no code, so the run records the row as
`main` leaves it. The result row (A-vs-A band ±1.3%):

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 127.4 ms | 6.7% | | |
| C -O3 | 518.9 ms | 17.2% | 0.246 | faster |
| Rust -O3 | 279.9 ms | 7.9% | 0.455 | faster |
| Rust -O3 native | 106.7 ms | 16.6% | 1.194 | slower |
| Go | 687.9 ms | 4.5% | 0.185 | faster |
| `--base` | 130.8 ms | 25.2% | 0.974 | faster |

The `--base` "faster" is the same compiler on both sides, so it shows the
host's noise (the base's spread is 25.2%), not a change.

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
writes as a `memset` (`src/codegen/arrays.ts`, the `NodeKind.New` branch).
Rust's twin gets its zeroed buffer from `calloc`. Timed with an
`LD_PRELOAD` shim over five runs, the fill takes 12.7 to 14.6 ms, on the main
thread before the tasks start. Page faults are equal on both sides.

**Route (S6).** `src/codegen/arrays.ts` drops the fill when every element is
written before any read. If proving that needs analysis outside S6's files,
or a change to the runtime allocator, the row is escalated then.

**After S5's partitioner (#3442).** `node bench/run.mjs --only
par-nbody,par-compute --twin-runs 5 --gate --base <main's build/nish>`: 5 runs
of 11 rounds after a warm-up, interleaved, 55 samples per side, unpinned,
Intel(R) Xeon(R) Processor @ 2.30GHz, 4 logical cores; bench code at main's
774ac937 (S5 changes none of it), Nish with S5's runtime, `--base` built from
774ac937. A-vs-A band ±3.0%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 189.7 ms | 20.0% | | |
| Rust `thread::scope` | 182.7 ms | 31.9% | 1.038 | slower |
| Rust `thread::scope` native | 180.7 ms | 38.0% | 1.050 | slower |
| Rust Rayon | 182.0 ms | 24.0% | 1.042 | slower |
| Rust Rayon native | 180.8 ms | 23.7% | 1.049 | slower |
| Go | 184.3 ms | 24.6% | 1.029 | level |
| `--base` | 193.5 ms | 21.6% | 0.980 | level |

Level with `--base`, as expected: par-compute's region is not capped by its
grain, so its piece count is what it was, and the gap is still the fill above.
It stays S6's.

## par-nbody: closed by S5 (was slower than Rayon, 1.076, and Rayon native, 1.115)

Same par run, before S5's partitioner: the gap below is closed (see "Time" at
the end of this section). A-vs-A band ±1.8%.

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

**Time: closed by S5 (#3442).** The suspect was the partitioner, but not the
cost of a claim: 3072 probes at grain 250 are 13 chunks, and
`nish_parallel_range` cut them into 13 pieces, so on four threads one thread
ran a fourth piece while three waited at the join, about a fifth of each
region's wall time. A grain-capped piece count is now rounded down to a
multiple of the threads: 12 pieces of 256 that end together. Same command and
host as par-compute's table above. A-vs-A band ±1.5%.

| side | median | spread | Nish ratio | verdict |
| --- | ---: | ---: | ---: | --- |
| Nish | 42.7 ms | 55.4% | | |
| Rust `thread::scope` | 45.4 ms | 81.3% | 0.941 | faster |
| Rust `thread::scope` native | 45.1 ms | 80.2% | 0.948 | faster |
| Rust Rayon | 43.5 ms | 38.5% | 0.983 | faster |
| Rust Rayon native | 43.5 ms | 32.8% | 0.983 | faster |
| Go | 96.0 ms | 19.2% | 0.445 | faster |
| `--base` | 49.7 ms | 29.2% | 0.860 | faster |

The row is no longer escalated. The instruction gap above is the bench's
layout and is unchanged.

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
`Job.bins`, the array (`src/features/parallel/emit.ts`, `loadField`), its length
(`src/codegen/arrays.ts`, `baseLength`), the data pointer (`elementPointer`)
and `j.count`, and runs an index check. The chain is `emitAtomicBody`
(`src/features/parallel/emit.ts`) → `checkedFieldElement` (`src/codegen/arrays.ts`) →
`emitRangeCheck`, which is unconditional: it never consults the prover's
proven-index set. The seq_cst `atomicrmw` stops LLVM from hoisting the
loads. The bins share no cache line with other data: the array is 64-byte
aligned.

That these instructions explain the time gap is a hypothesis; the count
difference is measured.

**Route (S6).** Let `src/analysis/bounds.ts` prove `v & 15 < 16` against
`new AtomicI32Array(16)` and emit a body that skips `emitRangeCheck` for a
proven index (routed through `src/features/parallel/parallel.ts`), and mark the reloaded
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
`JsonDecoder` (`std/json-typed.ts`) and the code `src/features/json/emit.ts` and
`src/features/json/typed.ts` emit for each field. Nish already beats serde_json on
this row.

**Route (S8).** S8's attribution todo profiles this row on a `-g` build,
split per function, against the same-work columns. Its candidates are key
matching, allocation per object and number conversion, in
`src/features/json/emit.ts`, `src/features/json/typed.ts` or `std/json-typed.ts`. If the split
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

**Route.** Both files are outside S8's files: `src/features/json/emit.ts` could
only route the calls elsewhere. The row is escalated above until a stage
owns `std/bytes.ts`.
