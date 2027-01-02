# Nish benchmark suite

Nine programs, each written four times with the same data layout and the same
expression order (so the floating-point results agree bit for bit): Nish
(`.ts`), C (`.c`, `clang -O3`), Go (`.go`, `go build`) and Rust (`.rs`,
`rustc -C opt-level=3 -C panic=abort -C codegen-units=1`). `bench/run.mjs`
builds them all, checks that every binary prints the same checksum, times them
and writes [docs/BENCHMARKS.md](../docs/BENCHMARKS.md). The analysis of the results, and
of every gap over the 10 % target, is in
[docs/wp9-optimisation.md](../docs/wp9-optimisation.md).

```bash
npm run build
node bench/run.mjs                        # everything; ~3 minutes; writes docs/BENCHMARKS.md
node bench/run.mjs --only fib,vec3        # a subset
node bench/run.mjs --runs 10 --warmup 2   # more samples
node bench/run.mjs --n fib=30,sieve=1000000   # other sizes (rewrites the `bench:n` line)
node bench/run.mjs --validate --only fib,sieve --n fib=25,sieve=100000   # what CI runs: checksums only
node bench/run.mjs --no-rust              # skip Rust even when rustc is installed
node bench/run.mjs --no-go                # skip Go even when the go tool is installed
node bench/run.mjs --no-rayon             # skip the Rayon twins of the parallel kernels
```

The report's header describes the **run**, not the checkout that happens to
hold it: the date, the machine, the toolchain versions, and the compiler's own
`--version` line and commit. The checked-in report therefore reads
`nish 0.0.0 (commit c72a68f)` — it was measured before the first release moved
`package.json` off `0.0.0`, and the commit it names is the working commit of
that run. The numbers are still the current compiler's: nothing in either
compiler (stage0 or the self-hosted one), `runtime/` or `bench/` has changed since that run, only the release
plumbing and the version string. Do not correct the header by hand;
`docs/BENCHMARKS.md` is generated, and a header edited to say something the run
did not is worse than a stale one. The next `node bench/run.mjs` on a quiet
machine rewrites the whole file, version line included — which is the only way
to refresh it, since a timing run on a busy machine measures the machine.

`rustc` is looked up on `PATH` and in `~/.cargo/bin`; `RUSTC=<path>` overrides
it and without one the Rust columns are skipped. `go` is looked up on `PATH`,
in `/usr/local/go/bin` and in `~/go/bin`, with `GO=<path>` the override and the
same skip when it is missing. `CC` picks the C compiler (default `clang`).
Build products go to `build/bench/`.

## The programs

