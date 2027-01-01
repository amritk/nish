# A Rust static library in a Nish program

`app.ts` calls `rust/ring.rs` through `nish.link.staticLibraries`. The entry is
not named `main.ts`, so that only the `rust` section of `tests/run.js` runs it:
it needs rustc, which one CI job has.

`ring.h` is what cbindgen 0.29.4 wrote, not a header written by hand. Nothing in
the suite runs cbindgen. After a change to `rust/ring.rs`, in this directory:

```
cargo install cbindgen --version 0.29.4 --locked
cbindgen rust/ring.rs --config cbindgen.toml --output ring.h
nish c-import ring.h --target x86_64-unknown-linux-gnu -o ring.ts
```

The section runs the last of the three and compares. `cbindgen:postfix=` in
`rust/ring.rs` is what puts the ownership attributes in the header, from which
c-import makes `Ring` a handle class. cbindgen has no directive for a parameter,
so the `trailer` in `cbindgen.toml` declares `ring_push` again with the length of
`items`, as the `nish:count(count)` annotation.
