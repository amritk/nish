---
name: HKDF-Expand-Label refuses a label outside ASCII
overview: hkdfLabelOrNull and hkdfLabelInto in std/crypto/hkdf.ts copy the label one UTF-16 code unit at a time through toU8, which keeps only the low byte, and bound its length in code units where RFC 8446 §7.1 counts bytes. Two labels such as "š" (U+0161) and "a" (U+0061) build the same HkdfLabel and derive the same key, with no error. Every Expand-Label form refuses a label holding any code unit above 0x7F instead, answering null or false as it does for its other refusals, so a label's code units are its bytes and the 249-byte bound is exact.
priority: 0
issue: 2520
stages:
  - id: ascii-label
    title: "fix(crypto): refuse an HKDF-Expand-Label label outside ASCII"
    goal: Every HKDF-Expand-Label entry point (hkdfExpandLabelSha256/384, their Secret and Held forms, hkdfExpandLabelHeldInto, hkdfExpandLabelInto and the try aliases) answers null or false, deriving and writing nothing, for a label holding any UTF-16 code unit above 0x7F; ASCII labels derive exactly the bytes they did; a tests/link case per refusal path fails when the check is removed; and docs/security/crypto-k1.md records the finding with that test
    verification: node tests/run.js crypto_hkdf && node tests/run.js tls && node tests/run.js quic && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/self/goldens.js && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && node bench/run.mjs --instructions --check
    issue: 2520
    todos:
      - id: al-check
        content: Add one private ASCII check of the label in std/crypto/hkdf.ts and call it beside the existing label-length refusals in hkdfLabelOrNull and hkdfExpandLabelInto, so every exported Expand-Label form refuses a code unit above 0x7F before any key material is read — see Refuse the label
        status: pending
      - id: al-tests
        content: Add tests/link cases that print an accepted ASCII label and a refused non-ASCII one (U+0161 beside U+0061, and U+0080) for the one-shot, Secret, Held and Into paths, each failing when the check is removed, and pin them in tests/nish-cmp.js where the corpus lists hkdf cases — see Tests
        status: pending
      - id: al-docs
        content: Update the doc comments (module docs, @param label), the guide's nish/crypto/hkdf row, docs/security/crypto-k1.md (a new K1-10 finding row and the Expand-Label refusal table) and its docs/security/README.md index counts, and regenerate docs/reference — see Records
        status: pending
      - id: al-pins
        content: Regenerate every pin the hkdf.ts line moves touch (tests/link/*/expected.panics, docs/wp48-layout-survey.txt, crypto-k1.md line anchors), the checked goldens, and add nish-cmp DECLARED entries for corpus programs whose IR moves — see Pins
        status: pending
---

# HKDF-Expand-Label refuses a label outside ASCII

Fixes [#2520](https://github.com/amritk/nish/issues/2520).

## The bug

`hkdfLabelOrNull` (the one-shot, `Secret` and `Held` forms) and
`hkdfLabelInto` (`hkdfExpandLabelInto`) write the label as
`toU8(toI32(label.charCodeAt(k)))`. `toU8` truncates, so a code unit above
0xFF keeps only its low byte: `"š"` (0x0161) and `"a"` (0x61) build one
`HkdfLabel` and derive one key. Code units 0x80–0xFF are written as one byte
each, which is Latin-1, not the UTF-8 a caller passing a JS string would
expect. The length bound `label.length > 249` counts code units; RFC 8446 §7.1
counts bytes.

Reach: every caller in `std/net/tls` and `std/net/quic*` passes an ASCII
literal, so no peer reaches it. A user program calling any Expand-Label form
with a non-ASCII label does.

## Refuse the label

The issue offers refusal or UTF-8 encoding. This plan refuses, the first
answer in the panic policy's order (#2128): TLS 1.3 and QUIC labels are all
ASCII, and refusing keeps the label's code units equal to its bytes, so the
existing 1-to-249 bound becomes exact with no change.

**Owns:** `std/crypto/hkdf.ts`, `tests/link/crypto_hkdf_*/**`,
`tests/nish-cmp.js`, `docs/security/crypto-k1.md`, `docs/security/README.md`,
`docs/guide/using-nish/standard-library.md`, `docs/wp48-layout-survey.txt`,
`docs/reference/**`, `tests/self/goldens/checked/**`, `tests/link/*/expected.panics`,
`bench/instructions.json`

- One private helper, `const hkdfLabelAscii = (label: string): boolean`, true
  when every `charCodeAt(k)` is at most 0x7F. Bound the loop so `bounds.ts`
  proves it; no new panic site, no NL9007.
- `hkdfLabelOrNull` refuses (`null`) a label it answers false for, in the same
  `if` as the length refusals. Every one-shot, `Secret` and `Held` form reaches
  it before any PRK is read.
- `hkdfExpandLabelInto` refuses (`false`, writing nothing) the same way,
  before `hkdfLabelInto` runs; the `try` aliases follow.
- No behaviour change for an ASCII label: the RFC 8448 vectors in
  `crypto_hkdf_expand_label` and the TLS/QUIC cases pin that.

## Tests

New `tests/link` cases, in the shape of `crypto_hkdf_expand_label_empty_label`
and `crypto_hkdf_scratch_label_label` (exit 0, printing accepted and refused):

- the one-shot form: `"a"` derives, `"š"` (`"š"`) refuses, and `"\u0080"`
  refuses (the boundary just past ASCII); 0x7F (`"\u007f"`) derives;
- a `Secret` form and a `Held` form: refused, `dst` untouched;
- `hkdfExpandLabelInto`: `false`, `out` untouched.

Each must fail when the check is removed (on base, `"š"` derives the same
bytes as `"a"`): say in the PR body that this was run with the check deleted.
An `_f64` twin is not needed unless the check reads a length as `number`.

## Records

- Module docs and every `@param label` line: "1 to 249 ASCII bytes", and the
  module's refusal sentence names a label with a character above U+007F.
- `docs/security/crypto-k1.md`: a K1-10 row (severity Low, matching K1-4/K1-5's
  misuse class but naming the silent key collision), Fixed, with the test
  names; a line in the HKDF-Expand-Label refusal table; anchor lines checked
  against the code. Update the crypto-k1 row's counts in
  `docs/security/README.md`.
- `docs/guide/using-nish/standard-library.md`'s `nish/crypto/hkdf` row: a label
  must be ASCII.
- `node scripts/gen-reference.mjs` for `docs/reference/`.
- HKDF has a vector contract (`contracts/rfc5869-hkdf-sha256.json`): rerun its
  `check` and `mutate` per `contracts/README.md`, which RFC 5869's Expand path
  this does not touch should leave unchanged.

## Pins

The edit moves `std/crypto/hkdf.ts` lines. Grep `std/crypto/hkdf.ts:[0-9]` and
`"module":"std/crypto/hkdf.ts"` across `tests/` and `docs/` and regenerate
them from the compiler (`node tests/run.js <name> --update-link-goldens` for
`expected.panics`). Regenerate `tests/self/goldens/checked/` with
`node tests/self/goldens.js --update`. Run nish-cmp (and `--no-sidecars`); a
corpus program whose IR moves gets a narrow `DECLARED` entry whose `changelog`
text is in the PR title. `node bench/run.mjs --instructions --check` must not
fail; a rise is recorded with `--raise ... --why`, never ignored.

## Acceptance criteria

1. On the merged default branch, `hkdfExpandLabelSha256(prk, "š", [], 16)`
   answers `null`, while `hkdfExpandLabelSha256(prk, "a", [], 16)` answers 16
   bytes, so the two labels no longer derive one key.
2. Every exported HKDF-Expand-Label entry point (one-shot, `Secret`, `Held`,
   `HeldInto`, `Into`, and the `try` aliases) refuses a label holding a code
   unit above 0x7F, answering `null` or `false` and writing nothing; a label of
   only 0x00–0x7F code units is accepted as before.
3. Output for ASCII labels is byte-identical to before: the RFC 8448 vectors,
   TLS and QUIC link cases pass unchanged.
4. A `tests/link` case exists for the refusal and fails when the ASCII check is
   removed.
5. `docs/security/crypto-k1.md` has a Fixed row for the finding naming that
   test, and `docs/security/README.md`'s crypto-k1 counts match it.
6. The doc comments, generated `docs/reference/` and the guide's hkdf row say a
   label must be ASCII.
