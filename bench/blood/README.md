# Nish against Blood

[Blood](https://blood-lang.org) is a systems language that compiles through
LLVM. Its [benchmark suite](https://github.com/anomalyco/blood-benchmarks) has
five programs from the Computer Language Benchmarks Game, each a line-for-line
twin of a C program. This directory holds Nish ports of those five and
`run.mjs`, which builds each one in Nish, Blood and C and compares them.

The upstream files are at commit `0e90979`, under the MIT License in
[LICENSE](LICENSE); the programs themselves are under the Benchmarks Game's
licence, in [LICENSE-benchmarksgame.md](../LICENSE-benchmarksgame.md). The
record is in [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).

## Running it

Blood is not vendored. Install it from [its site](https://blood-lang.org), or
unpack a release of [anomalyco/blood](https://github.com/anomalyco/blood). It
needs Clang 16 or later. Then clone its suite:

```bash
git clone https://github.com/anomalyco/blood-benchmarks build/blood-benchmarks
```

```bash
git -C build/blood-benchmarks checkout 0e90979
```

```bash
npm run build && node bench/blood/run.mjs
```

`--blood <bin>` names a compiler that is not on the `PATH`, and `--suite <dir>`
a checkout somewhere else. `--only nbody,mandelbrot` narrows the set, `--rounds`
sets the timed rounds (11), and `--validate` compares the output without timing.
The run exits 1 when any program prints different bytes from its Nish port. It
is for x86-64 only.

Every column targets the same CPU level, `x86-64-v3`, which is Blood's default:

- Nish is built with `--profile speed --cpu x86-64-v3`.
- Blood is built with `blood build --release`.
- C is built with `clang -O3 -march=x86-64-v3 -ffp-contract=off` and the
  hardening flags a Nish binary links with. The last optimisation flag stops
  C from fusing a multiply and an add, which neither Nish nor Blood does.

Each round runs every column once and the order rotates. A byte-identical copy
of the Nish binary is one of the columns, so its ratio is the noise band. Time
is wall clock for the whole process, peak RSS is `ru_maxrss` from
[`bench/rss.c`](../rss.c), and size is the stripped executable.

## The programs

| Port | n | What it stresses |
| --- | ---: | --- |
| `nbody.ts` | 5000000 | Floating-point arithmetic on five bodies |
| `spectral-norm.ts` | 2500 | A division for every matrix entry, summed over arrays |
| `fannkuch-redux.ts` | 10 | Swaps and copies in short integer arrays |
| `mandelbrot.ts` | 4000 | A floating-point loop with an early exit |
| `binary-trees.ts` | 16 | Allocating and freeing many small trees |

`n` is Blood's own default. Each port does the same arithmetic in the same
order as its Blood program. They differ in these places:

- **`nbody.ts`** keeps the same seven columns, but as `f64[]`, whose length is
  not part of its type as it is in Blood's `[f64; 5]`. The port tests the lengths
  once before the loop, and Nish then drops the loop's bounds checks.
- **`spectral-norm.ts`** indexes with `i32`, where Blood uses a 64-bit integer.
  The matrix denominator is still worked out in 64 bits. The index type is what
  lets Nish prove every index in the hot loops and drop the bounds checks.
- **`nbody.ts`, `mandelbrot.ts` and `binary-trees.ts`** also count in `i32` where
  Blood uses `u64`. The width does not explain the first two results: with `i64`
  counters they took 224 and 796 ms, against 228 and 799 ms as they stand and 234
  and 800 ms for a byte-identical copy (medians of 11 interleaved rounds).
- **`binary-trees.ts`** never frees a node. Each tree is built and counted in one
  function, so Nish gives the whole tree back when that function returns.

That last difference is why binary-trees is not in the geometric mean. Blood's
strict program and its C twin allocate and free node by node. Blood keeps a
second version, `binary-trees-arena`, which puts a tree in one `Vec` with 32-bit
links, and its suite says not to mix the two in one mean. Nish sits between
them: it allocates each node, as the strict version does, and frees the tree
whole, as the arena version does. The table shows both.

## Results

Nish and Blood take the same time on the four compute programs. Nish is ahead on
binary-trees, and its binaries are about a tenth the size of Blood's.

| Program | Column | Median ms | Range ms | Time / Nish | Range | Peak RSS KB | Bytes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| nbody | Nish | 227 | 224–229 | 1 | - | 1,944 | 26,872 |
| nbody | Nish copy | 227 | 223–268 | 1.00 | 0.99–1.18 | 1,912 | 26,872 |
| nbody | Blood | 225 | 225–232 | 1.00 | 0.98–1.03 | 1,984 | 165,592 |
| nbody | C | 287 | 283–318 | 1.26 | 1.25–1.40 | 2,180 | 14,512 |
| spectral-norm | Nish | 265 | 264–267 | 1 | - | 2,052 | 24,352 |
| spectral-norm | Nish copy | 265 | 264–267 | 1.00 | 0.99–1.01 | 1,944 | 24,352 |
| spectral-norm | Blood | 265 | 264–277 | 1.00 | 0.99–1.05 | 1,988 | 171,096 |
| spectral-norm | C | 266 | 265–331 | 1.00 | 0.99–1.25 | 2,308 | 14,512 |
| fannkuch-redux | Nish | 203 | 201–203 | 1 | - | 1,512 | 11,136 |
| fannkuch-redux | Nish copy | 203 | 202–243 | 1.00 | 1.00–1.20 | 1,512 | 11,136 |
| fannkuch-redux | Blood | 204 | 204–239 | 1.01 | 1.00–1.18 | 1,912 | 156,248 |
| fannkuch-redux | C | 200 | 200–201 | 0.99 | 0.98–0.99 | 2,116 | 14,512 |
| mandelbrot | Nish | 794 | 780–799 | 1 | - | 3,428 | 9,832 |
| mandelbrot | Nish copy | 796 | 781–800 | 1.00 | 0.99–1.02 | 3,432 | 9,832 |
| mandelbrot | Blood | 797 | 778–800 | 1.00 | 0.99–1.02 | 3,892 | 153,056 |
| mandelbrot | C | 790 | 774–796 | 1.00 | 0.98–1.01 | 3,976 | 14,512 |
| binary-trees | Nish | 61.5 | 60.2–63.2 | 1 | - | 5,592 | 11,768 |
| binary-trees | Nish copy | 61.3 | 58.9–61.9 | 1.00 | 0.96–1.02 | 5,584 | 11,768 |
| binary-trees | Blood | 220 | 217–235 | 3.56 | 3.47–3.81 | 10,160 | 150,296 |
| binary-trees | Blood, arena | 82.7 | 79.2–84.2 | 1.35 | 1.28–1.40 | 4,020 | 155,168 |
| binary-trees | C | 202 | 199–206 | 3.29 | 3.18–3.41 | 10,308 | 14,512 |

"Time / Nish" is the median of each round's own ratio, so above 1 is slower than
Nish. Geometric means over Nish:

| Measure | Blood | C | Nish's own copy |
| --- | ---: | ---: | ---: |
| Time, without binary-trees | 1.00 | 1.06 | 1.00 |
| Stripped size, all five programs | 10.38 | 0.95 | 1 |

These are 15 rounds after one warm-up:
`node bench/blood/run.mjs --rounds 15`. The machine is a 4-core cloud container
on an Intel Xeon at 2.30 GHz (model 167). The compilers are Nish 0.76.0 built at
`053300f`, Blood 0.0.25 and Clang 18.1.3. No process was pinned to a CPU.

A second run straight after gave the same time means. No program's median ratio
moved by more than 0.03 between the two, and the Nish copy's median ratio was
1.00 on every program in both.

## What the gaps are

- **binary-trees: how memory is freed.** Blood's strict program and C free every
  node. Nish frees a tree whole, as Blood's arena version does, and that version
  is the closer comparison: it takes 1.35 times as long as Nish and uses less
  memory, 4.0 MB against 5.6 MB.
- **fannkuch-redux: no gap.** Its time depends on where the linker puts the
  loops. Relinked with LLVM's `-align-loops=32` or `64`, the same Nish program
  took 181 and 179 ms instead of 203. Blood's own IR, relinked by Clang with
  `-O3 -flto` and no alignment flag, 32 or 64, took 190, 188 and 196 ms against
  205 as Blood builds it (medians of 11 interleaved rounds). A lead of 10% either
  way here can be layout alone. Guards that drop some of the port's bounds checks
  gained nothing beyond that, so it keeps to Blood's source line for line.
- **nbody: the length test.** Before the port tested its column lengths ahead of
  the loop, Nish took 231 ms against Blood's 222 ms (medians of 15 interleaved
  rounds). The test cut its instructions at n = 200000 from 158.5 to 94.1
  million, counted by cachegrind, and closed the gap.
