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
harness and twins are this page's own PR, at its squash commit.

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

**No row is escalated by this stage.** A later stage that takes a row on
adds its line here, and from then on `--gate` holds that row to `--base`. A
name that is no row the gate can time (a single-kernel headline row, a par
kernel with twins, or a `json` case) fails the gate, so a typo cannot hold
nothing.

## Level and faster rows: no stage work

| Row | Verdict |
| --- | --- |
| nbody | faster than C, Rust, Go; level with Rust native |
| spectral | level with C, Rust and Rust native; faster than Go |
| strbuild | faster than every column |
| par-regions | faster than every column |
| json tokenize (twitter, citm, canada) | gate passes. Against the three non-gate columns: slower than simdjson On-Demand on twitter (1.39x) and citm (1.07x), than yyjson on all three (1.81x, 1.30x, 1.26x) and than RapidJSON on citm (1.02x, band ±1.4%); faster than simdjson On-Demand on canada (0.60x) and RapidJSON on twitter (0.68x) and canada (0.43x) |
| json typed-reuse (citm) | gate passes (Nish against its copy only) |

In every other headline row, Nish is level with or faster than the columns
its section does not name.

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

**Cause, against C: 2.7 more instructions per call.** Nish's `+` is a
checked `i32` add. `src/accumulate.ts` and `src/emit-accumulate.ts` turn the
recursion into a loop with an accumulator. That loop keeps three extra
things that C's `lea; call; lea; add; cmp $3; ja` does not have:
- the overflow check (`add; jo` to the panic);
- the `(last | sum) < 0` "cold" test (`or; test; jns`);
- a branch that leaves the loop for the recursive call on a negative sum.

**Cause, against Rust native: not instructions.** Rust and Rust native run
the same number of instructions, yet native is 5% faster than Rust. That gap
is code placement, not the instruction stream. The headline run does not
separate how much of Nish's 1.072 is the extra 2.7 instructions and how much
is placement.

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

**Cause: two of the three loops stay scalar in Nish and are vectorised or
replaced in C.** `bench/sieve.ts` and `bench/sieve.c` are the same three
loops. They run 20 passes over 10,000,001 bytes.

| Loop | Nish | C |
| --- | --- | --- |
| clear | scalar byte stores, unrolled x4: 6 instructions per 4 bytes | one `memset` call per pass |
| mark (strided) | `movb $1; add; cmp; jb` | same four instructions |
| count | scalar `movzbl; xor $1; add`: 11 instructions per 3 bytes | SSE2 `pcmpeqb`/`paddd` |

**Not yet attributed:** why LLVM's loop-idiom pass (clear) and its loop
vectoriser (count) leave Nish's loops scalar. The next step is to compare
Nish's IR for these two loops with clang's at the same `-O3`. The fix
lands in whichever emitter writes that IR; its file is not named until that
comparison is done.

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

**Not yet attributed.** Nish runs fewer instructions than C (0.875x), so
the 5.3% is not instruction count. The margin over the band is 1.0 point.
The spreads (22% on both sides) are as wide as the gap. Cache or
port-pressure counters would be needed to name a cause, and this container
has no `perf`. A rerun on a quieter host is the next step, before any code
change.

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

**Cause: a `cmov` on the loop-carried chain, against branches.** Nish and
generic Rust run the same 8.5 instructions per iteration and take the same
time.

Both lower the `Err`/`Ok` select in `half` to a `cmov` on the accumulator,
unrolled x2:

```asm
test $0x1,%cl
mov  $0xffff,%edi
cmovne %edi,%edx
```

A `cmov` puts the select on the loop-carried dependency chain.

rustc's native build (LLVM 22, target CPU emeraldrapids) starts from IR that
still holds the five selects. Its backend turns them into branches
(`test $0x1; je`, then `shr; and $0x7fff`), unrolled x5. The parity branch is
predictable, so the chain gets shorter, and the time drops 2.67x for 13%
fewer instructions.

The same `cmov` comes out of the system LLVM 18 at each of the three CPUs
tried:
`opt -O3 -mcpu=sapphirerapids` + `llc` at `-mcpu=sapphirerapids`, at
`x86-64-v3` and at `x86-64` all keep two `cmov`s on Nish's IR. So the
difference is inferred to be LLVM 22's x86 select-to-branch decision at the
host CPU, not the IR Nish writes: that is read from rustc's output, and LLVM
22 was not run on Nish's IR.

