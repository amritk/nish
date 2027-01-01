---
name: WP68 — shared libraries, layered like atomic design
overview: The survey of duplicated helpers and the tier rule are written (S1), and the hex, decimal and big-endian load clusters are done (S2 to S4). Five stages remain, one per cluster of duplicated helper, each shared copy benched against the fastest existing copy and every former caller proven to answer the same.
spec: docs/wp68-shared-libraries.md
priority: 60
issue: 1868
stages:
  - id: s1-acceptance
    title: WP68 S1 acceptance — check the proposal run's criteria and its last review round against main
    goal: Each of the ten acceptance criteria of the WP68 proposal run (tracker 1773) is checked against main and recorded MET, PARTIAL or NOT MET, and each of round 3's six blocking findings on PR 1779 is shown fixed on main or filed.
    verification: node docs/check-links.mjs && npm run lint && npm run lint:dead
    status: completed
    issue: 2001
    todos:
      - id: s1-acc-criteria
        content: Check criteria 1 to 10 in tracker 1773's Acceptance table against main and record each verdict with its evidence in a new section at the end of docs/wp68-shared-libraries.md and in the PR body — see WP68 S1 acceptance — check the proposal run's criteria and its last review round against main
        status: completed
      - id: s1-acc-round3
        content: Read round 3's six blocking findings on PR 1779 (head f22c4224) and check each against the merged head 14b4ed61 and today's main, listing any that still holds in the PR body for the lead to file — see WP68 S1 acceptance — check the proposal run's criteria and its last review round against main
        status: completed
      - id: s1-acc-decisions
        content: Record the owner's recorded answers to D1 to D6 in docs/wp68-shared-libraries.md section 9, each with its date and issue, so no later stage edits that section — see WP68 S1 acceptance — check the proposal run's criteria and its last review round against main
        status: completed
  - id: s2-hex-atom
    title: WP68 S2 — the hex atom, the tier directories, the biome rule and its fixture
    goal: A hex atom from a 256-entry table exists under std/atoms/, std/molecules/ exists, biome.json enforces the tier import rule with a fixture that breaks it, and every former hex caller gives the same answers.
    verification: node tests/run.js std && node tests/run.js link && node scripts/gen-reference.mjs --check && npm run lint
    status: completed
    issue: 1879
    todos:
      - id: s2-atom
        content: Add the table hex atom in std/atoms/ and move manifestHexDigit, http1HexValue, urlHexValue and jsonTokHexDigit onto it where D4 allows; move the other non-crypto copies the survey lists, or keep one with its reason in the note; leave jwtHexValue, pkiHexDigit and tlsHexNibble on their arithmetic copies — see WP68 S2 — the hex atom and the tier rule
        status: completed
      - id: s2-biome
        content: Add noRestrictedImports overrides to biome.json for the tiers, matching both the nish/ and the relative spelling and repeating the existing tests/scripts/bench/examples group (a later override replaces an earlier one's options), and a tests/run.js check that lints fixtures at std/atoms/ and std/molecules/ paths in a scratch tree with the repo's biome.json and expects them to fail — see WP68 S2 — the hex atom and the tier rule
        status: completed
      - id: s2-tooling
        content: Make scripts/gen-reference.mjs skip nish/atoms/* and nish/molecules/* before areaOf, with a check that no page or route is written, add std/atoms/** and std/molecules/** to the paths of .github/workflows/interop.yml, and widen bench/wp68-survey.mjs's hex marker to the decoders it misses (src/syntax/lexer.ts hexValue, std/json-typed.ts, manifestHexDigit, jsonTokHexDigit) — see WP68 S2 — the hex atom and the tier rule
        status: completed
      - id: s2-bench
        content: Add a chunked-body and percent-escape case to bench/http1-parse so the http1 and url hex callers are gated, and record the Measured trailer — see WP68 S2 — the hex atom and the tier rule
        status: completed
  - id: s3-decimal
    title: WP68 S3 — the decimal writer, two digits a step
    goal: The remaining decimal copies (http1PutDecimal, http1ClientPutDecimal, pgPutDecimal and their digit counts) move onto nish/bytes putDecimalI32 and putDecimalI64, which already write two digits a step for the JSON writer (#2686), with each caller's bench no slower and no second decimal writer added.
    verification: node tests/run.js std && node tests/run.js performance && npm run lint
    status: completed
    issue: 1895
    todos:
      - id: s3-bench-count
        content: Time putDecimalI32 and putDecimalI64 against http1PutDecimal, http1ClientPutDecimal and pgPutDecimal in bench/wp68-decimal.ts, and record the result in docs/wp68-shared-libraries.md — see WP68 S3 — the decimal writer
        status: completed
      - id: s3-writer
        content: Move http1PutDecimal, http1ClientPutDecimal and pgPutDecimal onto putDecimalI32 or putDecimalI64, mapping each -1 onto the caller's own error route — see WP68 S3 — the decimal writer
        status: completed
  - id: s4-be-load
    title: WP68 S4 — the big-endian load atom in the shift form
    goal: One shift-form big-endian load replaces the copies, getI32BE's postgres callers are timed against it, and every crypto caller's input is recorded as secret or public with a ct-asm spec where a load moves.
    verification: node tests/run.js ct_asm && node tests/run.js std && npm run lint
    status: completed
    issue: 1963
    todos:
      - id: s4-bench
        content: Time getI32BE's callers in bench/pg-decode rows against the shift form before deciding what it is worth — see WP68 S4 — the big-endian load atom
        status: completed
      - id: s4-atom
        content: Rewrite getU32BE in std/bytes.ts in the shift form, move the public-input loads onto it (std/crypto/sha1.ts's message schedule only if its input is recorded as public), leave every copy that reads secret input on its local form, and record each crypto load that moves as reading public input — see WP68 S4 — the big-endian load atom
        status: completed
  - id: s5-json-escape
    title: WP68 S5 — the JSON escape molecule
    goal: One escape molecule built from skipJsonPlain and copyBytes serves the JSON writer, with the density switch and runs for string input benched first and no gain claimed unless measured.
    verification: node tests/run.js json && node tests/run.js performance && npm run lint
    status: completed
    issue: 1965
    todos:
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
        content: Add the digit atom and move every copy `node bench/wp68-survey.mjs digit` lists onto it (18 sites on 30b9ea6b, less `std/json-typed.ts`, which S6 moves), jsonTokIsDigit and src/syntax/lexer.ts isDigit included, respecting the seed freeze for src — see WP68 S7 — the digit predicate
        status: pending
  - id: s8-grow
    title: WP68 S8 — the byte-buffer grow
    goal: One byte-buffer grow replaces the copies with each copy's growth policy kept or named, and benches that actually grow a buffer exist for the modules that had none.
    verification: node tests/run.js std && node tests/run.js performance && npm run lint
    status: completed
    issue: 1972
    todos:
      - id: s8-bench-inputs
        content: Add growing inputs for handler.ts, serve.ts, websocket.ts, quic-packet.ts and http1-client-codec.ts before gating them — see WP68 S8 — the byte-buffer grow
        status: pending
      - id: s8-atom
        content: Add the shared grow and move http1Reserve and the other copies onto it, naming each retained policy difference, with a peak-memory check and each copy's peak buffer recorded before and after — see WP68 S8 — the byte-buffer grow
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
S1 to S4 landed: the survey of duplicated helpers, the benches that time each cluster's copies, the tiers (atoms, molecules, organisms, pages) and their import rule, and the hex, decimal and big-endian load clusters — see [the design note](../../docs/wp68-shared-libraries.md) (4 of 9 done). Design note: [docs/wp68-shared-libraries.md](../../docs/wp68-shared-libraries.md), whose [section 11](../../docs/wp68-shared-libraries.md#11-stages) gives each stage's baseline, measured gain and non-regression benches. Every stage ends with a `Measured:` trailer. The plan is issue #1868. The owner's decisions D1 to D6 (section 9) all carry a recommendation in the note.

## Run layout

Refined on 2026-12-31 against `main` at `118895ce` for the second `/feature` run. S1 to S4 are merged (#3669, #3763, #3704, #3762). No stage was added, dropped, merged or split, and no goal changed.

**Order.** Stages that share a file never run at the same time.

| wave | stages | starts after |
| --- | --- | --- |
| done | S1 acceptance, S2, S3, S4, S5, S8 | — |
| held | S9 | the owner's answer on #1974 |
| 2 | S7 | nothing: S5 and S8 are merged |
| 3 | S6 | #4631 (`json-typed.ts`, `typed.ts`), S7 (`url.ts`, `lexer.ts`, `json-tokenizer.ts`), and through it S5 and S8 (`websocket.ts`) |

**Third run, refined on 2027-01-01 against `main` at `30b9ea6b`.** S5 (#4589) and S8 (#4587) are merged too. S9 (#4590) waits for the owner's answer on #1974. What is left is S7, then S6. The digit cluster still has 18 sites. One file moved between stages, and no goal changed:

- `std/json-typed.ts` left S7 for S6, because #4631 (the flat writer) is rewriting that file in an open draft. S6 waits for #4631 anyway: both edit `src/features/json/typed.ts`. So S6's pull request moves the last digit copy, `jsonIsDigit`, and closes #1969 with #1967. S7's pull request says `Refs #1969`.
- WP95 S5 (destructuring) has a pushed branch that edits `std/temporal-tzif.ts`, `std/yaml.ts`, `std/yaml-json.ts` and `std/net/url.ts`, on other lines than the digit helpers and their callers. S7 is not held for it: whichever merges second merges `main` in and regenerates.
- #4305's `s5-differential` may touch `std/json-schema.ts`, but it has not started.

**What the second run's refining changed**, from `node bench/wp68-survey.mjs` on `118895ce`:

- S7 owns five more files, because the digit cluster grew from 12 sites to 18: `std/glob.ts`, `std/host/save-place.ts`, `std/json-recover.ts`, `std/json-schema.ts` and `std/ui/editor/tokens.ts`. `isDigitOrGap` in the last one wraps the predicate and is not a copy.
- S9 no longer owns `std/yaml.ts`, which holds no FNV-1a any more, so S7 no longer waits for S9.
- S8 benches `withCapacity` and `grow` on arrays as a candidate: #3640 has merged and the 0.78.0 seed ships them.
- S9's pull request waits for a person if it edits `std/net/tls/ticket.ts`.
- `tests/nish-cmp/`, `tests/section-reads.json` and `tests/perf-baseline.json` joined the shared files.

**Shared (append-only):** `tests/run.js` (new checks, and the `file:line` pins of a file the stage owns), `tests/nish-cmp.js` (only what registers an entry) and `tests/nish-cmp/` (the stage's `DECLARED` entries, in a file of its own), `tests/section-reads.json` (rows for the modules the stage adds or moves), `tests/perf-baseline.json` (only the rows of a file the stage owns; never a raise), `docs/wp68-shared-libraries.md` (each stage appends one results section at the end; S6, the last stage, also updates the status line and section 11), `docs/BENCHMARKS.md`, `src/checker/std-modules.ts` (add the stage's own module names to the list), `std/README.md`, `docs/security/*.md` (only the scope rows, citations, line pins and counts of a file the stage owns, and that record's row in `docs/security/README.md`), `docs/wp*.md`, `bench/wp68-be-load.ts` and `docs/wp48-layout-survey.txt` (only `file:line` pins of a file the stage owns), `scripts/old-idioms.txt` and `scripts/rfc-unspecified.txt` (only the stage's own lines), `contracts/*.survivors.json` (only line pins of a file the stage owns), `bench/instructions.json` and `bench/instructions-exempt.txt` (only the stage's own rows; a raise needs its recorded reason).

**Generated:** `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` with its routes in `scalar.config.json`, `docs/IR_COOKBOOK.md`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/manifest.json`, `tests/link/*/expected.panics`, `tests/link/*/expected.caps.json`, `tests/link/*/*.ll`, `tests/link/*/expected.ir` and `tests/cases/*.ll` (regenerated, then the diff read), `tests/std-panics.json` (`node tests/run.js std-panics --update-std-panics`; it fails on a fall as well as a rise), and the `std/<file>.ts:LINE:COL` pins in `tests/link/*/expected.err`, `tests/link/*/expected.json`, `tests/wordings/**` and `docs/reference/diagnostics/**`.

**For every stage.**

- `src/` imports a new `std/` module by relative path (`../../std/atoms/hex`, as `src/driver/cli-style.ts` imports `../../std/cli`). `nish/atoms/hex` would resolve in the seed's own `std/`, which does not have it until the next release.
- A molecule imports an atom as `../atoms/<topic>`, never `nish/atoms/<topic>`, for the same reason: `src/` reaches the molecule through the seed. `nish/bytes` is fine for functions the seed ships.
- `std/math.ts`, `std/failure.ts`, `std/sort.ts`, `std/array.ts`, `std/collections.ts`, `std/map.ts`, `std/secret.ts` and `std/region.ts` import no atom or molecule. The compiler copies them into the importing module and they write no `.ll`, so an import there gives every single-file program a second output. Their copies stay, listed with that reason.
- An exported copy keeps its name and signature and calls the shared one, because callers outside the stage's files import it.
- A change to a module with a vector spec reruns vector's `check` and `mutate` on its contract (`contracts/README.md`).
- Atoms and molecules use only what the seed compiles, and are `@internal`.
- A copy the stage keeps is listed with its reason in the stage's results section, so the survey's remaining sites are all explained.
- The results section holds the interleaved table (5 rounds or more, medians, spread, A-vs-A band, CPU model, commits `main` can reach). A caller slower than its band blocks the stage.
- The survey has grown since the note (digit 18 sites, utf8 20, grow 11, json-escape 8, fnv 4). A stage works from `node bench/wp68-survey.mjs <cluster>` on its own base, not from the note's list.

**Sensitive paths.** S2 edits `biome.json` and `.github/workflows/interop.yml`. S4 may edit `std/crypto/sha1.ts`, S6 edits `std/crypto/jwt.ts` and `std/crypto/x509.ts`, S7 edits `std/crypto/pki-roots.ts`, and S9 may edit `std/net/tls/ticket.ts`. Those pull requests end reviewed and green, and wait for a person to merge them.

### Acceptance criteria

Derived from this plan's goals, not given separately.

1. Each of the proposal run's ten criteria has a verdict with evidence, and each of round 3's six findings on #1779 is shown fixed on `main` or has an issue.
2. `node bench/wp68-survey.mjs` on `main` reports, for each of the eight clusters, the shared copy and only sites the note lists with a reason.
3. A file in `std/atoms/` that imports another `std/` module, and one in `std/molecules/` that imports another molecule, each fail the lint; the tree itself passes `npm run lint`.
4. A program that decodes every byte value as a hex digit through a chunk size, a percent escape and a JSON `\u` escape prints the same answers, errors included, as the last release.
5. HTTP lengths and status codes and Postgres parameters written for 0, 9, 10, 99, 100, negative values and the `i32` and `i64` limits are byte-identical to the last release's.
6. `getU32BE` answers the same natively and under Node for values with the top bit set, no load of secret input moved, and `node tests/run.js ct_asm` passes.
7. The JSON writer's output is byte-identical to the last release's for every byte value and for strings on both sides of the 16-byte switch.
8. Overlong, surrogate, past-U+10FFFF and cut-short UTF-8 gets the same answer as in the last release at every former caller's entry point.
9. A buffer grown past its first size keeps its bytes in every module S8 moved, and each copy's recorded peak size did not rise, or the copy is a named variant.
10. Every stage's results section shows no caller slower than its A-vs-A band, and `node bench/run.mjs --instructions` shows no unrecorded rise against the run's base commit.
11. `scripts/bootstrap.sh --verify` reaches the fixed point on `main`, with the compiler importing the shared copies of the clusters it had copies of, or the note naming why one stayed.
12. No atom or molecule appears in `docs/reference/`, and `node scripts/gen-reference.mjs --check` passes.

## WP68 S2 — the hex atom and the tier rule

**Owns:** `std/atoms/**`, `std/molecules/**`, `biome.json`, `knip.json`, `.claude/linting.md`, `.github/workflows/interop.yml`, `tests/fixtures/tiers/**`, `scripts/gen-reference.mjs`, `src/syntax/lexer.ts`, `src/driver/manifest.ts`, `src/capabilities/lock.ts`, `src/checker/constants.ts`, `src/emit-ts/strings.ts`, `src/tools/c-import/cjson.ts`, `src/tools/proto/lex.ts`, `src/tools/schema/emit.ts`, `std/json.ts`, `std/json-tokenizer.ts`, `std/json-typed.ts`, `std/regex.ts`, `std/term-pixels.ts`, `std/yaml.ts`, `std/yaml-json.ts`, `std/net/dns-config.ts`, `std/net/http1-codec.ts`, `std/net/router.ts`, `std/net/url.ts`, `bench/wp68-hex.ts`, `bench/wp68-survey.mjs`, `bench/http1-parse/**`, `bench/json-tokenizer/**`, `tests/link/wp68_hex*/**`

**Starts after:** S3

Gain measured in the note: 4.8 to 4.9x over `lower` on mixed bytes, 5.6 to 5.7x over `manifestHexDigit` on random hex, none established on digits alone; 1.5x over `lower` behind a range guard on `i32` code units (`bench/wp68-hex.ts`). S5 to S9 depend on this one.

### Decided — the tier directories, their visibility and their rule (D1, D2, D3, D5)

The owner took option 1 on 2026-11-22 and confirmed it on 2026-12-21 (#1879). The three crypto hex copies stay off the table atom.

1. **`std/atoms/` and `std/molecules/`, atoms tagged `@internal`, `src/` importing them directly under the freeze, and biome `noRestrictedImports` with atoms importing nothing and molecules importing atoms only (Recommended).** Each helper has one home. `@internal` adds no public spelling beside `nish/bytes`, and a lint rule costs nothing at run time.
2. **One `std/internal/` with the tier in the file name.** The rule becomes a file-name pattern that biome cannot check as directly.
3. **Public atoms.** Every atom becomes a second public spelling of what `nish/bytes` and `nish/math` already export.

The hex table is for non-secret input only (D6): `jwtHexValue`, `pkiHexDigit` and `tlsHexNibble` keep their arithmetic copies unless S2 records their input as public.

## WP68 S3 — the decimal writer

**Owns:** `std/bytes.ts`, `std/net/http-compress.ts`, `std/net/http1-client-codec.ts`, `std/net/http1-codec.ts`, `std/net/postgres.ts`, `bench/wp68-decimal.ts`, `bench/http1-request/**`, `bench/pg-decode/**`, `tests/link/wp68_decimal*/**`

**Starts after:** nothing

The note measured the pairs form 4 percent over `http1PutDecimal` on non-negative values of 1 to 10 digits and 5 percent on three-digit status codes. Since then #2686 shipped that form as `putDecimalI32` and `putDecimalI64` in `std/bytes.ts` (public as `nish/bytes`), and `std/json.ts` writes through them. `jsonWriterPutDigits64` is gone, and only `bench/wp68-decimal.ts` keeps a copy. The copies left are `http1PutDecimal` (`std/net/http1-codec.ts`), `http1ClientPutDecimal` (`std/net/http1-client-codec.ts`) and `pgPutDecimal` with `pgDecimalLength` (`std/net/postgres.ts`). Each returns differently from `putDecimalI32`'s `-1`, so D4 applies to each move. Gates: `bench/http1-request`, `bench/pg-decode` params. S3 does not depend on S2's directories.

### Decided — where the one decimal writer lives

The owner took option 1 on 2026-12-21 (#1895).

1. **`putDecimalI32` and `putDecimalI64` in `nish/bytes` are the writer (Recommended).** The copies move onto them. A faster form, if one is measured, is written into `std/bytes.ts` in place, as the note's "Not planned here" says for `std/bytes.ts`. This gives one public spelling and no new file.
2. **A new decimal atom in `std/atoms/`.** It would be a second spelling of a public `nish/bytes` function.

## WP68 S4 — the big-endian load atom

**Owns:** `std/bytes.ts`, `std/compress/zlib.ts`, `std/crypto/sha1.ts`, `std/net/dns-message.ts`, `std/net/grpc.ts`, `std/net/http1-server.ts`, `std/net/http2-frame.ts`, `std/net/postgres.ts`, `std/net/postgres-async.ts`, `std/net/tls.ts`, `std/net/tls/codec.ts`, `std/net/websocket.ts`, `tests/ct-asm.js`, `tests/cases/ct_asm_*`, `bench/pg-decode/**`, `tests/link/wp68_be_load*/**`

**Starts after:** S3

No gain over `shifts` is established; the shift form is 1.5x `getU32BE` in the micro-bench. `bench/pg-decode` rows decides what it is worth. `sha1LoadWord` is not a function on `main`: the load is inline in `std/crypto/sha1.ts`. Depends on D6.

### Decided — where the shift-form load lives (D6 and the note's "Not planned here")

The owner took option 1 on 2026-12-21 (#1963), with one limit from 2026-11-22: a copy that reads secret input keeps its local constant-time form, so only public-input loads move. That limit replaces option 1's sentences about a `ct-asm` spec and about moving a secret-input caller: a load that moves reads public input, so the goal's spec clause has nothing to apply to, and the security record says why the input is public.

Some Postgres loads are inline on purpose (`std/net/postgres.ts:1229` and `:2143`, `std/net/postgres-async.ts:2009`, `:2132`, `:2767`, `:2905`): a call cost a fifth of a row, or loses what the prover knows of the buffer. They stay unless `bench/pg-decode` and the prover both accept the move. The surveyed loads in `aes`, `bcrypt`, `chacha20poly1305`, `p256`, `sha3` and `sha512` are not this stage's: they read secret input, or are little-endian or 64-bit. The results section lists each with its reason.

1. **Rewrite `getU32BE` in place in the shift form, with no new atom (Recommended).** Every copy moves onto `nish/bytes`. Each crypto caller's input is recorded as secret or public, and each moved load gets a `ct-asm` spec (`docs/security/ct-verification.md`). The load is arithmetic, not a table, so moving a secret-input caller is allowed once its spec passes. This keeps one spelling.
2. **A separate load atom in `std/atoms/`.** It would be a second spelling of `getU32BE`.
3. **Crypto keeps every copy.** Nothing moves in `std/crypto`, so the cluster is not one copy.

## WP68 S5 — the JSON escape molecule

**Owns:** `std/molecules/json-escape.ts`, `std/atoms/json-escape.ts`, `std/json.ts`, `std/json-tokenizer.ts`, `src/support/strings.ts`, `src/support/ice.ts`, `bench/wp68-json-escape.ts`, `bench/json-writer/**`, `tests/link/wp68_json_escape*/**`

**Starts after:** S2

No gain claimed: `jsonWriterPutBytes` already takes runs from 16 bytes. Depends on S2 and D4. `jsonQuote` in `std/failure.ts` stays: the compiler copies that module into the importer, so it imports no molecule.

### Decided — how a divergent copy is unified (D4)

The owner took option 1 on 2026-11-22 and confirmed it on 2026-12-21 (#1965): copies merge only where a test shows identical output on all inputs the callers can pass.

1. **Unify only where every caller is shown to answer the same, and otherwise keep a second, named atom whose name says how it differs (Recommended).** No caller changes its answer, and a lenient copy is never widened without a name.
2. **Unify every copy on the strictest behaviour.** This changes answers for some callers, so it is a behaviour change for each of them.

## WP68 S6 — the UTF-8 molecule

**Owns:** `std/molecules/utf8.ts`, `std/atoms/utf8.ts`, `std/bytes.ts`, `std/json.ts`, `std/json-tokenizer.ts`, `std/regex.ts`, `std/term.ts`, `std/crypto/jwt.ts`, `std/crypto/x509.ts`, `std/net/url.ts`, `std/net/websocket.ts`, `std/json-typed.ts`, `src/features/json/typed.ts`, `src/syntax/lexer.ts`, `bench/wp68-utf8.ts`, `bench/json-tokenizer/**`, `bench/jwt-verify/**`, `tests/link/wp68_utf8*/**`

**Starts after:** S7 (and through it S5 and S8), and #4631

This stage also moves `jsonIsDigit` in `std/json-typed.ts` onto S7's digit atom.

`wordSkip` (a candidate that lives only in `bench/wp68-utf8.ts`) is slower on both inputs; the table walk is not measured. The tokenizer's per-sequence step is now `jsonTokUtf8End`. Depends on S2 and S5. `std/bytes.ts` is an atom file and imports no `std/` module, so `bytesUtf8End` cannot call the molecule: it stays with that reason, or it becomes the shared step and the molecule imports it from `nish/bytes`.

## WP68 S7 — the digit predicate

**Owns:** `std/atoms/ascii.ts`, `std/crypto/pki-roots.ts`, `std/glob.ts`, `std/host/save-place.ts`, `std/json-format.ts`, `std/json-number.ts`, `std/json-recover.ts`, `std/json-schema.ts`, `std/json-tokenizer.ts`, `std/temporal-tzif.ts`, `std/ui/editor/tokens.ts`, `std/yaml.ts`, `std/yaml-json.ts`, `std/yaml-write.ts`, `std/net/http1-client-codec.ts`, `std/net/url.ts`, `src/syntax/lexer.ts`, `bench/lexer.ts`, `bench/json-tokenizer/**`, `tests/link/wp68_digit*/**`

**Starts after:** S5 and S8

One shape in every copy; consolidated with no gain claimed. Depends on S2. `jsonIsDigit` in `std/json-typed.ts` stays for S6, listed with that reason.

## WP68 S8 — the byte-buffer grow

**Owns:** `std/molecules/grow.ts`, `std/atoms/grow.ts`, `std/net/handler.ts`, `std/net/http1-client-codec.ts`, `std/net/http1-codec.ts`, `std/net/quic-frame.ts`, `std/net/quic-packet.ts`, `std/net/quic-stream.ts`, `std/net/serve.ts`, `std/net/websocket.ts`, `bench/wp68-grow*`, `bench/http1-request/**`, `bench/http1-conn/**`, `tests/link/wp68_grow*/**`

**Starts after:** S2 and S4

The copies differ in policy; which one the shared copy keeps is a D4 question. Depends on S2. Two surveyed sites are not copies and are recorded so: `entriesThatGrow` (`src/analysis/ranges.ts`) is compiler analysis, and `quicPacketGrow` only appends zeros. `withCapacity` and `grow` on arrays (`std/array.ts`, #3640) have merged and the 0.78.0 seed ships them, so bench that form as a candidate too.

### Decided — which growth policy the shared grow keeps (D4)

The owner took option 1 on 2026-12-21 (#1972). The stage also adds a peak-memory check.

1. **One grow whose policy is picked by measured time and peak memory across the callers' benches, adopted by a copy only where neither rises, and otherwise a named variant (Recommended).** Hidden extra memory never comes in silently.
2. **Keep every copy's policy as a named variant.** The cluster stays as many spellings as it has policies.

The stage records each copy's policy and its peak buffer size before and after.

## WP68 S9 — the FNV-1a step

**Owns:** `std/atoms/hash.ts`, `std/net/postgres.ts`, `std/net/router.ts`, `std/net/tls/ticket.ts`, `src/support/map.ts`, `bench/wp68-fnv*`, `bench/router.ts`, `tests/link/wp68_fnv*/**`

**Starts after:** S2 and S4

One loop in every copy. `bench/map-vs-stringmap.ts` times a private copy, so a bench for `src/support/map.ts` `fnv1a` is added first. The router's copy is now `routerHashWord`, which folds a 32-bit word per step, so it may no longer be a byte FNV-1a copy. The sites on `118895ce` are `fnv1a` in `src/support/map.ts`, an inline `u32` loop in `std/net/postgres.ts`, `routerHashWord`, and an inline `u64` loop with a mask in `std/net/tls/ticket.ts`, which turns a session ticket's id into a slot index: it moves only if the answer is identical and the security record still holds, and otherwise stays with its reason. `fnv1a` hashes `charCodeAt` values, which are bytes natively and UTF-16 code units only under Node. Depends on S2.

## WP68 S1 acceptance — check the proposal run's criteria and its last review round against main

**Owns:** `docs/wp68-shared-libraries.md`

**Starts after:** nothing

The `/feature` run that proposed WP68 (tracker #1773) merged its one slice, #1779, after the run had already closed out with it escalated. So nothing ever checked the run's ten acceptance criteria: the survey, the benches and the tiers are all marked escalated in the tracker's Acceptance table. Round 3 of the review found six blocking problems on #1779 at head `f22c4224`. The `/pr-land` session that was meant to fix them before merge is gone, and #1779 merged at `14b4ed61`, so whether they were fixed is unknown.

This stage is a check, not new work: record each criterion's verdict with evidence, show each finding fixed on main, and list what is not in the PR body for the lead to file. Commits `14b4ed61` and `f22c4224` may need `git fetch origin <full sha>` first. This stage also records the owner's answers to D1 to D6 in section 9 of the note.
