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

- **`nbody.ts`** keeps the bodies as seven `f64[]` columns, not five structs.
- **`spectral-norm.ts`** indexes with `i32`, where Blood uses a 64-bit integer.
  The matrix denominator is still worked out in 64 bits. The index type is what
  lets Nish prove every index in the hot loops and drop the bounds checks.
- **`binary-trees.ts`** never frees a node. Each tree is built and counted in one
  function, so Nish gives the whole tree back when that function returns.

That last difference is why binary-trees is not in the geometric mean. Blood's
strict program and its C twin allocate and free node by node. Blood keeps a
second version, `binary-trees-arena`, which puts a tree in one `Vec` with 32-bit
links, and its suite says not to mix the two in one mean. Nish sits between
them: it allocates each node, as the strict version does, and frees the tree
whole, as the arena version does. The table shows both.

## Results

Not recorded yet.