**Route.** The candidate is select-to-branch for a loop-carried select whose
condition is predictable. Nish's backend is the system LLVM 18, which does
not make that choice at any `-mcpu`. So the change either:
- emits the test as a branch in the IR (driver and emitter: `src/compile.ts`
  sets the CPU and `llc` flags);
- or waits for a newer LLVM.

Neither is measured yet. Generic Rust, with the same backend choice, is
level, which bounds what any change to Nish's own IR can show against
portable builds.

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

**Not yet attributed.** Each ratio is at most 0.9 point past the band. The
spreads are 31% to 36%. Nish is level with Rust's `thread::scope` twin,
which runs the same instruction count as Rayon. So the 3.7% instruction
difference does not by itself separate Nish from the twins it is level
with. A rerun pinned to a quiet host comes before any code change.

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

**Cachegrind (whole program, `par`).**

| side | I refs |
| --- | ---: |
| Nish | 1,183,164,181 |
| Rust scope | 1,132,393,988 |
| Rayon | 1,131,874,075 |

Nish runs 1.045x Rayon's instructions.

**Not yet attributed.** Scope and Rayon run the same instructions, yet
Rayon is faster: the difference between them is scheduling (work-stealing
against one thread per task), not code. Nish is level with scope. A 56 ms
run with spreads of 30% to 64% cannot split Nish's remaining gap between
its 4.5% more instructions and its scheduler.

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

**Cause, as far as measured: not instructions.** Every side runs within
5.5% of the others' instruction counts, yet the times differ by up to
1.8x. Nish's spread is 99%. The four tasks take one lock around each
increment, so the time is set by lock contention and how each runtime's
mutex waits (spinning, parking, `futex`), which cachegrind does not see.
Naming Nish's mutex path as the cause needs a contention profile (`perf`
or `strace -c -f` futex counts), which this run does not have.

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

**Cause, in part: every `add` reloads the array and checks its index.**
There are 3,200,000 adds: 16 rounds × 4 tasks × 50,000. Rust's loop
increments its bin with one `lock incl (%rax,%rdx,4)`. Nish's
`AtomicI32Array.add` (`std/threads.ts`) runs this around the same
`lock incl`:

```asm
mov 0x8(%r14),%r8        ; Job.bins
mov (%r8),%rsi           ; values.length
cmp %rdi,%rsi
jbe <panic>              ; index check
mov 0x10(%r8),%rsi       ; values.data
lock incl (%rsi,%rdi,4)
```

That is five more instructions per add. The `lock` is a full barrier, so
LLVM cannot hoist the loads out of the loop. The bin is `v & 15` and the
array is 16 long, so the index check could be proved if the length were
known.

The five instructions explain about 16M of the 36.5M difference from Rayon.
**The rest is not yet attributed.** Valgrind runs the threads one at a time,
so a join that spins would add instructions here that are not in the
native run.

**Route.** Hoist the loads of `values` and its length above the loop: the
`readonly` length is fixed at construction. Then let `src/bounds.ts` prove
`v & 15 < 16` against it. The fix lands in `std/threads.ts` (the
`AtomicI32Array` layout) and `src/bounds.ts`.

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

**Cause: instruction count.** simdjson finds its structural characters 64
bytes at a time with SIMD (stage 1) and then walks only that index. Nish's
`JsonDecoder` (`std/json-typed.ts`, over `std/json-tokenizer.ts`) uses no
SIMD: the tokenizer reads eight bytes at once only inside a run of digits,
and otherwise steps through the document one byte at a time. Nish already
beats serde_json, which also uses no SIMD scan.

**Route.** A SIMD structural scan in the tokenizer: `nish:simd` 16- or
32-byte classify plus a movemask, in `std/json-tokenizer.ts`. The
per-document count above is the figure that change should move. Which loop
holds the 24M has not been split out, because the binary is stripped; that
split is the first step.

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

**Cachegrind, per document.**

| side | I refs per document |
| --- | ---: |
| Nish | 9,476,968 |
| serde_json | 8,061,633 |

Instructions are 1.18x serde_json's, against a time ratio of 1.28x.

serde_json native was not counted: its AVX-512 code stops valgrind with an
illegal instruction. The native build is slower than the generic one in the
timed run, so the generic one is the one this row loses to more.

**Not yet attributed beyond the count.** Nish runs 1.18x the instructions,
which covers most of the gap. Where in the writer they go (string escaping,
number formatting, buffer growth) is not split out, because the binary is
stripped. The writer is `JsonWriter` and `jsonEncode`
(`std/json.ts`, `std/json-typed.ts`, `std/json-number.ts`). The first step
is a cachegrind run on an unstripped build, read per function.
