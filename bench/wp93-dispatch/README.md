# wp93-dispatch

What a call through a set of K function references costs at K = 8, 16, 32
and 64, three ways: as the compiler under test emits it (`ship`: past eight
members, WP93 S2's load from a constant table indexed by the tag under a mask
and a call through it), as a base compiler emitted it (`base`: a `switch` with
a direct call per member, the seed's lowering at every K), and as the call
through an opaque pointer a WP28 compat closure makes (`ind`: ship's table
moved to a global a C constructor fills at start-up, so LTO cannot see through
it; at K=8 a table the bench writes in place of the `switch`). A fourth side,
`shipat`, is ship's IR linked with a constructor shaped like ind's, so its
code lands where ind's does: `ship` against `shipat` is the move that
placement alone makes, reported as the `placement` column. Streams:
monomorphic, periodic (1,024 draws), aperiodic (2^20 draws) and a signals
graph's propagation order. It also times a set of one against a direct call
and re-runs WP28 §7.4's serial and array programs.

`--signals` (WP93 S5) times something else: propagation through a graph of
1,000 derivations over eight members, written three ways — context form
(`Derive<C, T>` references, S1), closure form (capturing arrows, S4) and a
hand-written `switch` calling each member by name (the floor) — each against
a copy of itself for the A-vs-A band, with each run's peak resident set
(`bench/union-result/peak.c`) and the `Arena` bytes a propagation and the
build take. It prints the same §7.4 re-run beside it, so every side is timed
at one commit.

```sh
npm run build && node bench/wp93-dispatch/run.mjs [--rounds N] [--calls N] [--compiler <nish>] [--base <nish>]
node bench/wp93-dispatch/run.mjs --signals [--rounds N] [--propagations N]
```

`--base` defaults to the seed (`build/seed/bin/nish`), so a before/after
figure reruns from any commit `main` reaches. `run.mjs`'s header says how the
sides are built and the band is taken; `gen.mjs` writes the programs. The
recorded run is in [`docs/wp93-closures.md`](../../docs/wp93-closures.md).
