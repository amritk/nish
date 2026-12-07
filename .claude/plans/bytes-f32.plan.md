---
name: f32 accessors in nish/bytes
overview: nish/bytes reads and writes u16, u32, u64, i32, i64 and f64 at an offset in either byte order, but has no f32, because until bitsToF32 (#2905) the language had no bit cast back to f32. Add getF32LE, getF32BE, setF32LE and setF32BE beside the f64 accessors, with the same window checks and doc comments, a round-trip test, and every pin that the added lines move regenerated.
stages:
  - id: s1-bytes-f32
    title: "feat(std): f32 accessors in nish/bytes"
    goal: std/bytes.ts exports getF32LE, getF32BE, setF32LE and setF32BE, each checking its 4-byte window first through bytesWindow with the same literal-message shape as the f64 ones and carrying the same doc comment shape (@param per parameter, @returns on the gets); the module doc no longer says there is no f32; tests/link/std_bytes round-trips f32 values in both byte orders; every std/bytes.ts LINE:COL pin, the checked goldens, docs/reference and the guide's standard-library page are regenerated.
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/run.js std_bytes && node tests/run.js json_s3_no_panic && node tests/run.js std_dns_caps && node tests/run.js std_json_proven_stores && node tests/self/goldens.js --check && node tests/nish-cmp.js, each summary read for a nonzero case count
    todos:
      - id: accessors
        content: In std/bytes.ts add getF32LE and getF32BE after getF64BE, and setF32LE and setF32BE after setF64BE. getF32LE is `bitsToF32(getI32LE(b, off))` (getF32BE through getI32BE); setF32LE writes `f32ToBits(v)` as setI32LE does (setF32BE as setI32BE). Each checks its window first with `bytesWindow("getF32LE: the 4 bytes at the offset do not all lie in the array", b, off, 4)` (name and width per function), exactly as the f64 ones do. Doc comments mirror the f64 ones (`The \`f32\` whose IEEE 754 bits are \`getU32LE\`'s.`, @param b/off/v, @returns), and setF32's notes that f32ToBits canonicalises a NaN, so a NaN's payload is not kept. The f64 accessors have no try forms, so add none.
        status: pending
      - id: module-doc
        content: Rewrite the module doc's widths paragraph in std/bytes.ts ("There is no `f32`: the language has no bit cast for one.") to list f32 beside f64, through `f32ToBits` and `bitsToF32`. Update std/README.md's bytes row if it lists the widths.
        status: pending
      - id: test
        content: Extend tests/link/std_bytes/main.ts with f32 in both byte orders, in the file's existing style (bytes printed in index order at the odd offset, read back in both orders) for 1.5, -0, +inf, a subnormal (bitsToF32(1)) and a NaN's bits (bitsToF32(0x7FC00001) read back as NaN via x !== x), and update expected.out and the bytes.ll/main.ll goldens from the compiler. Add a window-panic case only if the f64 accessors have one (tests/link/std_bytes_window_*): mirror what exists. Show the exact IR for the new test code in the PR body.
        status: pending
      - id: pins
        content: The added lines move every std/bytes.ts LINE:COL below them. Regenerate the pins from the compiler's output, never by hand - tests/link/*/expected.panics with `node tests/run.js <name> --update-link-goldens`, tests/link/std_dns_caps/expected.caps.json, the std/bytes.ts pin in tests/run.js, docs/wp68-shared-libraries.md's quote - then `git grep -nE 'std/bytes\.ts:[0-9]|"module":"std/bytes\.ts"'` and check every hit against the new line numbers.
        status: pending
      - id: generated
        content: Regenerate tests/self/goldens/checked with `node tests/self/goldens.js --update`, docs/reference with `node scripts/gen-reference.mjs`, and update docs/guide/using-nish/standard-library.md where it lists the bytes widths. Run `node tests/nish-cmp.js` (and `--no-sidecars`); if a corpus program's IR moves, add narrow DECLARED entries whose changelog text is in the PR title.
        status: pending
---

# f32 accessors in nish/bytes

## s1-bytes-f32 — f32 accessors in nish/bytes

Owns: std/bytes.ts, std/README.md, tests/link/std_bytes/**, tests/link/std_bytes_*/**, tests/link/*/expected.panics, tests/link/*/expected.caps.json, tests/run.js, tests/self/goldens/**, tests/nish-cmp.js, docs/reference/**, docs/guide/**, docs/wp68-shared-libraries.md, scalar.config.json

Notes:
- `bitsToF32` landed in #2905 (6385dc0). `std/` is compiled by the compiler under test, not the seed, so it may call it now; `src/` may not (rolling freeze), and this stage does not touch `src/`.
- `f32ToBits` canonicalises NaN, so `setF32*` of a NaN writes the quiet NaN's bits; `getF32*` keeps whatever bits are stored (natively).
- The PR title is the CHANGELOG line; keep it a conventional `feat(std)` subject naming the four functions' module.

## Acceptance criteria

1. `nish/bytes` exports `getF32LE`, `getF32BE`, `setF32LE` and `setF32BE` with signatures `(b: u8[], off: i32): f32` and `(b: u8[], off: i32, v: f32): void`.
2. Writing 1.5 with `setF32LE` stores bytes `00 00 c0 3f` at the offset and `setF32BE` stores `3f c0 00 00`; each `get` reads its own order back as 1.5, and -0, +inf and the subnormal with bits 1 round-trip bit-exactly in both orders.
3. An offset whose 4 bytes are not all in the array panics before any byte is read or written, with a message naming the function and "the 4 bytes".
4. Each of the four has a doc comment with a `@param` per parameter and a `@returns` on the gets, and appears in the generated `docs/reference/bytes.md`; the module doc no longer says there is no f32.
5. No pinned `std/bytes.ts:LINE:COL` in `tests/` or `docs/` is stale: CI's test shards and lint are green on the merged head.
