---
name: WP68 — shared libraries, layered like atomic design
overview: The survey of duplicated helpers and the tier rule are written (S1). Eight stages remain, one per cluster of duplicated helper, each shared copy benched against the fastest existing copy and every former caller proven to answer the same.
spec: docs/wp68-shared-libraries.md
priority: 60
issue: 1868
stages:
  - id: s1-acceptance
    title: WP68 S1 acceptance — check the proposal run's criteria and its last review round against main
    goal: Each of the ten acceptance criteria of the WP68 proposal run (tracker 1773) is checked against main and recorded MET, PARTIAL or NOT MET, and each of round 3's six blocking findings on PR 1779 is shown fixed on main or filed.
    verification: node docs/check-links.mjs && npm run lint && npm run lint:dead
    status: pending
    issue: 2001
    todos:
      - id: s1-acc-criteria
        content: Check criteria 1 to 10 in tracker 1773's Acceptance table against main and record each verdict with its evidence on this issue — see WP68 S1 acceptance — check the proposal run's criteria and its last review round against main
        status: pending
      - id: s1-acc-round3
        content: Read round 3's six blocking findings on PR 1779 (head f22c4224) and check each against the merged head 14b4ed61, filing any that still holds — see WP68 S1 acceptance — check the proposal run's criteria and its last review round against main
        status: pending
  - id: s2-hex-atom
    title: WP68 S2 — the hex atom, the tier directories, the biome rule and its fixture
    goal: A hex atom from a 256-entry table exists under std/atoms/, std/molecules/ exists, biome.json enforces the tier import rule with a fixture that breaks it, and every former hex caller gives the same answers.
    verification: node tests/run.js std && node tests/run.js link && node scripts/gen-reference.mjs --check && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 1879
    todos:
      - id: s2-decide
        content: Record the owner's answers to D1 directory and names, D2 public or internal, D3 whether src imports the tiers and D5 enforcement in docs/wp68-shared-libraries.md section 9 — see WP68 S2 — the hex atom and the tier rule
        status: pending
      - id: s2-atom
        content: Add the table hex atom in std/atoms/ and move manifestHexDigit, http1HexValue, urlHexValue and jsonTokHexDigit onto it where D4 allows; leave jwtHexValue, pkiHexDigit and tlsHexNibble on their arithmetic copies unless their input is recorded as public under D6 — see WP68 S2 — the hex atom and the tier rule
        status: pending
      - id: s2-biome
        content: Add noRestrictedImports overrides to biome.json for the tiers and a fixture under tests that fails the rule — see WP68 S2 — the hex atom and the tier rule
        status: pending
      - id: s2-bench
        content: Add a chunked-body and percent-escape case to bench/http1-parse so the http1 and url hex callers are gated, and record the Measured trailer — see WP68 S2 — the hex atom and the tier rule
        status: pending
  - id: s3-decimal
    title: WP68 S3 — the decimal writer, two digits a step
    goal: The remaining decimal copies (http1PutDecimal, http1ClientPutDecimal, pgPutDecimal and their digit counts) move onto nish/bytes putDecimalI32 and putDecimalI64, which already write two digits a step for the JSON writer (#2686), with each caller's bench no slower and no second decimal writer added.
    verification: node tests/run.js std && node tests/run.js performance && npm run lint
    status: pending
    issue: 1895
    todos:
      - id: s3-bench-count
        content: Time putDecimalI32 and putDecimalI64 against http1PutDecimal, http1ClientPutDecimal and pgPutDecimal in bench/wp68-decimal.ts, and record the result in docs/wp68-shared-libraries.md — see WP68 S3 — the decimal writer
        status: pending
      - id: s3-writer
        content: Settle "Decision needed — where the one decimal writer lives", then move http1PutDecimal, http1ClientPutDecimal and pgPutDecimal onto putDecimalI32 or putDecimalI64, mapping each -1 onto the caller's own error route — see WP68 S3 — the decimal writer
        status: pending
  - id: s4-be-load
    title: WP68 S4 — the big-endian load atom in the shift form
    goal: One shift-form big-endian load replaces the copies, getI32BE's postgres callers are timed against it, and every crypto caller's input is recorded as secret or public with a ct-asm spec where a load moves.
    verification: node tests/run.js ct_asm && node tests/run.js std && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 1963
    todos:
      - id: s4-decide
        content: Record the owner's answer to D6, which crypto callers keep their constant-time copies, in docs/wp68-shared-libraries.md section 9 — see WP68 S4 — the big-endian load atom
        status: pending
      - id: s4-bench
        content: Time getI32BE's callers in bench/pg-decode rows against the shift form before deciding what it is worth — see WP68 S4 — the big-endian load atom
        status: pending
      - id: s4-atom
        content: Under the recommended answer to "Decision needed — where the shift-form load lives", rewrite getU32BE in std/bytes.ts in the shift form, move the inline loads (std/crypto/sha1.ts's message schedule among them) onto it, and add the crypto records and ct-asm specs for each moved load — see WP68 S4 — the big-endian load atom
        status: pending
  - id: s5-json-escape
    title: WP68 S5 — the JSON escape molecule
    goal: One escape molecule built from skipJsonPlain and copyBytes serves the JSON writer, with the density switch and runs for string input benched first and no gain claimed unless measured.
    verification: node tests/run.js json && node tests/run.js performance && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 1965
    todos:
      - id: s5-decide
        content: Record the owner's answer to D4, how divergent copies are unified, in docs/wp68-shared-libraries.md section 9 — see WP68 S5 — the JSON escape molecule
        status: pending
      - id: s5-bench
        content: Bench a density switch and jsonWriterPutRuns for jsonWriterPutString over a string in bench/json-writer — see WP68 S5 — the JSON escape molecule
        status: pending
      - id: s5-molecule
        content: Add the molecule in std/molecules/ and move jsonWriterPutBytes and jsonWriterPutString onto it, checking bench/json-writer and bench/http1-request JSON cases — see WP68 S5 — the JSON escape molecule
        status: pending
  - id: s6-utf8
    title: WP68 S6 — the UTF-8 molecule
    goal: One RFC 3629 validator from the tokenizer's kernel path (skipJsonText then jsonTokUtf8End) replaces the copies, with its candidates benched first and the corner tests run against every former caller.
    verification: node tests/run.js json && node tests/run.js std && node tests/run.js performance && npm run lint
    status: pending
    issue: 1967
    todos:
      - id: s6-bench-inputs
        content: Add a non-ASCII body to bench/json-tokenizer and non-ASCII claims to bench/jwt-verify so S6 is gated on the code it moves — see WP68 S6 — the UTF-8 molecule
        status: pending
      - id: s6-molecule
        content: Add the UTF-8 molecule after S5 (both edit std/json.ts and std/json-tokenizer.ts) and run the corner tests against each former caller — see WP68 S6 — the UTF-8 molecule
        status: pending
  - id: s7-digit
    title: WP68 S7 — the digit predicate
    goal: One digit predicate replaces the copies with no gain claimed and none lost on bench/json-tokenizer and bench/lexer.ts.
    verification: node tests/run.js std && node tests/run.js performance && npm run lint
    status: pending
    issue: 1969
    todos:
      - id: s7-atom
        content: Add the digit atom and move jsonTokIsDigit and src/syntax/lexer.ts isDigit onto it, respecting the seed freeze for src — see WP68 S7 — the digit predicate
        status: pending
  - id: s8-grow
    title: WP68 S8 — the byte-buffer grow
    goal: One byte-buffer grow replaces the copies with each copy's growth policy kept or named, and benches that actually grow a buffer exist for the modules that had none.
    verification: node tests/run.js std && node tests/run.js performance && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 1972
    todos:
      - id: s8-decide
        content: Record the owner's answer to D4 for which growth policy the shared copy keeps in docs/wp68-shared-libraries.md section 9 — see WP68 S8 — the byte-buffer grow
        status: pending
      - id: s8-bench-inputs
        content: Add growing inputs for handler.ts, serve.ts, websocket.ts, quic-packet.ts and http1-client-codec.ts before gating them — see WP68 S8 — the byte-buffer grow
        status: pending
      - id: s8-atom
        content: Add the shared grow and move http1Reserve and the other copies onto it, naming each retained policy difference — see WP68 S8 — the byte-buffer grow
        status: pending
  - id: s9-fnv
    title: WP68 S9 — the FNV-1a step
    goal: One FNV-1a step replaces the copies with no gain claimed and none lost on bench/router.ts, and a bench for src/support/map.ts fnv1a exists before it is gated.
    verification: node tests/run.js std && node tests/run.js performance && npm run lint
    status: pending
    issue: 1974
    todos:
      - id: s9-atom
        content: Add the FNV-1a atom and move src/support/map.ts fnv1a and the std/ byte copies onto it, adding a bench for fnv1a first; check whether routerHashWord (std/net/router.ts), which folds a 32-bit word per step, is still a copy before moving it — see WP68 S9 — the FNV-1a step
        status: pending
---

# WP68 — shared libraries, layered like atomic design

## Context
S1 landed: the survey of duplicated helpers, the benches that time each cluster's copies, the tiers (atoms, molecules, organisms, pages) and their import rule — see [the design note](../../docs/wp68-shared-libraries.md) (1 of 9 done). Design note: [docs/wp68-shared-libraries.md](../../docs/wp68-shared-libraries.md), whose [section 11](../../docs/wp68-shared-libraries.md#11-stages) gives each stage's baseline, measured gain and non-regression benches. Every stage ends with a `Measured:` trailer. The plan is issue #1868. The owner's decisions D1 to D6 (section 9) all carry a recommendation in the note.

## WP68 S2 — the hex atom and the tier rule
Gain measured in the note: 4.8 to 4.9x over `lower` on mixed bytes, 5.6 to 5.7x over `manifestHexDigit` on random hex, none established on digits alone; 1.5x over `lower` behind a range guard on `i32` code units (`bench/wp68-hex.ts`). Depends on D1, D2, D5 (and D3 for `src/`). Every other stage depends on this one.

### Decision needed — the tier directories, their visibility and their rule (D1, D2, D3, D5)

1. **`std/atoms/` and `std/molecules/`, atoms tagged `@internal`, `src/` importing them directly under the freeze, and biome `noRestrictedImports` with atoms importing nothing and molecules importing atoms only (Recommended).** Each helper has one home. `@internal` adds no public spelling beside `nish/bytes`, and a lint rule costs nothing at run time.
2. **One `std/internal/` with the tier in the file name.** The rule becomes a file-name pattern that biome cannot check as directly.
3. **Public atoms.** Every atom becomes a second public spelling of what `nish/bytes` and `nish/math` already export.

The hex table is for non-secret input only (D6): `jwtHexValue`, `pkiHexDigit` and `tlsHexNibble` keep their arithmetic copies unless S2 records their input as public.

If this is skipped, the stage takes option 1.

## WP68 S3 — the decimal writer
The note measured the pairs form 4 percent over `http1PutDecimal` on non-negative values of 1 to 10 digits and 5 percent on three-digit status codes. Since then #2686 shipped that form as `putDecimalI32` and `putDecimalI64` in `std/bytes.ts` (public as `nish/bytes`), and `std/json.ts` writes through them. `jsonWriterPutDigits64` is gone, and only `bench/wp68-decimal.ts` keeps a copy. The copies left are `http1PutDecimal` (`std/net/http1-codec.ts`), `http1ClientPutDecimal` (`std/net/http1-client-codec.ts`) and `pgPutDecimal` with `pgDecimalLength` (`std/net/postgres.ts`). Each returns differently from `putDecimalI32`'s `-1`, so D4 applies to each move. Gates: `bench/http1-request`, `bench/pg-decode` params. S3 does not depend on S2's directories.

### Decision needed — where the one decimal writer lives

1. **`putDecimalI32` and `putDecimalI64` in `nish/bytes` are the writer (Recommended).** The copies move onto them. A faster form, if one is measured, is written into `std/bytes.ts` in place, as the note's "Not planned here" says for `std/bytes.ts`. This gives one public spelling and no new file.
2. **A new decimal atom in `std/atoms/`.** It would be a second spelling of a public `nish/bytes` function.

If this is skipped, the stage takes option 1.

## WP68 S4 — the big-endian load atom
No gain over `shifts` is established; the shift form is 1.5x `getU32BE` in the micro-bench. `bench/pg-decode` rows decides what it is worth. `sha1LoadWord` is not a function on `main`: the load is inline in `std/crypto/sha1.ts`. Depends on D6.

### Decision needed — where the shift-form load lives (D6 and the note's "Not planned here")

1. **Rewrite `getU32BE` in place in the shift form, with no new atom (Recommended).** Every copy moves onto `nish/bytes`. Each crypto caller's input is recorded as secret or public, and each moved load gets a `ct-asm` spec (`docs/security/ct-verification.md`). The load is arithmetic, not a table, so moving a secret-input caller is allowed once its spec passes. This keeps one spelling.
2. **A separate load atom in `std/atoms/`.** It would be a second spelling of `getU32BE`.
3. **Crypto keeps every copy.** Nothing moves in `std/crypto`, so the cluster is not one copy.

If this is skipped, the stage takes option 1.

## WP68 S5 — the JSON escape molecule
No gain claimed: `jsonWriterPutBytes` already takes runs from 16 bytes. Depends on S2 and D4.

### Decision needed — how a divergent copy is unified (D4)

1. **Unify only where every caller is shown to answer the same, and otherwise keep a second, named atom whose name says how it differs (Recommended).** No caller changes its answer, and a lenient copy is never widened without a name.
2. **Unify every copy on the strictest behaviour.** This changes answers for some callers, so it is a behaviour change for each of them.

If this is skipped, the stage takes option 1.

## WP68 S6 — the UTF-8 molecule
`wordSkip` (a candidate that lives only in `bench/wp68-utf8.ts`) is slower on both inputs; the table walk is not measured. The tokenizer's per-sequence step is now `jsonTokUtf8End`. Depends on S2 and S5.

## WP68 S7 — the digit predicate
One shape in every copy; consolidated with no gain claimed. Depends on S2.

## WP68 S8 — the byte-buffer grow
The copies differ in policy; which one the shared copy keeps is a D4 question. Depends on S2.

### Decision needed — which growth policy the shared grow keeps (D4)

1. **One grow whose policy is picked by measured time and peak memory across the callers' benches, adopted by a copy only where neither rises, and otherwise a named variant (Recommended).** Hidden extra memory never comes in silently.
2. **Keep every copy's policy as a named variant.** The cluster stays as many spellings as it has policies.

If this is skipped, the stage takes option 1. The stage records each copy's policy and its peak buffer size before and after.

## WP68 S9 — the FNV-1a step
One loop in every copy. `bench/map-vs-stringmap.ts` times a private copy, so a bench for `src/support/map.ts` `fnv1a` is added first. The router's copy is now `routerHashWord`, which folds a 32-bit word per step, so it may no longer be a byte FNV-1a copy. `fnv1a` hashes `charCodeAt` values, which are bytes natively and UTF-16 code units only under Node. Depends on S2.

## WP68 S1 acceptance — check the proposal run's criteria and its last review round against main

The `/feature` run that proposed WP68 (tracker #1773) merged its one slice, #1779, after the run had already closed out with it escalated. So nothing ever checked the run's ten acceptance criteria: the survey, the benches and the tiers are all marked escalated in the tracker's Acceptance table. Round 3 of the review found six blocking problems on #1779 at head `f22c4224`. The `/pr-land` session that was meant to fix them before merge is gone, and #1779 merged at `14b4ed61`, so whether they were fixed is unknown.

This stage is a check, not new work: record each criterion's verdict with evidence, show each finding fixed on main, and file what is not. It comes before S2 because S2 builds on the survey and benches the criteria cover. The owner's decisions D1 to D6 stay with S2 and the stages that need them.