| Name | What it measures | Nish flags | Size (`bench:n`) | Checksum |
| --- | --- | --- | --- | --- |
| `fib` | recursive calls, integer add | | fib(40) | `102334155` |
| `nbody` | a class with seven `f64` fields in an array, `Math.sqrt`, field read/write in a nested loop | `--number-mode f64` | 2e7 steps | energy before and after |
| `spectral` | `number[]` reads and writes, `f64` divide, `i32` index arithmetic | `--number-mode f64` | n = 3000 | `1.2742241526449527` |
| `sieve` | `boolean[]` strided stores with bounds checks, 20 passes over one 10 MB array | | n = 1e7 | `13291580` |
| `strbuild` | template literals with a number hole, `+` on immutable strings, the arena allocator | | 131072 pieces | `806394` (final length) |
| `vec3` | a `Vec3` class with methods called in a tight loop, no allocation in the loop | `--number-mode f64` | 5e7 iterations | position and energy |
| `result` | a fallible function returning `Result<number, number>` and one taking it, both by value in a register (WP17); the accumulator feeds the next input, so the loop carries a dependency | | 2e8 calls | `15873` |
| `math` | ten kernels, each its own row (`math/<kernel>`, the kernel named on the command line): `Math.atan2`, `tan` and `hypot` (Nish's from `std/math.ts`, a port of fdlibm; libm in C and Rust, Go's own `math` package in the Go column), `Math.sign` on `i32` and `f64`, `Math.imul`, and float `Math.round`, `min` and `max` with JavaScript's -0 and NaN, and `f32ToBits`; inputs walk a 4096-entry table seeded with NaN, ±0, ±Infinity and the round-half edges, and every result is folded through its f32 bits | `--number-mode f64` | 2e7 libm calls, 1.6e8 for the rest | one line per kernel |
| `treesum` | two kernels, each its own row: `treesum/fn` walks the tree with a free function, `return t.value + sum(t.left) + sum(t.right)` (the self-recursive checked sum [wp9](../docs/wp9-optimisation.md#self-recursive-checked-sums-as-a-loop) measured), and `treesum/method` with a `TreeNode.sum()` method that tests each child for `null` before it calls; the twins use a heap node with two nullable children (`malloc`, `&TreeNode{…}`, `Box`) and the same recursion | | depth 20 (2^20 − 1 nodes), 60 passes | one line per kernel |

Every size is chosen so the C version runs for at least a quarter of a second
on the reference machine (a 2.1 GHz Xeon virtual machine): fib(35) and a
single 1e7 sieve pass finish in 30-40 ms there, too short for the run-to-run
noise of a VM. The `bench:n` comment marks the one line the runner rewrites
for `--n`; the twins carry the same marker.

`result`'s twins are the shapes each language would use anyway: a C struct of
two words — the one `nish --emit-header` declares for
`Result<number, number>` — and Rust's own `Result<i32, i32>`. Go has no such
type, so `result.go` uses the same two-word struct as the C twin; Go's register
ABI returns and passes it in registers, exactly as Go's own `(value, ok)` pair
of results would be. All four are returned and passed in registers, so the four
columns should be the same code; an Nish column well behind them means a
`Result` went back to being a pointer into the arena. The gap this program
used to show, the respelling that did *not* close it and the private per-arm
ABI that did, are in
[docs/wp17-result-abi.md](../docs/wp17-result-abi.md) §4.

`strbuild` has one more version, `strbuild-naive.c`: the same immutable-string
algorithm with a `malloc` per string and a `free` as soon as a string has been
copied into its successor. Against `strbuild.c` (a bump arena that never
frees, i.e. the Nish runtime's model) it isolates what the arena costs and
saves. The Rust version allocates a fresh `String` per concatenation, the same
work as the naive C; the Go version does the same with `s + piece`, except that
a garbage collector, not `free` or an arena, reclaims the intermediates — so
`strbuild` is the one benchmark where the Go column is measuring a GC.

## Data parallelism

Six more programs measure `nish/threads`
([wp29](../docs/wp29-thread-surface.md) §4): five `parallelMapInto` against the
loop it replaces, and one scope whose tasks share a `Mutex`. Each is one Nish
binary that runs the loop when its first argument is `seq` and the parallel
form when it is `par`, and the two runs must print the same checksum. The
first table in `docs/BENCHMARKS.md` gives the loop's time, the parallel time on
every core the machine has, the ratio and the peak memory of both.

| Name | What it measures | Size (`bench:n`) |
| --- | --- | --- |
| `par-compute` | 64 dependent square roots per element, nothing shared and nothing allocated: the cores are the only limit | 2^21 elements |
| `par-alloc` | a string formatted and its bytes summed per element: the body allocates, the compiler says so (NL9012) and each element gives its bytes back | 2^22 elements |
| `par-json-lines` | NDJSON records of mixed widths found by nish/json-lines' `jsonLineSpans`, each decoded into a class of number fields by a `JsonDecoder` in the caller's own `parallelFrom`; the loop is one the bench wrote over the same decode | 400,000 records |
| `par-nbody` | 1024 bodies under gravity, one map per step over 3n probes (one per body and axis), each summing over every other body | 1024 bodies, 16 steps |
| `par-short` | an eight-element map called 2^20 times, each call fed by the last: what calling a map costs when there is nothing to divide | 2^20 calls |
| `par-regions` | a 2^17-element map called 1,000 times, each call fed by the last: what one divided region costs | 1,000 calls |
| `par-histogram` | four tasks bin 50,000 values each into one `Mutex<Hist>`, taking the lock once per value: a lock fought over on every value. `seq` runs the four streams one after another, still locking | 16 rounds |
| `par-histogram-atomic` | the same four streams into one `AtomicI32Array` of sixteen bins, one `add` per value: the same contention on sixteen bins, no lock | 16 rounds |

```bash
node bench/run.mjs --only par            # all of them and their twins; `--only par-nbody` names one
node bench/run.mjs --validate --only par # both runs of each and every twin, checksums only
```

### Against Rust and Go

`par-compute`, `par-nbody`, `par-regions`, `par-histogram` and
`par-histogram-atomic` have twins, so
the second table in `docs/BENCHMARKS.md` compares the Nish `par` run with the
same program in Rust and in Go:

| File | Threads |
| --- | --- |
| `par-<kernel>.rs` | `std::thread::scope`, built by `rustc` with the flags of the main table |
| `par-<kernel>-rayon.rs` | Rayon's global pool (`par_iter_mut`, `rayon::scope` for the histogram), built by cargo as one package in `build/bench/rayon` with the same profile |
| `par-<kernel>.go` | goroutines and a `sync.WaitGroup`, built by `go build` |

Each twin does the same work at the same size (its `bench:n` line follows
`--n`) and must print the checksum the Nish `par` run prints, or the run fails.
The map twins cut the array into one contiguous chunk per thread and run the
first on the calling thread, as Nish's partitioner did before it cut up to
eight pieces per thread for the threads to claim as they finish; the Rayon
twins split as Rayon does. `par-regions`' scope twin starts
its threads on every call, because a scope cannot outlive it; the Rayon twin
and the Go twin are the ones with a pool to compare with Nish's workers. The
histogram takes a lock per value in every language (`Mutex`,
`std::sync::Mutex`, `sync.Mutex`), and `par-histogram-atomic` an atomic add per
value in every language (`AtomicI32Array.add`, `AtomicI32::fetch_add` with
`SeqCst`, `atomic.Int32.Add`), so a lock is never timed against an atomic.

**The same work is not the same checks or the same build**, and the table
says so. Nish keeps its default overflow and bounds checks
(`nish_panic_overflow` and `nish_panic_index` are reached from
`par-histogram`'s `binStream`); the Rust twins build as `--release` does,
bounds-checked and without overflow checks, and Go checks bounds only. Nish's
`--profile speed` links with LTO and neither Rust build does, a small edge to
Nish. In `par-nbody` a Nish probe reaches the bodies through class references
where the twins index an array of structs, which slightly favours Rust and Go.

**How it is timed.** Every binary divides over the same number of threads, the
count Nish's runtime picks here (the cores the process may use, lowered by a
cgroup quota): `bench/run.mjs` sets `NISH_NUM_THREADS`, `RAYON_NUM_THREADS`,
`GOMAXPROCS` and `PAR_THREADS` (which the scope twins read) to it, and the
table records it. The comparison runs whole `--twin-runs` times, three by
default, minutes apart. Each run is eleven interleaved rounds unless `--runs`
says otherwise, after `--warmup`: in each round every binary *and a
byte-identical copy of it* runs once, in an order that rotates by one each
round. In each run, separately for the minimum and the median, Nish is divided
by the fastest other column on that statistic, and the row's band is the
larger of Nish's gap to its copy and that column's gap to its copy. A ratio
reads as faster or slower only outside its band, and as at the band's edge
within half a percent of it. Ratios are printed to three decimals and judged
unrounded. The reading takes every run together: a kernel whose runs fall on
both sides of the band is "noisy, machine-dependent; no claim", and a loss past
1.10x says in how many runs it held. The table prints the spread of the ratios
over the runs and a second table prints every run, because this machine moves
between runs by more than the band inside one run shows. The section stamps
the date, the CPU, the cores, the threads, every compiler's version and the
commit: a run on a branch names the `main` commit the branch grew from,
because a squash merge does not keep the branch's own commits.

**Where Nish lost or loses**, and what has been measured of why. par-histogram is not tuned here:

- `par-regions` lost to Rayon by 1.9x to 2.2x until
  [#619](https://github.com/amritk/nish/issues/619), and the cause was the loop
  each chunk runs, not the pool: `mapRange` in `std/threads.ts` stored each
  element under `if (i < dst.length)`, and that conditional store kept LLVM's
  loop vectoriser off (no `pslld` or `psrad` in the binary, where Rust's
  vectorised `scramble` has both). Testing `dst`'s length in the loop condition
  as well lets LLVM drop the test after the call, and the loop vectorises when
  `f` inlines with no panic path. A body that keeps one does not vectorise,
  before or after #619: an overflow-checked `x + 7`, or a table lookup whose
  index is not proven, branches to its panic on every element. Timed in 11
  interleaved rounds after a warm-up, each binary beside a byte-identical
  copy, par-regions went from 588.9 / 624.0 to 183.3 / 190.6 ms (min /
  median) on one thread, 3.21x / 3.27x against a noise band of 3.3% / 1.5%,
  and from 168.8 / 218.6 to 58.0 / 73.7 ms on four, 2.91x / 2.97x against a
  band of 14.5% / 3.3%. In the table it is ahead of Rayon outside the band on
  the minimum in every run, and on the median in two runs of three, within the
  band in the third. `tests/run.js` pins the vector loop ("par_map_vector").
- `par-histogram`: a contended lock, and the most machine- and load-sensitive
  of the five; read its spread before its reading. What is measured: past 64
  spins `nish_mutex_wait` calls `sched_yield`, 640,000 to 850,000 times a run,
  and a run spends 0.6 to 0.8 s of system time against Go's 0.02 to 0.04 s.
  System time is not the whole story, though: Rust's futex lock spends about
  as much (0.46 s), and in those runs it came out about level with Nish, so
  parking on a futex is not shown to be the cure. Those figures are from an
  earlier session, in which Nish's `par` run took about 274 ms; in the table's
  latest runs it took 139 ms and Rust's 313 ms, with no change to either
  program, so par-histogram moves by 2x and more between sessions on this
  machine. Even the sign is not stable: the latest runs put Nish ahead of Go
  on every minimum and behind it on every median (1.01x to 1.08x), where an
  earlier set put it ahead of Go on every median.
- `par-histogram-atomic`: level with Rust, 0.93x to 1.06x on the minimum and
  1.00x to 1.04x on the median, within 1.10x in all three runs, and ahead of
  Go (58.1 / 68.9 ms against Rust's 62.4 / 69.5 and Go's 92.0 / 104). The bins
  are one `AtomicI32Array`, sixteen counters inline in one buffer as Rust's
  and Go's are, on cache lines nothing else uses (docs/IR_COOKBOOK.md, "an
  atomic array"). With them as sixteen `AtomicI32` objects reached through an
  array, Nish ran 1.59x to 1.95x behind Rust: the objects shared lines with
  each other and with the array's header, which every core reads per value.
  Nish still makes the checks above (an overflow check on `v * 75 + 74` and a
  bounds check per `add`) where Rust makes neither; under this much contention
  the locked add, not the checks, sets the pace.
  A later unpinned run puts it 1.53x to 1.67x behind Rust, with spreads of 45% to 70%
  ([docs/perf-gaps.md](../docs/perf-gaps.md#par-histogram-atomic-slower-than-every-column-111-to-167)):
  the two records disagree, and neither is settled until a quiet-host run.
- `par-nbody`: 1.11x to 1.17x behind Rayon, past 1.10x in all three runs,
  where on `main` at a1a5bf8a it was 0.96x to 1.06x. Part of that is
  [#731](https://github.com/amritk/nish/pull/731), which cuts a divided region
  into up to eight pieces per thread, claimed as threads finish: the same IR,
  linked against the runtime from just before #731 (20a4e65f) and from
  b1bf78f, timed in 3 runs of 41 interleaved rounds after a warm-up on four
  threads, each binary beside a byte-identical copy, went from 54.9–58.8 /
  63.2–65.3 ms to 63.5–63.7 / 67.6–68.9 (min / median): 1.08x to 1.16x slower
  on the minimum and 1.06x to 1.07x on the median, against a band of 1.1% to
  4.2% and 0% to 3.0%. [#743](https://github.com/amritk/nish/pull/743) does
  not touch it: a number map never calls `nish_cross_keep`, and its binary
  links byte-identical to #731's. Each step's map has 3,072 probes, so eight
  pieces a thread is 96 probes a piece, and the cost of each claim is the
  suspect; it is not measured which part of #731 costs it. The rest of the
  move, from 47.4 ms then to 63.1 ms in the table now, is the machine between
  sessions: the pre-#731 binary itself runs at 55 to 59 ms here.

A missing toolchain is a skipped column, never a failure: without `rustc` the
Rust columns go, without cargo or without crates.io the Rayon column goes, and
with neither `rustc` nor `go` the table is not measured and the report keeps
the one it has. Each says so on stderr.

`--only par` rewrites these two tables of `docs/BENCHMARKS.md` and nothing
else: every other section, the header and json-compare's marked section
included, stays byte for byte, and each table says the date, the CPU and the
commit it was measured at, since those may differ from the header's. A report
with no twins' table gets one under the data-parallel table. It writes only
when every parallel kernel ran and nothing else was timed. A subset
(`--only par-nbody`), a report with no data-parallel table, and the map half of
`--only maps,par` leave the file as it was, and the run says so; any run that
times the benchmark tables rewrites the whole report, as a full run does.

**They are not in the instruction-count gate.** It counts under valgrind,
which runs a program's threads one at a time, so a count would say nothing
about what these kernels exist to measure — how the work divides over the
cores — and the partitioner's thread start-up would add a scheduling-dependent
number to it.

## Map layouts

Four more programs are the WP32 layout prototypes
([docs/wp32-map.md](../docs/wp32-map.md) §2). Each is a monomorphic
`string → i32` and `i32 → i32` hash table written by hand in one candidate
layout. None of them uses `Map`, which did not exist when they were written, so
they compile on any compiler that builds this tree.

| Name | Layout |
| --- | --- |
| `map-proto-ordered` | insertion-ordered, a bucket per entry index: the shape `StringMap` (`src/support/map.ts`) had before WP32 S6 |
| `map-proto-ordered-fp` | insertion-ordered, an `i64` bucket holding the full hash above the entry index |
| `map-proto-ordered-fp32` | insertion-ordered, a `u32` bucket holding eight fingerprint bits above a 24-bit entry index, the layout WP32 chose |
| `map-proto-unordered` | unordered: hash, key and value in the bucket |

Each runs five workloads over string keys and then over integer keys: insert,
hit, miss, word count and delete churn. An LCG in the program drives them, with
no I/O. Each prints one checksum line per workload. The twin is not C:
`map-node.mjs` runs the same workloads on Node's global `Map`, and all five
must print the same ten lines. Given `time` as its first argument, each program
also prints every workload's elapsed nanoseconds to stderr. It measures around
the workload alone, so the table is not process wall time.

### The global `Map`, measured

Three more programs time the `Map` that shipped ([docs/wp32-map.md](../docs/wp32-map.md)
§10) on the same workloads, so every checksum line they print is one of the
ten `map-node.mjs` prints, and the unordered prototype's row is the same work.
Each runs two variants, and checks in the program that both reach the same
checksum:

| Name | Variants | Comparison | Node twin |
| --- | --- | --- | --- |
| `map-wordcount` | `fused`: `counts.set(w, (counts.get(w) ?? 0) + 1)`, one probe a word; `double`: a `get` into a `const`, then the `set`, which §9.1 leaves unfused, two probes a word | (b), on §2's `count` | `map-wordcount.mjs` |
| `map-presize` | `grow`, and `reserve`: `reserve(m, n)` from `nish/map` before the first insert | (c), on §2's `insert` | `map-presize.mjs`, where `reserve` is `nish/map`'s own body and does nothing |
| `map-vs-stringmap` | `map`: all ten workloads on `Map`; `stringmap`: `insert`, `hit`, `miss` and `count` on `StringMap`, which is `string -> i32` and has no `delete` | (d) | `map-node.mjs` |

`StringMap` is compiler-internal, so `map-vs-stringmap.ts` carries a copy of
it, lines 28 to 204 of `src/support/map.ts` between two marked rules, and the `bench`
check in `tests/run.js` fails when the copy is no longer a verbatim part of
`src/support/map.ts`. Given `time [variant]`, each program prints its workloads'
elapsed nanoseconds to stderr; naming a variant runs it alone. The runner times
every variant, and every twin, in a process of its own, because in one process
the second variant would run on the memory the first left, and under Node on a
warm JIT. `map-presize grow` and `map-presize reserve` are also each run once
for their peak RSS.

```bash
node bench/run.mjs                                  # everything; the map tables go to docs/BENCHMARKS.md
node bench/run.mjs --only maps                      # the seven map programs at 2^16 and 2^20; tables to stdout
node bench/run.mjs --only maps --n maps=1048576     # one size
node bench/run.mjs --validate --only maps           # checksums only, against Node's Map
```

The full run times the seven programs and their twins at two sizes, 2^16 keys,
inside the last-level cache, and 2^20, outside it, and writes comparisons (a)
to (d) to `docs/BENCHMARKS.md`, each cell `min / median`, with the cells whose
median is more than 5% above their minimum named under the tables. The columns
take turns round by round, so a slow stretch of a shared machine falls on all
of them. `--only maps` prints the same tables and writes nothing. `--n
maps=<n>` picks one size for all of them: `n` is the key count and must be a
power of two, because the workloads draw a key index by masking.
`tests/run.js` validates all seven at `n = 1024` in its `bench` check, and
holds the three measurements to no performance warning.

**They are in the instruction-count gate**, at `n = 16384`. They are
single-threaded, and they read the clock only when timing. `--instructions
--runs 3` counted each three times with a spread of 0. They are the only
hash-table code the gate holds, so a codegen regression in a probe loop, or in
`std/collections.ts`, moves their counts and no other program's.

## Rules

- **Same algorithm, same order.** The twins are transliterations: the same
  loops, the same temporaries, the same left-to-right evaluation. No
  `-ffast-math`, no `-march=native` for C; Rust gets a separate
  `-C target-cpu=native` column because that is what Rust programmers commonly
  ship with. Go has no such knob — `go build` has one optimisation level and
  targets the baseline amd64 — so it gets one column, which is also what a Go
  programmer ships.
- **Same memory model where the language allows it.** C, Go and Rust objects
  are heap allocated (`malloc`, `&T{…}`, `Box`) like the arena objects in
  Nish; arrays are indexed with a 32-bit index converted to the native
  width. Rust's and Go's bounds checks stay on (`Vec` and slice indexing), like
  Nish's — no `-gcflags=-B`. Go's garbage collector runs at its default
  `GOGC=100`; only `strbuild` allocates enough for that to show.
- **Constants fold the same way.** A Go untyped constant expression is folded
  in arbitrary precision and rounded once, where C, Rust and Nish round
  every step to `f64`; `nbody.go` therefore spells its constants as typed
  variables, or one ULP in `SOLAR_MASS` would move the last digits of a
  chaotic system's final energy. Go does not fuse multiply-add on amd64, so no
  version needs to suppress FMA.
- **A program adapted from elsewhere keeps its notice.** `nbody` and
  `spectral` are adapted from the Computer Language Benchmarks Game, so each of
  their four versions starts with the upstream program's name, contributors and
  copyright, and names [`LICENSE-benchmarksgame.md`](LICENSE-benchmarksgame.md);
  [`awfy/`](awfy/) carries its own licence. A new benchmark ported from
  somewhere follows [`.claude/licensing.md`](../.claude/licensing.md).
- **One checksum per program.** Outputs are compared token by token; numeric
  tokens must agree to 1e-9 relative, which lets `%.17g`, Rust's `{}`, Go's
  `%v` and Nish's JavaScript-style shortest round-trip formatting print
  the same double differently. A mismatch fails the run, and the CI test in
  `tests/run.js` (`WP9: bench`) validates `fib` and `sieve` at small sizes on
  every push.
- **Timing.** Wall time of the whole process, `process.hrtime.bigint()`
  around `spawnSync`, one warm-up run then five timed runs; the table shows
  minimum and median. Process start-up (about 1 ms) is included and identical
  for every column.
- **Sizes.** Every binary is stripped: Nish through `scripts/build.sh`
  (`-s`, section GC, LTO), C with `-s`, Rust with `-C strip=symbols`, Go with
  `-ldflags=-s -w`. The Nish `size` profile (`-Oz`) gets its own column.
  A Go binary still carries the runtime, the scheduler and the collector, so
  its floor is about a megabyte and the column is not a like-for-like one.
- **Memory.** Peak RSS of one run, from `wait4`'s `ru_maxrss` via
  `bench/rss.c`.

## Columns

| Column | Build |
| --- | --- |
| Nish | `nish <src> [--number-mode f64] --link <exe> --profile speed` |
| Nish (size profile) | `--profile size`, size table only |
| C `-O3` | `clang -O3 -s <src> -lm` |
| C `-O3` naive | `strbuild-naive.c` only |
| Go | `go build -trimpath -ldflags=-s -w` |
| Rust `-O3` | `rustc -C opt-level=3 -C panic=abort -C codegen-units=1 -C strip=symbols` |
| Rust native | as above plus `-C target-cpu=native` |

The `Nish / Go` and `Nish / Rust` columns divide the Nish
minimum by that language's minimum. The WP9 target is 1.10x or better for loop
and math code, and it is set against Rust: Go is reported for scale, not as a
gate.

## Are We Fast Yet

`bench/awfy/` holds Nish ports of seven of the
[Are We Fast Yet](https://github.com/smarr/are-we-fast-yet) benchmarks —
Bounce, List, Mandelbrot, Permute, Queens, Storage and Towers — with their
harness as `main.ts`, which makes the directory one multi-module program of the
self-hosting corpus (`tests/self/corpus.js`). They are not twins: there is no C
or Rust version to compare a checksum with, because each benchmark checks its
own result (`verifyResult`) and the harness panics when one is wrong. They
come from the port in `benchmarks/Nish/` of
[amritk/are-we-fast-yet](https://github.com/amritk/are-we-fast-yet) and keep
its code, under the licences in [awfy/LICENSE.md](awfy/LICENSE.md), with one
change: `Storage.benchmark` no longer brackets its tree with an arena scope
of its own, because the compiler gives it that scope itself
(the automatic arena scope in [docs/LANGUAGE.md](../docs/LANGUAGE.md#memory-model),
item 2). The rest is housekeeping: the harness is `main.ts` rather than
`harness.ts`, Mandelbrot's `escape` is `escaped` and `isKnownBenchmark` has a
concise body, both for the linter, and Mandelbrot's header names the licence
its kernel carries. The harness still releases the arena after
every measured iteration, standing in for the collector the other ports have.

```bash
node bench/run.mjs --only awfy              # build checked, time all seven
node bench/run.mjs --validate --only awfy   # one iteration of each, results verified
build/nish bench/awfy/main.ts --link build/awfy-harness --profile speed
build/awfy-harness Queens 30 1000           # benchmark, outer iterations, inner iterations
```

`--only awfy` builds the harness with `--profile speed` and nothing else, so
bounds checks stay on, and runs each benchmark for 30 outer iterations at the
inner counts the AWFY suite uses (Permute 1000, Queens 1000, Towers 600, List
1500, Bounce 1500, Mandelbrot 500, Storage 1000). It prints the median of the
last 20, with their minimum and maximum; the first 10 are the warm-up. It
writes nothing to `docs/BENCHMARKS.md`, and it runs only when `--only` names
it. `--validate` runs one outer and one inner iteration of each and fails when
any exits non-zero, and `tests/run.js` runs it in its `WP9: bench` check with
`fib` and `sieve`. The numbers against 0.10.0 and the profile of the gap to
C++ are in
[docs/wp9-optimisation.md](../docs/wp9-optimisation.md#are-we-fast-yet), and
[round 2](../docs/wp9-optimisation.md#are-we-fast-yet-round-2) re-measures
them after #217, with the reason a benchmark can move by 5 to 20% on one
virtual machine when neither its code nor its instruction count has: wall time
on this suite is sensitive to where the hot loop falls against 64-byte lines.
Read a timing change here against its instruction count first.

## Goose

`bench/goose/` holds Nish ports of five programs from the benchmark suite of
[Goose](https://github.com/aardappel/goose): tree, bintrees, records, strlist
and words. `bench/goose/run.mjs` builds each program with both compilers,
checks that the checksums match, and compares wall time, peak RSS and
stripped binary size. Goose is not vendored; its
[README](goose/README.md) says how to clone and build it, and lists the
results and the cause of each gap.

## Blood

`bench/blood/` holds Nish ports of the five Benchmarks Game programs in the
suite of [Blood](https://blood-lang.org): nbody, spectral-norm, fannkuch-redux,
mandelbrot and binary-trees. `bench/blood/run.mjs` builds each one in Nish,
Blood and C, checks that all three print the same bytes, and compares wall
time, peak RSS and stripped binary size. Blood is not vendored; its
[README](blood/README.md) says how to get it, and has the results.

## Instruction counts

Wall time on a virtual machine moves by more than a codegen regression of a few
percent, so a regression can hide in the noise of the table above. What the
compiler emits is also caught by a number that does not move:
the instructions each program executes, counted by valgrind's cachegrind.
`bench/instructions.json` holds one count for each of the 143 programs, and one for the compiler
itself (`self-compile`, below): the
first eight above (`treesum` is not counted), the four map layout prototypes, the three `Map` measurements,
the seven AWFY ports, fifteen crypto kernels (the twelve of
`bench/crypto/`'s families, `hash/`'s SHA3-256, `kem/`'s ML-KEM-768
decapsulation and ML-DSA-65 verification among them, with HMAC-SHA-256 and HKDF-SHA-256, and
`bench/jwt-verify`'s HS256 `verify`), one `nish/gfx` program counted with nothing drawn
(`gfx-raytrace`), `json-fields` (`bench/json-fields/`), `std-ui-import-tokens` (`std/ui/import-tokens.ts` itself, over `bench/std-ui-tokens.json`), `sound-ears-measured` (`tests/link/sound_mixer/measured.ts`, the table of `nish/sound/ears-measured`), `net-dispatch` (`tests/link/net_dispatch/counted.ts`, six requests answered by `nish/net/dispatch`, each with and without a deadline), `builder-loop` and a hundred programs that drive the
std/ modules the panic ratchet counts (`std-threads`, `std-json-typed`,
`std-json-constraints` for `nish/json-constraints`' checks under a typed decode's `constraints`,
`std-json-coerce` for `jsonDecodeCoerce` over clean, string-spelled and incomplete records,
`std-cli-args`, `std-http1`, `std-router`, `std-ring`, `std-net-quic-packet`, `std-net-tls-record`,
`std-net-tls12`, `std-net-dns-message`, `std-net-http2-frame`, `std-net-http2-client`, `std-net-static`,
`std-net-quic-streams`, `pg-codec` and `pg-carrier`
for the PostgreSQL client, and `std-compress-deflate`, `std-compress-inflate`,
`std-compress-checksum`, `std-compress-gzip` and `std-compress-inflate-reader` for `nish/compress`, which all
read the same 64 KiB of generated text, and `std-term-frame`, `std-raster` and `std-synth` for
the terminal's `Screen`, `nish/raster`, `nish/synth` and the `nish/host` modules
a browser game draws and plays through, `sound-foley` for every kind of sound
`nish/sound/foley` and `nish/sound/effects` make, `sound-guns` for every kind of sound
`nish/sound/guns` makes and a shot in the world, `sound-ambience` for a second of
each bed of `nish/sound/ambience`, `sound-parts` for every part of `nish/sound/parts` over
blocks of 128 samples, `sound-mixer` for `nish/sound/mixer` with 64 voices heard
(`sound-wasm.mjs` takes its times by the number of voices, natively and as WebAssembly), `sound-music` for a whole song of `nish/sound/music`
played by every instrument of `nish/sound/instruments`, `sound-full` for the full mix, 64 moving
voices in a room with five walls under that song (`sound-wasm.mjs --only full` takes its times), `sound-compose` for the bars `nish/sound/compose` writes, `sound-room` for `nish/sound/room` with
eight voices that echo off five walls in rooms that change, `std-temporal-arith`, `std-temporal-format` and
`std-temporal-parse` for `nish/temporal`'s arithmetic, writers and readers, `std-base64-encode` for
`nish/base64`, `std-fsm-step` for a `nish/fsm` machine's `step`, `next` and `effect`, `std-math-kernel` for `nish/math`'s kernels and exact decimal readers, `std-yaml-parse` for
`nish/yaml`'s parser, `std-yaml-json` for `nish/yaml-json`, `nish/yaml-write` and `nish/yaml-lines`, and
`std-json-equal` for `nish/json-equal` over `nish/json-value`, `std-json-value-parse`,
`std-json-value-reuse` and `std-json-value-read` for a `nish/json-value` document grown from
empty, grown again in place and read back node by node, `std-yaml-json-load` for
`YamlJsonLoader` filling a fresh document from anchored and merged YAML, `std-regex` for
`nish/regex`'s compile, `test` and `findAll` with and without a literal prefix, `std-glob` for
`nish/glob`'s compile and match in both dialects, `std-property` for `nish/property`'s `checkProperty` over 20,000 cases that hold, reported through a `nish/testing` suite, `std-collate` for
`nish/collate`'s `collateCompare` over ASCII, accented, out-of-order and contracted names, `std-case` for
`nish/case` behind `toUpperCase` and `toLowerCase` of ASCII, Greek and Cyrillic, characters that become several and words that end in a sigma, and `std-text`
for `nish/text`'s `splitLines`, `trim` and `indexOfAny`, `std-failure` for
`nish/failure`'s error chains, `temporal-tzif` for `nish/temporal-tzif`'s TZif reader, and `json-feed` for twenty-object feeds written
from `copyBytes` fragments, `jsonPutString` and `putDecimalI32`, `record-json` for a
class record's array fields written as JSON through a byte buffer held in a field, `std-bytes-index-of-byte` for
`indexOfByte`, `std-json-lines` for `jsonLineSpans` and `jsonLinesCheck`, and `std-date` for `nish/date`'s
`dateUTC`, UTC field readers and `toISOString`, the WP95 coverage rows `std-cli-flags`, `std-json-pointer`, `std-release`, `std-net-protobuf`, `std-net-multipart`, `std-net-dns-config`, `std-crypto-bcrypt`, `std-net-qpack`, `std-term-rate`, `std-term-probe` and `std-gfx-scale` for the modules their names give (`docs/wp95-adoption.md` → "Coverage rows"; six build with `--allow-panics` through `run.mjs`'s `EXTRA_ARGS`), with `std-net-multipart-random` for a `MultipartWriter` on boundaries drawn at random, `std-signals` for `nish/signals` under a 64-row list, `std-ui-node` for `nish/ui/node` and `nish/ui/dirty` under a page of 64 bound rows,
`std-ui-layout` for `nish/ui/layout` under a wrapping page of 24 cards,
`std-ui-app` for `nish/ui/app` and `nish/gfx/input` under a column drawn with no window,
`std-gfx-math` for `nish/gfx/mat4`, `nish/gfx/quat`, `nish/gfx/cull`, `nish/gfx/ray` and `nish/gfx/ease` in a frame of 64 things,
`std-gfx-skin` for `nish/gfx/skin` posing 18 characters of 17 joints a frame, each mixed from two poses,
`std-gfx-noise` for `nish/gfx/noise` at each place of a stretch of ground: its height, the wind and the stones on it,
`std-gfx-models` for `nish/gfx/solids` and `nish/gfx/merge` making one of every shape a round and folding four copies of each into one mesh,
`std-gfx-models.curves` for `nish/gfx/curve` and `nish/gfx/sweep` making one of every curve and shape a round and riding one curve at 4,096 distances,
`std-gfx-drawing` for `nish/gfx/drawing` painting a grass texture of 15,000 short strokes and 90 radial gradients, and with `nish/gfx/lettering` and `nish/font/ttf` a scoreboard repainted 20 times,
`std-ui-paint` for `nish/ui/paint`, `nish/ui/display-list` and `nish/ui/paint-cpu` under a panel of 8 rows drawn with no window,
`std-ui-controls` for `nish/ui/controls`, `nish/ui/events` and `nish/ui/focus` under a page of 8 rows of controls,
`std-ui-scroll` for `nish/ui/scroll` and `nish/ui/virtual-list` under a list of 1,000,000 rows and a measured one of 4,096,
`std-ui-text-input` for `nish/ui/text-input` and `nish/gfx/text` under two fields typed in, pasted into, undone and composed in,
`std-ui-tokens` for `nish/ui/tokens` and `nish/ui/theme` over a design token file of 8 groups,
`std-font` for `nish/font/ttf` and `nish/font/raster` over the font in `tests/fonts`,
`std-png` for `nish/png` over the three pictures `bench/std-png.*.png`,
`std-ui-text` for `nish/ui/text` and `nish/ui/atlas` under a column of 8 texts in that font,
`std-ui-editor-text` for `nish/ui/editor/buffer`, `nish/ui/editor/commands` and `nish/ui/editor/moves` over 50,000 lines (run by itself with `start`, `middle` or `end`, it times one edit there),
`std-ui-editor-tokens` for `nish/ui/editor/tokens`, `nish/ui/editor/expand` and `nish/ui/editor/complete` over 2,000 lines (run by itself with `update`, `view`, `complete`, `miss` or `expand`, it times that alone, and over 33,000 lines with `large` after it),
`await-all-nowait` for an `awaitAll` whose members never wait, `std-credential` for `nish/credential`'s `accounts` and `get` over a store of four accounts, `std-json-recover` for `nish/json-recover`'s `read` of 4,000 members the strict parser refused, `std-json-schema` for `nish/json-schema`'s `compile` and `validate` over 64 orders of which 16 are invalid, `std-json-schema-file` for `nish/json-schema-file`'s `compileFile` of a schema split over three YAML and two JSON files under a root, and `std-net-sse` for an `SseParser` over a stream of 32 events, fed 1400 bytes at a time; `--only std` names them, and the pool is pinned to one thread
with `NISH_NUM_THREADS=1` so a runner's core count does not move the count). `npm test`
fails when any of them runs more than 0.1% above its count.

`std-credential` reads files the harness makes: its row's
`fixture` in `run.mjs` plants the store in the run's directory and adds
`XDG_CONFIG_HOME=/proc/self/cwd` to the pinned environment. It counts reads
only, because `set` and `delete` draw a random token.

**The compiler's own speed is a row.** `self-compile` counts the compiler under
test (`--compiler`, `build/nish` by default; `node tests/run.js instructions`
hands it `build/nish-test`, which the seed builds from `src/`) compiling
`src/compile.ts` to IR alone: `--profile speed`, `-o <dir>/`, the
`--allow-panics` that `bench/compiler.mjs`'s `compileArgv` adds to every bench
compile, and no link, so clang and lld are not in the count. It runs from the checkout
root with relative paths. A copy of the checkout at a path 57 characters longer
counted 12,521,522,016 against 12,520,201,415 (+0.011%, inside the tolerance),
and two runs in one place agree to the instruction. `--only self` counts it
alone, in about a minute. Since `build/nish-test` is the seed's build of `src/`,
the row moves with both: a change to `src/` that makes the compiler do more
work raises it, and so does a seed bump whose codegen is slower. Either is a
rise like any other, named with `--raise self-compile --why "..."`. WP95's
rewrites of `src/` may not raise it ([`docs/wp14-selfhost.md`](../docs/wp14-selfhost.md) §2).

`record-json`'s before/after comparison has its own runner, which builds
`bench/record-json.ts` with two compilers and checks each build's output
against `JSON.stringify` before measuring:

```sh
node bench/record-json/run.mjs --base <main's build/nish>              # five interleaved pairs, counts and wall time
node bench/record-json/run.mjs --base <nish> --pairs 9 --cpu x86-64-v3 # more pairs, both builds for one CPU
```

It prints the median instruction count and wall time of each side, their
change against the base, and the A-vs-A band of the base against a
byte-identical copy of itself.

Every git-tracked `std/` module is either reached by one of those programs or
listed in `bench/instructions-exempt.txt`, one `std/<module>.ts: <reason>` a line:
`node tests/run.js instruction-coverage` compiles each program
`node bench/run.mjs --entries` names, with its `.args`, reads the `std/` files
its `--emit-panics` report names (so a module only an implicit load brings in,
`nish/collections` for a `Map`, counts), and fails naming every module neither
reached nor listed. `nish/regex` and `nish/collections` must be reached, never
listed. The file only shrinks: a line with no real reason, a line whose module a
program now reaches, and a longer list than the check pins all fail.

```bash
node bench/run.mjs --instructions            # count every row and print them against the baseline
node bench/run.mjs --instructions --check    # ...and exit 1 when one is more than the tolerance above it
node bench/run.mjs --instructions --update   # rewrite the counts in bench/instructions.json
node bench/run.mjs --instructions --update --raise fib --why "..."   # ...letting fib rise, recorded in `raises`
node bench/run.mjs --instructions --runs 3   # count each three times; the spread column should read 0
node bench/run.mjs --instructions --only Queens,fib   # a subset (`awfy` names the seven ports, `maps` the four prototypes, `crypto` the fourteen kernels)
```

Each program is built as the timing mode builds it: `--profile speed`, the
flags in its `.args`, bounds checks on, and the AWFY harness from
`bench/awfy/main.ts`. Each one then runs once under `valgrind --tool=cachegrind
--cache-sim=no`. The size is the `n` or `inner` beside the count in
`bench/instructions.json`. The AWFY ports run at the suite's own inner counts, and
the bench programs are sized to about 300 million instructions each. strbuild
is the exception and runs at its full `bench:n`. Mandelbrot has to run at 500,
because its `verifyResult` knows only 1, 500 and 750. The whole check takes about 16
seconds on a 2.8 GHz Xeon virtual machine, builds included.

**The whole process is counted.** That includes the dynamic loader and glibc's
start-up, about 120 thousand instructions of each count. Counting only `main`
would need either symbols, which a `--profile speed` binary does not keep, or
glibc's debug symbols to tell its code apart from the program's. CI's runner has
neither. So the start-up stays in the count, and whatever about it could vary
from one host to the next is pinned instead:

- **The environment.** The child's environment holds the pins below
  (`GLIBC_TUNABLES`, the runtime's kernel choices and `LD_PRELOAD`) and
  nothing else. The loader scans every variable, and each one costs about 500
  instructions. This container's inherited 7.6 KB environment added 97,461 to
  fib, and a 64 KB variable adds 551.
- **argv[0].** The program runs as `./fib` from its own directory, so the
  checkout's path never reaches it. A 168-character absolute path added 151.
- **glibc's string routines.** glibc picks a `memcpy` and a `memset` for the
  CPU it finds, and switches strategy (`rep movsb`, non-temporal stores) at
  thresholds it derives from the cache sizes. Each choice executes a different
  number of instructions for the same copy. Left alone, strbuild counted
  72,136,198 here, 61,606,752 with a smaller non-temporal threshold, and
  50,457,172 with ERMS masked, a 30% spread for one binary. Storage moved 0.4%. The
  tunables in `PINNED_LIBC` (`bench/run.mjs`) send every x86-64 host to the SSE2
  baseline routines, with no `rep` string instructions and no non-temporal
  path. With those pinned, changing the cache sizes glibc sees moves strbuild
  by at most 3,315 instructions (0.006%) and Storage by at most 3,324
  (0.0008%).
  The program's own code is the same on every host already: `--profile speed`
  does not pass `-march`.
- **The runtime's kernels.** `NISH_SIMD=base` sends the search kernels of
  `runtime/runtime-simd.c` to their SSE2 path, and `NISH_AES`, `NISH_CHACHA20`
  and `NISH_SHA256` set to `soft` send the crypto kernels to their portable
  code (`PINNED_SIMD` and `PINNED_CRYPTO` in `bench/run.mjs`), whatever AES,
  AVX2 or SHA instructions the host has. `NISH_CRC32` and `NISH_ADLER32` set
  to `soft` (`PINNED_CHECKSUM`) send CRC-32 and Adler-32 to the Nish walks of
  `std/compress/checksum.ts` instead of a carry-less multiply or vector kernel.
- **The hash key.** A string-keyed `Map` or `Set` seeds its SipHash key from
  `getentropy` before `main`, and each key lays the same strings out
  differently. Unpinned, map-presize counted from 70,038,447 to 70,286,417
  (+0.35%) between two runs of one binary, and five counts of map-wordcount,
  map-presize and map-vs-stringmap spread by 168,476, 121,100 and 669,844.
  Each counted run preloads `bench/fixed-key.c`, a `getentropy` that returns
  fixed bytes, as `./fixed-key.so` from the program's directory. All
  twenty-two programs counted before the crypto kernels joined then count
  with a spread of 0. Loading it costs about 13
  thousand instructions a run. Only this harness builds or names it: a
  shipped binary still seeds from the system.

**Measured determinism, at `4fed2b7`.** Three counts of each program in one run,
and a second run of the whole set, agree to the instruction for thirteen of the
fourteen. Storage moves by up to 56 instructions, because the AWFY harness prints
its own elapsed time and the number of digits varies. Turning ASLR off
(`setarch -R`) changes nothing.

**The tolerance is 0.1%,** stored in the file as `tolerance`. The largest effect
measured above, after pinning, is strbuild's 0.006%, so 0.1% leaves a
sixteenfold margin for anything else that differs between runners, such as a
glibc patch release or a kernel's vDSO. It does not cover a different glibc
minor and valgrind: `map-proto-ordered` reads 0.553% apart between this
container and CI's runner ("Which environment a count is from", below). A
looser bound would have cost real
regressions: switching off the bounds prover in `src/analysis/bounds.ts` costs Queens
0.858% and changes no other benchmark by more than two instructions. A count below
its baseline by more than the tolerance does not fail. `--check` prints a note,
and the next `--update` makes the gain the new bar.

**The check checks itself.** `npm test` only ever sees `--check` pass, which
would not notice a comparison turned the wrong way round. So before it compares
anything, `--check` runs its own comparison on three made-up counts against a
baseline of 100 million: twice the tolerance above has to read `REGRESSED`,
twice below has to read as a gain, and the baseline itself has to read `ok`.
If one does not, it exits 2 and names the count it misread.

**Raising a baseline.** `--update` writes the counts it measured, the valgrind
version and the commit, and leaves the sizes and the tolerance alone. The
file-level `commit` and `valgrind` describe every count, so only an update of
every row restamps them. `--update --only Queens` stamps a `commit` and
`valgrind` on the Queens entry alone, and the next full update clears them. Those two
are edited by hand. A count falls, or appears for a new row with no stored
count, without anything more. A count can rise only when it is named:

```bash
node bench/run.mjs --instructions --update --only fib --raise fib --why "inlines the bounds check it used to call" --pr 2450
```

`--update` refuses, writes nothing and exits 1 when a count rises above its
baseline by more than the tolerance and `--raise` does not name its row, or
when `--raise` names a row the update does not raise. `--raise` takes a comma
list and needs `--why`, and `--pr` is optional. Each raise it writes appends an
entry to the file's `raises`, one per line, like this made-up one:

```json
{ "row": "fib", "from": 410318065, "to": 412000000, "why": "inlines the bounds check it used to call", "pr": 2450 }
```

An entry with `"pr": null` is filled in once the pull request has a number.
`bench/run.mjs` refuses a file whose `raises` is missing or holds an entry that
is not that shape: `to` above `from`, a reason that is not blank, and `pr` a
number or null. It also refuses a stored count that is not a positive integer. The pull request still shows the table `--update` printed and
says in its body what the compiler now does that it did not, and why that is
worth the instructions. Resizing a program changes its count as well, so a
resize that raises one is a named raise of its own.

The comparison looks for one entry from the base's count to the head's. Two
updates in one pull request that raise the same row write two entries, A to B
and then B to C, and neither is A to C. Restore the file from the base
(`git checkout origin/main -- bench/instructions.json`) and run the update
once more, so it writes a single entry from the base's count.

`scripts/instruction-raises.mjs` holds a change to the file to that rule:

```bash
node scripts/instruction-raises.mjs <base.json> <head.json>
```

It prints each row's base count, head count and change as a Markdown table, to
stdout and to `$GITHUB_STEP_SUMMARY` when that is set. It exits 1 when a row
rose by more than the tolerance and the head's `raises` has no entry with that
row and those exact `from` and `to` counts beyond the ones the base's `raises`
already holds. An entry for an earlier raise of the same row does not cover a
new one, even one between the same two counts after the row fell back: the
update that raises it again appends a second entry. It also
exits 1 when the head keeps a row but drops its count, which would let the
count come back later as a new row. The tolerance is the smaller of the two
files', so a change cannot widen its own band, and a head that widens it gets a
line saying so. A fall, a change within the tolerance, a new row and a removed
row are listed and pass. A file it cannot read, or one whose `tolerance`,
`programs`, `raises` or `wasm` is malformed, exits 2. That includes a count that is not
a positive integer. `tests/run.js`'s
`instruction-raises` checks run it on the fixture pairs in
`tests/fixtures/instruction-raises/`. They run `--update` on a temporary copy
of this file through two test hooks: `--baseline <file>` reads and writes the
copy, and `--counts <file>` supplies the measured counts, so neither valgrind
nor a build is needed.

**The count under `wasm`.** The sound a page plays runs as simd128 WebAssembly,
where V8 and not LLVM writes the last machine code. So `sound-full` has a second
count, in the `wasm` field of the same file:

```bash
WASI_SYSROOT=/usr node bench/sound-wasm.mjs --count            # the count beside the baseline
WASI_SYSROOT=/usr node bench/sound-wasm.mjs --count --check    # exits 1 above the tolerance
WASI_SYSROOT=/usr node bench/sound-wasm.mjs --count --update   # writes it
```

It builds the program with simd128, runs it in Node under cachegrind at the two
numbers of `blocks` the row stores, and divides the difference by the blocks between
them. Starting Node and compiling the module are in both runs, so they cancel. What
is left is the instructions of one block of 128 frames.

V8 generates other code in another version, for another CPU and when a helper thread
finishes at another moment. So the field names the one Node version the count holds
for and the flags that fix the rest, and `--check` and `--update` exit 2 under any
other version. The field has a `tolerance` of its own, which widens no native row's.
To move CI to another Node version, change `node` in the field and run `--update`
under that version in the same pull request.

A rise is named as a native one is, with `--raise wasm/sound-full --why "…"`, and
its entry goes in the same `raises`. `scripts/instruction-raises.mjs` compares the
rows under `wasm` too, as `wasm/<program>` and at the field's tolerance, and
`bench/run.mjs --update` leaves the field as it was.

**Where it runs.** `tests/run.js` runs `--instructions --check` with the compiler
under test. The counts are only meaningful on x86-64 Linux, and valgrind does not
run on macOS. So on any other host, or where valgrind is not on `PATH`, the check
is a counted skip that names the reason. CI's Linux job installs valgrind beside
LLVM, so the check runs there on every push. On a pass, `tests/run.js` prints
the whole table, so each runner's own counts are in its log.
`sound-wasm-count` is the check of the count under `wasm`. It needs clang,
`wasm-ld`, a WASI sysroot and the Node version the field names as well, and it is
a counted skip that names whichever is missing.

**Which environment a count is from.** The file-level `valgrind` and every
entry stamped `valgrind-3.22.0` were counted in a cloud container with glibc
2.39. `map-proto-ordered`, stamped `valgrind-3.26.0`, was counted on CI's
runner, which has glibc 2.43 and valgrind 3.26. A count depends on the
environment's glibc and valgrind, so a rise smaller than the gap between two
environments' counts fails on one and passes on the other. Two did (#1727).
Both programs' IR is byte for byte the same across each pair of releases
below, and putting the newer commit's `runtime/` into the older install moves
the count by the full amount:

- **strbuild, +0.312%** (53,767,351 to 53,935,041), at 2f4f8e30, which gave
  each `awaitAll` lane its own region (HF-13). `nish_arena_release`,
  `nish_arena_keep` and `nish_free_until` now test a chunk's carved bit, about
  1.3 instructions for each of the 131,072 pieces.
- **map-proto-ordered-fp32, +0.192%** (238,334,288 to 238,792,901), at
  6074bbec, which added regions to the runtime. Its message records the cost:
  LTO no longer inlines `nish_str_from_i32` into the map loop, about 458
  thousand instructions a run. That commit raised `map-proto-ordered` and
  `map-proto-unordered` for it, but not this program, which runs the same
  loop. 377be32b, which moved the string code into `runtime/runtime-text.c`,
  took back 130,942 of it.

CI passed both rises on every push from those commits to 50df343f, and this
container failed both. CI's counts were not printed then, so how far below the
container's they sit is not known. Both baselines are raised to this
container's counts at 50df343f, stamped `valgrind-3.22.0`. In the same run,
`map-proto-ordered` read 0.553% below its CI-counted baseline. Raise a
baseline in the environment its entry's stamp names. An entry with no stamp is
the file-level one.

## Crypto against other languages

[`crypto/`](crypto/README.md) holds the crypto twins: each family, such as
`crypto/hash/` (SHA-256, SHA-512, HMAC-SHA256, HKDF), is one program per
language over the same inputs. The languages are Nish, OpenSSL's libcrypto in
C, Go's standard library, RustCrypto and `node:crypto`, each with a portable
column where the library can switch its assembly off. `crypto/run.mjs` checks
that every program prints the family's pinned checksums and times them in
interleaved rounds beside a copy of the Nish binary, the noise band. It writes
the `crypto` block of docs/BENCHMARKS.md, which `bench/run.mjs` carries over
when it rewrites the file.

```bash
node bench/crypto/run.mjs --validate               # what CI runs: every checksum, and the portable proof
node bench/crypto/run.mjs --record                 # time every family; rewrite the crypto block
node bench/crypto/run.mjs --only hash --out x.md   # time one family into a file of its own
node bench/run.mjs --only crypto                   # --record, from this runner (no --no-rust or --no-go)
```

The two drivers below time Nish against itself only: they are baselines for
one kernel's own work packages, not comparisons with other languages.

## AES-GCM

`aes-gcm.ts` times the AEADs on the sizes a server seals and opens. AES-128-GCM
seal and open run on 16 KiB, a full TLS record, and on 1,200 bytes, a QUIC
packet. ChaCha20-Poly1305 runs on the same sizes, and `aesHeaderMask` on
16-byte samples. It is
[WP38 S5](../docs/wp38-simd.md#s5-aes-gcm-the-baseline)'s baseline, and the
measure the AES kernel is judged by. It is not in this suite's tables, and it
has no twins. `aes-gcm.mjs` builds it and drives it:

```bash
npm run build
node bench/aes-gcm.mjs --check                      # one short run; its checksum against the pinned one
node bench/aes-gcm.mjs --self --runs 15             # the baseline against a copy of itself: the noise band
node bench/aes-gcm.mjs --env NISH_AES=soft          # a column under an environment variable
node bench/aes-gcm.mjs --binary <other build>       # a column for another build of bench/aes-gcm.ts
```

The program times each workload alone, inside one process, so a figure leaves
out start-up, the key schedule and the sealing of the messages an open reads.
Every input changes on every iteration, and every answer goes into the
printed checksum. The driver runs all its columns in rotating rounds, each
going first equally often, and stops when two runs print different
checksums. It reports the minimum and median time of each workload, as MB/s
and cycles per byte. Cycles are derived: the time multiplied by the CPU's
nominal clock, taken from its model name or from `--ghz`, and not counted.
`--check` runs at a 64th of the size, and fails if the checksum differs from
the one pinned in the driver. Every build of `std/crypto/aes.ts`, kernel or
bitsliced, must keep printing that checksum.

## CRC-32

`crc32.ts` times `Crc32.update` on 64 B, 4 KiB, 64 KiB and 1 MiB, and the gzip
round trip of 1 MiB that it sits inside: compress and decompress, each in
ns/op. It is the measure of WP38's CRC-32 kernel
([docs/wp38-simd.md §3.1](../docs/wp38-simd.md)). It is not in this suite's
tables, and it has no twins. `crc32.mjs` builds it and runs it twice a round:
once with `NISH_CRC32` unset, so the kernel this CPU has runs, and once under
`NISH_CRC32=soft`, the Nish tables. Each row names the path its column ran
(`pclmul`, `crc32` or `tables`), inferred from the CPU flags the runtime
reads, as `/proc/cpuinfo` lists them; that file is Linux only, and elsewhere
the default column says `unknown`. `--runs` is rounded up to a multiple of the
column count, so each column goes first equally often:

```bash
npm run build
node bench/crc32.mjs --check            # one short run on each path; each checksum against the pinned one
node bench/crc32.mjs --runs 15          # both paths, minimum and median
node bench/crc32.mjs --self             # the default column against a copy of itself: the noise band
```

Each checksum call takes the previous call's answer as its seed, and its
window moves a byte a turn, so every start offset mod 16 is timed. The gzip
input is a 16-letter alphabet, which compresses about 2:1 as text does; random
bytes would make stored blocks, and CRC-32 nearly all the work. Both paths
must print the same checksum, or the run stops. `--check` runs at a 64th of the
size and fails if either path's checksum differs from the one pinned in the
driver. `tests/simd/crc32 bench` times the C kernels directly, beside the
table reference.

Median ns/op from `--self --runs 9`, on two machines. The x86-64 run is an
Intel Xeon at 2.10 GHz on the `pclmul` path. The AArch64 run is CI's
`simd-arm64` job on `ubuntu-24.04-arm` at 43c4bbd, on the `crc32` path. `copy`
is the default binary run again, so its gap from `default` is the noise band: 2
to 7% on the Xeon and about 1% on the ARM runner. The reading is in
[docs/wp38-simd.md §3.1](../docs/wp38-simd.md).

| Workload | x86-64 default | copy | soft | AArch64 default | copy | soft |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| crc-64 | 16 | 16 | 47 | 11 | 11 | 36 |
| crc-4k | 188 | 193 | 1,434 | 186 | 187 | 1,172 |
| crc-64k | 2,976 | 3,035 | 23,196 | 2,494 | 2,496 | 18,589 |
| crc-1m | 50,746 | 53,482 | 465,955 | 41,826 | 41,819 | 299,178 |
| gzip-compress-1m | 58,558,905 | 59,432,084 | 59,025,291 | 35,006,497 | 35,008,259 | 35,259,514 |
| gzip-decompress-1m | 4,541,521 | 4,866,916 | 5,066,379 | 2,314,526 | 2,313,356 | 2,574,127 |

## Temporal

`temporal.ts` times `nish/temporal` (WP64) on what a program repeats: reading
each type from a string, writing it back, building a `PlainDate`, adding to a
date and a date-time, and the differences `until` answers. Each workload is in
ns/op, over 1,024 distinct inputs made before the clock starts, and every
answer is folded into a printed checksum. `temporal.mjs` builds it with one
`nish` per column. Each compiler reads `std/` from beside its own binary, so to
compare two versions of the module, put a copy of `build/nish` in each tree's
`build/` and name both. Two columns naming the same compiler give the noise
band:

```bash
npm run build
git worktree add /tmp/base <base> && mkdir -p /tmp/base/build && cp build/nish /tmp/base/build/
node bench/temporal.mjs --check --column base=/tmp/base/build/nish --column head=build/nish
node bench/temporal.mjs --runs 11 --column base=/tmp/base/build/nish --column head=build/nish
```

Three versions of the module side by side, the median (min–max) ns/op of 13
interleaved rounds on a 4-core x86-64 Xeon at 2.10 GHz:

- **v1** is the first version.
- **pass 1** writes each string from one byte buffer, builds a date without
  recomputing its epoch day and leap year, and does its time arithmetic on
  integers rather than on allocated spans.
- **now** adds three things:
  - SIMD formatting. A date or a date-time's two-digit groups are lanes of one
    `u16x8`, split into tens and ones by a multiply and a shift, interleaved
    by one shuffle, and written with one or two vector stores.
  - Fast paths that read the form `toString` writes (`YYYY-MM-DD`,
    `THH:MM:SS.f`, `Z` or `±HH:MM`) without the general reader.
  - Fields ordered widest first, as the compiler's NL9010 asks, which makes a
    `PlainDate` 72 bytes and a `PlainDateTime` 104.

An A-against-A run puts the noise band at ±4%: ±11% on parse-date, which runs
first and takes the program's warm-up, and ±6% on until-instant.

| Workload | v1 | pass 1 | now | now against v1 |
| --- | --- | --- | --- | --- |
| parse-date | 151.3 (138.5–244.4) | 103.7 (90.9–143.3) | 55.2 (52.3–85.9) | 2.74x |
| parse-datetime | 186.5 (180.7–311.6) | 154.8 (135.1–167.9) | 94.6 (91.7–153.4) | 1.97x |
| parse-instant | 52.4 (48.6–89.9) | 40.4 (39.7–43.4) | 32.4 (31.2–56.9) | 1.62x |
| parse-duration | 108.0 (104.8–198.7) | 69.2 (67.4–78.9) | 71.0 (66.0–119.1) | 1.52x |
| string-date | 77.2 (75.6–80.6) | 28.5 (27.8–31.4) | 19.2 (18.5–26.3) | 4.02x |
| string-datetime | 413.7 (387.9–513.9) | 66.2 (64.8–77.6) | 30.9 (29.6–48.1) | 13.39x |
| string-instant | 457.7 (424.9–574.5) | 78.0 (75.7–117.5) | 54.6 (53.4–77.1) | 8.38x |
| string-duration | 197.5 (193.4–264.8) | 55.8 (54.4–64.0) | 56.2 (54.7–59.7) | 3.51x |
| new-date | 63.3 (61.0–84.2) | 17.6 (16.9–19.2) | 17.5 (16.7–27.7) | 3.62x |
| add-date | 256.2 (234.9–354.7) | 91.0 (87.5–93.8) | 88.1 (85.3–104.9) | 2.91x |
| add-datetime | 711.2 (645.7–815.3) | 107.8 (101.2–113.6) | 101.8 (99.2–128.3) | 6.99x |
| until-date | 51.5 (49.8–58.4) | 14.3 (14.0–15.1) | 14.5 (13.9–27.1) | 3.55x |
| until-datetime | 133.6 (126.5–156.5) | 80.9 (77.7–86.0) | 80.7 (77.4–117.8) | 1.66x |
| until-instant | 123.8 (116.0–157.8) | 71.9 (69.1–77.8) | 71.6 (69.3–99.9) | 1.73x |

Peak RSS for the whole run went from 296 MB at pass 1 to 227 MB now, from the
smaller values and the reader the fast paths no longer allocate. Under
callgrind at `scale` 20, v1 executed 446 million instructions and pass 1 197
million.

What was tried and what it showed:

- **Code placement.** Once, at pass 1, parse-instant executed the same
  instructions, with fewer data references and fewer simulated branch
  mispredictions, yet ran 10% slower by the clock. Restoring the code that had
  changed did not bring the time back, so the slowdown came from where the
  larger module's code landed, not from the work. Removing the instant parse's
  four `TemporalSpan` allocations is what made it faster.
- **The field order** alone moved no workload outside the noise band. It is
  kept for the memory.
- **SIMD on parsing** is not used. A vector loads from a `u8[]`, and a string
  has no view of its bytes, so a vector parse would first copy the string one
  `charCodeAt` at a time, which is the scalar parser's own loop. Formatting is
  different, because it writes into a `u8[]` already.
- **On wasm32,** `llc` scalarises the vectors when `simd128` is off, and lowers
  them to `i8x16.shuffle` and `v128.store` when it is on.

## Adler-32

`adler32.ts` times `adler32Update` on 64 KiB and 1 MiB windows, 64 MiB of
input each, in ns/op. It is WP38's measure of a vector Adler-32
([docs/wp38-simd.md §3.1](../docs/wp38-simd.md)). It is not in this suite's
tables, and it has no twins. `adler32/kernel.c` times the same chain on the
same bytes, through either its vector kernel (SSSE3 on x86-64, NEON on
AArch64, picked at run time) or a scalar C copy of the Nish loop. `adler32.mjs`
builds both, with clang at `-O2` and no CPU flag. It holds the kernel to the
scalar reference (`kernel verify`), then runs four columns in interleaved
rounds: `nish` (under `NISH_ADLER32=soft`, the Nish loop), `nish (copy)` (the
same binary again, the noise band), `kernel ssse3` or `kernel neon`, and
`scalar C`. kernel.c keeps its own copies of the kernels rather than including
runtime/runtime-checksum.c, so this table is the measurement #1078 made.

`--self` times the `adler32Update` that ships instead: `default` (the same
binary with `NISH_ADLER32` unset, so runtime-checksum.c's kernel runs where the
CPU has one), `default (copy)` and `soft`, and judges the kernel against the
loop the same way:

```bash
npm run build
node bench/adler32.mjs --check          # one short run per column of both modes; each checksum against the pinned one (refuses --self)
node bench/adler32.mjs --runs 16        # every column, minimum and median, then the verdict
node bench/adler32.mjs --self --runs 9  # the shipped path against NISH_ADLER32=soft
```

Each call's answer is the next call's starting value, and its window moves a
byte a turn, so every start offset mod 16 is timed. Every column must print the
same checksum, or the run stops. After the table come the gain at each size
(the `nish` median over the kernel median, less one), the band (the copy's
larger distance from `nish`, at the minimum and at the median), and whether the
kernel clears the 20% bar at both sizes.

Median ns/op on two machines. The x86-64 run is `--runs 16` on an Intel Xeon
at 2.10 GHz, at 9046339. The AArch64 run is CI's `simd-arm64` job on
`ubuntu-24.04-arm` at 9046339, `--runs 12`. The reading is in
[docs/wp38-simd.md §3.1](../docs/wp38-simd.md).

| Workload | x86-64 nish | copy | ssse3 | scalar C | AArch64 nish | copy | neon | scalar C |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| adler-64k | 22,719 | 22,691 | 3,199 | 20,806 | 21,699 | 21,691 | 2,878 | 33,096 |
| adler-1m | 375,586 | 368,880 | 53,562 | 343,377 | 347,110 | 347,366 | 48,164 | 530,742 |

The shipped path, `--self --runs 9` on the same Xeon at 925c5fb4, median ns/op
(WP38 S8). The AArch64 figures are CI's `simd-arm64` log.

| Workload | default | default (copy) | soft | soft over default |
| --- | ---: | ---: | ---: | ---: |
| adler-64k | 3,297 | 3,112 | 22,409 | 6.80x |
| adler-1m | 57,671 | 54,770 | 364,945 | 6.33x |

## ChaCha20 on vectors

`chacha20.ts` times ChaCha20-Poly1305 seal and open at 64 B, 1 KiB, 16 KiB
and 1 MiB, 32 MiB a workload, and each half alone on 16 KiB, in ns/op. It is
WP38 S10's measure of a vector ChaCha20
([docs/wp38-simd.md §3.1](../docs/wp38-simd.md)), not in this suite's
tables, and has no twins. `chacha20 std` runs the std AEAD;
`chacha20 kernel` runs `chacha20/aead.ts`, a copy of the std file whose
keystream loop hands a buffer of four blocks or more to `chacha20/kernel.c`.
The kernel's path is `BENCH_CHACHA20`: `scalar` (a C copy of the Nish loop),
`vec128` (four blocks in portable `vector_size(16)` C), `avx2` (eight,
behind a CPUID check) or `neon` (four, on AArch64). `chacha20.mjs` builds
them with clang at `-O2` and no CPU flag, holds every path to the scalar
reference and RFC 8439 §2.4.2's vector, then runs `nish`, `nish (copy)` (the
noise band), one column a path and `shipped` in interleaved rounds. `nish`
and its copy run the std AEAD under `NISH_CHACHA20=soft`, the Nish loop;
`shipped` runs it with the variable unset, so the runtime's own kernel
(`runtime/runtime-chacha20.c`) takes the keystream where the CPU has its
vectors:

```bash
npm run build
node bench/chacha20.mjs --check          # one short run per column; each checksum against the pinned one
node bench/chacha20.mjs --runs 10        # every column, minimum and median, then both verdicts
```

After the table come each size's gains and band, and two verdicts: the
runtime kernel's (the widest path at least 20% faster than `nish`, above the
band) and `nish:simd`'s (`vec128` at least 1.5x `nish`), each naming the AEAD
sizes it clears at. A 64-byte message is under the four blocks the kernel
takes, so its row runs the Nish loop in every column and shows no loss, not a
gain.
The figures and their reading are in
[docs/wp38-simd.md §3.1](../docs/wp38-simd.md).

## HTTP

`http1-server.ts` is a program built on `nish/net/http1-server` the way the
module's header says to build one: one `Http1Server` pool on plain TCP, one
readiness loop, one thread, nothing between the socket and the handler. It
answers `GET /plaintext` with 13 bytes and `GET /json` with
`{"message":"Hello, World!","n":<count>}` from a `JsonWriter` reset onto one
buffer per request. `POST /json-echo` takes the 545-byte order in
`http-payload.json`, decodes it with `jsonDecode` into one reused class, raises
its `revision` by one and encodes it back; `POST /json-echo-doc` gives the same
answer through one reused `JsonDocument`. It also answers the three routes of
the bun-http-framework-benchmark: `GET /` with `Hi`, `GET /id/:id?name=<name>`
with `<id> <name>` and an `x-powered-by: benchmark` header, and `POST /json`
with the posted object parsed and serialized again. Beside them it holds the
112-pattern table of `http-twins/extra-routes.mjs`, scanned after the measured
routes, so its route lookup is a small service's. `http.mjs` load-tests builds of it against each other with
[wrk](https://github.com/wg/wrk), with the server pinned to CPU 0 and wrk to
the other CPUs, so the server has one core to itself:

```bash
npm run build
build/nish bench/http1-server.ts --allow-panics --link build/bench/h1 --profile speed
cp build/bench/h1 build/bench/h1-copy
node bench/http.mjs build/bench/h1 build/bench/h1-copy      # the noise band: a build against its own copy
node bench/http.mjs build/bench/h1 build/bench/h1-other     # two builds, interleaved round by round
node bench/http.mjs --syscalls build/bench/h1               # system calls per request, under strace
node bench/http.mjs --only keep-alive --rounds 7 build/bench/h1
node bench/http.mjs --only startup build/bench/h1 build/bench/h1-copy   # spawn to first answer
```

Each scenario is one wrk run of five seconds after a one-second warm-up, and
each build gets a fresh server per round, on a pool of 16,384 slots
(`--slots`). The rounds alternate the order of the builds, and a scenario
reports the median of its rounds and their spread. It also reports the
server's user and system CPU per request, from `/proc/<pid>/stat` over the
timed run, and its peak RSS. `--syscalls` attaches `strace -c` to the running
server for two seconds of each scenario: a count, which does not drift with
the machine the way throughput does. The scenarios are keep-alive at 256 and
4,096 connections, `Connection: close` at 64 (every request a new TCP
connection), and the same churn while 8,000 idle connections hold the pool's
first slots, plus `post-json` and `post-json-doc` (keep-alive at 256, wrk
POSTing the payload through `http-post-json.lua`). The `ping`, `query` and
`body` scenarios come first, keep-alive at 500 connections as the
bun-http-framework-benchmark runs them; `body` POSTs `http-body.json` through
the same script, and the check before each scenario holds every server to the
exact bytes, and to the `x-powered-by` header on `query`.

`startup` is not a wrk scenario. Four times a round, for each build in the
round's order, it spawns the server pinned to CPU 0 and asks `GET /` every
millisecond until one answers; it reports the median time from spawn to that
first answer, the spread, and the RSS at that moment. It runs with the other
scenarios when `--only` is not given, and needs no wrk. On the commit that
added the scenario, a Nish server built its whole pool before it listened, so
its startup moved with `--slots`: 51.7 ms and 65.3 MB at 16,384 slots, 7.4 ms
and 5.8 MB at 1,024, against 9.6 ms and 7.4 MB for Go's `net/http`, which
allocates per connection. Now an `Http1Server` builds a slot's connection on
the first accept into it, the way Go does, and its start-up is the read
scratch and the slot bookkeeping. Five rounds, 20 starts a build, on a shared
four-vCPU VM, the base being `std/net/http1-server.ts` before that change:

| slots | base | base's copy | lazy slots | its copy |
| ---: | ---: | ---: | ---: | ---: |
| 16,384 | 36.2 ms, 65.3 MB | 36.2 ms, 65.3 MB | 4.7 ms, 2.6 MB | 4.6 ms, 2.6 MB |
| 1,024 | 6.2 ms, 5.8 MB | | 5.3 ms, 1.8 MB | 5.0 ms, 1.8 MB |

Under load, the peak RSS at 500 keep-alive connections fell from 65 MB to
4 MB on `ping` and `query` and from 67 MB to 7 MB on `body`: the slots the
connections never reached are never built. Throughput did not move outside the
noise band. Over seven rounds, the two byte-identical copies differed by up to
37% in a scenario, and the lazy build's medians fell inside that band.

**Measured for WP39 H1 (#744), on a four-core Intel Xeon @ 2.30 GHz
container**, a different machine and run from the 2.10 GHz one under
"Measured on the commit that adds this section" below. That change still left
16,384 slots 0.7 MB above 1,024 (`/proc/<pid>/status` at the first answer,
median of seven starts: 1,016 KB of anonymous memory against 276 KB). Since
then the server serves through `HttpHandler`, and the gap is 280 KB on `main`
at `b99633d8` (804 KB against 524 KB) and 224 KB on the commit that adds this
paragraph (740 KB against 516 KB), after the quick-ack table (`seenGen`) moved
from a slot each up front to one grown on a slot's first request. What is left
is about 14.5 bytes a slot (1,432 KB at 65,536 slots against 516 KB at 1,024,
in KiB), of which 14 are `HttpHandler`'s own five per-slot arrays: a
generation and a current request (four bytes each), an open and an owing flag
(one each), and an owed count (four). Those are `std/net/handler.ts`'s, and
are kept: 224 KB at 16,384 slots is the bookkeeping that lets a handler tell a
stale reply from a live one.

The start-up run behind the next table is nine rounds of `startup`, four
starts a build each a round (36 starts a build); the anonymous-memory figures
above are a separate run of seven starts a build. "This commit" is the bench
code of the commit that adds this paragraph:

| slots | base | lazy slots (#734) | `main` | `main`'s copy | this commit | its copy |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 16,384 | 23.9 ms, 65.3 MB | 3.0 ms, 2.6 MB | 3.1 ms, 2.5 MB | 3.5 ms, 2.5 MB | 3.1 ms, 2.5 MB | 3.9 ms, 2.5 MB |
| 1,024 | 3.9 ms, 5.8 MB | 2.9 ms, 1.8 MB | 2.9 ms, 2.3 MB | 2.9 ms, 2.3 MB | 3.0 ms, 2.3 MB | 3.1 ms, 2.3 MB |

`main` and this commit at 1,024 slots are 0.5 MB above #734's build, about
0.2 MB of it file-backed (1,800 KB against 1,612 KB): this commit's binary
is 338,952 bytes and `main`'s 339,784, against #734's 142,896.

The same run's throughput, seven rounds of five seconds of `ping`, `query`
and `body`, resolved no difference between this commit and `main`, so nothing
here acts on throughput. `main` against a byte-identical copy of itself
differed by up to 41.2% (the copy below `main` on `query`), this commit
against its copy by up to 35.2% (the copy above it on `body`), and every
build's spread overlapped every other's in every scenario. Its peak RSS found
a leak instead: on `main`, `query` peaked at 30 MB (its copy 23 MB) against
#734's 4 MB, while `ping` held 3 MB; on this commit `query` peaks at 3 MB. The
`query` and `deep` routes read their parameters with `tryParamStart` and
`tryParamEnd`, and each call builds a `Result` the arena keeps until exit,
about 32 bytes a request (9.8 MB after 214,000 requests on `/id/42?name=bun`,
48.6 MB after 1.45 million). They now decode each parameter with
`HttpRequest.param` into a buffer the server keeps, which builds none:
`/id/42?name=bun` held 3,008 KB after 264,000 requests and 3,004 KB after
666,000, and the deep route 3,020 KB after 282,000 and 3,016 KB after 1.06
million. Decoding also changes what those routes answer: `%41` comes back as
`A`, and a malformed escape (`%` not followed by two hex digits) adds nothing,
where the old path echoed the raw bytes; a missing parameter added nothing
before and adds nothing now. `docs/BENCHMARKS.md` ("Http1Server lazy slots")
names the commits and every side's figures.

**Measured on the commit that adds this section.** x86-64, four-core Intel
Xeon at 2.10 GHz (a virtual machine), Ubuntu clang 18.1.3, wrk 4.1.0, `-t3`.
The base is `std/net/http1-server.ts` before that commit; the copy is the base
binary, byte for byte, and its row is the noise band. Five rounds:

| scenario | base req/s | copy (noise) | this commit | user µs/req | sys µs/req |
| --- | ---: | ---: | ---: | ---: | ---: |
| keep-alive, c=256, `/plaintext` | 153,329 | −2.7% | 175,303 (**+14.3%**) | 1.17 → 1.16 | 5.18 → 4.44 |
| keep-alive, c=256, `/json` | 153,822 | +3.3% | 169,507 (**+10.2%**) | 1.35 → 1.21 | 5.25 → 4.40 |
| keep-alive, c=4096 | 86,269 | +0.4% | 93,088 (+7.9%) | 2.07 → 2.11 | 9.01 → 8.25 |
| close, c=64 | 63,710 | +3.9% | 66,967 (+5.1%) | 1.97 → 1.76 | 13.02 → 12.84 |
| close, c=64, 8,000 idle | 51,003 | +0.2% | 64,763 (**+27.0%**) | 7.23 → 1.82 | 11.88 → 13.18 |

The kernel is four fifths of what a request costs, so the change is fewer
system calls (`--syscalls`, the same run):

| scenario | base | this commit |
| --- | --- | --- |
| keep-alive | 4.10 a request: `recvfrom` 2, `epoll_ctl` 1, `sendto` 1 | 2.06: `recvfrom` 1, `sendto` 1 |
| close | 6.10: `recvfrom` 2, `accept4`, `epoll_ctl`, `sendto`, `close` | 5.10: `recvfrom` 1 and the rest |

The second `recvfrom` was `readable` reading until the socket answered -11;
it now stops at a short read, since level-triggered readiness wakes the loop
again for more input or the peer's close. The `epoll_ctl` was the program's
`pollModify` after every event; `rearm` answers whether the interest changed,
and on a keep-alive connection it does not. The idle row is `accept`, which
scanned the slots for a free one, walking past every busy slot on every
connection; it now pops a stack of free slots.

Two experiments that did not move the figures, so are not in the commit:
`TCP_NODELAY` on the listener (inherited by every accepted socket): each
response here is one `send`, so Nagle never holds anything back, and every
row stayed inside the noise band. A profile-guided build
(`scripts/build.sh --pgo-generate` / `--pgo-use`, trained on the same
scenarios) cut user time per request by 10 to 24% in every row, but user time
is a fifth of the whole: +4% on keep-alive, inside the band.

**Memory is what sets the connection count**, not the CPU. Until the output
pool, each slot allocated its `outputSize` at start-up, 64 KiB by default, so
a pool's resident size was about 72 KiB a slot. The servers measured beside
it hold no fixed output buffer per connection: Go's `net/http` borrows a
4 KiB reader and a 4 KiB writer per connection from `sync.Pool`s
(`net/http/server.go`), hyper starts an 8 KiB read buffer and queues the
response's own bytes, uWebSockets (under Bun) shares one 16 KiB output buffer
per event loop and gives a socket its own only under back-pressure, and
nginx starts with a 1 KiB header buffer. Now a pool's slots borrow their
output from one `Http1OutputPool` while they write and give it back once the
socket has taken everything, so the output memory follows the connections
the socket is holding back. Resident size after start-up, default
`Http1Config`:

| slots | each slot's own output | borrowed from the pool |
| ---: | ---: | ---: |
| 1,024 | 75 MB | 5.5 MB |
| 16,384 | 1,178 MB | 64 MB |
| 65,536 | 4,708 MB | 251 MB |

Under load, with 9,000 slots, peak RSS went from 633 MB to 35 MB in every
scenario. Throughput is unchanged at 256 connections (−0.5% and +1.8% over
seven rounds, against +2.2% and −3.7% for a byte-identical copy) and up
12.7% at 4,096 (copy +2.6%), where the slots no longer touch 4,096 cold
buffers. `net_http1_server` runs its whole plain section on one buffer.

**Behind Vite.** [`vite-route/`](vite-route/README.md) times a server route answered by a Nish addon against the same route in JavaScript.

**Against other servers.** [`http-twins/`](http-twins/README.md) holds ten
servers that answer what this one answers, byte for byte, on other runtimes:
`node:http`, uWebSockets.js, `Bun.serve`, Elysia and Hono on Bun, Go's
`net/http` and fasthttp, hyper, actix-web, and nginx answering from `return`.
Each runs on one core, as this server does. `bash bench/http-twins/run.sh`
builds `http1-server.ts` twice, as `nish` and a byte-identical `nish-copy`,
then runs `check.mjs` and times all twelve servers interleaved under
`http.mjs`. The copy's distance from `nish` is
the noise band, and every other difference is read against it.

The table below predates the Elysia and Hono twins and the `ping`, `query`,
`body` and `startup` scenarios. Measured on 2026-10-17 at `aa75cec`. The machine is a shared cloud VM (KVM),
with four vCPUs of an Intel Xeon @ 2.80 GHz at one thread per core, Linux
6.18.44, Ubuntu clang 18.1.3 and wrk 4.1.0 (Ubuntu's `4.1.0-4build2`). The
server runs on CPU 0 and wrk on CPUs 1–3 with `-t3`. The run was
`run.sh --rounds 5 --duration 5`: five rounds, each a one-second warm-up and a
five-second timed run, a fresh server per round, 16,384 slots. The versions:

| server | versions |
| --- | --- |
| `nish`, `nish-copy` | nish 0.18.0 (`build/nish` at `aa75cec`), `--profile speed`, 134,512 bytes |
| `node-http` | Node 26.12.0 |
| `uws` | uWebSockets.js v20.71.0 (`9ec36de7`), Node 26.12.0 |
| `bun` | Bun 1.4.3 |
| `go-nethttp` | Go 1.27.2, `GOMAXPROCS=1` |
| `go-fasthttp` | Go 1.27.2, fasthttp v1.75.0, `GOMAXPROCS=1` |
| `rust-hyper` | Rust 1.99.1, hyper 1.12.0, hyper-util 0.1.21, tokio 1.53.3, serde_json 1.0.154 |
| `rust-actix` | Rust 1.99.1, actix-web 4.17.0, serde_json 1.0.154 |
| `nginx` | nginx 1.30.6, `worker_processes 1`, `master_process off` |

Each cell is the median req/s, with the five rounds' min–max beneath it. The
last column is the noise band, `nish-copy`'s median against `nish`'s:

| scenario | nish | nish-copy | node-http | uws | bun | go-nethttp | go-fasthttp | rust-hyper | rust-actix | nginx | band |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| plaintext keep-alive c=256 | 112,078<br>105,705–131,314 | 118,246<br>56,686–132,872 | 21,919<br>20,608–23,718 | 97,945<br>92,922–107,106 | 56,614<br>50,558–65,313 | 27,003<br>25,948–29,333 | 58,683<br>57,284–61,311 | 66,305<br>62,796–73,910 | 64,754<br>64,112–70,603 | 65,997<br>62,134–67,095 | +5.5% |
| json keep-alive c=256 | 118,907<br>110,330–123,977 | 116,483<br>107,903–138,722 | 22,788<br>19,633–23,745 | 97,946<br>68,642–104,229 | 56,535<br>54,253–64,274 | 25,381<br>25,014–26,717 | 49,569<br>45,211–57,689 | 68,586<br>59,691–69,231 | 66,363<br>61,008–69,475 | 65,451<br>63,830–67,832 | −2.0% |
| post-json keep-alive c=256 | 38,888<br>33,874–45,603 | 37,888<br>33,579–41,356 | 12,585<br>12,373–13,953 | 24,813<br>23,323–27,029 | 25,101<br>23,901–25,832 | 15,978<br>15,122–16,708 | 22,467<br>21,088–23,862 | 36,522<br>31,404–39,801 | 31,836<br>30,757–41,411 | n/a¹ | −2.6% |
| post-json-doc keep-alive c=256 | 37,645<br>31,359–42,837 | 35,043<br>34,374–41,057 | n/a² | n/a² | n/a² | n/a² | n/a² | n/a² | n/a² | n/a² | −6.9% |
| plaintext keep-alive c=4096 | 69,743<br>55,592–74,015 | 68,545<br>44,565–78,226 | 18,395<br>17,778–20,838³ | 67,799<br>55,544–69,557 | 46,896<br>42,485–69,437 | 22,929<br>21,927–26,335 | 48,807<br>46,889–50,412 | 58,351<br>52,269–58,909 | 60,417<br>46,076–61,889 | 59,970<br>54,861–63,156³ | −1.7% |
| plaintext close c=64 | 47,813<br>46,052–50,230 | 44,595<br>43,104–47,525 | 10,532<br>8,404–11,134 | 39,701<br>35,178–40,819⁴ | 31,091<br>29,301–32,155⁴ | 18,198<br>16,310–18,806 | 31,122<br>28,587–32,254 | 34,702<br>34,343–39,217 | 19,493<br>16,664–21,374 | 33,323<br>29,049–33,877 | −6.7% |
| plaintext close c=64 + 8000 idle | 47,981<br>42,154–49,365 | 46,480<br>42,932–47,336 | 9,874<br>8,907–11,067 | 38,016<br>33,941–41,022⁴ | 30,270<br>28,806–31,401⁴ | 17,174<br>15,641–18,962 | 29,755<br>28,953–31,281 | 35,021<br>30,351–38,460 | 20,160<br>18,120–21,653 | 30,670<br>29,176–33,819 | −3.1% |
| peak RSS, keep-alive c=256 | 65 MB | 65 MB | 90 MB | 56 MB | 33 MB | 17 MB | 12 MB | 6 MB | 7 MB | 10 MB | |
| peak RSS, + 8000 idle | 65 MB | 65 MB | 233 MB | 59 MB | 45 MB | 158 MB | 115 MB | 84 MB | 81 MB | 14 MB | |

1. nginx answers `/json-echo` with 404: `return` cannot read a request body,
   so nginx has no echo, and the pre-check marks the cell n/a.
2. Only the Nish server has `/json-echo-doc`. Every twin answers it with 404,
   which the pre-check marks n/a.
3. wrk timeouts in every round: node-http 27 to 70 a round, nginx 12 to 55.
4. wrk read socket errors in every round, on top of the requests counted. uws
   had 176,251 to 204,437 a round on `close`, and 173,087 to 209,232 with the
   idle connections. bun had 149,421 to 160,985, and 146,913 to 160,149. No
   other server had any in these rows. The twins are as `http-twins/` builds
   them; this run does not explain the errors.

**Reading it against the band.** The band runs from 1.7% to 6.9% across the
rows. A single bad round can be wider still: one of the copy's plaintext
rounds ran at 56,686. Most rows are clear of it. In the GET rows at c=256,
`nish`'s median is above every twin's by more than the band: by 12.6% and
17.6% over uws (bands 5.5% and 2.0%), and by 40.8% to 80.8% over the rest. At
c=4096 it is above every twin but uws by at least 13.4%, against a band of
1.7%. Two rows are close:

- **uws at c=4096** is 2.8% lower, against a band of 1.7%. Its spread
  (55,544–69,557) sits inside `nish`'s (55,592–74,015) and the copy's
  (44,565–78,226), so this run cannot call them different.
- **hyper on post-json** is 6.1% lower, against a band of 2.6%. That is
  outside the band, but the two spreads overlap (31,404–39,801 and
  33,874–45,603), so the lead is narrow.

The other twins trail by 18.1% (actix) to 67.6% (node-http) on post-json.
With `Connection: close`, `nish` is above the next twin, uws, by 17.0% and
20.8% (bands 6.7% and 3.1%). In those rows uws and bun also took the read
errors of note 4.

`nish`'s 65 MB was the 16,384-slot pool it built at start-up when this table
was measured (the table above gives 64 MB). It did not grow with the 8,000 idle
connections. A pool now builds a slot's connection on the first accept into
it, so the pool's share follows the connections it has held (see `startup`
above). Every twin's
peak grows with them, except nginx, which stays at 14 MB.

**What was measured, header by header.** Every server sends a `Date` field:
`curl -si /plaintext` showed one on all ten. The Nish server's comes from
#675. The earlier table here predated it and said this server sent none, which
is no longer true. Beyond that, the servers differ in what they add:

- `Server: nish`, `Server: fasthttp` and `Server: nginx`, and uws's
  `uWebSockets: 20`.
- node-http's `Connection: keep-alive` and `Keep-Alive: timeout=5`, and
  nginx's `Connection: keep-alive`.
- node-http answers `/plaintext` with `Transfer-Encoding: chunked`. Every
  other server sends `Content-Length`.

nginx's `/json` `n` is `$connection_requests`, which counts per connection,
not per process.

**The idle connections stayed open.** Each server held 8,000 idle connections
for 10 s, with no requests on them. A round holds them about 6.2 s (0.2 s to
settle, the 1 s warm-up and the 5 s run). Eight servers kept all 8,000 for the
full 10 s, rust-actix among them: it sets `keep_alive(KeepAlive::Os)` and a
zero `client_request_timeout`. bun kept all 8,000 at 6.5 s, 8 s and 9.5 s, but
only 755 at 10 s, when its default `idleTimeout` of 10 s closed the rest.
Every timed round therefore ran with all 8,000 open on every server.

**On `nish/net/router`.** `http1-server.ts` used to compare each request's
target against its routes by hand. It now registers them on one
`nish/net/router` `Router`, with the 342-route table of
[`http-twins/`](http-twins/README.md#the-route-table), and switches on the
index `match` returns. `old` is the hand-dispatching server at `main` before
the change (142,960 bytes), and `nish` and `nish-copy` are two builds of the
router server (158,192 bytes), byte-identical to a build of this file at
`189685eb`. All are `--profile speed`, timed in the same interleaved rounds
with `http.mjs --rounds 10 --duration 5` on 2026-10-20. The machine was the
same kind of shared four-vCPU KVM VM, this time an Intel Xeon @ 2.10 GHz. The
band is `nish-copy`'s median against `nish`'s:

| scenario | old | nish | nish-copy | band |
| --- | ---: | ---: | ---: | ---: |
| plaintext keep-alive c=256 | 152,503<br>129,487–160,160 | 138,960<br>125,688–163,109 | 151,752<br>142,624–160,480 | +9.2% |
| json keep-alive c=256 | 151,313<br>112,094–161,204 | 151,972<br>127,956–169,453 | 139,871<br>127,577–150,452 | −8.0% |
| post-json keep-alive c=256 | 50,527<br>41,938–55,854 | 49,527<br>45,653–55,062 | 50,051<br>46,853–56,613 | +1.1% |
| deep-route keep-alive c=256 | n/a | 140,405<br>110,905–157,388 | 128,958<br>93,781–152,177 | −8.2% |

`nish` against `old` is −8.9% on plaintext and +0.4% on json, both inside
those rows' bands of 9.2% and 8.0%: this run finds neither faster nor slower.
On post-json it is −2.0%, outside that row's 1.1% band: by this run's own
measure, the router server is 2.0% slower than the hand-dispatching one on
post-json. The CPU columns lean the same way: user time per request is 1.52 µs
against `old`'s 1.35 on plaintext and 9.86 against 9.50 on post-json, though
`nish-copy`'s 1.49 and 9.82 show how far a byte-identical build moves. A
five-round run at `c1507260` gave −2.9%, −5.7% and +4.7% on the same three
rows, so the sign of a delta this size changes from run to run. The deep
route, eight segments and three parameters deep in the table, runs at 140,405:
101% of `nish`'s plaintext rate in the same rounds, with its answer built from
the three parameters. `old` has no such route, so its cell is n/a.

**On every core.** With `BENCH_CORES=N` above 1, `http1-server.ts` runs as N
workers under [`nish/net/prefork`](../std/net/prefork.ts), each with its own
`SO_REUSEPORT` listener and pool, and `http.mjs --cores` sets it. Worker 0
prints `listening` only once every worker has bound: the workers check in
over a UDP port, because wrk opens its connections once, at that line, and a
connection opened before a worker bound would stay on the others for the whole
run. `requests` (the `/json` `n`) counts per worker. Without `BENCH_CORES`,
or at 1, it is the one-process server above. A worker restarted after a crash
waits up to 5 s for a check-in nobody answers before it serves; the bench does
not crash it.

```bash
node bench/http.mjs --cores 1,2,4 --rounds 5 --duration 3 \
  --only "plaintext keep-alive c=256,post-json keep-alive,plaintext close c=64" \
  nish=build/bench/h1 nish-copy=build/bench/h1-copy
```

`nish` and `nish-copy` are byte-identical `--profile speed` builds (175,344
bytes), timed in the same interleaved rounds on 2026-10-22, on a shared
four-vCPU KVM VM (Intel Xeon @ 2.80 GHz, Linux 6.18, wrk 4.1.0). At N cores
the server has CPUs 0 to N−1 and wrk the rest, with as many threads; at 4
cores wrk has none of its own and shares the server's. Each cell is `nish`'s
median, its spread under it, and the band is `nish-copy`'s median against it:

| scenario | 1 core | 2 cores | 4 cores, client shares | band (1 / 2 / 4) |
| --- | ---: | ---: | ---: | ---: |
| plaintext keep-alive c=256 | 103,768<br>56,901–108,755 | 224,012<br>180,794–246,398 | 196,398<br>183,526–210,002 | +3.4% / −8.4% / −4.2% |
| post-json keep-alive c=256 | 30,584<br>28,919–34,032 | 82,443<br>76,709–93,989 | 112,420<br>110,874–119,031 | +9.4% / +5.0% / −1.6% |
| plaintext close c=64 | 39,361<br>38,041–45,491 | 31,514<br>28,290–33,238 | 42,201<br>39,155–46,854 | +2.0% / −2.4% / −1.9% |
| plaintext close c=64 + 8000 idle | 43,734<br>39,238–46,940 | 30,514<br>27,356–33,548 | 42,309<br>37,554–42,974 | −3.1% / −1.8% / −2.2% |

The same runs' system CPU per request and peak RSS (summed over the workers),
for `nish`, at 1 / 2 / 4 cores:

| scenario | sys µs/req | peak RSS MB |
| --- | ---: | ---: |
| plaintext keep-alive c=256 | 7.42 / 6.17 / 7.43 | 4 / 8 / 13 |
| post-json keep-alive c=256 | 18.34 / 11.51 / 10.25 | 5 / 9 / 14 |
| plaintext close c=64 | 20.42 / 27.60 / 30.45 | 3 / 7 / 13 |
| plaintext close c=64 + 8000 idle | 18.59 / 28.36 / 30.87 | 33 / 38 / 44 |

Keep-alive scales with the server's cores while wrk keeps cores of its own:
2.2× on plaintext and 2.7× on post-json at 2 cores, well outside the bands. At
4 cores plaintext falls back to 196,398, because wrk's four threads now take
CPU from the four workers; post-json, which spends more of each request in the
server, still rises to 3.7× one core. The `Connection: close` rows do not
scale on this machine: every request is a new TCP connection, and the
handshake costs the client and the kernel as much as the server, so at 2
cores, with wrk down from three CPUs to two, the rate falls by a fifth, and at
4 cores it is back at the 1-core figure. System time per request rises with
the cores on those rows (20.4 µs to 30.5 µs), the kernel's share of the
accept path. Peak RSS is the sum over the workers: 4 MB at 1 core, 8 MB at 2,
13 MB at 4 on plaintext.

## A plain `serve` and `Router` app

`bench/serve-plain/main.ts` is the app the user guide writes
([async-server.md](../docs/guide/using-nish/async-server.md)): `routerChecked`
with the default `RouterLimits`, `serve` with the default `ServeLimits` (so
every request arms the 30 s deadline), and a handler that switches on
`req.route`. `GET /hello` answers without suspending, and `GET /wait` answers
after one `await sleep(0)`, so its task suspends once. It is the bench for a
change to `serve` or `Router` that the TechEmpower entries in
`bench/techempower/` would hide, because they use the explicit loop.

```
bash bench/serve-plain/run.sh --base <checkout of the base>/build/nish
```

Each round runs the base, the base again and the head on each path, starting
one side later each round, with a fresh server each time pinned to CPU 0 and
wrk (64 connections, 5 s after a 1 s warm-up) on the other CPUs. The band is
the gap between the base's two medians, taken in the same rounds as the
head's. Peak RSS is `VmHWM` once wrk stops. After the rounds, the base and
the head each run once under callgrind while wrk runs for 10 s, and each side's
instructions are divided by the responses wrk counted.

WP49 stage 6, on an Intel Xeon Processor @ 2.10GHz with 4 CPUs, 5 rounds.
Base is `main` at e0a77ddde; head is the branch commit 3052c8194 of the PR
that adds this section, whose `bench/serve-plain/run.sh` printed both tables:
it ran no second base then, so its A-vs-A column is a run of its own.
That commit is on the PR's branch, which a squash merge drops: the squash
commit `main` reaches also carries the `main` commits the branch merged
after e0a77ddde, so it is not the tree measured, and the measured change is
the PR's own diff from e0a77ddde to 3052c8194. Each cell
is the median with its min–max spread under it:

| path | | base | head | head vs base | A-vs-A |
| --- | --- | ---: | ---: | ---: | ---: |
| `/hello` | req/s | 136,962<br>131,170–145,898 | 142,117<br>123,135–147,804 | +3.8% | +5.1% |
| `/hello` | peak RSS KiB | 14,928<br>14,928–14,948 | 14,920<br>14,908–14,924 | −8 KiB | −4 KiB |
| `/hello` | Ir per request | 7,054 | 6,833 | −221 | −1 |
| `/wait` | req/s | 112,933<br>107,589–123,683 | 116,038<br>104,315–126,297 | +2.8% | +3.4% |
| `/wait` | peak RSS KiB | 15,008<br>15,000–15,032 | 15,000<br>14,992–15,004 | −8 KiB | −8 KiB |
| `/wait` | Ir per request | 7,937 | 7,997 | +60 | +0 |

The A-vs-A column runs head against itself, and the second side read 3% to 5%
faster there, so neither req/s change is outside the band. Peak RSS moves
by 8 KiB on both paths, which is the A-vs-A run's own move on `/wait` and
twice its 4 KiB on `/hello`: two pages, too few to read as a change. Instructions are the
measured change. `/hello` costs 221 fewer per request (−3.1%), and `/wait`
60 more (+0.8%). The stage starts a serve task inline and detaches it at its
first suspend, so a handler that suspends pays for the detach once per
request. It also changes how the router scans the path. This run measures
those changes together and does not separate them.

### One TechEmpower cell, A against B

`bench/techempower/run.sh` measures each cell once. To rerun one cell
interleaved with its own A-vs-A band, use `bench/serve-plain/tfb-ab.sh`. It
builds a `bench/techempower/` program with a base compiler and with the head
compiler (`$NISH`, else `build/nish`) at run.sh's settings. Then it runs both
for `--rounds` (default 5), with the side order rotated each round:

```
bash bench/serve-plain/tfb-ab.sh --base <checkout of the base>/build/nish \
  --program async-main.ts --path /json --conns "64 512"
bash bench/serve-plain/tfb-ab.sh --base build/nish --base-program main.ts \
  --program async-main.ts --path /plaintext --conns "1024 4096" --callgrind-rounds 5
```

The base is built twice, and the two builds must be byte-identical (`cmp`).
The band is the gap between their medians. `--base-program` puts one
compiler's explicit entry beside its async entry. `--callgrind-rounds N`
adds N rounds per side under callgrind, counted only while wrk runs. For
each round it prints four figures, and the summary gives each side's median
and spread of each, every column's median taken on its own (so a row's
columns do not compose):

- **responses counted**: the responses wrk counted in the window;
- **requests handled**: the window's calls of `urlIsHostPort`, read from the
  callgrind file's call counts. The codec calls it once for each request
  head with one Host it parses (every wrk request), so this counts the requests the server ran, including
  those wrk had sent and not yet read back when it stopped (up to
  connections × 16 when pipelined). A build without `-g` has no such
  calls, and the script stops;
- **Ir a response**: the window's instructions over responses counted;
- **Ir a request handled**: the same total over requests handled.

The top functions (`<side>-c<n>.top`) are by self instructions a request
handled. `--recount DIR` reprints the callgrind table from an earlier run's
`*.callgrind` and `*.callgrind.wrk` files in `DIR` with this script's
counting, and builds and runs nothing. The timed
rounds run builds without `-g`, as run.sh's are; the callgrind rounds run a
second build of each side with `-g`, because the link strips the symbols the
per-function counts need, and `-g` moves the code (16 bytes of `.text` on
`async-main.ts`). The summary's first line names the commit each compiler's
checkout was at (`-dirty` when it had edits), or "no git checkout". A program
whose name contains `db` gets its own throwaway Postgres, pinned as run.sh
pins it. The script's header lists every option.

`--costs` adds where a request's time goes, for each side:

```
bash bench/serve-plain/tfb-ab.sh --base build/nish --base-program main.ts \
  --program async-main.ts --path /plaintext --conns 1024 --callgrind-rounds 1 --costs
```

- **user, kernel and softirq µs a request**: the server's `utime` and
  `stime` from `/proc/<pid>/stat`, and its CPU's softirq time, over each
  timed round's wrk window, divided by the responses wrk counted;
- **I1, D1 and L2 misses a request**: callgrind's cache simulation with this
  machine's L1 and L2 sizes, over the requests handled. It models user space
  only, with no prefetcher and no kernel evicting lines, so read it as one
  side against the other, not as this CPU's own count. It needs
  `--callgrind-rounds`; `<side>-c<n>.misses` lists the functions with the
  most D1 misses.

## The HTTP/1.1 request parser

`http1-parse/` times `nish/net/http1-codec`'s `Http1Parser` in nanoseconds a
head, with no socket: one kept-alive parser in the server's mode (`keepText`
off) is fed one request and asked for events until its `HTTP1_END`. Three
heads: a loadgen GET (337 bytes: six lines and a 180-byte `Authorization`
token), the same as a POST with a 60-byte JSON body (447 bytes), and a
browser's GET (1,028 bytes, sixteen fields of a browser's lengths). Each is
parsed by three builds in one binary: `new`, the live parser; `old`, main's
parser frozen beside it by `freeze.mjs`; and `old-copy`, the same frozen code
again, whose distance from `old` is the noise band. Every column must print
the head's known checksum of what it parsed, so the three time the same work.

```bash
npm run build
node bench/http1-parse/run.mjs                      # baseline x86-64, u8x16 on SSE2
node bench/http1-parse/run.mjs --cpu x86-64-v3      # AVX2
node bench/http1-parse/run.mjs --rounds 41          # a tighter median on a noisy box
```

**On the Cascade Lake VM** (the multicore-server-challenge box, Xeon Platinum
8260, AVX2 and BMI2), from a checkout of this branch with Node 22 and LLVM 18:

```bash
bash scripts/fetch-seed.sh --force && npm run build
lscpu | grep -E 'Model name|Flags' | cut -c1-200     # say which box it was
taskset -c 2 node bench/http1-parse/run.mjs --rounds 41
taskset -c 2 node bench/http1-parse/run.mjs --rounds 41 --cpu x86-64-v3
```

`taskset` keeps every round on one core, so a run does not move between cores
mid-measure. The table's `ns/byte` is in the same unit as the figure the
server profile there reported for `http1Next` (about 5 ns a byte), but the two
do not compare directly. The bench parses one head in a warm loop with no
socket, about 1 ns a byte, which is a hot-cache lower bound. The profile's
figure includes the cache misses of a whole server.

Wall time in a cloud container moves by 1 to 12% between identical builds, so
the instruction count is the steadier verdict. Build `main.ts` with `-g` and
count what one head retires under callgrind as the difference between two
iteration counts, which leaves out the set-up:

```bash
build/nish bench/http1-parse/main.ts -o build/bench/h1g/ --link build/bench/h1g/p --profile speed -g
for col in old new; do for h in 0 1 2; do
  a=$(valgrind --tool=callgrind --callgrind-out-file=/dev/null build/bench/h1g/p $col $h 2000 2>&1 | sed -n 's/.*Collected : //p')
  b=$(valgrind --tool=callgrind --callgrind-out-file=/dev/null build/bench/h1g/p $col $h 12000 2>&1 | sed -n 's/.*Collected : //p')
  echo "$col head $h: $(( (b - a) / 10000 )) instructions a head"
done; done
```

2026-11-03, the container (Xeon @ 2.80GHz, 24 rounds), against main's parser:

| head | old ns | old-copy ns (band) | new ns | new against old / old-copy | instructions a head, old → new |
| --- | ---: | ---: | ---: | ---: | ---: |
| loadgen GET, 337 bytes | 406.9 | 420.3 (±3.3%) | 344.9 (316.1–477.2) | −15.2% / −17.9% | 5,617 → 4,769 (−15%) |
| loadgen POST, 447 bytes | 655.0 | 591.8 (±9.6%) | 483.8 (439.3–688.6) | −26.1% / −18.2% | 7,761 → 6,483 (−16%) |
| browser GET, 1,028 bytes | 1,299.7 | 1,373.5 (±5.7%) | 1,024.4 (936.9–1,531.5) | −21.2% / −25.4% | 16,335 → 13,667 (−16%) |

With `--cpu x86-64-v3` the three heads are −18.6%, −17.1% and −24.1% (bands
±2.6%, ±0.4%, ±6.4%). What changed and what was tried and left is in
`docs/BENCHMARKS.md` under "HTTP/1.1 request parser".

## Syscall cost

Would io_uring pay for a keep-alive server? It saves syscall entries and exits,
not the TCP work a syscall does, so the question is how much of a request's
kernel time is the entry and exit. [`syscall-cost/`](syscall-cost/) answers it
for the box it runs on:

```bash
bash bench/syscall-cost/run.sh                # 7 rounds of 10^6 calls, then 5 server rounds of 5 s
bash bench/syscall-cost/run.sh --quick        # 3 rounds of 10^5, then 1 server round of 2 s
bash bench/syscall-cost/run.sh --entry-only   # the entry table alone, no server
```

`run.sh` builds `entry.c` with the system `cc -O2`, prints the CPU, the
kernel, whether it is a VM, the kernel's `mitigations=` and every
`/sys/devices/system/cpu/vulnerabilities/*` line, and runs the program pinned
to one CPU. Each row is ns per call over a warmed loop, `CLOCK_MONOTONIC`
around it, and the rows' rounds are interleaved:

- `getppid` is `syscall(SYS_getppid)`, which skips the vDSO and does almost
  nothing in the kernel: the entry and exit, **(a) per syscall**.
- `recv EAGAIN` is `recv` on a connected non-blocking loopback TCP socket with
  nothing queued: the entry, the fd lookup and the socket lock.
- `setsockopt TCP_QUICKACK 0` and `getsockopt TCP_INFO` on that socket.
- `round /plaintext` and `round /json` are one request and response on one
  keep-alive loopback connection, at the bytes `http1-server.ts` exchanges with
  wrk: 49 and 44 request bytes, 129 and 160 response bytes (a 6-digit `n`).
  Client send, server recv, server send, client recv, all on the one pinned
  thread, so the round is both ends' kernel work with no wake-up in it. The
  figure is per call, a quarter of the round, and the TCP work per call is
  that less the `getppid` row.

Then it splits a server's kernel time in the same run. It builds
`http1-server.ts` and a byte-identical copy, counts each keep-alive scenario's
syscalls a request with `node bench/http.mjs --syscalls`, and times both builds
in one interleaved `bench/http.mjs` session. Each scenario's system CPU a
request, read from `/proc/<pid>/stat`, splits into **(a)**, the syscalls a
request × the `getppid` median, and **(b)**, the system time less (a). The
copy's distance from the build is the noise band. That part needs `node`,
`wrk`, `strace` and `build/nish`; `--entry-only` skips it.

**Measured on 2026-11-27** on a cloud VM: Intel Xeon Processor @ 2.10 GHz,
4 logical CPUs, a KVM virtual machine, Linux 6.18.44,
`mitigations=auto,no_guest_host,no_guest_guest`. Its vulnerabilities files
read `Not affected` for everything but `spectre_v1` (usercopy/swapgs
barriers), `spectre_v2` (Enhanced / Automatic IBRS, IBPB conditional,
PBRSB-eIBRS SW sequence, BHI vulnerable) and `spec_store_bypass` (disabled via
prctl); `meltdown` is not affected, so there is no KPTI page table switch on
entry. The bench code is that of this section's commit, the squash commit of
the pull request that added the in-run split; the server was built by
`build/nish` from `src/` at `9533b5d5`, that pull request's base, which it
does not change. One `bash bench/syscall-cost/run.sh`, seven rounds of 10^6
calls pinned to CPU 0:

| call | median ns | min–max ns |
| --- | ---: | ---: |
| `getppid` (entry and exit) | 80.5 | 73.1–83.2 |
| `recv`, nothing queued (`EAGAIN`) | 136.6 | 123.1–161.1 |
| `setsockopt(TCP_QUICKACK, 0)` | 138.6 | 120.6–164.4 |
| `getsockopt(TCP_INFO)` | 256.7 | 222.7–334.8 |
| round `/plaintext`, per call | 604.1 | 530.4–691.4 |
| round `/json`, per call | 591.7 | 527.3–676.0 |
| TCP work per call, `/plaintext` | 523.6 | |
| TCP work per call, `/json` | 511.2 | |

The `TCP_QUICKACK` reset that the reported app makes after every response is
about 139 ns here, 58 ns more than a bare entry; reading `TCP_INFO` is about
257 ns. In the loopback round, a send or recv does about six and a half times the entry
cost in TCP work.

**The split for `http1-server.ts`, the same run.** `--syscalls` counted 2.11
syscalls a request on plaintext and post-json keep-alive at c=256 and 2.12 on
json: `recvfrom` 1.01 and `sendto` 1.00 on plaintext, then `getsockopt` 0.03
and `accept4`, `epoll_ctl`, `getpeername` and `epoll_wait` at 0.02 each;
strace's counts are rounded one by one. Five interleaved rounds of 5 s, the
server on CPU 0 and `wrk -t3` on CPUs 1 to 3; (a) is syscalls a request ×
80.5 ns:

| scenario | syscalls/req | sys µs/req, h1 / copy | (a) µs/req | (b) µs/req, h1 / copy | (a) share, h1 / copy |
| --- | ---: | ---: | ---: | ---: | ---: |
| plaintext keep-alive c=256 | 2.11 | 4.37 / 4.28 | 0.17 | 4.20 / 4.11 | 3.9% / 4.0% |
| json keep-alive c=256 | 2.12 | 4.25 / 4.20 | 0.17 | 4.08 / 4.03 | 4.0% / 4.1% |
| post-json keep-alive c=256 | 2.11 | 5.60 / 5.13 | 0.17 | 5.43 / 4.96 | 3.0% / 3.3% |

The copy's distance from `h1` (+0.7% to +3.6% in req/s, 0.05 to 0.47 µs in
system time) reaches past all of (a) on post-json and is about half of it or less on
the other two: taking every entry and exit away would move the system
time by about 3% to 4%.

**The split for the reported workload, an estimate for another box.** That
workload ran on a Xeon Platinum 8260 VM on Linux 6.8, not here: 4 prefork
workers, about 31.6k req/s, `recvfrom` 1.18, `sendto` 1.05, `setsockopt` 1.00
and `epoll_wait` 0.38 a request (3.61), and kernel time about 27% of its CPU. At
this box's entry cost, (a) is 3.61 × 80.5 ns = 0.29 µs a request. If its
four workers each kept a vCPU busy, a request cost 4 / 31,600 s = 127 µs of
CPU and 34 µs of it in the kernel, so (a) would be about 0.9% of the kernel
time and (b) about 34 µs; were they only a quarter busy, (a) would still be
about 3.4%. The 8260's entry cost is not measured here: its mitigations
under Linux 6.8 differ from this box's, so run the benchmark there with
`bash bench/syscall-cost/run.sh` and read its last line.

Verdict: on this box (Intel Xeon @ 2.10 GHz, KVM VM, Linux 6.18.44, eIBRS, no KPTI), syscall entry and exit cost 80.5 ns, under the 0.5 µs per syscall line, and in the same run they are 3.0% to 4.1% of a keep-alive request's 4.2 to 5.6 µs of system time, so io_uring is not worth building on this evidence.

## Descriptor limit

Can one process hold more keep-alive connections than its hard
`RLIMIT_NOFILE`, and is it cheaper per request than the five
`SO_REUSEPORT` processes the entry runs to get past the limit?
[`fd-limit/`](fd-limit/) answers both for the box it runs on. It is C, with no
Nish and no liburing:

- `uring-server.c`: one process, one thread, N io_uring rings, every
  connection a direct descriptor in a ring's file table;
- `epoll-server.c`: P epoll processes;
- `loadgen.c`: C connections from several loopback source addresses, at a
  fixed request rate.

`run.sh` runs the three designs in interleaved rounds under one
`prlimit --nofile=L:L`: io_uring, epoll, and a byte-identical copy of epoll
for the noise band.

```bash
bash bench/fd-limit/run.sh            # C = 18k, 60k, 96k, 120k, 300k; 5 rounds
bash bench/fd-limit/run.sh --quick    # C = 18k and 70k; 1 round
```

Measured 2026-11-15 at `d2bcd226`:

- the box: Intel Xeon @ 2.30 GHz, 4 vCPUs, KVM (Firecracker) VM, Linux
  6.18.44, `mitigations=auto,no_guest_host,no_guest_guest`;
- the limit: a hard limit of 20,000 that cannot be raised, so both designs
  ran under `prlimit --nofile=20000:20000`;
- the load: 30,000 requests a second, a 10 s window, 5 rounds.

The figures are server user plus system µs per request, median (min–max):

| C | io_uring (rings) | epoll (processes) | Saving | Noise band |
| ---: | --- | --- | ---: | ---: |
| 18,000 | 9.10 (7.73–11.33) (1) | 12.37 (11.17–16.13) (5) | 26.4% | 0.0% |
| 60,000 | 11.43 (9.87–12.47) (3) | 12.47 (12.13–13.47) (5) | 8.3% | 0.2% |
| 96,000 | 11.60 (10.13–12.13) (5) | 14.50 (12.57–15.27) (5) | 20.0% | 1.4% |
| 120,000 | 12.73 (11.43–13.30) (6) | 17.27 (15.30–17.60) (7) | 26.3% | 3.9% |
| 300,000 | 15.10 (14.03–15.73) (15) | 24.77 (22.62–26.17) (16) | 39.0% | 2.8% |

At 300,000 connections the io_uring process held every one in 15 rings of
20,000 slots, with 35 entries in its own `/proc/<pid>/fd`. Above 99,840
connections the epoll design needs more than five processes under this
limit; on a box at 65,535 five would do.

The note is [`docs/wp63-iouring-net.md`](../docs/wp63-iouring-net.md). It
holds the full table (user and system time, box CPU, softirq, memory), the
per-round band, the kernel behaviours the prototype had to work around, and
the design.

Verdict: go. One process passes 65,535 sockets under the limit, and at the
highest C reached it beats the epoll processes by more than the noise band.
The [syscall-cost](#syscall-cost) verdict above stands: entry cost alone does
not pay for io_uring. The descriptor limit does.

## Unix sockets against loopback TCP

What does a round trip between two processes on one machine cost over a Unix
socket rather than loopback TCP? [`unix-ipc.ts`](unix-ipc.ts) is an echo, client
and peer in one program, and [`unix-ipc.mjs`](unix-ipc.mjs) runs it:

```bash
npm run build
node bench/unix-ipc.mjs                 # 12 rounds after a warm-up, client on CPU 1, peer on CPU 2
node bench/unix-ipc.mjs --rounds 3      # about a minute
node bench/unix-ipc.mjs --cpus none     # unpinned
```

- **The transports.** `tcp` is 127.0.0.1 with TCP_NODELAY on both ends
  (`tcpListenFlags` flag 2 on the accepted socket, `tcpConnect`'s own on the
  peer). `stream` and `seqpacket` are a `unixSocketPair` of that kind, whose
  one end `spawnWithFds` hands the peer as descriptor 3. Each runs at 64 B and
  4 KB a message.
- **A run.** The client starts the peer, 2,000 untimed round trips go first,
  then 20,000 timed ones. Both sides are non-blocking and wait in epoll before
  every read, as a server does, so neither spins. The client checks every byte
  of every reply, whose first eight bytes are its round trip's number, so a
  transport that drops, reorders or merges messages fails the run.
- **The figures.** The round trip's median and 99th percentile, from a 10 ns
  histogram of `monotonicNanos` around each one, and each side's user + system
  CPU per round trip, `getrusage` over its own timed loop (the peer sends its
  figure back over the socket).
- **The protocol.** Each round runs every transport and size twice, run a and
  run b, the transports in a fixed cyclic order (tcp, stream, seqpacket) that
  rotates by round, so each always follows the same one and the a/b band cannot
  show what one leaves the next. The report is the median of every figure over
  all runs, its min-max and IQR. The noise band is
  |median(a) − median(b)|, two runs of the very same thing, the largest of the
  three transports at that size. A transport differs from TCP in a figure only
  when the medians differ by more than the band and both IQRs; the script
  prints which side of that line every difference falls.

2026-10-31, 12 rounds, Intel Xeon @ 2.80 GHz, 4 CPUs, KVM VM, Linux 6.18.44,
client pinned to CPU 1 and peer to CPU 2 (median, IQR, µs):

| size | transport | round trip | p99 | client CPU/trip | peer CPU/trip |
| --- | --- | ---: | ---: | ---: | ---: |
| 64 B | tcp | 51.16 (3.98) | 110.93 (17.86) | 27.25 (1.61) | 27.12 (2.28) |
| | stream | 42.59 (4.03) | 99.08 (8.52) | 21.49 (1.99) | 20.52 (1.75) |
| | seqpacket | 44.61 (3.57) | 101.94 (7.89) | 22.13 (2.16) | 21.25 (2.09) |
| | noise band | 1.29 | 2.34 | 0.76 | 1.22 |
| 4 KB | tcp | 53.07 (4.98) | 114.47 (18.43) | 35.54 (3.14) | 28.15 (2.92) |
| | stream | 47.78 (4.84) | 107.02 (13.00) | 31.74 (3.39) | 24.01 (2.23) |
| | seqpacket | 47.11 (2.68) | 106.49 (10.45) | 30.27 (1.80) | 23.24 (1.68) |
| | noise band | 0.93 | 3.53 | 0.95 | 0.67 |

A Unix socket saves each side 4 to 7 µs of CPU a round trip (11 to 24 %), and
the median round trip 5 to 9 µs (10 to 17 %); every one of those is outside
the noise band and both IQRs. The p99 is 7.5 to 12 µs lower too, but inside
TCP's IQR at both sizes, so it is not a difference this machine shows.
The client's CPU per round trip includes making each message and checking the
reply byte by byte, inside the timed loop: the same cost on every transport,
which the peer, echoing only, does not pay. That is why the client's figure is
above the peer's at 4 KB (by 7 to 8 µs), and why its percentages are the
smaller; the peer's column is the transport alone.
Stream against seqpacket is inside the noise in every figure. Most of a round
trip here is the wakeup of the other CPU: the VM's 40 to 50 µs is far above
bare metal's, so the absolute figures are this box's, and the savings are the
loopback TCP stack's work the Unix socket skips.

## udpSendBatch and udpRecvBatch

What do 64 datagrams a call save over one a call on loopback UDP?
[`udp-batch/udp.ts`](udp-batch/udp.ts) sends `count` datagrams of `size`
bytes to a receiver of its own on 127.0.0.1 and reads every one back, and
[`udp-batch/run.mjs`](udp-batch/run.mjs) builds it with `build/nish` and runs
it. Linux only; `strace` and `taskset` are optional. `--runs` takes at least
3, and a run of 3 is a smoke run: the record below is 7.

```bash
npm run build
node bench/udp-batch/run.mjs                       # 5 runs of 640,000 datagrams of 64 bytes
node bench/udp-batch/run.mjs --runs 7 --size 512 --cpu 1
```

- **The sides.** Both call the shipped `nish:net` builtins. `batch` is one
  `udpSendBatch` of 64 messages a round, then `udpRecvBatch` calls of up to
  64 until the round's datagrams are in; `single` is 64 `udpSendTo` calls and
  64 `udpRecvFrom` calls a round. The rounds, the resend after a short count,
  the retries and the timing are loops the bench wrote. Both sides send the
  same bytes from the same buffer to the same address.
- **Bounded waits.** An Err(11) (-11), or an `Ok(0)`, is retried at most 1,000
  times in a row; after that the round's missing datagrams count as lost and
  `run.mjs` prints the run. A receive checks every datagram's length.
- **The figures.** A send rate is the datagrams sent over the nanoseconds
  (`monotonicNanos`) spent in the sends; a receive rate is the datagrams read
  over the time in the receives. Calls per datagram are the builtin calls the program counted, retries
  included. Each run starts both sides once, the order alternating from run to
  run; a figure is the median over the runs, with the lowest and highest
  beside it. The ratio is each run's batch rate over the same run's single
  rate. Then one more run of each side, 64,000 datagrams, under
  `strace -f -c` counts the system calls; `--cpu` pins the timed runs, not
  these.
- **Lost datagrams.** A run that lost or cut a datagram is printed and still
  enters the medians, and receive calls per datagram divide by the datagrams
  sent; the record below holds only while no run lost one.

Measured at the bench code of this section's own pull request, as its squash
commit lands it on `main`, with `build/nish` built from `src/` at `9bded1b5`,
that pull request's base, which it does not change: 2026-12-07, `node bench/udp-batch/run.mjs --runs 7`,
640,000 datagrams of 64 bytes, Intel(R) Xeon(R) Processor @ 2.30GHz, 4 CPUs,
Linux 6.18.44, unpinned. No run lost or cut a datagram.

| side | send (datagrams/s) | receive (datagrams/s) | send calls / datagram | receive calls / datagram |
| --- | ---: | ---: | ---: | ---: |
| batch | 1,377,623 (1,081,698 to 1,548,008) | 3,745,414 (2,808,131 to 4,194,371) | 0.0156 | 0.0156 |
| single | 1,334,749 (1,001,439 to 1,430,784) | 2,872,794 (2,296,628 to 3,031,079) | 1.0000 | 1.0000 |

Batch over single, per run: send 1.06x (0.89x to 1.43x), receive 1.28x
(1.18x to 1.71x).

| side | datagrams | sendto | sendmsg | sendmmsg | recvfrom | recvmsg | recvmmsg | system calls / datagram |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| batch | 64000 | 0 | 0 | 1000 | 0 | 0 | 1000 | 0.0313 |
| single | 64000 | 0 | 64000 | 0 | 0 | 64000 | 0 | 2.0000 |

The batch side makes 1/64 of the system calls (one `sendmmsg` and one
`recvmmsg` per 64 datagrams against a `sendmsg` and a `recvmsg` each). The
receive gain is outside the noise on this machine: every run's batch receive
rate is above the same run's single one (1.18x at the lowest). The send gain is
not: its median is 1.06x, but the per-run ratio spans 0.89x to 1.43x, so this
machine cannot tell the two send paths apart. One unmeasured explanation:
the send time may include the kernel's delivery to the receiving socket, a
cost per datagram that batching would not cut; neither table measures it.
The rates are medians of seven runs in a shared 4-CPU VM, whose spread
(highest less lowest) is 26 to 37 percent of the median; read them as this
box's.

## P-256

`p256.ts` times ECDSA over P-256 on the three calls a key's life makes:
`p256PublicKey` on a new private key, `p256SignSha256` on a 64-byte message,
which is what a TLS 1.3 server's CertificateVerify costs, and
`p256VerifySha256`. It is
[WP34 K5](../docs/wp34-network-stack.md#k5-p-256-the-baseline)'s baseline, and the
measure a fixed-base table is judged by. It is not in this suite's tables, and
it has no twins. `p256.mjs` builds it and drives it:

```bash
npm run build
node bench/p256.mjs --check                         # one short run; its checksum against the pinned one
node bench/p256.mjs --self --runs 16                # the baseline against a copy of itself: the noise band
node bench/p256.mjs --binary <other build>          # a column for another build of bench/p256.ts
```

The driver gives each workload a process of its own, and the program times
the workload's loop alone, so a figure leaves out start-up and the signatures
a verify reads, which are made before its clock starts. Public-key and sign get
a new private key or message on every iteration; verify cycles through a ring
of sixteen signed messages, so consecutive calls differ and each comes round
again every sixteen. Every answer goes into the printed checksum, verify's
included, and before its clock verify must refuse each of the sixteen
signatures once tampered with, so a verify that accepted everything would not
print the pinned checksum. The columns run in rotating rounds, each going first
equally often, and the driver stops when two runs of a workload print
different checksums. It reports each workload's minimum and median time a
call, in microseconds and calls a second. `--check` runs all three at a 16th of
the count, in one process, and fails if the checksum differs from the one
pinned in the driver. Every build of `std/crypto/p256.ts`, window or table,
must keep printing it.

## bcrypt

`crypto/bcrypt/run.mjs` times one cost-10 hash of `nish/crypto/bcrypt` against
libxcrypt's `crypt_r` (`$2b$`) and OpenBSD's `bcrypt.c`, which it fetches from
the OpenBSD tree into `build/bench/bcrypt/` and builds with `gcc -O2` and
`clang -O2` behind a small shim for what OpenBSD's libc adds. It also times
`bcryptHash4` with four lanes against the four-lane C of the tigokraft
submission (`bc_hash_n`, pinned to one commit, MIT), fetched the same way and
built with `gcc` and `clang` at `-O2 -march=native`, one lane and four, and
`bcryptHashN` at every width from one lane to six. A row of w lanes is per
hash, a batch's time over w, and every lane of a batch program must print the
single hash's output, not lane 0 alone. It closes with the single path's
cycles per Blowfish block (2^cost × 1042 + 713 blocks a hash), at the clock
`/proc/cpuinfo` names unless `--ghz` gives a measured one; on a VM cpuinfo
often names the nominal clock rather than the one the core runs at. The
Nish programs are built for baseline x86-64, without `-march=native`. It is not a
`crypto/` family (it has no `family.json`) and is not in this suite's tables;
[docs/security/crypto-bcrypt.md](../docs/security/crypto-bcrypt.md#speed)
carries its figures.

```bash
npm run build
node bench/crypto/bcrypt/run.mjs                    # 8 hashes a round, 5 rounds, cost 10
node bench/crypto/bcrypt/run.mjs --rounds 9 --cost 12
node bench/crypto/bcrypt/run.mjs --rounds 9 --ghz 3.2   # cycles at a measured clock
```

Each program hashes "U*U" under an all-zero salt and prints its last hash; the
runner fails unless every program prints the same one. The programs run in
interleaved rounds, a round's figure is the child's user CPU time over its
hashes, and each row is the median of the rounds with their spread, the noise
band. A missing compiler, libxcrypt or network leaves its row out with a note.

## TLS handshake

`tls-handshake.mjs` times what one TLS 1.3 handshake costs the server, in CPU:
`tests/link/net_interop_server` run as `serve`, its own P-256 certificate,
answering new connections on its h2 port. It is
[WP34 K5](../docs/wp34-network-stack.md#k5-p-256-the-inversion--the-baseline)'s
measure for the scalar inversion, where `bench/p256.mjs` times the signature on
its own; [the result](../docs/wp34-network-stack.md#k5-p-256-the-inversion--the-result)
reads both against the bar. It is not in this suite's tables. It needs `curl` with HTTP/2 and
`taskset`.

```bash
npm run build
node bench/tls-handshake.mjs --check                # three handshakes: TLS 1.3, X25519 and h2, and CPU read
node bench/tls-handshake.mjs --runs 16              # this checkout's server against a copy of itself
node bench/tls-handshake.mjs --baseline main        # also the server built from another rev, and its copy
node bench/tls-handshake.mjs --json out.json        # every round's figures, for a script
```

The targets are the server built by this checkout, a byte-identical copy of
it, and with `--baseline REV` the server built from REV in a worktree under
`build/` by that tree's own `build/nish`, and a copy of that. A target is named
by its commit's short hash, with `+dirty` when the checkout has uncommitted
changes, and a `--baseline` that names a target already measured is refused,
since rounds are pooled by name. Each round starts
every target fresh, in an order rotated by one each round, pinned to CPU 0.
After five warm-up handshakes it makes `--handshakes` new connections (600 by
default), each one `curl --http2 --tlsv1.3 -k` process pinned to CPUs 1–3, so
every handshake is a full one and none is resumed. Each must return the
17-byte file over HTTP/2. The figure is the server's utime + stime over those
connections, read from `/proc/<pid>/stat`, a handshake's share of it: the
handshake, one request and its response. curl's own connect-to-handshake time
is reported beside it but is mostly the client's.

The report gives each target's minimum and median over the rounds, user and
system CPU apart, and each copy against its own build: whatever separates a
server from its copy is the machine, and a difference between builds reads as
one only outside that band. It also prints the fewest clock ticks
in any round (10 ms each) so their resolution can be read, and the handshake every server
negotiated, which must be the same for all of them or the run stops.

## Pool memory

The interop server (`tests/link/net_interop_server`, the runner's endpoint)
serves a connection pool per carrier: QUIC for HTTP/3, HTTP/2, HTTPS/1.1 and
plain HTTP/1.1, each `--slots` connections deep (1 to 4096, 64 by default; the
two HTTP/1.1 pools stop at 500, where `H1Loop`'s event tokens run out). Before
it listens a pool sizes its tables from `--slots`, and a slot's connection is
built on the first connection accepted into it, slots 0 up, with the
interop server's `WebTransport` bound beside an HTTP/3 slot when that slot
is first served as `h3`. Two scripts measure what that costs and what it serves:

```bash
build/nish tests/link/net_interop_server/main.ts -o build/interop.ir/ --link build/interop
node bench/pool-rss.mjs --bin build/interop --slots 16,64,256,1024    # memory and time to listen
node bench/pool-rss.mjs --bin build/interop --slots 64,256 --per-pool # what one slot of each pool costs
node bench/h2load.mjs --bin build/interop                             # throughput against itself: the noise band
node bench/h2load.mjs --bin build/interop-a --against build/interop-b
```

`pool-rss.mjs` times each server from exec until all four ports answer (a TCP
connect to each TCP port, and a QUIC packet of a reserved version, which only
the running loop answers with Version Negotiation), then reads `VmRSS` and
`VmHWM` and kills it. A server that does not answer within `--timeout`
seconds is reported as a timeout, and one past `--cap` MB resident (three
quarters of the memory free when the run starts, by default) as out of memory, so a count too
large for the machine ends its row rather than the container; a server the
kernel kills first is reported as a possible OOM kill. `--per-pool`
sizes one pool at a time with `--only`, the others at one slot, and divides
its growth over the all-one-slot server by the slots added.

`h2load.mjs` runs each build as its own server pinned to CPU 0, and h2load
(nghttp2 1.59.0, Ubuntu's `nghttp2-client`) on the other CPUs: HTTPS/1.1 with
`--h1` and HTTP/2 with eight streams a connection, 16 connections and 20,000
requests a run. That h2load is built without ngtcp2 and nghttp3 and cannot
speak HTTP/3, which the script reports on stderr; HTTP/3 is instead `main
h3-load`, the server and `client.ts`'s scripted QUIC client in one process on
CPU 0, one connection with 2,000 requests one after another. Its figure is the
server's and the client's work together: it compares builds, and is not
comparable to h2load's rows. Rounds alternate which build goes first; each row
gives the median requests a second and the median per-round ratio b / a with
its spread. `--rounds` is 5 by default and may not go below 3, and
`--clients` not below h2load's thread count.

Both scripts need Linux (`/proc` for the memory, `taskset` for the pinning)
and are run from the repository root, where the `www` directory and the
default `build/interop` path resolve.

### Baseline

Measured with `build/interop` built from this branch on top of `main` at
`249cbe9`, on 4 CPUs and 16 GB with no swap, 3 runs a count. Each figure is
the median, with the runs' spread (min–max) as its noise band.

| slots | VmRSS MB | VmHWM MB | listening ms | load generator |
| ---: | ---: | ---: | ---: | --- |
| 16 | 204.2 (204.2–204.2) | 204.2 (204.2–204.2) | 172 (158–174) | `pool-rss.mjs` |
| 64 | 808.6 (808.6–808.6) | 808.6 (808.6–808.6) | 607 (576–629) | `pool-rss.mjs` |
| 256 | 3,226.5 (3,226.5–3,226.5) | 3,226.5 (3,226.5–3,226.5) | 4,595 (3,666–13,185) | `pool-rss.mjs` |
| 1024 | timeout at 30 s, 6,701 MB resident; with `--timeout 120`, out of memory past the 11,590 MB cap | | | `pool-rss.mjs` |

256 slots fit; 1024 do not on this machine. At 12,460 kB a slot, the QUIC
pool alone wants about 12,460 MB, more than three quarters of 16 GB, and the
cap stops it there instead of the kernel's OOM killer. The 256-slot start's
wide time spread is one run of the three, which took 13 s.

Per pool, `--per-pool` at 64 and 256 slots against the all-one-slot server
(15.1 MB, 15.1–15.1; listening in 22 ms, 20–32):

| pool | VmRSS MB at 64 | VmRSS MB at 256 | per slot | listening ms at 256 |
| --- | ---: | ---: | ---: | ---: |
| QUIC (HTTP/3) | 781.8 (781.7–781.8) | 3,118.0 (3,118.0–3,118.0) | 12,460 kB | 2,241 (2,190–3,005) |
| HTTP/2 | 32.3 (32.3–32.3) | 84.4 (84.4–84.4) | 278 kB | 74 (72–114) |
| HTTPS/1.1 | 25.2 (25.2–25.2) | 54.9 (54.9–54.9) | 160 kB | 56 (55–59) |
| HTTP/1.1 | 15.4 (15.4–15.4) | 16.1 (16.1–16.1) | 4 kB | 19 (19–19) |

The QUIC pool is 97% of the 64-slot server's memory. The per-slot figures
agree between 64 and 256 to within 3%, HTTPS/1.1 the widest (164 kB a slot
at 64, 160 kB at 256), and the runs' RSS spread is under
0.1 MB, so their noise is below the precision shown.

Throughput, `h2load.mjs` with the build against itself at 64 slots, 5 rounds.
The b / a spread is the noise band for a comparison between two builds:

| scenario | load generator | a req/s | b req/s | b / a (min–max) |
| --- | --- | ---: | ---: | ---: |
| HTTPS/1.1, c=16 | h2load `--h1` | 47,354 | 45,476 | 0.960 (0.916–1.085) |
| HTTP/2, c=16, m=8 | h2load | 74,411 | 76,258 | 1.025 (0.797–1.182) |
| HTTP/3, one connection, 2,000 requests | `main h3-load` (in process) | 13,245 | 13,423 | 1.034 (0.886–1.081) |

A difference between two builds counts only outside that band: about ±10% for
HTTPS/1.1 and HTTP/3 and ±20% for HTTP/2 on this machine. HTTP/3 runs 2,000
requests rather than 20,000 because its rate falls as the one connection's
streams pile up (about 1,900 requests a second over 20,000), and a longer run
would measure that build-up rather than a request.

### Lazy slots

Start-up memory once every pool builds a slot on its first accept:
`pool-rss.mjs --per-pool --runs 1`, 3 rounds a count, each round running base
(`c8a00d6`), `main` at `c21e4a7` with the interop server's lazy `WebTransport`
binding, and a byte-identical copy of that build, in an order
that rotates each round. The machine has 4 CPUs and 16 GB with no swap. Each
figure is the median VmRSS in MB; the plain and TLS HTTP/1.1 pools stop at
500 slots (`TLS_SLOTS`), so their 1024 row is 500.

| pool | slots | base | main | copy |
| --- | ---: | ---: | ---: | ---: |
| all | 16 | 10.1 | 5.9 | 5.9 |
| all | 64 | 28.0 | 10.6 | 10.6 |
| all | 256 | 99.8 | 29.4 | 29.4 |
| all | 1024 | 358.7 | 104.3 | 104.3 |
| QUIC (HTTP/3) | 16 | 8.2 | 5.8 | 5.8 |
| QUIC (HTTP/3) | 64 | 20.1 | 10.2 | 10.2 |
| QUIC (HTTP/3) | 256 | 67.8 | 27.5 | 27.5 |
| QUIC (HTTP/3) | 1024 | 258.3 | 97.0 | 97.0 |
| HTTP/2 | 16 | 5.6 | 4.6 | 4.6 |
| HTTP/2 | 64 | 9.0 | 4.9 | 4.9 |
| HTTP/2 | 256 | 22.9 | 6.3 | 6.3 |
| HTTP/2 | 1024 | 78.3 | 11.7 | 11.7 |
| HTTPS/1.1 | 16 | 5.4 | 4.5 | 4.5 |
| HTTPS/1.1 | 64 | 7.9 | 4.5 | 4.5 |
| HTTPS/1.1 | 256 | 18.1 | 4.5 | 4.5 |
| HTTPS/1.1 | 1024 (500) | 31.2 | 4.6 | 4.6 |
| HTTP/1.1 | 16 to 1024 (500) | 4.5 | 4.5 | 4.5 |

The all-one-slot server is 4.5 MB in all three builds. Every count fits on
this machine at base too, so none is dropped: base `c8a00d6` already sat far
below the `249cbe9` figures above. The copy's median equals `main`'s in every
row and every round's spread is at most 0.1 MB, so the noise band is 0.1 MB and
every base-to-`main` difference but plain HTTP/1.1's, already lazy at base,
lies outside it. What `main` still takes grows
with the slots: QUIC's tables sized from `--slots` (about 93 kB a slot at
1024) and HTTP/2's (about 7 kB), not slots built before the first connection.
Time to listen with every pool at 1024 slots is 56 ms (52–58) on `main`
against 214 ms (209–216) at base; the copy's 54 ms (53–64) puts that noise band
at about 10 ms.

## HTTP/3 latency

`h3-latency.mjs` times `std/net`'s HTTP/3 server, run as
`tests/link/net_interop_server serve`, against nginx, with h2load over HTTP/3.
It is [issue #670](https://github.com/amritk/nish/issues/670)'s measure; what
it found, a pacer that counted whole milliseconds, is QUIC-9 in
[docs/security/quic.md](../docs/security/quic.md) and H3-8 in
[docs/security/http3.md](../docs/security/http3.md). It is not in this suite's tables. The tools are not
dependencies of nish: `h3-latency/build-tools.sh` builds them once, into
`~/.cache/nish-h3-bench` by default, from pinned and checksummed tarballs:
OpenSSL, ngtcp2, nghttp3, h2load (nghttp2) with HTTP/3, and nginx with
`http_v3`. It needs gcc-14, libev, c-ares and zlib; its header names the
packages.

```bash
bash bench/h3-latency/build-tools.sh                # once; a second run skips what is installed
node bench/h3-latency.mjs --runs 5                  # single, c96 and c96m10, against nginx
node bench/h3-latency.mjs --runs 9 --size 4096      # a 4 kB body, where the pacer's stall shows
node bench/h3-latency.mjs --headers browser         # with a desktop browser's request headers
node bench/h3-latency.mjs --scenario single         # one scenario
node bench/h3-latency.mjs --baseline main           # also the server built from another rev
node bench/h3-latency.mjs --json out.json           # every run's figures, for a script
```

There are three scenarios: `single` is one connection with one request in
flight (`-c1 -m1`), `c96` is 96 connections (`-c96 -m1`), and `c96m10` is 96
connections with ten requests in flight on each (`-c96 -m10`). Each target
serves one file of `--size` bytes, 100 by default. h2load sends only its own
short headers unless `--headers browser` adds what a desktop browser sends, a
1.2 KB cookie among them.

The targets are the
interop server built by this checkout, a byte-identical copy of it, nginx
when `build-tools.sh` installed it, and with `--baseline REV` the server
built from REV in a worktree under `build/`. The copy is the noise band:
whatever separates the server from its copy is the machine, and the report
prints that spread beside the figures.

Each round runs every target on every scenario once, in turn, for
`--duration` seconds (5 by default) after a 1 s warm-up. The server is
pinned to CPU 0 and h2load to CPUs 1–3, so a busy share of 100 % means the
server never waited. p50 and p99 come from h2load's per-request log, and
server CPU from `/proc/<pid>/stat`. The busy share and CPU time cover h2load's
whole run (its spawn, the handshakes, the warm-up and the teardown), not only
the measured seconds. The report gives each figure's median and minimum over
the rounds: latency, req/s, the server's busy share and its CPU time per
request.

Only 2xx rows of the log count. Against nish, h2load logs a run's first
requests with status 0 while its summary counts them succeeded; the harness
drops those rows and reports how many in a `no status` column. A run stops
with an error when h2load reports a failed request, when the log holds any
other non-2xx row, when its row count differs from the requests h2load says
it completed, or when more than 5 % of rows have no status. Results gathered
before the error are still written and reported.

## Ring latency

`ring-latency/run.mjs` measures [`nish/sync/ring`](../std/sync/ring.ts)
against an `AF_UNIX` socketpair: 16-byte messages between two processes
pinned to two cores, `ring.ts` built by `build/nish` and `socketpair.c` by
`clang -O2`. It is [wp47](../docs/wp47-shared-memory.md)'s measure, and §7
there records its figures. It is not in this suite's tables. Linux only (it
uses `taskset` and the futex).

```bash
npm run build
node bench/ring-latency/run.mjs                         # 5 rounds, CPUs 0 and 1
node bench/ring-latency/run.mjs --rounds 9 --cpus 2,3
```

There are three modes: `pingpong` sends a message and times its echo (p50,
p99 and mean of the round trip), `stream` sends as fast as the transport
takes it (messages a second), and `idle` sends one message a millisecond, so
the reader is asleep for every one. Each round runs
every transport and mode once in a seeded shuffled order; a figure is the
median over the rounds, with the lowest and highest beside it. When `strace`
is installed, one more run of `stream` and `idle` under `strace -f -c` counts
the system calls a message costs: a busy ring's target is 0.

## Ring per-request cost

`http-server-ring/run.sh` serves HttpArena's latency route from
`http-server-ring/server.ts`, one `nish/net/http-server` process, at a
fixed rate over keep-alive connections, and splits what each answer costs
the server. Each design runs in every round, at every rate, in an order
rotated by one each round. `ring` opens its listener on io_uring slots,
`epoll` on descriptors, and `ring-copy` and `epoll-copy` run a byte-identical
copy of the same build: the gap between a design and its copy is that
design's noise band. With `--ref-compiler <nish>`, design `ref` is the same
`server.ts` built by that compiler from its own `runtime/` and `std/`, so
`ref` is the before and `ring` the after of one interleaved run. Linux only.

Per answer, each a median over rounds with the lowest and highest beside it:

- `srv_us`, `user_us` and `sys_us`: the server's CPU, its user time and its
  system time, from `/proc/<pid>/stat` (tick-grained) over the window;
- `enters_req`: `io_uring_enter` calls, from the runtime's own counter
  (`NISH_URING_STATS=1`, read at the window's edges by `loadgen -s`), so a
  timed window carries no tracer. `n/a` on epoll.

Before the rounds, every design answers one pipelined script (a GET, a POST
whose body is past one receive buffer, a 404 and a GET with
`Connection: close`), and the run fails unless each design's bytes match the
reference's (`ref` when it runs, else the first design) with the `Date`
value blanked.

After the rounds, unless `--no-syscalls`, each ring design serves one more
window under `strace -f`, never a timed one. Its table counts, per answer,
every system call between `loadgen`'s two `SIGUSR1` marks (`syscalls_req`),
`io_uring_enter` alone (`uring_req`) and the counter over the same window
(`enters_req`), with the six most frequent calls. `uring_req` matching
`enters_req` is the check that the counter sees every enter. strace slows
the server, so a traced window batches less than a timed one and its figures
are its own. It needs `strace`; without it the run stops unless
`--no-syscalls` is given.

`--cpu LEVEL` builds every server, the reference's included, for that
x86-64 level (`nish --cpu`).

`--wide` opens each ring design's listener with `NET_LISTEN_RING_WIDE`
(65,536 slots a ring), as a server of 100,000 or more connections does.
`--perf` samples each ring design's timed window with `perf record` (user
space only, so no tracepoint permission is needed), switched on and off at
the window's edges by `loadgen`, and builds every server with `-g`, which
keeps the symbols and changes no instruction. It adds, per answer, the
whole process's cycles, instructions and cache misses (`cyc_req`,
`inst_req`, `miss_req`) and the ring layer's (`ring_cyc_req`,
`ring_inst_req`, `ring_miss_req`): the samples whose function `run.sh`'s
`RING_SYMS` names, the readiness loop of `runtime/runtime-net.c` with the
reap and dispatch inlined into it, and the slot reads and writes. The
ring layer's figures are the ones a change to that layer moves; the whole
process's count `server.ts` and `nish/net/http-server` too. Each window's
samples stay in `<out>/perf.<design>.<round>.data` for `perf report`.

```bash
npm run build
bash bench/http-server-ring/run.sh --conns 10000 --rates 20000 \
  --designs "ring ring-copy ref" --ref-compiler /base/build/nish --cpu x86-64-v3
bash bench/http-server-ring/run.sh --quick --conns 10000 --rates 20000 --designs "ring ring-copy"
bash bench/http-server-ring/run.sh --rounds 5 --seconds 10 --conns 250000 --rates 30000 \
  --wide --perf --server-cpus 8,24 --no-syscalls \
  --designs "ring ring-copy ref" --ref-compiler /base/build/nish --cpu x86-64-v3
```

`candidate.sh <name> <dir>` builds one measured-but-not-kept change to the
ring layer (`http-server-ring/candidates/<name>.patch`) into a worktree of
its own, so each row of the records that cite it can be run again from
`main`.

The baseline is in `docs/BENCHMARKS.md` under "io_uring under the
http-server façade (WP71 S3)".

## Connection bursts on a ring listener

`http-server-ring/burst.sh` measures what the `http-server-ring` server pays
per event while connections arrive fast, against what it pays once they are
up. Its `loadgen -k` opens `--conns` keep-alive connections (50,000 by
default) at a fixed `--cps` connects a second (5,000), and each sends one
request the moment it is up and then idles, as a client of a ramp does. Once
every connection has answered, it offers `--rate` requests a second over the
same connections for the steady window. Every round runs `ring-wide`
(`NET_LISTEN_RING | NET_LISTEN_RING_WIDE`), `ring` (a narrow ring) and
`epoll` (descriptors), in an order rotated by one each round. Linux only.

For each design and phase, the summary gives the median over rounds of the
following, each per event (a connection's first answer in the burst, an
answer in the steady window):

- `srv_us`, `user_us` and `sys_us`: the server's CPU, from
  `/proc/<pid>/stat`, so tick-grained;
- `tc_us`: `perf stat`'s task-clock, the exact figure to compare. perf's
  counters are switched on and off at the window's edges, so they cover the
  same span as the answers they are divided by;
- `enters`, `cqes` and `accept_sqes`: `io_uring_enter` calls, io_uring
  completions and accept SQEs submitted (0 on epoll);
- `cs`: context switches;
- `minflt`: minor faults.

The burst rows add the listener's deepest accept queue (`q_max`, sampled
every 10 ms through sock_diag), its overflows, and the latency from
`connect()` to the first answer. `gen_lag_ms` is how far the generator fell
behind its schedule; a burst that lagged was paced by the generator, not the
server.

The perf columns need a `perf` that runs on this kernel (`PERF` names one);
without one they read `n/a`. A ring holds up to `RLIMIT_NOFILE` connections
(its fixed-file table's cap), and at most 65,536 wide or 16,384 narrow. A set
opens another ring when the one taking new connections is full, so `--conns` above that, or a
`--nofile` that lowers the limit, runs the set on several rings. `epoll`
holds a descriptor for each connection, so above that limit it cannot hold
them all and its accept queue overflows. Compare it only at a `--conns` under
the limit.

```bash
npm run build
PERF=/usr/lib/linux-tools/<version>/perf bash bench/http-server-ring/burst.sh
bash bench/http-server-ring/burst.sh --conns 200000 --cps 20000 --rounds 1 --designs ring-wide
bash bench/http-server-ring/burst.sh --nofile 2000 --conns 15000 --designs ring-wide   # several rings
```

On loopback, the server's half of each handshake runs in softirq on the CPU
that sent the packet, which is the client's. A server with remote clients
pays all of it on the CPUs that take the NIC's interrupts, which on a single
vCPU is the server's own. `cpu_softirq_us` in `loadgen`'s lines is the server
CPU's share. A burst row's `sys_us` here therefore understates what such a server pays.

## Ring runtime instructions per request

`http-server-ring/callgrind.sh` counts what one HTTP request costs the ring
runtime in user space. It builds `http-server-ring/server.ts` on an io_uring
listener with one ring and runs it under `valgrind --tool=callgrind` twice:
once while `http-server-ring/reqs.c` sends N1 keep-alive requests of
`GET /baseline11?a=1&b=2` over C connections, and once for N2 requests. Per
request is `(Ir at N2 - Ir at N1) / (N2 - N1)`, so start-up, the accepts and
the shutdown cancel out. Linux only, and it needs `valgrind`. It prints four
lines and a ranking, each per request:

- `process`: every instruction the server retires;
- `runtime`: the self cost (inlined code included, callees' cost not) of every
  function defined in `runtime/runtime-net.c` or `runtime/runtime-uring.c`,
  each listed above the line;
- `runtime+`: that, plus the inclusive cost of each call those functions make
  outside the two files (libc's `malloc`, `free` and `syscall`), each listed;
- `malloc+free`: every call to `malloc`, `free`, `calloc`, `realloc`,
  `posix_memalign` or `aligned_alloc` from anywhere in the process.
- `top N`: the `--top` (default 15) functions of the whole process with the
  highest self cost, each named by the file that defines it, with what was
  inlined into it counted in.

Three more lines and a ranking follow, each per request, from the same two
runs' simulated cache:

- `process-miss`: the whole process's D1 read and write misses and LL read and
  write misses (callgrind's `D1mr`, `D1mw`, `DLmr` and `DLmw`), printed as
  `D1r x D1w x LLr x LLw x`; instruction fetch misses are left out;
- `runtime-miss`: the same four for the self cost of the functions the
  `runtime` line lists, callees' misses not counted;
- `top-miss N`: the `--top` functions of the whole process with the most self
  LL misses (`DLmr + DLmw`), each as `file:function LL x (LLr x LLw x)`.

The first line names the D1 and LL caches callgrind modelled. `--LL` and
`--D1` take valgrind's `size,assoc,line_size` in bytes and size the modelled
cache (`--LL 1048576,16,64` is a 1 MiB, 16-way last level with 64-byte lines);
left out, valgrind models the host's. Callgrind models no hardware prefetcher,
so a miss here is a line the model did not hold, which a CPU's prefetcher may
have fetched early: a count, not a stall measured on a CPU.

`--cpu LEVEL` builds the server for that x86-64 level (`nish --cpu`).

`--shuffle` has `reqs.c` send and read each round's connections in a new
random order. The orders come from a fixed seed, so the N1 and N2 runs share
their first rounds. The server then reaches its connections' state out of slot
order, as it does when traffic does not arrive in accept order. Left out, every
round goes in connect order, which walks the ring's slots in order twice a
round. A cache layout can rank differently between the two
([`docs/BENCHMARKS.md`](../docs/BENCHMARKS.md#one-record-a-ring-slot)).

Callgrind runs with `--cache-sim=yes --branch-sim=yes`, and each line also
gives a cycle estimate: Ir + 10 × (L1 misses + mispredicted branches) + 100 ×
LL misses. That is callgrind's model of a cache and a predictor, not a
measured cycle count, and it charges every instruction one cycle, a `div`
included.

```bash
npm run build
bash bench/http-server-ring/callgrind.sh                  # build/nish, C 64, N1 2000, N2 22000
bash bench/http-server-ring/callgrind.sh --compiler /base/build/nish --out /tmp/cg-base
```

A link reads `runtime/` from the root that the compiler's path implies. A base
side is therefore a compiler built in a checkout of the base, not the working
tree's compiler pointed at an older runtime. Leave `runtime/` unedited while a
run is going. Run the sides interleaved, base then new.

The figures below are from 2026-12-02, clang 18.1.3, valgrind 3.22.0,
linux-x64, C 64, N1 2,000 and N2 22,000, four rounds of base then new. The
base is `main` at 4a982fe8. The new side is the ring decode-fastpath branch
(#2638) at 9158363b:

- ring handles decoded by shift and mask;
- a wait that services only a ring with work (NURING-54);
- the submission queue's index array filled once at setup;
- send records kept on a free list of one a live connection, 32 to 1,024
  (NURING-41), where the list kept at most 32.

Each cell is the mean of the four runs, the lowest and highest in brackets.

| line | base Ir | new Ir | change | base cycles~ | new cycles~ |
| --- | --- | --- | --- | --- | --- |
| process | 9,655.2 [9,654.4–9,655.7] | 9,439.4 [9,438.5–9,440.3] | −2.2% | 11,033.1 | 10,781.6 |
| runtime | 923.4 [923.2–923.7] | 908.4 [907.5–909.2] | −1.6% | 1,033.4 | 1,026.5 |
| runtime+ | 1,127.9 [1,127.1–1,128.4] | 910.1 [909.2–911.0] | −19.3% | 1,255.5 | 1,028.5 |
| malloc+free | 202.8 [202.1–203.5] | 0.0 | −100% | 220.3 | 0.0 |

With cache and branch simulation on, the four runs of a side lie within
about ±1 of their mean; earlier runs without it moved by about ±40.

The base's `malloc+free` was the send records: a burst of 64 connections
answering at once freed more records than the list's fixed 32 kept, so each
round allocated the rest again. Keeping one a live connection takes that to
0: 203 of the 218 that `runtime+` drops.

The base's decode divided by `slots` and by the generation count, both runtime
fields of the set, so `nr_decode` compiled to two 32-bit `div` instructions
wherever it was inlined: `nish_net_read`, `nish_net_write`, `nish_net_close`
and `nish_net_shutdown`. A request reads and writes once, so it ran four.
Callgrind counts each as 1 Ir and its cycle estimate as 1 cycle. On the CPU
a 32-bit `div` costs far more: Agner Fog's instruction tables give it a
latency of 26 cycles on Skylake and 14 to 30 on Zen 2, so the four cost about
60 to 120 cycles a request that neither column above shows. The new decode is
a shift, two masks and a compare, and the built server has no `div` left in
those four functions (`objdump -d`); the 8 and 7 Ir that `nish_net_read` and
`nish_net_write` lost are the rest of the old sequence.

A one-entry cache of the last decoded handle, re-checked on every hit, was
tried and not shown to help. Its two runs counted 43 and 61 runtime Ir a
request more than the base run before each, from runs without cache
simulation whose base spread from 924 to 1,000. It was dropped.

One run of each side gives every function's self cost: the base at 4a982fe8
and the branch at 8d8411ca, which keeps a ring's send-record cap in a field
(below), with the same settings as the table above. That pair's four lines,
Ir a request: `process` 9,656.3 and 9,431.1, `runtime` 924.0 and 900.2,
`runtime+` 1,129.0 and 901.9, `malloc+free` 203.2 and 0.0.

| function | file | base | new |
| --- | --- | --- | --- |
| `ur_service` | runtime-uring.c | 239.5 | 238.5 |
| `nr_pump` | runtime-net.c | 153.3 | 153.3 |
| `nr_send` | runtime-uring.c | 153.0 | 148.0 |
| `nish_net_read` | runtime-net.c | 143.0 | 135.0 |
| `nr_collect_from` | runtime-net.c | 67.7 | 67.4 |
| `nish_net_write` | runtime-net.c | 62.0 | 55.0 |
| `nr_send` | runtime-net.c | 35.0 | 35.0 |
| `ur_sqe` | runtime-uring.c | 34.0 | 31.0 |
| `nr_pump` | runtime-uring.c | 28.1 | 28.6 |
| the rest (5 functions) | | 8.3 | 8.3 |
| `malloc` and `free` (libc, from the runtime) | | 203.2 | 0.0 |

`ur_release` is inlined into `ur_service` on both sides, and on the new side
it pushes onto the free list the records the base handed to `free`. Giving one
record back costs 8.0 Ir a request on the base and 10.0 on the branch, from
those two runs' lines 1147 to 1155 and 1167 to 1175 of `runtime-uring.c`. The
cap's compare is 3.0 on both: the base compared `npool` with a constant, and
the branch compares it with the ring's `pool_cap` field, which an accept and a
close set from the live count. The push is 3.0 more, since it now takes every
record where the base freed about half, and the call to `free` (1.0) is gone;
`free` itself left `runtime+` with the `malloc+free` line. That is 2.0
more, and the rest of `ur_service` is 3.0 lower, for the table's 1.0: 2.2 of
the 3.0 is its unlined code (line 0, 1.1), the `UR_CQE_F_MORE` test (1.0) and
three lines of 0.36 each, less 1.0 more on `ev->ring = ring`, and the other
0.8 is lines that moved by under 0.3 each. An earlier branch head, which called
`ur_pool_cap` on every release, counted `ur_service` at 7 more than the base;
7.0 of it was that call's first line.

Halving would take `runtime+` from 1,129 to 565; the branch reaches 902, 20%
down, and the `runtime` line alone is 2.6% down. No single function is half
of what is left, so halving it needs a change to the request path's shape
(fewer passes over the completion queue, the read's copy out of the ring's
buffer), not to the decode or the records.

`http-server-ring/annotate.sh` prints the same per-request count line by
line. It runs `callgrind_annotate --auto=yes` on the two outputs a
`callgrind.sh --out` directory holds and prints, for each line of
`runtime/runtime-uring.c` and `runtime/runtime-net.c`, `(Ir at N2 - Ir at
N1) / (N2 - N1)` beside the source. An inlined line counts where it is
written, not where it was inlined, and line 0 is what the compiler gave no
line (spills, moves and prologues). It prints no function: a
line two functions share (`nish_net_read` and `nr_pump` both inline lines of
`nr_decode`, and `ur_service` and the close path both inline `ur_release`) is
one figure, and line 0 is one figure for each file. The function split above
was made by hand, from the `fn=` records of the same callgrind outputs. Run it
from the checkout whose `runtime/` the outputs were built from, since it reads
the source there:

```bash
bash bench/http-server-ring/callgrind.sh --out /tmp/cg
bash bench/http-server-ring/annotate.sh --out /tmp/cg --min 0.3
```

## Ring in place

`ring-inplace/run.mjs` compares JSON records of 1, 4 and 10 KB sent from a
[`nish/sync/ring`](../std/sync/ring.ts) `SpscRing` through an
`Http1Connection` three ways: copied (`tryPush`, `tryPop`, `write`), in
place (`reserve`, `commit`, `peek`, `sendBody`, `release`), and consumer,
the producer half of copied with the consumer half of in place (`tryPush`,
then `peek`, `sendBody`, `release`; a record that wrapped across the ring's
end cannot be lent and is `tryPop`ped, counted as copied and as wrapped). A
producer process renders the records with `JsonWriter`, the parent serves
them, and a reader process drains the socket. The three are pinned to three
cores. It is [wp47](../docs/wp47-shared-memory.md)'s measure, and §7 there
records its method and findings in full. It is not in this suite's tables.
Linux only (it uses `taskset`).

```bash
npm run build
node bench/ring-inplace/run.mjs                         # 5 rounds, 16 MiB ring, CPUs 0, 1 and 2
node bench/ring-inplace/run.mjs --ring-bytes 1048576    # a 1 MiB ring
node bench/ring-inplace/run.mjs --quick                 # 3,000 messages a run
node bench/ring-inplace/run.mjs --rounds 9 --cpus 1,2,3
node bench/ring-inplace/run.mjs --modes copy,inplace --n 20000
```

`--ring-bytes` takes a power of two from 32,768 (twice the largest record
and 8 more, `reserve`'s limit) to 2^29, the largest ring whose region fits
the 2^30 bytes a shared region holds; the default is 16,777,216. `--modes`
runs only the modes it names (`copy`, `inplace`, `consumer`), and `--n`
sends that many messages a run. An unknown option, or a value out of
range, exits 2 before anything builds. Each round runs every size and mode
twice in a seeded shuffled order. The table gives the consumer's p50 and
p99 per message (its wait for the producer left out), the consumer's wait
for the producer's record a message, the pipeline's ns a message, and the body bytes copied in user
space a message, to two decimals. For `sendBody`, that count is only the
tails it keeps when the socket does not take a body whole; the table gives
how many messages had one. The kernel's copy into the socket, the output's
compaction and the reader's `netRead` are not counted. A figure is the
median over the runs, with the lowest and highest. The noise bands, for
p50, p99 and the pipeline each, are the median gap between the two runs of
a mode, and each difference between two modes is marked inside or outside
the wider of their bands: one inside is no measured difference.

A run fails if the reader did not hear every byte sent, or if the FNV-1a
sum over the bodies it parses out of the stream differs from the
producer's over the records it rendered. Every wait inside the run has a
ten-second deadline, the producer's wait for room in a full ring, the
drain of the output and the reader included (the reader's runs from its
start, then from the last byte it read); the wait for the reader to
connect has five seconds. The consumer's `waitPid` on each child after the
run has no deadline of its own: the children's deadlines and `run.mjs`'s
timeout bound it. A child that exits with an error fails the run.
`stalls` counts the messages whose response head had to wait for the last
message's tail to drain, inside the timed window; it was added after the
full runs and was 0 for every size and mode in the `--quick` runs at both
ring sizes. Stalls do happen in full runs (the first full default run
stalled in place at 10 KB, message 25,298); how often there is unmeasured,
and they could account for part of the in-place pipeline cost. The sums
are one byte at a time on the producer's and the reader's cores, so they
add work there; no run without them was recorded, so how much they raise
the pipeline and p99 figures is not measured. The waiting column also came
after the full runs, and the tables below do not have it: how much of the
pipeline the producer paces is not measured there.

On 2026-11-07, 5 rounds × 2 runs × 50,000 messages, on an Intel Xeon
Processor @ 2.30 GHz (4 cores; 48 KiB L1d and 2 MiB L2 a core, 260 MiB L3
shared), consumer on CPU 0, producer on 1, reader on 2, Linux 6.18:

**16 MiB ring** (larger than a core's L2, inside the L3):

| record | mode | body (bytes) | consumer p50 (ns) | consumer p99 (ns) | pipeline (ns/msg) | bytes copied/msg | messages with a tail | wrapped records popped | noise band p50 / p99 / pipeline |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 KB | copied | 973.67 | 930 (790 to 990) | 5,255 (4,250 to 5,990) | 3,007 (2,786 to 3,558) | 2,921.01 | — | — | ±6.4% / ±23.0% / ±2.6% |
| 1 KB | in place | 973.67 | 1,050 (880 to 1,110) | 5,645 (4,400 to 6,470) | 3,185 (2,715 to 3,622) | 0.00 | 0 of 50,000 (at most 0, 0 bytes) | 0 | ±1.8% / ±8.0% / ±2.7% |
| 1 KB | consumer | 973.67 | 1,000 (970 to 1,370) | 5,880 (4,640 to 6,720) | 2,933 (2,779 to 3,092) | 973.71 | 0 of 50,000 (at most 0, 0 bytes) | 2 | ±7.7% / ±12.3% / ±5.9% |
| 4 KB | copied | 4,045.81 | 1,560 (1,330 to 1,690) | 22,635 (18,080 to 26,100) | 11,021 (10,452 to 11,466) | 12,137.43 | — | — | ±3.1% / ±7.5% / ±2.5% |
| 4 KB | in place | 4,045.81 | 1,485 (1,270 to 1,540) | 23,405 (19,170 to 25,630) | 11,438 (10,887 to 12,451) | 0.00 | 0 of 50,000 (at most 0, 0 bytes) | 0 | ±2.3% / ±8.0% / ±1.1% |
| 4 KB | consumer | 4,045.81 | 1,510 (1,360 to 1,630) | 25,450 (20,060 to 27,060) | 11,113 (10,513 to 11,426) | 4,046.78 | 0 of 50,000 (at most 0, 0 bytes) | 12 | ±9.0% / ±11.6% / ±1.9% |
| 10 KB | copied | 10,189.77 | 2,970 (2,620 to 3,300) | 31,415 (28,020 to 35,090) | 27,191 (26,036 to 27,705) | 30,569.31 | — | — | ±9.9% / ±7.0% / ±1.9% |
| 10 KB | in place | 10,189.77 | 2,500 (2,400 to 2,640) | 30,225 (29,080 to 35,470) | 28,887 (26,784 to 29,586) | 0.00 | 0 of 50,000 (at most 0, 0 bytes) | 0 | ±3.3% / ±1.8% / ±4.1% |
| 10 KB | consumer | 10,189.77 | 2,530 (2,330 to 2,750) | 29,885 (28,100 to 33,770) | 27,003 (25,869 to 28,708) | 10,195.88 | 0 of 50,000 (at most 0, 0 bytes) | 30 | ±2.2% / ±10.1% / ±1.1% |

| record | comparison | consumer p50 | consumer p99 | pipeline |
| ---: | --- | ---: | ---: | ---: |
| 1 KB | in place vs copied | +12.9% (band ±6.4%, outside) | +7.4% (band ±23.0%, inside) | +5.9% (band ±2.7%, outside) |
| 1 KB | consumer vs copied | +7.5% (band ±7.7%, inside) | +11.9% (band ±23.0%, inside) | -2.4% (band ±5.9%, inside) |
| 1 KB | consumer vs in place | -4.8% (band ±7.7%, inside) | +4.2% (band ±12.3%, inside) | -7.9% (band ±5.9%, outside) |
| 4 KB | in place vs copied | -4.8% (band ±3.1%, outside) | +3.4% (band ±8.0%, inside) | +3.8% (band ±2.5%, outside) |
| 4 KB | consumer vs copied | -3.2% (band ±9.0%, inside) | +12.4% (band ±11.6%, outside) | +0.8% (band ±2.5%, inside) |
| 4 KB | consumer vs in place | +1.7% (band ±9.0%, inside) | +8.7% (band ±11.6%, inside) | -2.8% (band ±1.9%, outside) |
| 10 KB | in place vs copied | -15.8% (band ±9.9%, outside) | -3.8% (band ±7.0%, inside) | +6.2% (band ±4.1%, outside) |
| 10 KB | consumer vs copied | -14.8% (band ±9.9%, outside) | -4.9% (band ±10.1%, inside) | -0.7% (band ±1.9%, inside) |
| 10 KB | consumer vs in place | +1.2% (band ±3.3%, inside) | -1.1% (band ±10.1%, inside) | -6.5% (band ±4.1%, outside) |

**1 MiB ring** (`--ring-bytes 1048576`, small enough to fit in one core's 2 MiB L2):

| record | mode | body (bytes) | consumer p50 (ns) | consumer p99 (ns) | pipeline (ns/msg) | bytes copied/msg | messages with a tail | wrapped records popped | noise band p50 / p99 / pipeline |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 KB | copied | 973.67 | 885 (790 to 940) | 5,345 (3,920 to 5,960) | 2,771 (2,593 to 3,375) | 2,921.01 | — | — | ±9.2% / ±20.1% / ±5.3% |
| 1 KB | in place | 973.67 | 940 (930 to 1,030) | 4,780 (3,950 to 5,780) | 2,987 (2,887 to 3,317) | 0.00 | 0 of 50,000 (at most 0, 0 bytes) | 0 | ±0.0% / ±18.4% / ±2.7% |
| 1 KB | consumer | 973.67 | 950 (930 to 1,020) | 5,550 (4,010 to 12,700) | 2,806 (2,710 to 3,207) | 974.55 | 0 of 50,000 (at most 0, 0 bytes) | 45 | ±2.1% / ±12.6% / ±3.4% |
| 4 KB | copied | 4,045.81 | 1,570 (1,430 to 1,680) | 24,460 (17,550 to 26,270) | 10,677 (10,419 to 11,417) | 12,137.43 | — | — | ±3.7% / ±13.9% / ±2.1% |
| 4 KB | in place | 4,045.81 | 1,490 (1,370 to 1,570) | 23,630 (20,970 to 26,580) | 10,713 (10,169 to 11,983) | 0.00 | 0 of 50,000 (at most 0, 0 bytes) | 0 | ±2.9% / ±6.1% / ±1.9% |
| 4 KB | consumer | 4,045.81 | 1,455 (1,360 to 1,610) | 25,415 (13,700 to 33,140) | 10,846 (10,092 to 12,003) | 4,061.43 | 0 of 50,000 (at most 0, 0 bytes) | 193 | ±13.5% / ±29.5% / ±3.1% |
| 10 KB | copied | 10,189.77 | 3,075 (2,550 to 3,210) | 31,395 (27,640 to 37,850) | 26,587 (25,150 to 27,382) | 30,569.31 | — | — | ±4.5% / ±12.9% / ±2.0% |
| 10 KB | in place | 10,189.77 | 2,235 (2,040 to 2,590) | 28,435 (26,470 to 29,620) | 26,379 (24,691 to 27,533) | 0.00 | 0 of 50,000 (at most 0, 0 bytes) | 0 | ±7.5% / ±4.6% / ±1.5% |
| 10 KB | consumer | 10,189.77 | 2,500 (2,260 to 2,720) | 30,050 (27,430 to 32,770) | 26,642 (25,435 to 27,772) | 10,288.81 | 0 of 50,000 (at most 0, 0 bytes) | 486 | ±4.8% / ±4.0% / ±2.9% |

| record | comparison | consumer p50 | consumer p99 | pipeline |
| ---: | --- | ---: | ---: | ---: |
| 1 KB | in place vs copied | +6.2% (band ±9.2%, inside) | -10.6% (band ±20.1%, inside) | +7.8% (band ±5.3%, outside) |
| 1 KB | consumer vs copied | +7.3% (band ±9.2%, inside) | +3.8% (band ±20.1%, inside) | +1.3% (band ±5.3%, inside) |
| 1 KB | consumer vs in place | +1.1% (band ±2.1%, inside) | +16.1% (band ±18.4%, inside) | -6.0% (band ±3.4%, outside) |
| 4 KB | in place vs copied | -5.1% (band ±3.7%, outside) | -3.4% (band ±13.9%, inside) | +0.3% (band ±2.1%, inside) |
| 4 KB | consumer vs copied | -7.3% (band ±13.5%, inside) | +3.9% (band ±29.5%, inside) | +1.6% (band ±3.1%, inside) |
| 4 KB | consumer vs in place | -2.3% (band ±13.5%, inside) | +7.6% (band ±29.5%, inside) | +1.2% (band ±3.1%, inside) |
| 10 KB | in place vs copied | -27.3% (band ±7.5%, outside) | -9.4% (band ±12.9%, inside) | -0.8% (band ±2.0%, inside) |
| 10 KB | consumer vs copied | -18.7% (band ±4.8%, outside) | -4.3% (band ±12.9%, inside) | +0.2% (band ±2.9%, inside) |
| 10 KB | consumer vs in place | +11.9% (band ±7.5%, outside) | +5.7% (band ±4.6%, outside) | +1.0% (band ±2.9%, inside) |

The consumer half of the in-place path is worth adopting at 10 KB, where it
cuts the consumer's median by 14.8 % and 18.7 % with no measured pipeline
difference, and at 1 and 4 KB makes no measured difference but a 4 KB p99
12.4 % higher with the 16 MiB ring (band ±11.6 %); the producer half is
worth adopting at no size measured, being slower over the pipeline at every
size with the 16 MiB ring (inferred from consumer against in place, which
differ only in the producer half). With the 1 MiB ring the in-place
pipeline gap falls inside its band at 4 and 10 KB but not at 1 KB. So the
cache explanation (the producer renders into ring memory the consumer
reads) is undecided at 4 and 10 KB (consistent with it, not shown) and not
supported at 1 KB: no band covers the change between ring sizes, and
neither run measured cache misses. wp47 §7 has the reasoning and every
exception.

## SQLite

`sqlite/run.mjs` measures what [`nish/sqlite`](../docs/guide/using-nish/sqlite.md)
adds to a call of SQLite. It runs the same loop twice: through the module
(`sqlite/main.ts`) and through SQLite's own C API (`sqlite/twin.c`). The
database and the queries are those of the twelve-dollar server challenge. It is
not in this suite's tables.

```bash
npm run build
node bench/sqlite/run.mjs --validate     # small counts: both sides must read the same rows and checksums
node bench/sqlite/run.mjs --rounds 12    # timed; the first run also builds the seed
```

**The database.** `sqlite/schema.sql` is the challenge's schema. `twin seed`
fills it from one fixed generator with 50,000 users, 500,000 posts and
2,000,000 likes, in WAL mode. It is made once in `build/bench/sqlite/` and made
again only when `schema.sql`, `twin.c`, `sqlite3.c`, the compiler or its flags
change. Nothing is downloaded.

The record walk reads three more databases, which `twin notes-seed` makes
beside it on the same terms. Each holds one `notes` table (`id`, `user_id`,
`score`, `title`, `body`, `created_at`) at one row size, on SQLite's default
4,096-byte page:

| Shape | Rows | `body` | Where a record lives |
| --- | --- | --- | --- |
| `small` | 100,000 | 40 to 400 bytes | on its page |
| `kb` | 20,000 | 2,000 to 3,500 bytes | on its page, which holds at most 4,061 bytes of one |
| `overflow` | 5,000 | 6,000 to 24,000 bytes | every one spills to overflow pages |

**The workloads.** Each call binds, steps, reads every column and resets, on a
statement prepared once. Text is copied into one reused buffer, with
`columnInto` on the Nish side and `memcpy` on the C side.

| Workload | Calls in a timed run | What one call does |
| --- | --- | --- |
| `lookup` | 200,000 | Reads one post by a random id, with its author and its like count. |
| `feed` | 10,000 | Reads the 20 newest posts: 20 rows of five columns. |
| `feed-cursor-walk` | 10,000 | Reads the same 20 posts, authors and like counts through four cursors opened once, before the timed loop. Its C twin is `twin-cursor.c`. |
| `feed-cursor-count` | 10,000 | Does the same walk as `feed-cursor-walk`, but counts the 20 posts' likes with one `Cursor.countRange` over their id span. Nish only. |
| `feed-cursor-row` | 10,000 | Does the same walk as `feed-cursor-walk`, but reads each post's and each author's columns with one `Cursor.readRow` call. `selectRow` runs once per cursor, before the timed loop. Nish only. |
| `feed-cursor-record` | 10,000 | Reads the same rows by whole records: the 20 newest posts from the end of `posts` with `previousRowid`, one `Cursor.countRange` for their likes, and each author on a cursor of its own. Its 22 cursors are opened once, before the timed loop. Nish only. |
| `feed-cursor` | 10,000 | Does the same walk, but opens the read transaction and the four cursors on every call. Nish only. |
| `walk-next`, `walk-next-rowid`, `walk-previous`, `walk-previous-rowid`, `walk-seek-up`, `walk-seek-down` | 20,000 | Reads 20 consecutive posts by rowid through one cursor, six ways (below). Nish only. |
| the same six with `-wide` | 200 | Reads 5,000 consecutive posts the same six ways. Nish only. |
| `notes-small`, `notes-kb`, `notes-overflow` | 20,000, 5,000, 2,000 | Reads 20 consecutive notes from a random id: Nish with one `Cursor.record` call a row, C with `id >= ? ORDER BY id LIMIT 20`. |
| `notes-small-view`, `notes-kb-view`, `notes-overflow-view` | 20,000, 5,000, 2,000 | Reads the same notes with one `Cursor.withRecord` call a row instead. The C twin, with one read path, runs these as `notes`. |
| `insert` | 20,000 | Runs `INSERT … RETURNING id, created_at` in autocommit. |
| `insert-txn` | 100,000 | Makes the same calls inside one transaction, which separates the cost of a call from the cost of its commit. |

The inserts run with `synchronous=NORMAL`. Every value read is folded into a
checksum inside the timed loop on both sides, so the optimiser cannot drop a
read. Each side's fold keeps its sum in a local variable across a column's
bytes.

**The `feed-cursor` workloads** read `feed`'s rows through the
[cursor API](../docs/sqlite-cursor.md) instead of a statement.
`feed-cursor-walk` takes one read transaction with `beginRead` and opens the
four cursors before the timed loop, and calls `endRead` after it, so a call is
the seeks and steps alone. `feed-cursor` is the shape of a request: each call
takes a read transaction and opens the four cursors, each checking its schema,
and `endRead` closes them. `feed-cursor-count`, `feed-cursor-row` and
`feed-cursor-record` open their cursors once, as `feed-cursor-walk` does.
`feed-cursor-record` walks `posts` itself back from its last row, since the 20
newest posts have the 20 highest ids in this database; the other four walk
`posts_created_at_id_idx` newest first and seek `posts` by rowid for each
entry. All five seek `users` by rowid, and count the entries in
`likes_post_id_idx`: `feed-cursor-count` and `feed-cursor-record` for all 20
posts in one call, the others post by post. They fold each row in `POST_SQL`'s
order, so each must print `feed`'s row count and checksum, and `--validate`
checks that.
`feed-cursor-walk` has a C twin, `twin-cursor.c`; the others run on the build
and its copy only. The report sets each against `feed`'s build times from the
same rounds. Their figures are in
[docs/BENCHMARKS.md](../docs/BENCHMARKS.md#the-feed-through-cursors-against-sql).

**The `walk-*` workloads** read N consecutive rowids of `posts` (N is 20, or
5,000 for `-wide`) on one cursor that is opened once, inside one read
transaction, before the timed loop. Each call starts 7,919 rows after the
previous call's start, so the calls spread over the table. The six ways:

- `walk-next`: one `seekRowid` to the first row, then `next` and `rowid` a row;
- `walk-next-rowid`: the seek, then `nextRowid` a row;
- `walk-previous` and `walk-previous-rowid`: the same from the last row back;
- `walk-seek-up`: `seekRowid` each id, ascending;
- `walk-seek-down`: `seekRowid` each id, descending.

Each adds the rowids it reads to the checksum. The sum does not depend on the
order, so the six of a width must print one line; `--validate` checks that.
Neither twin has a cursor path, so they run on the build, its copy and, with
cargo, the `--threads` build, where every cursor call takes the connection's
mutex. The report adds each side's median and IQR per row. Their figures and
what they show are in
[docs/sqlite-cursor.md](../docs/sqlite-cursor.md#reading-consecutive-rows).

**The record walk** (`notes-*`) is what [`Cursor.record`](../docs/sqlite-cursor.md)
costs a reader that decodes SQLite's record format itself. The Nish side opens
one cursor on `notes` before the timed loop. Each call seeks a random id and
reads 20 rows with `record`, growing its buffer when a record is longer, and
walks each header (`NoteRecord` in `main.ts`): the header's length and each
field's serial type as varints, then the fields it folds, read in place.
`RowRecord.read` in `std/sqlite.ts` makes the same `record` call, so its read
costs what this one does. The C side reads the same rows through
`sqlite3_column_*`, folding text where SQLite answers it, with no copy, inside
one untimed `BEGIN` and `COMMIT` as the Nish side's `beginRead` and `endRead`.
Both fold the id, `user_id`, the score's eight bytes, `title`, `created_at`,
then `body`'s length, its first 16 bytes and its last 16. twin.rs has
no such mode, so the Rust side does not run these. The `-view` twins
(`notesview` in `main.ts`) make one change: `readView` reads the rowid, then
hands `withRecord`'s lent view to the same header walk, so a row's bytes are
read in place instead of copied. Each must print its copying twin's row count
and checksum. twin.c has one read path, so the C side of a `-view` row runs
it as `notes`. What the
walk costs, where its instructions go and what reading in place saves is in
[docs/sqlite-record-view.md](../docs/sqlite-record-view.md).

**The builds.**

- **Nish:** `main.ts` is built with `--link`, which uses the speed profile. The
  binary is then copied byte for byte.
- **C:** `twin.c` is compiled against the same vendored
  `runtime/sqlite/sqlite3.c`, with the flags `scripts/build.sh` gives SQLite in
  that link:
  - `-O3 -DNDEBUG` with `-fno-plt` and the section and unwind flags;
  - the same `SQLITE_*` options, `SQLITE_THREADSAFE=0` among them;
  - `sqlite3.c` as a native object of its own, as the link builds it;
  - on Linux, the link's flags: `--gc-sections`, `--as-needed`, `-O2`, no
    build id, stripped, and `lld` when there is one.
  - the hardening `scripts/build.sh` gives every object of a native build,
    read from that script's own block for the compiler in use (by
    `bench/compiler.mjs`, as the PostgreSQL benchmark reads it), so it follows
    the script rather than a copy: `-fcf-protection=full` on x86-64 or
    `-mbranch-protection=standard` on arm64, `-fstack-protector-strong` and
    `_FORTIFY_SOURCE=3`, and on ELF `-fstack-clash-protection` and
    `-z relro -z now -z noexecstack`. All of it, because `sqlite3.c` is C in
    the link too. Position independence is clang's default, for both.

`run.mjs` then runs `scripts/check-hardening.mjs` on the twin and stops if it
fails, so the C side is never timed with less hardening than the Nish side.
The check needs a tool that reads the binary, `llvm-readelf` or `readelf` on
Linux and `llvm-readobj` on macOS; without one `run.mjs` stops rather than
time a twin it could not check.

`NISH_SQLITE_CFLAGS` changes how the build compiles SQLite and the twin would
not have it, so `run.mjs` refuses to run while it is set. Both sides open the
database with the same flags and PRAGMAs.

**The protocol.**

- A warm-up round runs first and is not counted. Then come `--rounds` rounds,
  rounded up to a multiple of every rotation's length (below): over all the
  workloads that is 6, 30 with the THREADSAFE=2 group, or 12 with a Nish
  `--variant` or `--base`.
- Each round runs every workload that `twin.c` has on the build, its copy and
  the C twin (and the THREADSAFE=2 group's three binaries when it runs). The
  order rotates by round, so over a multiple of the number of binaries each
  goes first equally often.
- `feed-cursor-walk` and `walk-seek-random` run on the build, its copy and
  `twin-cursor.c` (and, with the THREADSAFE=2 group, the `--threads` build and
  its cursor twin). The workloads with no twin, `feed-cursor` and the other
  `feed-cursor-*` among them, run on the build and its copy, which alternate;
  the `walk-next` to `walk-seek-down` ones also run on the `--threads` build
  when the THREADSAFE=2 group runs. A Nish `--variant` or `--base` runs every
  workload.
- A run times its own loop. Every run of a workload must print the same row
  count and checksum.
- The report is ns per call: min, median and interquartile range over the
  rounds.
- Nish − C is the build less the twin, so it includes the adapter's checks as
  well as the module's calls. The noise band is the build against its
  byte-identical copy.
- **The verdict statistic is the median, for every workload.** A median
  difference is claimed only when it is larger than the median's noise band
  and than the IQR of both the build and the twin; anything smaller is one
  this machine cannot see. The min is reported but is not judged.

**The figures.** Twelve rounds on a four-core Intel Xeon virtual machine that
reports 2.10 GHz, with Ubuntu clang 18.1.3 and SQLite 3.54.1. All figures are
ns per call.

| Workload | Nish min / median (IQR) | Copy min / median (IQR) | C min / median (IQR) | Nish − C, min / median | Noise band, min / median |
| --- | --- | --- | --- | --- | --- |
| `lookup` | 4,783 / 5,117 (148) | 4,798 / 5,002 (174) | 4,739 / 4,957 (242) | +44 / +160 (3.2 %) | 16 / 115 |
| `feed` | 15,002 / 15,391 (283) | 15,088 / 15,247 (388) | 14,520 / 14,800 (232) | +481 / +591 (4.0 %) | 87 / 144 |
| `insert` | 13,866 / 14,213 (831) | 13,863 / 14,172 (583) | 13,588 / 14,078 (588) | +278 / +136 (1.0 %) | 4 / 41 |
| `insert-txn` | 4,134 / 4,196 (66) | 4,204 / 4,350 (383) | 4,027 / 4,294 (284) | +107 / −98 (−2.3 %) | 69 / 154 |

**What the figures say.**

- **`lookup`:** +160 ns is outside its band of 115 but inside C's IQR of 242,
  so it is not measurable. Another session put it at −17 ns.
- **`feed`:** a cost. +591 ns is outside the band (144) and both IQRs (283
  and 232). The figure moves between sessions more than the band does: three
  sessions on the same adapter code measured +877, +266 and +591 ns, and the
  +266 session could not see it at all (band 550). So the cost is under 1 µs
  per call, about 2 to 6 % of it. One call makes 21 steps, reads 100 columns
  and resets once, each through a checked adapter call. Each read checks its
  handle and asks SQLite whether a row is current, which is what lets a read
  with no current row answer 0, as the module documents. `columnInto` also
  asks the column's type, because it copies a blob as bytes and anything else
  as text. Which of these the cost is in is not measured here.
- **`insert`:** not measurable, because the commit's cost dominates. +136 ns is
  outside the band (41) but well inside both IQRs (831 and 588). Each call
  commits through the WAL, and that cost, and how it moves as the WAL file
  grows and is checkpointed, varies by more than the difference.
  `insert-txn`, which takes the commit out, is the figure for the module's
  cost on an insert.
- **`insert-txn`:** not measurable. −98 ns is inside its band (154).
- **Under callgrind,** the build runs 4.2 % more instructions per `feed` call
  than C: about 194,100 against 186,300, so 7,800 more. The per-call figure is
  the difference of two runs, so start-up cancels. From `build/bench/sqlite/`:

  ```bash
  for n in 100 600; do
    valgrind --tool=callgrind ./nish feed feed.db $n   # and the same for ./twin
  done
  # per call = (instructions at 600 − instructions at 100) / 500
  ```

  4.2 % agrees with the 2 to 6 % the clock measures. The 2.10 GHz the machine
  reports does not: about 186,000 instructions in about 15 µs would need some
  6 instructions a cycle on both sides, so the core runs faster than that.
  Compare the fractions, not cycles. Both binaries are stripped, so callgrind
  cannot say which functions the extra instructions are in.

### Instructions a call

`--instructions` times nothing. It runs `feed` and `feed-cursor-walk` under
cachegrind at 100 and 1,100 calls on every side that runs them except the
copy and `twin.rs`, and prints the difference over 1,000 calls, so start-up,
the open and the read transaction cancel. Each run is checked against the
build's own output at the same count first. `feed` is counted on the build,
`twin.c` and the THREADSAFE=2 pair; `feed-cursor-walk` on the build and the
cursor twins. With `--base REV` it also counts `main.ts` built on REV's
`std/` and `runtime/`, and leaves out the THREADSAFE=2 pair.

```bash
node bench/sqlite/run.mjs --instructions [--base REV] [--only feed,feed-cursor-walk]
```

The adapter reads a row's integer and UTF-8 text columns from SQLite's own
`Mem` with no `sqlite3_column_*` call. This cut `feed`'s overhead over
`twin.c` from 8,767 to 2,607 instructions a call. The figures, the timed
rounds and the two cuts that were tried and dropped are in
[docs/BENCHMARKS.md](../docs/BENCHMARKS.md#nishsqlites-column-reads-with-no-sqlite-call).

### Variants: PGO and the CPU level

`--variant V` adds one binary to the rounds and sets it against what it
varies: the build, or for `c-native` the C twin. The noise band for that
comparison is that binary against its byte-identical copy.

```bash
node bench/sqlite/run.mjs --validate --variant pgo   # the variant must read what every side reads
node bench/sqlite/run.mjs --rounds 12 --variant pgo
```

| `V` | The extra binary | Set against |
| --- | --- | --- |
| `pgo` | `main.ts` linked with `--pgo-use` on a trained profile | the build and its copy |
| `x86-64-v3` | `main.ts` linked with `--cpu x86-64-v3` | the build and its copy |
| `pgo-x86-64-v3` | both: trained and linked with `--cpu x86-64-v3` | the build and its copy |
| `c-native` | `twin.c` compiled and linked with `-march=native` | the C twin and a copy of it |

`c-native` is C only, because `nish` refuses `--cpu native`.

**PGO's training.** The profile is made fresh on every run:

1. An instrumented build (`--link --pgo-generate`, with the variant's `--cpu`)
   is made in a temp directory.
2. `twin seed` fills a training database there: seed 7, 45,000 users, 510,000
   posts and 1,800,000 likes. The timed database uses another seed and other
   sizes, so the profile is not fitted to the rows the timed runs read. It has
   more posts than `lookup`'s ids reach, so every lookup finds its post.
3. The instrumented build runs `lookup` (50,000 calls), `feed` (2,000),
   `insert` (5,000) and `insert-txn` (20,000) on it, one `.profraw` each.
4. `llvm-profdata merge` writes `build/bench/sqlite/<V>.profdata`, and the
   variant is linked with `--pgo-use` on it. `LLVM_PROFDATA` names another
   `llvm-profdata`.

The temp directory is removed afterwards, and no profile is kept in the
repository. The cursor workloads are not in the training.

**What changes.**

- The THREADSAFE=2 group (rusqlite) is left out, so the rounds stay short.
- The report adds a row for the variant, and a line with its difference from
  what it varies: min and median, and the median as a percentage.
- For `c-native`, it also adds the C twin's noise band.
- The verdict is read as above, but against the variant's own band and the
  IQRs of both binaries it compares.

The figures are in
[docs/BENCHMARKS.md](../docs/BENCHMARKS.md#pgo-and-the-cpu-level-on-the-sqlite-feed).

**A base commit.** `--base REV` is the variant for a change to the module or
the adapter: `main.ts` built by the same compiler against commit `REV`'s
`std/`, `runtime/` and `scripts/build.sh`, set against the build and its copy.

```bash
node bench/sqlite/run.mjs --validate --base origin/main
node bench/sqlite/run.mjs --rounds 12 --base origin/main
```

The compiler finds its library from its own path, so the script checks `REV`
out in a git worktree at `build/bench/sqlite/base-tree`, copies the compiler
to that tree's `build/nish`, builds from there, and removes the worktree. It
needs a native compiler, not a Node entry point. The base runs every Nish
workload, the cursor ones too, so `main.ts` may call only what `REV`'s module
has. It takes the place of `--variant`; pass one or the other.

**Before the adapter fix.** The same protocol, before this measurement's fixes,
put `feed` at +1,319 ns median (9.0 %), against a noise band of 244 ns. Two
causes made up the difference:

- **The benchmark's text fold.** It stored `this.sum` on every byte, so the
  optimiser reloaded the buffer on every byte too. About 7.1M of the 9.7M
  instructions that separated the two sides were the fold, not the module.
- **The adapter.** `columnInto` asked SQLite for the column count and the data
  count separately. It now asks once when a row is current.

Where Nish ran faster than C before (`insert-txn` by 85 ns median in the first
measurement after the fix, outside a band of 11), the cause was never found;
the layout of the two binaries is a hypothesis, not a finding. With the
rotation made equal and the link flags matched, no Nish-faster result has been
measurable.

### Against rusqlite

`sqlite/twin.rs` runs the same four workloads through
[rusqlite](https://crates.io/crates/rusqlite), the crate most Rust programs
reach SQLite through. Each call is written in rusqlite's own style: `query_row`
for a lookup and an insert, and `query` with `Rows::next` for the feed. Each
call binds, steps, runs the closure, and resets when the rows drop. Text is
read with `get_ref(c)?.as_bytes()`, which neither allocates nor checks UTF-8,
and is copied into one reused buffer, as the other sides copy it.

rusqlite refuses to open a connection on a SQLite built `THREADSAFE=0`, so it
cannot run on the build the other sides use. `run.mjs` therefore times a second
group on `SQLITE_THREADSAFE=2`, which is what a `--threads` build gets:

- **nish mt:** `main.ts` built with `--link --threads`.
- **C mt:** `twin.c` on a `sqlite3.c` object compiled with the C twin's flags
  and `THREADSAFE=2`.
- **Rust mt:** `twin.rs`, built by cargo with `opt-level = 3`, one codegen
  unit, fat LTO across the Rust crates and `panic = "abort"`. It is linked to
  an archive of that same object: libsqlite3-sys is pointed at it with
  `SQLITE3_LIB_DIR`, never at its bundled copy or the system's. `run.mjs`
  stops unless the Rust side's `PRAGMA compile_options` matches C mt's and the
  binary loads no shared `libsqlite3`.

rusqlite is pinned at 0.43.0 and fetched from crates.io on the first run.
`--no-rust` leaves the group out, and so does a machine with no cargo, with a
note. The Rust glue does not get the C side's hardening flags: SQLite is the
same object, but the Rust code is built the way cargo builds it. The six
binaries share the rotation, so 12 rounds is a multiple of 6.

**The figures.** Twelve rounds of the bench code at commit `f08a1674` (later
commits only reformat `run.mjs` and rename two locals), on a
four-core Intel Xeon virtual machine that reports 2.10 GHz, with Ubuntu clang
18.1.3, rustc 1.97.0, rusqlite 0.43.0 (libsqlite3-sys 0.40.0) and SQLite
3.54.1. All figures are the median ns per call (IQR). This session's machine
ran slower and noisier than the one in the table above: `lookup` took about
6.0 µs, against 5.0 µs there, and `feed`'s noise band was 5.4 %.

| Workload | Nish | C | Nish mt | C mt | Rust mt | Noise band |
| --- | --- | --- | --- | --- | --- | --- |
| `lookup` | 6,005 (195) | 5,987 (294) | 6,335 (370) | 6,098 (253) | 6,193 (180) | 32 |
| `feed` | 20,894 (2,090) | 21,353 (1,616) | 22,222 (5,219) | 20,706 (702) | 22,449 (2,743) | 1,136 |
| `insert` | 20,254 (1,203) | 20,221 (1,534) | 21,272 (2,417) | 20,764 (912) | 20,744 (2,833) | 431 |
| `insert-txn` | 5,983 (885) | 5,981 (456) | 6,233 (1,317) | 6,084 (169) | 6,412 (689) | 88 |

**What the figures say.** On the rule above, none of these differences is
measurable on this machine. Each one is inside the IQR of at least one of the
two sides it compares:

- **Rust mt − C mt** runs from −20 ns (`insert`) to +1,742 ns (`feed`, 8.4 %).
- **Nish mt − Rust mt** runs from −227 ns (`feed`) to +528 ns (`insert`).
- **C mt − C**, the threading mode's own cost, is −647 to +543 ns.

So at this run's noise, `nish/sqlite`, rusqlite and SQLite's C API cost the same
per call on these workloads. SQLite's own work dominates every call. A
difference of a few per cent, like `feed`'s 2 to 6 % above, needs a quieter
machine or a callgrind count to show up.

### The contest feed

`sqlite-feed/` answers the twelve-dollar server challenge's `GET /feed` (the
20 newest posts, each with its author and like count, as JSON) the way the
contest submission `nish-std-amritk` does, and against the same answer written
from records read in place. `rec.ts` and `out.ts` are the submission's record
decoder and JSON writer, and `main.ts`'s `before` form is its reader: each
post and its author are copied by `Cursor.record` into `Rec`. The `after` form
seeks the same rows and reads each with `Cursor.withRecord`, decoding the lent
view with the same fast path. Both write the same bytes.

```
npm run build && node bench/sqlite-feed/run.mjs [--validate] [--rounds N] [--cpu <cpu>] [--compiler <nish>] [--base <nish>]
```

The database is `bench/sqlite`'s: the challenge's schema, seeded by `twin.c`
with seed 42 (50,000 users, 500,000 posts, 2,000,000 likes), in WAL mode.
`overflow.db` is a copy with 40 bodies widened to 6,000 to 24,000 bytes, the
20 the feed reads among them. `main.ts` is built with `--link` and copied byte
for byte, and each round runs every workload on both; the copy's difference
is the noise band. The report is ns a feed, min, median and IQR over 12
rounds by default. `--validate` times nothing: it checks that the two forms
write the same bytes and print the same checksum, and that the answer parses
to what the challenge's reference query gives under `node:sqlite`. The
figures are in
[docs/sqlite-record-view.md](../docs/sqlite-record-view.md#the-contest-feed)
and [docs/BENCHMARKS.md](../docs/BENCHMARKS.md#cursorwithrecord-against-cursorrecord).

`--cpu` is passed to every build. `--base <nish>` also builds that compiler's
checkout's own `bench/sqlite-feed` and times it in the same rounds, after
checking that both sides write the same bytes; the band is then the base
against its own copy.

### The WAL write path

`sqlite-wal/` measures SQLite's WAL write path without patching it: the
frame checksum `walChecksumBytes` against an AVX2 prototype of our own
(`proto.h`), a commit of 50 single-row inserts against a scratch copy of
`sqlite3.c` with the prototype spliced in, and how much checkpoint sorting
(`walMerge`) a commit pays for, from a copy that counts it. `run.mjs` writes
the copies under `build/bench/sqlite-wal/`; `runtime/sqlite/` is only read.

```
node bench/sqlite-wal/run.mjs [--validate] [--pairs N] [--commits N] [--dir PATH]
```

`--validate` checks the prototype equal to upstream on 200,002 inputs in both
byte orders, and checks that every build writes byte-identical WAL and
database files over 3000 commits. A timed run interleaves `upstream`, a
byte-identical `copy` (the noise band) and `proto`. Its figures, the
projected machine share and the route a real change would take are in
[sqlite-wal/README.md](sqlite-wal/README.md).

## PostgreSQL

`postgres/run.mjs` measures what
[`nish/net/postgres`](../docs/guide/using-nish/postgres.md) costs a client
beside libpq in pipeline mode. It runs the same loop twice: through the module
(`postgres/main.ts`) and through libpq (`postgres/twin.c`), against one
PostgreSQL 18 server. The schema, the seed and the queries are those of the
multicore server challenge. It is not in this suite's tables, and it is not a
CI test.

```bash
bash bench/postgres/setup.sh               # once: PostgreSQL 18, libpq, the cluster and its seed
npm run build
node bench/postgres/run.mjs --validate     # small counts: both sides must read the same rows and checksums
node bench/postgres/run.mjs --rounds 12    # timed
```

**The server.** `setup.sh` clones the challenge at one fixed commit, tunes a
throwaway cluster with its `box/pg-conf.sh` for this machine, and loads its
`--dev` seed with its own `seed/make-seed.sh`. `run.mjs` starts the cluster on a
free port on 127.0.0.1, stops it on exit, and refuses one `setup.sh` did not
finish. Both sides connect over TCP as the seed's role with SCRAM, on one
connection, and prepare the same statements with `int8` parameters.

**The workloads.** Each query is its own group ending in Sync, on a statement
prepared once, but the two sides do not send the same group (below). Every
run checks that it read its workload's rows per query times its count, so a
short seed cannot time empty answers. Every column of every row is read as text and folded
into a checksum in place, from the receive buffer on the Nish side and from
`PQgetvalue` on the C side, so no string is made on either.

| Workload | Queries in a timed run | In flight | What one query answers |
| --- | --- | --- | --- |
| `pk` | 50,000 | 16 | A user by primary key: one row of five columns. |
| `list` | 3,000 | 16 | The article list, 20 a page: 20 rows of 13 columns. The two timestamps are decoded to ISO 8601 and the tag array is walked to its elements. |
| `insert` | 5,000 | 1 | An `INSERT … ON CONFLICT DO NOTHING` of a follow; each waits for the one before to finish. The rows its tag counts are folded. |

The messages of one query, on each side:

| Side | Sends | Receives |
| --- | --- | --- |
| Nish | Bind, Execute, Sync | BindComplete, DataRow × rows, CommandComplete, ReadyForQuery |
| libpq | Bind, **Describe Portal**, Execute, Sync | BindComplete, **RowDescription** (NoData for `insert`), DataRow × rows, CommandComplete, ReadyForQuery |

`PQsendQueryPrepared` always describes the portal, so every libpq query also
receives a RowDescription, which libpq parses into a new `PGresult`: the
column names copied, and each column's attributes. The module described the
statement once, at the prepare, and sends none. Measured with `strace` over
the bytes each side moves, libpq sends 9 more bytes a query (the 7 of the
Describe, and 2 in a Bind that names one result format where the module's
names none) and receives 125 more for `pk`, 358 more for `list` and 5 more,
the NoData, for `insert`.

The calls one query makes, on each side:

- **Nish:** `pool.request`, `pool.dispatch`, `bindStart`, one `paramInt` per
  parameter (1, 3 and 2), `bindEnd` and `pool.send`; then one `pool.next` per
  message (4 for `pk`: BindComplete, a row, CommandComplete and ReadyForQuery;
  23 for `list`; 3 for `insert`) and one more that says it needs more. Per
  column the fold calls `colLength` and `colStart`; `list` also calls `bool`
  twice, `text.timestamp` twice and `PgArrayWalker.begin` and `next` per tag.
  A refill is written with one `netWrite`, and each wakeup reads with one
  `netRead` into the module's input buffer (8 KiB, its default).
- **C:** `PQsendQueryPrepared` and `PQsendPipelineSync`; then `PQisBusy` and
  `PQgetResult` three times (the result, the null that ends the query, then
  the sync), with `PQresultStatus` and `PQclear` on the two results, and
  `PQgetisnull`, `PQgetlength` and `PQgetvalue` per column. A refill is
  sent with one `PQflush`, and each wakeup reads with one `PQconsumeInput`
  after `poll`, into libpq's input buffer (16 KiB to start).

**Three deviations from the plain libpq loop.**

- **`PQsendPipelineSync`, not `PQpipelineSync`.** `PQpipelineSync` flushes the
  connection on every call, so a refill of 16 queries would be 16 `send`s
  where the Nish side makes one `netWrite`. The twin queues the sync with
  `PQsendPipelineSync` (libpq 17) and flushes once per refill, so each side
  writes a refill's queries together. How many refills a run makes, and the
  system calls that follow, are measured below, not assumed.
- **Nagle is off on both sockets.** libpq sets `TCP_NODELAY` on every TCP
  connection, and `nish:net`'s `tcpConnect` does not. `main.ts` sets it with
  `setsockopt` after the connect, so the kernel does the same work for both.
  With Nagle on, the Nish side's CPU per `pk` query measured 44.9 % under the
  twin's in the earlier run (below), from the kernel's time rather than the
  module's.
  `tcpConnect`'s default is outside this benchmark; it is
  [#942](https://github.com/amritk/nish/issues/942).
- **Plain TCP on both.** The twin sets `sslmode=disable` and
  `gssencmode=disable`, so neither `PGSSLMODE`, `PGGSSENCMODE` nor the
  cluster's own settings can put it on another transport than the module's.

**The builds.**

- **Nish:** `main.ts` is built with `--link`, which uses the speed profile. The
  binary is then copied byte for byte.
- **C:** `twin.c` is compiled with the speed profile's optimisation flags
  (`-O3 -DNDEBUG`, `-fno-plt`, the section and unwind flags) less `-flto`,
  since libpq is a shared library and the twin has nothing for LTO to inline,
  and linked with the link's flags on Linux: `--gc-sections`, `--as-needed`,
  `-O2`, a SHA-1 build id, stripped, and `lld` when there is one.
- **Hardening, the same on both.** The twin takes the hardening
  `scripts/build.sh` gives every object of a native build. `run.mjs` reads it
  from that script's own block (through `bench/compiler.mjs`), run for the
  compiler in use, so it follows the script rather than a copy:
  `-fcf-protection=full` on x86-64 or `-mbranch-protection=standard` on arm64,
  and on ELF `-fstack-clash-protection` and `-z relro -z now -z noexecstack`.
  Position independence is clang's default, for both. It leaves out
  `-fstack-protector-strong` and `_FORTIFY_SOURCE`: `build.sh` gives those to
  its C runtime alone, since on the module's IR neither has anything to act
  on, so the twin's code is built as the module's is.
  `scripts/check-hardening.mjs` passes on both binaries, and `run.mjs` stops
  when it does not pass on the twin: position independent, full RELRO, a
  non-executable stack, and the x86 feature note naming IBT and SHSTK. It
  needs `llvm-readelf` or `readelf` to read the twin, and stops without one.
- **libpq** is the system's, 17 or later, found through `pg_config`. Here it
  is the PostgreSQL project's Ubuntu package (19.0-2.pgdg24.04+1, beside an
  18.7 server), as its packagers built it: its code carries that build's
  flags, not the speed profile's, and its own feature note names IBT and SHSTK
  too.

**The protocol.**

- A warm-up round runs first and is not counted. Then come `--rounds` rounds,
  rounded up to a multiple of the number of sides: 4 with the
  [Rust twin](#against-tokio-postgres), 3 without it.
- Each round runs every workload on every side, in an order that rotates by
  round, so each binary takes each place in the order equally often.
- A run connects, runs one batch untimed (the connect, SCRAM and the prepares
  fall in it), then times its own loop. Every run of a workload must print the
  same row count and checksum.
- The report is the client's CPU time per query, user and system, from
  `getrusage` of the client process only, with the system part's median
  beside it, and queries per second: min (for qps, max), median and
  interquartile range over the rounds. The server's time is in qps, not in the
  CPU figure.
- Nish − C is the build less the twin, given beside the copy less the twin:
  the two Nish binaries are the same bytes, so the module's difference is the
  range between them. The noise band is the build against its copy.
- **The verdict statistic is the median, for every workload.** A median
  difference is claimed only when it is larger than the median's noise band
  and than the IQR of both the build and the twin; anything smaller is one
  this machine cannot see. A result where Nish is faster is unexplained until a
  measurement says why. The min is reported but is not judged.

**The figures.** One run of `node bench/postgres/run.mjs --rounds 12` at commit
`6ddecf12`, all four sides in one rotation, on a four-core virtual machine
whose CPU reports itself as `Intel(R) Xeon(R) Processor @ 2.30GHz` (family 6,
model 207), with Ubuntu clang 18.1.3, PostgreSQL 18.7 and libpq 19.0, the
server on the same machine. That run's own header says libpq 18.7, which is
what `pg_config --version` answers there; `PQlibVersion()` in the library the
twin loads answers 19.0, and `run.mjs` now prints that. The Rust side of the
run is [below](#against-tokio-postgres). CPU is µs per query of the client.

| Workload | Nish min / median (IQR) | Copy min / median (IQR) | C min / median (IQR) | Nish − C, median, build / copy | Noise band, median | System, median, Nish / Copy / C |
| --- | --- | --- | --- | --- | --- | --- |
| `pk` | 5.87 / 6.11 (0.14) | 5.84 / 6.08 (0.31) | 7.33 / 7.51 (0.26) | −1.40 / −1.43 (−18.6 % / −19.0 %) | 0.03 | 5.23 / 5.12 / 5.11 |
| `list` | 27.83 / 39.18 (5.63) | 32.62 / 39.09 (2.00) | 41.84 / 53.13 (3.03) | −13.95 / −14.04 (−26.3 % / −26.4 %) | 0.09 | 15.32 / 17.25 / 15.81 |
| `insert` | 13.09 / 14.24 (1.13) | 13.18 / 13.84 (0.80) | 13.92 / 14.82 (1.19) | −0.59 / −0.99 (−4.0 % / −6.7 %) | 0.40 | 13.34 / 12.65 / 12.79 |

Queries per second in the same run, median (IQR). The noise band is the build
against its copy:

| Workload | Nish | Copy | C | Rust | Nish − C, median | Noise band, median |
| --- | --- | --- | --- | --- | --- | --- |
| `pk` | 44,663 (2,827) | 45,051 (2,089) | 44,671 (555) | 44,789 (3,471) | −0.0 % | 0.9 % |
| `list` | 452 (50) | 461 (16) | 455 (10) | 464 (10) | −0.5 % | 2.0 % |
| `insert` | 8,170 (831) | 8,732 (1,093) | 8,595 (465) | 8,110 (926) | −4.9 % | 6.9 % |

On every workload the qps band is wider than the difference between Nish and
C, so this machine sees no throughput difference between them.

**The server sets the qps figure, not the client.** On one connection the
module saves client CPU, not throughput. The client's median CPU per query
times its median qps is the share of the loop it spends on a CPU: for Nish
about 27 % on `pk`, 2 % on `list` and 12 % on `insert`, and for libpq 34 %,
2 % and 13 %. The rest of the time it waits for answers.

- Measured: `pk`, Nish against libpq: 44,663 qps (IQR 2,827) against 44,671
  (IQR 555), −0.0 %, inside the 0.9 % noise band; client CPU 6.11 µs a query
  (IQR 0.14) against 7.51 (IQR 0.26), −18.6 %, outside the 0.03 µs band and
  both IQRs.
- Measured: `list`, Nish against libpq: 452 qps (IQR 50) against 455 (IQR 10),
  −0.5 %, inside the 2.0 % noise band; client CPU 39.18 µs a query (IQR 5.63)
  against 53.13 (IQR 3.03), −26.3 %, outside the 0.09 µs band and both IQRs.
- Measured: `insert`, Nish against libpq: 8,170 qps (IQR 831) against 8,595
  (IQR 465), −4.9 %, inside the 6.9 % noise band; client CPU 14.24 µs a query
  (IQR 1.13) against 14.82 (IQR 1.19), −4.0 %, outside the 0.40 µs band but
  inside both IQRs, so not claimed.

**System calls.** `strace -f -c` over one run of each side, against the same
server, counts the calls each makes; `strace -f -e
trace=read,recvfrom,sendto,write,epoll_wait,poll` over another gives the bytes.
Both slow the client, so how many answers one wakeup finds moves with them;
the counts are for comparing the sides, not for timing.

| Workload, queries | Nish: `sendto` / `recvfrom` / `epoll_wait` | C: `sendto` / `recvfrom` / `poll` | Bytes per `recvfrom`, Nish / C |
| --- | --- | --- | --- |
| `pk`, 10,000 | 826 / 828 / 829 (728 / 729 / 730 in the second run) | 744 / 745 / 747 (710 / 710 / 712) | 2,906 / 4,747 |
| `list`, 1,000 | 990 / 1,926 / 1,927 | 991 / 1,022 / 1,024 | 4,541 / 8,887 |
| `insert`, 2,000 | 2,007 / 2,006 / 2,007 | 2,008 / 2,007 / 2,009 | 27 / 32 |

The two sides do not make the same system calls. Each writes a refill's
queries with one send, but a refill is whatever the last wakeup's answers
freed, so the count of sends follows the wakeups: the module's `pk` sends were
826 in one run and 728 in the other, and on `list`, where a wakeup most often
completes one answer, both sides send about once a query. The module's 8 KiB input buffer takes a `list` answer in about two reads
where libpq's 16 KiB buffer takes one, and on `pk` how many wakeups a run makes
moves between runs on both sides. The twin's 32 `read`s, mostly the loader
reading its shared libraries, come before the timed loop.

**What the figures say.** The module's client CPU per query is under libpq's
in `pk` and `list`, by more than the noise band and both IQRs, for the build
and the copy alike; in `insert` it is under by less than either side's IQR, so
no difference is claimed there.

**Where the CPU goes, from an earlier run.** The bullets below, and the two
paragraphs on the module's fixes and on Nagle, quote an earlier run of the same
protocol, not the table above. It was twelve rounds without the Rust side, on a
four-core virtual machine whose CPU reports itself as an Intel Xeon of family 6,
model 173 (Granite Rapids), at 2.7 GHz, with PostgreSQL 18.6. Its client CPU
medians were 7.09 µs for Nish against 8.35 for the twin on `pk`, 34.12 against
43.51 on `list` and 16.11 against 17.37 on `insert`. The user and system
figures are each part's own median, so they do not add up to the total's.

- **`pk`:** −1.26 µs (−1.42 µs for the copy). The system times, 6.30 µs
  against 5.83, are as far apart as the build's and its copy's (5.95), so the
  difference is user time: 0.79 µs against 2.52, a gap of 1.73 µs. Callgrind
  counts about 3,930 instructions per query for Nish and 8,680 for the twin.
  Each side's user time over its own instructions is 0.20 ns (Nish) and 0.29 ns
  (the twin) an instruction, and at those rates the 4,750-instruction gap is
  1.0 to 1.4 µs of the 1.73; the rest is not attributed. Of the 4,750, libpq's
  RowDescription handling (`getRowDescriptions`, with the `PGresult` it makes
  and the names it copies) is about 1,070; the rest is libpq's `PGresult` per
  result, the sync's included, with each value copied into it, where the
  module reads values in place from its receive buffer.
- **`list`:** −9.39 µs (−9.28 µs for the copy), unexplained in part. Nish runs
  about 114,900 instructions per query and the twin about 129,900; of the
  14,900 difference, libpq's RowDescription handling is about 2,180. The user
  time is 16.25 µs against 23.18, a gap of 6.93 µs; at each side's own rate
  (0.14 ns an instruction for Nish, 0.18 for the twin) the 14,900-instruction
  gap is 2.1 to 2.7 µs of it, and the other 4.2 to 4.8 µs are unexplained. The
  system times, 17.87 µs against 20.33, are 2.46 µs apart, less than the
  build's and its copy's (22.04), so no system-time difference is claimed,
  although the module makes about twice as many `recvfrom` and `epoll_wait`
  calls.
- **`insert`:** −1.26 µs (−1.45 µs for the copy), outside the band (0.19) but
  inside the twin's IQR (1.67), so it is not claimed; earlier sessions put the
  same comparison outside and inside the noise in turn. The user medians,
  1.15 µs and 1.00, and the system medians, 14.96 and 16.37, are each within
  that IQR. Callgrind counts about 2,640 instructions per query against the
  twin's 4,730, a gap of some 2,090 that the clock does not resolve here.
  libpq sends 9 more bytes a query, the 7-byte Describe and 2 bytes in a Bind
  that names one result format where the module's names none, and reads a
  5-byte NoData; with no columns to describe, libpq's RowDescription handling
  counts about 0 instructions here.
- **Callgrind** counts the client's instructions over a run of 16 queries and
  one of 1,016, against the same server, so the connect, SCRAM and the
  prepares cancel: per query = (instructions at 1,016 − instructions at 16) /
  1,000, from the `totals:` line of `valgrind --tool=callgrind
  --callgrind-out-file=<file> <binary> <workload> <port> conduit conduit
  conduit_dev <count>`, with valgrind's defaults otherwise. The count is every
  instruction of the client process, its shared libraries included: libpq,
  libcrypto and libc for the twin, libc for Nish. The RowDescription figures
  are the same subtraction over the lines of `getRowDescriptions` in libpq
  18.6's `fe-protocol3.c` (519 to 689, inlined into `pqParseInput3`), calls
  from them included, with libpq's debug symbols (`libpq5-dbgsym`) installed.

**Before the module's fixes.** The same protocol on the module before that
measurement's changes, in the same session as the earlier run, put `list` at
35.47 µs median (IQR 1.69) and `pk` at 6.80 µs (IQR 0.15), against 34.12 and
7.09 after. Neither difference is outside both IQRs, so the clock cannot see
the change. Callgrind can: `list` went from 133,970 instructions per query to
114,920 (−14 %) and `pk` from 4,120 to 3,930; `insert`, 2,690 before, counts
2,640 after, a difference inside how much the count moves between runs (how
many messages one read brings). The "before" binary is
`main.ts` built the same way with `std/net/postgres.ts` as it was before
those changes. The changes, with no
change in what the module accepts or answers:

- **`readRow`** decoded each column's length with a call to `getI32BE`, a fifth
  of a row's cost; it now reads the four bytes inline, behind one bounds test
  that also proves the indices.
- **`next`** reads each message's type and length the same way.
- **`PgText.timestamp`** checks its separators and digits in one pass and
  copies the date with `copyBytes`, and tests the year for `0000` with one OR
  of its digits.

The receive buffer was not copied and no message was framed twice, so there
was nothing to remove there; rows were already read in place, with no
allocation per row and no string per column. Binary `int8` results were not
tried: the module reads results as text only, and a binary format would change
its API.

**Nagle.** With the `TCP_NODELAY` call taken out of `main.ts`, the
earlier run's protocol put the module's `pk` CPU at 4.60 µs median (IQR 0.36)
against the twin's 8.35 µs (−44.9 %). The difference is the kernel's: the module's system
time drops to 3.68 µs, from 6.30 with Nagle off, while its user time stays
near 0.9 µs. Its qps is 3.2 % under the twin's. The benchmark keeps Nagle off
on both sides, as libpq does.

### Against tokio-postgres

`run.mjs` also times `postgres/twin.rs`, the same loop through
[tokio-postgres](https://crates.io/crates/tokio-postgres), the client most
Rust programs reach PostgreSQL through, directly or under deadpool-postgres or
the sync `postgres` crate. It joins the rotation as a fourth side, so timed
rounds round up to a multiple of 4. `--no-rust` leaves it out, and with no
cargo it is left out with a note.

- **The loop.** One connection on a current-thread tokio runtime, so the
  client is one thread as on the other two sides. tokio-postgres pipelines the
  queries a task has in flight on its own; `buffered(16)` (1 for `insert`)
  keeps the same number in flight as the other sides. Each query is a
  `Client::query`, or `execute` for `insert`, on a statement prepared once
  with `int8` parameters, and it answers a `Vec<Row>`.
- **The messages.** For a prepared statement tokio-postgres sends Bind,
  Execute, Sync, as the module does, with no Describe; its connect sets
  `TCP_NODELAY`. It asks for every result column in binary, which no option
  changes, so the twin folds each binary value into what the text sides fold.
  Text columns are the same bytes in both formats. An integer and a bool fold
  as their value, and a timestamp is written as the same 24 ISO 8601 bytes from
  its microseconds. The tag array's binary elements are walked as `twin.c`
  walks the text form. `--validate` checks that all four sides print the same
  rows and checksums.
- **The build.** cargo with tokio-postgres 0.7.18, tokio 1.54.1, futures-util
  0.3.34 and libc 0.2.191 pinned, no TLS, `opt-level=3`, one codegen unit, fat
  LTO, `panic=abort`, stripped. Its glue is not built with the C twin's
  hardening flags.

**The figures.** The same run as [the PostgreSQL tables](#postgresql) above,
with rustc 1.100.1. CPU is µs per query of the client; the other sides, the
noise band and queries per second are in the tables there.

| Workload | Rust min / median (IQR) | Rust system, median | Rust − C, median | Nish − Rust, median |
| --- | --- | --- | --- | --- |
| `pk` | 8.18 / 8.51 (0.23) | 4.49 | +1.00 (+13.3 %), seen | −2.40 (−28.2 %), seen |
| `list` | 49.40 / 52.40 (2.27) | 14.32 | −0.72 (−1.4 %), inside the noise | −13.22 (−25.2 %), seen |
| `insert` | 15.74 / 16.93 (1.85) | 13.20 | +2.11 (+14.2 %), seen | −2.70 (−15.9 %), seen |

"Seen" is the rule above: the median difference is larger than the noise band
and than the IQR of both sides. On this run:

- The module costs the client less CPU than tokio-postgres on every workload.
- tokio-postgres costs more than libpq on `pk` and `insert`, and the same as
  libpq on `list`, as far as this machine can see.
- The system medians of the three sides are within 0.74 µs on `pk`, 0.55 µs on
  `insert` and 1.49 µs on `list`, less than every difference marked seen on
  the same row. So the system time alone does not explain those differences.

Why tokio-postgres costs more was not measured. Its requests pass
through a channel to the connection task, and each query allocates its
`Vec<Row>`. A profile would say how much each costs.

No qps difference is seen on any row by the same rule. Two on `list` are just
past the 2.0 % band, Rust over C by 2.1 % and Nish under Rust by 2.5 %, but
each is inside the IQR of at least one of its sides.

### Over the Unix socket (`--unix`)

`node bench/postgres/run.mjs --unix [--rounds N]` asks what the module saves by
reaching the server over its Unix socket instead of TCP. It runs two workloads
with one query in flight, on the build and its byte-identical copy, each over
TCP to 127.0.0.1 (TCP_NODELAY) and over `unixConnect` to the cluster's
`sock/.s.PGSQL.<port>`, the four sides rotating by round; the twin is not built.

| Workload | Queries in a timed run | In flight | What one query answers |
| --- | --- | --- | --- |
| `one` | 20,000 | 1 | `SELECT 1`: the transport, next to no server work. |
| `rows` | 5,000 | 1 | 100 users from a random id up: 100 rows of five columns. |

Each run asks `pg_backend_pid()` untimed and reads that backend's
`/proc/<pid>/schedstat` (its time on a CPU, in ns) around the timed loop, so
the report has the server's CPU per query beside the client's and the wall
time per query; `/proc/<pid>/stat`'s utime + stime, in 10 ms ticks, must agree
with it. The conduit role signs in over the socket with SCRAM, by
`setup.sh`'s `local all all scram-sha-256` line; `run.mjs --unix` refuses a
cluster without it (re-run `setup.sh`). The noise band is the build against its
copy on the same transport, the larger of the two.

2026-10-31, 12 rounds, PostgreSQL 18.6 (the PostgreSQL project's
`postgresql-18`, 18.6-1.pgdg24.04+2, from the pgdg repository `setup.sh`
adds), Intel Xeon @ 2.80 GHz, 4 CPUs, KVM VM, Linux 6.18.44, unpinned (median,
IQR, µs/query):

| Workload | transport | wall | client CPU | server CPU |
| --- | --- | ---: | ---: | ---: |
| `one` | tcp | 66.13 (2.81) | 28.13 (1.38) | 37.39 (2.15) |
| | unix | 56.60 (1.78) | 21.95 (1.27) | 30.71 (1.48) |
| | noise band | 1.38 | 0.40 | 1.21 |
| `rows` | tcp | 191.59 (16.27) | 70.59 (3.91) | 159.13 (13.33) |
| | unix | 173.30 (14.16) | 61.00 (3.82) | 141.08 (14.61) |
| | noise band | 1.85 | 1.52 | 0.24 |

The socket saves `SELECT 1` 9.5 µs of wall time (14 %), 6.2 µs of client CPU
(22 %) and 6.7 µs of the backend's (18 %), and the 100-row read 18 µs of wall
time (10 %), 9.6 µs of client CPU (14 %) and 18 µs of the backend's (11 %): all
outside the band and both IQRs, the `rows` wall time by 2 µs only. The client
saving is about what [`unix-ipc`](#unix-sockets-against-loopback-tcp) measures
for a bare echo, so it is the TCP stack's work, not the module's.

### When to start a batch

`pg-batch-clock.ts` compares `PgBatchClock`'s adaptive policy with fixed
windows at three steady arrival rates. It is a simulation, not a server: the
real clock, driven by a modelled pool of 4 connections on an 8-core box, a
statement costing the server 70 µs plus 20 µs a row, and the app's own 400 µs a
request slowing every statement by 1 / (1 − load). The same build prints the
same tables every run.

```bash
build/nish bench/pg-batch-clock.ts --link build/pg-batch-clock --profile speed
build/pg-batch-clock
```

The policies, all `maxCount` 128: none (`maxWaitUs` 0), the fixed window
(`minCount` 128, `factor` 0, `maxWaitUs` 10 or 30 ms) and adaptive (`minCount`
16, `factor` 1.1, `weight` 0.25, `maxWaitUs` 10 ms, `lightCount` 8 in 10 ms).
Wait is the time from an item's arrival to its batch's start.

| rate | policy | batch | wait p50 ms | wait p95 ms | statements/item | server µs/item |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1,000/s, 5 % busy | none | 1.0 | 0.00 | 0.00 | 1.000 | 90.0 |
| | fixed 10 ms | 10.9 | 5.47 | 10.00 | 0.091 | 26.4 |
| | fixed 30 ms | 30.8 | 15.40 | 29.41 | 0.033 | 22.3 |
| | adaptive | 5.0 | 4.58 | 10.00 | 0.200 | 34.0 |
| 8,000/s, 42 % busy | none | 1.0 | 0.00 | 0.00 | 0.994 | 89.6 |
| | fixed 10 ms | 80.9 | 5.06 | 9.62 | 0.012 | 20.9 |
| | fixed 30 ms | 127.9 | 7.88 | 15.43 | 0.008 | 20.5 |
| | adaptive | 78.4 | 4.93 | 9.51 | 0.013 | 20.9 |
| 16,000/s, 84 % busy | none | 2.5 | 0.07 | 0.30 | 0.402 | 48.2 |
| | fixed 10 ms | 128.0 | 3.96 | 7.74 | 0.008 | 20.5 |
| | fixed 30 ms | 128.0 | 3.95 | 7.74 | 0.008 | 20.5 |
| | adaptive | 125.4 | 3.92 | 7.73 | 0.008 | 20.6 |

Adaptive matches the better fixed window at every rate: its p95 is no higher
than the lower fixed p95, and where the box is a quarter busy or more its
server CPU per item is within 2 % of the cheaper fixed window. When the box is
quiet it spends statements to cut latency (0.200 an item against 0.091), which
costs a server with 95 % to spare nothing it needs. Near saturation the batch
cap, not the window, sets both fixed rows, so the model does not reproduce the
25 ms a 30 ms window added to p95 on Conduit; that needs a run against a live
server, which this suite does not make. Until one does, the fixed window stays
`PgBatchClockConfig`'s default.

## YAML against @amritk/yaml

`yaml-compare/` times nish/yaml against @amritk/yaml, a YAML parser written in
TypeScript, under Node and, when `bun --version` answers, under Bun. It runs
over five pinned streams of different shapes: a 10 MB OpenAPI document, a
multi-document Kubernetes manifest, a JSON file read as YAML, a CI workflow
full of block scalars, and a compose file of anchors and merge keys.
`fetch.mjs` pins each stream, and @amritk/yaml's npm tarball, by URL and
sha256 into `yaml-compare/cache/`, which git ignores. It names each fixture's
licence. Nothing is vendored, and @amritk/yaml is not in `package.json`.

```bash
npm run build
node bench/yaml-compare/run.mjs                     # 15 rounds at least, 32 MB of input per run
node bench/yaml-compare/run.mjs --base <nish>       # and against another compiler's std/yaml.ts
node bench/yaml-compare/run.mjs --record            # and rewrite the table below
node tests/run.js yaml-compare                      # main.ts on sample.yaml, no network
```

There are two workloads, the same on both sides. `parse` parses every
document of the stream. `walk` parses, then visits every node from each
document's root and reads every scalar's text. nish/yaml decodes a scalar only
when it is read; @amritk/yaml resolves every scalar while it parses.

`main.ts` is the Nish side and `node-bench.mjs` the JavaScript one. Both print
the same checksum: the document count, the node count of each kind, and the
error count, never an offset. A run whose checksums disagree fails; it is not
reported as a time. `sample.expected` holds the checksums @amritk/yaml prints
for the committed `sample.yaml`, and `tests/run.js` holds the Nish program to
them.

The rounds are interleaved in json-compare's `rounds.mjs` order. Nish runs
beside a byte-identical copy of its binary: the gap between their medians is
the noise band. With `--base` the copy is of the base's binary instead, so the
band is the base against itself. Each figure is ms per stream, timed by the
program around its own loop. The "/ Nish" columns divide that runtime's median by Nish's median:
above 1.00x, Nish is faster.

The recorded section is nish/yaml with its vector scans (#1946) against `main`
at `118895ce6`, the parser before them, which is its Base column. The commit in
its header is on the branch the scans were written on, so look for them in the
squash commit that added this table. Every fixture's checksums agree between
the three parsers. [docs/BENCHMARKS.md](../docs/BENCHMARKS.md#yaml-what-the-vector-scans-of-nishyaml-gain)
sets the medians beside their spreads and says which row misses the target of
twice the speed of @amritk/yaml.

<!-- yaml-compare:begin -->
| | |
| --- | --- |
| Date | 2026-12-31 |
| nish | nish 0.78.0 (commit ad53d670) |
| CPU | Intel(R) Xeon(R) Processor @ 2.10GHz, 4 logical cores |
| OS | linux 6.18.44-fc-v5796 (x64) |
| Toolchains | Nish: nish 0.78.0; Node v22.24.0; Bun 1.4.5 |
| Command | `npm run build && node bench/yaml-compare/run.mjs --rounds 20 --mb 32 --base <nish> --record` |
| Runs | 20 interleaved rounds, 32 MB of input per run; ms per stream, min and median over the rounds |
| Base | commit 118895ce |

| Fixture | Workload | Nish median | Base median | Base / Nish | Node median | Bun median | Node / Nish | Bun / Nish | Noise band |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| openapi.yaml | parse | 43.9 ms | 74.9 ms | 1.71x | 202.7 ms | 134.0 ms | 4.62x | 3.06x | 1.5% |
| openapi.yaml | walk | 57.6 ms | 95.5 ms | 1.66x | 220.2 ms | 154.1 ms | 3.82x | 2.67x | 0.2% |
| cert-manager.yaml | parse | 2.335 ms | 3.538 ms | 1.52x | 6.753 ms | 7.436 ms | 2.89x | 3.18x | 3.2% |
| cert-manager.yaml | walk | 3.116 ms | 5.404 ms | 1.73x | 7.725 ms | 7.826 ms | 2.48x | 2.51x | 6.6% |
| citm_catalog.json | parse | 5.259 ms | 8.897 ms | 1.69x | 26.4 ms | 15.7 ms | 5.01x | 2.99x | 0.9% |
| citm_catalog.json | walk | 6.179 ms | 10.6 ms | 1.72x | 29.4 ms | 17.9 ms | 4.76x | 2.90x | 6.7% |
| deno-ci.yml | parse | 1.147 ms | 1.688 ms | 1.47x | 3.609 ms | 4.115 ms | 3.15x | 3.59x | 2.2% |
| deno-ci.yml | walk | 1.802 ms | 2.692 ms | 1.49x | 4.319 ms | 4.373 ms | 2.40x | 2.43x | 4.5% |
| airflow-compose.yaml | parse | 0.041 ms | 0.062 ms | 1.52x | 0.094 ms | 0.156 ms | 2.29x | 3.82x | 2.7% |
| airflow-compose.yaml | walk | 0.051 ms | 0.079 ms | 1.54x | 0.098 ms | 0.156 ms | 1.91x | 3.06x | 0.6% |

### parse, openapi.yaml (10,309,289 bytes, 3 per run)

Checksum `parse 1 395136 80793 11553 0 223204 0`, the same from every implementation.

| Implementation | ms min | ms median | IQR | MB/s (median) |
| --- | ---: | ---: | ---: | ---: |
| Nish (nish/yaml) | 42.2 | 43.9 | 4.9% | 235 |
| Base (nish/yaml) | 72.7 | 74.9 | 22.3% | 138 |
| Base (nish/yaml), byte-identical copy | 73.9 | 76.1 | 5.7% | 136 |
| @amritk/yaml 0.8.0, Node | 187.0 | 202.7 | 6.5% | 51 |
| @amritk/yaml 0.8.0, Bun | 122.7 | 134.0 | 8.4% | 77 |

### walk, openapi.yaml (10,309,289 bytes, 3 per run)

Checksum `walk 1 395136 80793 11553 0 223204 0`, the same from every implementation.

| Implementation | ms min | ms median | IQR | MB/s (median) |
| --- | ---: | ---: | ---: | ---: |
| Nish (nish/yaml) | 56.1 | 57.6 | 16.1% | 179 |
| Base (nish/yaml) | 91.6 | 95.5 | 15.7% | 108 |
| Base (nish/yaml), byte-identical copy | 91.6 | 95.7 | 36.5% | 108 |
| @amritk/yaml 0.8.0, Node | 211.9 | 220.2 | 7.2% | 47 |
| @amritk/yaml 0.8.0, Bun | 143.9 | 154.1 | 8.4% | 67 |

### parse, cert-manager.yaml (986,843 bytes, 34 per run)

Checksum `parse 55 13380 2694 576 0 7773 0`, the same from every implementation.

| Implementation | ms min | ms median | IQR | MB/s (median) |
| --- | ---: | ---: | ---: | ---: |
| Nish (nish/yaml) | 2.208 | 2.335 | 10.5% | 423 |
| Base (nish/yaml) | 3.368 | 3.538 | 34.3% | 279 |
| Base (nish/yaml), byte-identical copy | 3.333 | 3.427 | 17.8% | 288 |
| @amritk/yaml 0.8.0, Node | 6.249 | 6.753 | 10.9% | 146 |
| @amritk/yaml 0.8.0, Bun | 6.678 | 7.436 | 9.0% | 133 |

### walk, cert-manager.yaml (986,843 bytes, 34 per run)

Checksum `walk 55 13380 2694 576 0 7773 0`, the same from every implementation.

| Implementation | ms min | ms median | IQR | MB/s (median) |
| --- | ---: | ---: | ---: | ---: |
| Nish (nish/yaml) | 2.981 | 3.116 | 5.9% | 317 |
| Base (nish/yaml) | 4.899 | 5.404 | 26.7% | 183 |
| Base (nish/yaml), byte-identical copy | 4.841 | 5.071 | 4.8% | 195 |
| @amritk/yaml 0.8.0, Node | 7.265 | 7.725 | 11.3% | 128 |
| @amritk/yaml 0.8.0, Bun | 7.389 | 7.826 | 6.4% | 126 |

### parse, citm_catalog.json (1,727,204 bytes, 19 per run)

Checksum `parse 1 42259 10937 10451 0 25869 0`, the same from every implementation.

| Implementation | ms min | ms median | IQR | MB/s (median) |
| --- | ---: | ---: | ---: | ---: |
| Nish (nish/yaml) | 5.121 | 5.259 | 3.3% | 328 |
| Base (nish/yaml) | 8.583 | 8.897 | 12.4% | 194 |
| Base (nish/yaml), byte-identical copy | 8.528 | 8.822 | 18.5% | 196 |
| @amritk/yaml 0.8.0, Node | 24.3 | 26.4 | 6.0% | 66 |
| @amritk/yaml 0.8.0, Bun | 14.8 | 15.7 | 7.3% | 110 |

### walk, citm_catalog.json (1,727,204 bytes, 19 per run)

Checksum `walk 1 42259 10937 10451 0 25869 0`, the same from every implementation.

| Implementation | ms min | ms median | IQR | MB/s (median) |
| --- | ---: | ---: | ---: | ---: |
| Nish (nish/yaml) | 5.945 | 6.179 | 13.2% | 280 |
| Base (nish/yaml) | 9.721 | 10.6 | 44.8% | 163 |
| Base (nish/yaml), byte-identical copy | 9.734 | 9.954 | 2.6% | 174 |
| @amritk/yaml 0.8.0, Node | 26.5 | 29.4 | 10.1% | 59 |
| @amritk/yaml 0.8.0, Bun | 16.8 | 17.9 | 8.6% | 96 |

### parse, deno-ci.yml (424,426 bytes, 79 per run)

Checksum `parse 1 8326 1421 87 0 4460 0`, the same from every implementation.

| Implementation | ms min | ms median | IQR | MB/s (median) |
| --- | ---: | ---: | ---: | ---: |
| Nish (nish/yaml) | 1.071 | 1.147 | 5.3% | 370 |
| Base (nish/yaml) | 1.550 | 1.688 | 40.0% | 252 |
| Base (nish/yaml), byte-identical copy | 1.556 | 1.651 | 13.3% | 257 |
| @amritk/yaml 0.8.0, Node | 3.360 | 3.609 | 5.8% | 118 |
| @amritk/yaml 0.8.0, Bun | 3.691 | 4.115 | 7.2% | 103 |

### walk, deno-ci.yml (424,426 bytes, 79 per run)

Checksum `walk 1 8326 1421 87 0 4460 0`, the same from every implementation.

| Implementation | ms min | ms median | IQR | MB/s (median) |
| --- | ---: | ---: | ---: | ---: |
| Nish (nish/yaml) | 1.726 | 1.802 | 6.1% | 235 |
| Base (nish/yaml) | 2.529 | 2.692 | 20.8% | 158 |
| Base (nish/yaml), byte-identical copy | 2.520 | 2.577 | 7.1% | 165 |
| @amritk/yaml 0.8.0, Node | 4.019 | 4.319 | 8.4% | 98 |
| @amritk/yaml 0.8.0, Bun | 4.017 | 4.373 | 7.9% | 97 |

### parse, airflow-compose.yaml (13,045 bytes, 2572 per run)

Checksum `parse 1 287 44 18 18 164 0`, the same from every implementation.

| Implementation | ms min | ms median | IQR | MB/s (median) |
| --- | ---: | ---: | ---: | ---: |
| Nish (nish/yaml) | 0.039 | 0.041 | 5.1% | 320 |
| Base (nish/yaml) | 0.060 | 0.062 | 32.2% | 210 |
| Base (nish/yaml), byte-identical copy | 0.059 | 0.064 | 9.6% | 205 |
| @amritk/yaml 0.8.0, Node | 0.088 | 0.094 | 7.8% | 139 |
| @amritk/yaml 0.8.0, Bun | 0.130 | 0.156 | 12.0% | 84 |

### walk, airflow-compose.yaml (13,045 bytes, 2572 per run)

Checksum `walk 1 287 44 18 18 164 0`, the same from every implementation.

| Implementation | ms min | ms median | IQR | MB/s (median) |
| --- | ---: | ---: | ---: | ---: |
| Nish (nish/yaml) | 0.049 | 0.051 | 14.1% | 255 |
| Base (nish/yaml) | 0.076 | 0.079 | 20.1% | 165 |
| Base (nish/yaml), byte-identical copy | 0.076 | 0.079 | 12.2% | 164 |
| @amritk/yaml 0.8.0, Node | 0.094 | 0.098 | 2.1% | 133 |
| @amritk/yaml 0.8.0, Bun | 0.144 | 0.156 | 9.6% | 83 |
<!-- yaml-compare:end -->

Five scans of `std/yaml.ts` read the text 16 bytes at a time with `nish:simd`,
and one byte at a time once fewer than 16 are left:

- `skipSpaces`, to the first byte that is not a space.
- `breakAt`, to a line break.
- `plainStop`, to where a line of a plain scalar in block context ends: a break,
  the `:` after a key, or a comment's `#`.
- `quoteStop`, to a quote, a break, or the second byte its caller names.
- `flowStop`, to a `:`, a `#`, a flow indicator or a break.

Each loop tests that 16 bytes are left in its own condition, which is what
proves its load in range, so none of them holds a bounds check that can fail.

## Regular expressions

`regex/` times `nish/regex` over a 64 KB corpus of mixed ASCII and non-ASCII
lines: English, Greek, French, German and CJK words, numbers and addresses.
Each case compiles one pattern, then counts its matches (`exec` walks them and
reads groups 1 and 3) over one of eight copies of the corpus that differ in
their first line, a different copy each pass. Eight cases use none of the
Unicode features (`literal`, `class`, `alternation`, `group`, `anchored`,
`icase-ascii`, `icase-class`, `exec`) and three do (`property`, `script`,
`icase-unicode`). Five `compile-` cases time `regexCompile` alone, 50 times
as many passes as a match case: a large class with and without `i`
(`compile-class`, `compile-icase-class`), `\S+` under `i`
(`compile-nonspace-icase`), `é` under `i` (`compile-icase-literal`) and ten
small patterns (`compile-many`). Not run in CI.

```bash
npm run build
node bench/regex/measure.mjs                         # this build against its byte-identical copy
node bench/regex/measure.mjs --before <nish> --size  # and against another compiler's std/
```

`--before` builds the same program with another compiler, which links its own
`std/`, so a `build/nish` copied into a worktree of an older commit measures
that commit's `nish/regex`. It runs the three Unicode cases on this build
only, since a build without property escapes refuses them. Every binary must
print the same checksum for a case, or the script exits 1. `--size` also prints
the linked size of `regex/size.ts`, a program that imports `nish/regex` and
uses no property escape. The figures are in
[docs/BENCHMARKS.md](../docs/BENCHMARKS.md#regular-expressions).

## Loading YAML into a JsonDocument

`yaml-json/run.mjs` times `nish/yaml`'s parse alone (**parse**) against the
parse plus `YamlJsonLoader.load` into a `JsonDocument` with its source ranges
(**load**), both from `yaml-json/main.ts`. The input is an OpenAPI document
the script generates into `build/yaml-json/openapi.yaml` from a fixed pattern:
`--paths` paths (default 1000, about 1.1 MB), with an anchored parameter every
path aliases and a merge key into each response map, so aliases and merges
are on the measured path. The binary is built twice with
`--link --profile speed` and `cmp` must find the pair byte-identical; the gap
between them is the noise band. Rounds are interleaved, rotated and every
other one reversed (`--rounds`, default 15), each run `--mb` megabytes of
input (default 32). It is run by hand and is not in `tests/run.js`.

Against `main` at `e0a1661e`, before the load built a map with no merge key
straight from its own pairs (the parser having checked them for repeats),
stored scalars and keys from the source span, sized each container before
filling it, and resolved, typed and decoded each scalar once (a plain number
stored without the tokenizer's second check, and copied a scalar that is its
own source span with no check per byte): `main`'s `main.ts` built twice and
this branch's built twice (each pair `cmp` byte-identical; this branch's by
the compiler of `main` at `4bd22892`, which it merges), the four binaries
interleaved on both workloads, 31 rounds, the whole measurement done twice, on
a 4-core cloud container, 1,107,038 bytes and 30 documents a run. Every run
gave the same checksum. Milliseconds a document, the two builds' medians, and
the band between them:

| Workload | Run | Before | Band | After | Band | After / before |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| parse | 1 | 15.206 / 15.174 | 0.2% | 14.960 / 14.934 | 0.2% | 0.984 |
| parse | 2 | 15.203 / 15.236 | 0.2% | 14.929 / 14.964 | 0.2% | 0.982 |
| load | 1 | 28.388 / 28.413 | 0.1% | 21.945 / 21.985 | 0.2% | 0.773 |
| load | 2 | 28.370 / 28.315 | 0.2% | 21.919 / 21.945 | 0.1% | 0.774 |

Both rows time the whole binary, so **load** includes the parse. Parse plus
load went from 1.87x and 1.86x the parse alone to 1.47x in both runs. The
parse read 1.6% and 1.8% faster, outside its band but with the newer compiler
on one side; its instruction count, 0.2% lower with the verbatim mark paid, is
the firmer figure. Under `valgrind --tool=cachegrind --cache-sim=no`, steady
state a document:

| Workload | Before | After |
| --- | ---: | ---: |
| parse | 135.82M | 135.50M |
| parse + load | 298.85M | 231.44M |
| load step alone | 163.03M | 95.94M |

#1072 recorded 309M and 173M for the same input on its own head; `main` at
`e0a1661e`, with the compiler and library changes since, measures the
298.85M and 163.03M above, and that is the baseline here. The load step is
41.2% cheaper, past the 40% (97.82M) that was the aim, and now 0.71x the
parse in instructions. The last 6.3M of it came from copying scalar text
into the document without a bounds check on each byte: the parser marks a
flow scalar whose source span is its body (one line, and quoted, no escape or
doubled quote), the loader copies such a span with no search for a line
break, and both copies store each byte unchecked after one range test of the
whole span. The mark costs the parse 0.44M of the 135.50M. What is left of the
load step, as self costs a document: `build`'s own dispatch (about 23.6M over
its inlined parts), copying and storing scalar text (about 18M), appending
members (7.6M), making nodes (5.3M), recording source ranges (9.2M), reading
node types (3.1M), merge keys (3.8M) and storing keys (4.5M).

```bash
node bench/yaml-json/run.mjs
node bench/yaml-json/run.mjs --compiler build/nish-test --paths 4000 --rounds 31
```

## JsonDocument source ranges

`json-value/measure.mjs` times `JsonDocument`'s `parse` and `parseRanged`, and
with `--before` the same programs built by another compiler, normally main's.
Every binary is built twice and `cmp` must find the pair byte-identical: the gap
between them is the noise band each ratio is read against. Its cases, each
interleaved on its own:

- **parse**: `json-value/main.ts` (`parse`), `json-value/ranged.ts`
  (`parseRanged`) and `json-value/both.ts` (`parse` in a program that also
  calls `parseRanged` once, so both loops are in the binary) over
  twitter.json, citm_catalog.json and canada.json from json-compare's corpus
  (fetched into its cache on first use), `--mb` megabytes of input a run, and
  json-compare's 1,427-byte `sample.json`. Each iteration rewrites one digit
  so no parse can be hoisted.
- **builders**: `json-value/builders.ts`, `--builds` documents a run, each an
  object of 100 arrays of 10 numbers built with `new*`, `push` and `set`, then
  every key set again.
- **tokenize, typed, typed-reuse**: json-compare's workloads, which reach
  `nish/json-tokenizer` and `nish/json-typed` but not `nish/json-value`, as a
  check that the change moves nothing around it.

The rounds are json-compare's `rounds.mjs`: asked-for rounds go up to a multiple
of twice the binaries. The bench is run by hand and is not in `tests/run.js`;
its results are in [docs/BENCHMARKS.md](../docs/BENCHMARKS.md), _JsonDocument's
source ranges_.

`--instructions` counts retired instructions under cachegrind instead of
timing, once per binary and its copy, in `run.mjs`'s pinned environment (fixed
libc tunables, `NISH_SIMD=base`, `fixed-key.so`). It defaults to `--mb 16` and
`--builds 500`, and adds an **http** case: `bench/http1-server.ts` serving
`--requests` keep-alive POSTs of `http-payload.json` to `/json-echo-doc`, the
server's instructions counted. The counts repeat to within 0.002%, so a gap of
a tenth of a percent is real; a timing band on a shared machine is rarely under
2%.

```bash
npm run build
node bench/json-value/measure.mjs
node bench/json-value/measure.mjs --before ../main/build/nish --rounds 40
node bench/json-value/measure.mjs --before ../main/build/nish --instructions
```


## Math accuracy

How far `Math.tan`, `Math.atan2` and `Math.hypot` (fdlibm ports in
[std/math.ts](../std/math.ts)) land from the exact result. Not run in CI: the
reference is mpmath, which CI does not install. What CI holds instead is
[tests/cases/math_ulp_samples.ts](../tests/cases/math_ulp_samples.ts), a few
hundred operands per function with their correctly rounded results, drawn by
`python3 bench/math-ulp/ulp.py --samples`.

```bash
npm run build
build/nish bench/math-ulp/operands.ts --link build/math-ulp
build/math-ulp > build/math-ulp.out          # 2,800,536 lines
pip install mpmath                           # 1.4.1 measured
python3 bench/math-ulp/ulp.py build/math-ulp.out
```

`operands.ts` prints each operand and the shipped answer as 64-bit patterns:
every special value paired every way, then log-uniform operands over every
exponent and draws aimed at each reduction branch (`tan` beside multiples of
pi/2, through Cody-Waite and past 2^20 * pi/2 into Payne-Hanek, Kahan's hard
case; `atan2` with close and far-apart exponents; `hypot` where the squares
overflow or underflow). `ulp.py` measures every finite nonzero answer against
mpmath at 200 bits and more, and holds every special answer (a NaN, zero or
infinite operand or result) to Node's `Math` bit for bit through
`bench/math-ulp/ref.mjs`. It exits 1 on any special mismatch.

| function | max error | special mismatches |
| --- | ---: | ---: |
| `tan` | 0.8253 ulp | 0 |
| `atan2` | 0.8367 ulp | 0 |
| `hypot` | 0.9270 ulp | 0 |

Measured on x86-64 with Node 22.23.4 as the special-value reference, mpmath
1.4.1, about 40 s on four cores.

## Formatting a double

`f64-format.ts` times `String(x)` for an f64, the runtime's `nish_f64_format`,
in ns per number. It is not in this suite's tables, and it has no twins. The
inputs are a seeded third each of random bit patterns, short decimals and
integers below 2^53, built before the clock starts. The length of every string
is folded into a printed checksum, `82232700`, so two runtimes that disagree on
it did not print the same strings:

```bash
build/nish bench/f64-format.ts -o build/bench/f64-format/ --link build/bench/f64-format/app
build/bench/f64-format/app
```

To compare two runtimes, link the same `.ll` against each with
`bash scripts/build.sh build/bench/f64-format/f64-format.ll <dir>/runtime.c -o <exe> --profile speed`,
and run them in interleaved rounds with a byte-identical copy of the baseline
as the noise band. The figures for Zmij against Ryu are in
[docs/wp15-performance.md §7a](../docs/wp15-performance.md).

## Stdlib microbenchmarks

Each of these programs times one stdlib path on its own, under valgrind for
`Ir` and in interleaved rounds against a byte-identical copy for wall time.
Each README holds the measurements and what is left to cut, and says which
valgrind tool counted them: `runtime-copies` counts with cachegrind
(`--cache-sim=no`) and attributes with callgrind. The pull request each landed
in is in parentheses.

- [`sha256-block/`](sha256-block/README.md): SHA-256 compression, HMAC and
  HS256, against OpenSSL. Its section
  [The AVX2 body](sha256-block/README.md#the-avx2-body)
  measures the body that runs on AVX2 without SHA-NI (an earlier one,
  #1186, was measured and not built).
- [`http1-conn/`](http1-conn/README.md): `Http1Connection` per request on one
  connection, over a cold pool and over an idle `Http1Server` pool with
  `idleInput`, and the peak RSS of one idle connection; `bytes.ts` counts
  what one connection holds, object by object.
- [`http1-request/`](http1-request/README.md): `std/net/http1`'s request
  parser on a browser, an API, a short and a 4 KB JSON request (#1187), and
  a minimal GET with 0, 4 or 10 unread fields; `breakdown.mjs` gives its
  instructions by source function.
- [`jwt-verify/`](jwt-verify/README.md): decoding and verifying an HS256 JWT
  (#1188).
- [`pg-decode/`](pg-decode/README.md): the PostgreSQL wire decoder on
  parameters, a pooled query and a row set (#1191).
- [`runtime-copies/`](runtime-copies/README.md): the copies and bounds checks
  the four above spend their time on, attributed by caller and size, each
  shape alone in a loop, and the ranked list of what is left to cut (#1192).

`websocket-decode/` has no README, and runs without valgrind. It times
`WsDecoder` on one masked frame of ASCII text, accented text and binary, at six
sizes from 7 to 16,384 bytes, against another checkout's build and a
byte-identical copy of that build:

```bash
npm run build
node bench/websocket-decode/run.mjs --base <nish>                    # 15 rounds
node bench/websocket-decode/run.mjs --base <nish> --cpu x86-64-v3
```

Its figures are in
[docs/BENCHMARKS.md](../docs/BENCHMARKS.md#websocket-what-decoding-a-masked-frame-costs).

`http3-fields/` has no README either, and also runs without valgrind. It times
what HTTP/3's field lines cost a server: `encode` writes the ten fields of a JSON
answer with `QpackEncoder`, and `receive` takes requests with a desktop
browser's headers and a 1.2 KB cookie into an `Http3Connection`, up to the
event that hands a handler its fields:

```bash
npm run build
node bench/http3-fields/run.mjs --base <nish>                        # 16 rounds, or 18 with --base
```

Its figures are in
[docs/BENCHMARKS.md](../docs/BENCHMARKS.md#http3-reading-and-writing-field-lines).

## Games: nish/gfx

Two programs time `nish/gfx` (WP89 S9) on the gfx job's software GPU,
lavapipe, and a third (WP89 S16) times a demo's simulation with no GPU.
`tests/gfx/checks/bench.js` runs the first two once each in
`node tests/run.js gfx` and pins the budgets below; neither of those two is
part of the instruction suite, which has no GPU, and both need SDL3 and
wgpu-native (`sh scripts/fetch-gfx.sh`) and exit 77 when no GPU adapter
answers. The third needs neither, and its step is a row of the instruction
suite.

- `gfx-sprites/`: 10,000 sprites a frame through a `SpriteBatch`, offscreen,
  for 1000 frames (`node bench/gfx-sprites/run.mjs [--runs N] [--sprites N]`).
  It prints the median and 90th percentile of `frameCpuMs`, the loop thread's
  CPU time from the turn's start to the upload's end with the GPU's time left
  out, and the arena bytes a frame leaves behind. Budget: median at most 1 ms
  (`docs/wp89-gfx.md`, section 7), 0 arena bytes a frame, no dropped sprite.
  Measured on a 4-core container under lavapipe, three runs: medians 0.398,
  0.437 and 0.466 ms, p90 at most 0.598 ms, 0 bytes a frame. On CI's macOS
  VM (paravirtualized Metal) one run measured a median of 1.44 ms (p90
  3.05 ms), and the check there pins 4 ms. That is a single run on GitHub's
  paravirtualized Metal, not a claim about Mac hardware.
- `gfx-idle/`: a `GFX_RUN_WAIT_EVENTS` app with one button, driven under Xvfb
  by `tests/gfx/idle-x11.c` (`node bench/gfx-idle/run.mjs [--runs N]
  [--seconds N]`, Linux only). The helper reads the app's CPU time from
  `/proc` over 10 idle seconds, then presses space and times, from the
  window's pixels, the press to its presented frame and the `requestRedraw()`
  that frame makes to the next one. Budget: at most 100 ms of CPU over the 10
  seconds, each latency at most 100 ms. Measured, three runs: 0 ms of CPU
  (the kernel counts in 10 ms ticks), input to frame 2.14 to 2.34 ms,
  `requestRedraw()` to frame 0.57 to 1.15 ms.
- `realtime/`: the budgets a realtime 3D page and its server are held to, one
  row each, timed together with a noise band
  (`node bench/realtime/run.mjs [--only <group or row>] [--gpu]`). Rows and
  results in [realtime/README.md](realtime/README.md).
- `gfx-raytrace/`: the ray tracer demo's samples (WP101 S4,
  `examples/gfx/demos/raytrace-kernel.ts`) traced into the bench's own
  accumulator with nothing presented, so no GPU is needed, at 640x360,
  1280x720 and 1920x1080 on 1, 2, 4 and every core (a count past the host's
  cores is dropped)
  (`node bench/gfx-raytrace/run.mjs [--runs N] [--samples N] [--sizes WxH,...] [--threads N,...] [--compiler path]`):
  the Nish tracer, its thread count set by `NISH_NUM_THREADS`; the same with
  its f32x4 sphere test off (`--scalar`, at every core only); and `frame.c`,
  a port this bench wrote as its C twin, built with clang at
  `-O3 -ffp-contract=off -DRAYTRACE_PTHREADS -pthread` (`--threads`). The
  table is each way's median megapixel-samples a second, and the samples a
  second it adds to the still image, over `--samples` samples a pixel
  (default 16). **The figures are the samples alone: they exclude the tone
  map and the present.** Every way must print the same hash at a size, or
  the run exits 1, and `tests/gfx/checks/raytrace.js` holds the paths to one
  another with no GPU ("gfx: raytrace: the scalar and simd paths hash
  alike", "gfx: raytrace: one thread and three hash alike" and "gfx:
  raytrace: bench/gfx-raytrace/frame.c on three pthreads hashes as main.ts
  does", each at 64x36 and 2 samples). The C twin traces one pixel at a time
  in plain C: it is not a like-for-like ceiling for the f32x4 path. It is
  not pinned by a budget. The instruction suite's `gfx-raytrace` row
  (`bench/instructions.json`) counts 4 samples of a 160x90 frame: its `n` is
  the samples, so a change to the tracer moves the row.
- `gfx-arena/`: the arena demo's frame (`examples/gfx/demos/arena-run.ts`,
  WP101 S7) offscreen at 960x540 for 300 frames, the bot playing: the fixed
  steps, the alpha-blended floor lights, the vector sprites and the HUD over
  them (`node bench/gfx-arena/run.mjs [--runs N] [--compiler path]`). It
  prints the median and 90th percentile of `frameCpuMs` over every frame but
  the first two, the GPU's time left out, the arena bytes a frame leaves
  behind, and the most sprites a frame drew and how many the batch dropped.
  It needs SDL3 and wgpu-native and exits 77 when no GPU adapter answers.
  Measured on a 4-core container under lavapipe, one run: median 0.029 ms,
  p90 0.049 ms, 0 bytes a frame, at most 130 sprites a frame and none
  dropped (the run takes about seven seconds).
  It is not pinned by a budget and is not part of the instruction suite.

## Other files

- `map-keys/`: the global `Map` by integer, enum and string key, against
  0.28.0 and Rust's `FxHashMap` (`node bench/map-keys/run.mjs`), the
  measurement behind the keyed integer hash; its README holds the protocol and
  the result. Not part of this suite.
- `emit-ts-strings/`: what reading a `string` costs a program written back
  out with `--emit-ts`, beside the same program built natively and for
  wasm32-wasi (`node bench/emit-ts-strings/run.mjs`). `main.ts` loads YAML
  into a `JsonDocument` and parses JSON, each from a generated document of
  about 100 KB and about 3 MB; one YAML input carries text that is not ASCII,
  so `runtime/core/strings.mjs`' encoded path is timed as well as its ASCII
  one. Every iteration is folded into a checksum the sides must agree on, and
  `--against <strings.mjs>` runs a second emit-ts side over another copy of
  that file in the same interleaved rounds. The script's header holds the
  protocol, and #2108 the figures. Not part of
  this suite.
- `wp48-refs/`: one AST-shaped tree in five layouts, pointer graphs against
  records in arrays addressed by `i32` (`node bench/wp48-refs/run.mjs`), the
  measurements behind the lean sibling-link layout
  [docs/AI.md](../docs/AI.md#a-tree-links-first-child-and-next-sibling)
  recommends; its README holds the figures. Not part of this suite.
- `wp28-s2/`, `wp28-s4/`, `wp28-s5/`, `wp28-s6/`: the spikes of
  [docs/wp28-compatibility-mode.md](../docs/wp28-compatibility-mode.md) §7.1,
  each with a README that holds its protocol and result. Not part of this
  suite.
  - [`wp28-s2/`](wp28-s2/README.md): a census of the `async` functions of
    four published TypeScript applications, by what each waits on
    (`node bench/wp28-s2/run.mjs`; needs the npm registry).
  - [`wp28-s4/`](wp28-s4/README.md): `Promise.all` over two calls lowered by
    hand to a `scope()` fork/join, against the sequential pair and
    `parallelReduce` (`npm run build && node bench/wp28-s4/run.mjs`).
  - [`wp28-s5/`](wp28-s5/README.md): every program of this suite with and
    without `--number-mode f64`
    (`npm run build && node bench/wp28-s5/run.mjs`, about 30 minutes;
    `--quick` for a smoke run).
  - [`wp28-s6/`](wp28-s6/README.md): `try`/`catch` as landing pads against
    the `Result` desugaring
    (`npm run build && node bench/wp28-s6/run.mjs --rounds 15`).
- `math-ulp/`: the operands and the mpmath measure behind `std/math.ts`'s
  accuracy figures ("Math accuracy" above).
- `pg-batch-clock.ts`: when to start a PostgreSQL batch, adaptive against
  fixed windows ("When to start a batch" above), a simulation not part of
  this suite.
- `sum.ts`, `ffi.mjs`: the WP8 FFI batching benchmark (`node bench/ffi.mjs`),
  not part of this suite.
- `substr.ts`: what proving a `substring` bound is worth (WP15 §8 `NL9009`),
  not part of this suite either. It times both shapes against each other inside
  one process and prints the two figures, so `nish bench/substr.ts --link x &&
  ./x` is the whole protocol: no baseline compiler and no second build.
- `const-table.ts`: what a constant table is worth (#1628), not part of this
  suite either. One byte classifier over 4 MiB of text-like bytes, written as
  a lookup in a 256-entry `readonly u8[]` (`tableA`, and `tableB`, its
  byte-identical copy, whose distance from `tableA` is the run's noise band)
  and as a chain of compares (`chain`), timed in alternating rounds inside one
  process:

  ```bash
  build/nish bench/const-table.ts --link build/const-table --profile speed
  taskset -c 2 build/const-table
  ```

  Measured on a four-core x86-64 virtual machine, clang 18, three runs: the
  table took 144 ms a round and the chain 608 to 620 ms, 4.20x to 4.27x;
  `tableB/tableA` was 0.97 to 1.00.
- `hoist-field.ts`: what hoisting an array header out of a loop is worth
  (WP15 §2c candidate 2), not part of this suite either. Three scans do the same
  arithmetic over the same 8192 doubles and differ only in where the source
  array is *kept* — a parameter, a class field, and a class field read once into
  a `const` before the loop — timed against each other in alternating rounds
  inside one process, so there is no baseline compiler and no second build:

  ```bash
  npm run build
  build/nish bench/hoist-field.ts -o build/hoistir/ --link build/hoist --profile speed
  taskset -c 2 build/hoist
  ```

  `--link` alone would run it; `-o` keeps the module, which is where `opt -O2`
  shows the `umin` the file header tells you to look for.

  The field shape is `knownAtMost` in [src/analysis/bounds.ts](../src/analysis/bounds.ts) — the
  file header says why — so the distance between it and the other two is what
  candidate 2 of [docs/wp15-performance.md](../docs/wp15-performance.md) §2c had
  to recover, and did: the emitter hoist (#104) and property-path length facts
  (#179) took it from 577 ms to 242 ms.

  **The baseline, measured at `7f6e833`, before the hoist exists.** x86-64,
  four-core Intel Xeon at 2.10 GHz (a virtual machine), Ubuntu clang 18.1.3
  (LLVM 18), the box otherwise idle. Flags: `--profile speed` and nothing else —
  `f64` is spelled in the source, so there is no `--number-mode` to set. The
  statistic is the program's own minimum over its seven alternating rounds,
  taken again as the minimum over five runs of the binary, each pinned with
  `taskset -c 2`:

  | scan | where the array is kept | min | |
  | --- | --- | ---: | --- |
  | `param` | a parameter | 242 ms | one trip count, and it vectorises |
  | `field` | a class field | 576 ms | **2.38x behind**, and it does not |
  | `hoisted` | a class field, read into a `const` first | 240 ms | vectorises |

  §2c measured the same pair at 756 ms against 305 ms — **2.48x** — on a
  four-core box carrying several test suites at once, which is why it reported
  CPU time rather than wall time. This program has no CPU clock to read
  (`monotonicNanos` is elapsed time and the language has no `getrusage`), so it
  reports wall time and leans on the alternation instead: all three scans share
  every round, so a machine drifting under the run drifts under all three. On a
  busy box, pin it and read the ratio rather than the milliseconds.
- `rss.c`: the peak-RSS helper the runner compiles into `build/bench/rss`.
- `gzip/`: one-shot gzip of a JSON response against zlib, libdeflate and other
  languages, and (`small.mjs`) the fixed-Huffman small-body encoder against
  `DEFLATE_FAST` on 0.5 to 16 KB bodies. Results in
  [gzip/README.md](gzip/README.md).
- `http-compress/`: what `HttpCompressor`'s policy costs and saves on the
  wire, an HTTP/1.1 server answering 0.5 to 8 KB JSON under five settings, in
  CPU, bytes, TCP segments and ACKs per response.
  Results in [http-compress/README.md](http-compress/README.md).
- `wasm-simd128.mjs`: the committed kernels as WASI modules with and without
  `scripts/build.sh --cpu simd128`, against a byte-identical copy, with both
  sides' sizes. It needs `WASI_SYSROOT`. Results in
  [`docs/wp38-simd.md`](../docs/wp38-simd.md) §7, S15.
- `fast-math.mjs`, `fast-math.ts`: what LLVM's fast-math flags would buy the
  float programs, written into the emitted `.ll` just before clang reads it,
  against the strict build and a byte-identical copy at two CPU levels. `--suite`
  adds every other program `run.mjs` times, and `--drift` counts the test
  programs whose output moves away from Node's. Results in
  [`docs/wp38-simd.md`](../docs/wp38-simd.md) §7, S18.
- `simd-s3a.mjs`: the SIMD bar kernels in `simd-s3a/`, as C vectors, C scalar
  and Nish, and one 256-bit vector against a pair of 128-bit ones in C, at the
  default target and at `x86-64-v3` (`--width` runs that half alone). `--self`
  adds a byte-identical copy. Results in
  [`docs/wp38-simd.md`](../docs/wp38-simd.md) §7, S3a, S3 and S20.

## The interleaved verdict table

`node bench/run.mjs --interleaved` times the seven headline rows (fib,
nbody, spectral, sieve, strbuild, vec3, result) against C, C written the
naive way, Rust, Rust with `-C target-cpu=native` and Go. With `--only par`
it times the parallel twins against Rust `thread::scope`, Rayon (each also
with `-C target-cpu=native`) and Go. Each binary and a byte-identical copy
of it run once per round, in an order rotated by one each round. The
headline rows run `--rounds` rounds (default 5, at least 5); the twins keep
their own table's timing, `--runs` rounds (default 11) in each of
`--twin-runs` passes (default 3), pooled, and the header says both. The
A-vs-A band is the widest gap between a binary's median and its copy's.

For each row it prints:

- each side's median and spread;
- Nish's median over each column's, with a verdict: `faster` or `slower`
  past the band, `level` inside it;
- the CPU model string, and the CPUs it was pinned to when its affinity
  mask is narrower than the machine (as under `taskset`).

It writes `--out` or stdout and never `docs/BENCHMARKS.md`.

`--gate` runs the same table and exits 1 on a row slower than any column
past its band, on a row no column was measured for, and when no row ran.
`bench/json-compare/run.mjs --gate` does the same per case.
Its gate columns are `GATE_COLUMNS` in `bench/json-compare/rounds.mjs`:
simdjson's full scan, serde_json, serde_json native and Go. The partial-scan
simdjson row is shown but does not gate.

A row that [`docs/perf-gaps.md`](../docs/perf-gaps.md) marks with a line
opening ``escalated: `<row>` `` is held only to `--base <compiler>`: the same
row built by that compiler, also in the rounds (the par twins included). It
fails only when it is slower than the base past the band, and it cannot
pass without `--base`. `--no-regress` holds every row to the base this way.
A line inside a fenced code block is an example and marks nothing, and an
escalated name that is no row the gate can time (a single-kernel row, a par
kernel with twins, a `json` case) fails the gate, so a typo cannot hold
nothing. A bare `--gate` judges the headline rows; `--gate --only par`
judges the par rows.

`node tests/run.js bench-verdict` pins the verdicts, the escalation read and
the native columns.
