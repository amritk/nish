# wp93-dispatch

What a call through a set of K function references costs at K = 8, 16, 32
and 64: as the `switch` the compiler emits (`sw`), as a load from a constant
table of the members' addresses and a call through it (`tab`, a body the
bench writes into the compiler's IR), and as the call through an opaque
pointer a WP28 compat closure makes (`ind`, the same table installed by a C
constructor LTO cannot see through). Streams: monomorphic, periodic (1,024
draws), aperiodic (2^20 draws) and a signals graph's propagation order. It
also re-runs WP28 §7.4's serial and array programs.

```sh
npm run build && node bench/wp93-dispatch/run.mjs [--rounds N] [--calls N] [--compiler <nish>]
```

`run.mjs`'s header says how the sides are built and the band is taken;
`gen.mjs` writes the programs. The recorded run is in
[`docs/wp93-closures.md`](../../docs/wp93-closures.md).
