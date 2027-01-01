---
name: WP95 — rewrite old code in the language's newer constructs, never slower, bigger or hungrier
overview: src/, std/, examples/ and bench/ were largely written before `??`, destructuring, enums for kind families, module-scoped private names and for-of loops shipped, and still spell the old idioms in thousands of places. This package rewrites each old idiom in its new spelling, one idiom per stage. The IR may change (the project is pre-1.0); what may not happen is a slowdown. Each stage is proved by the instruction baseline, with no row rising and no raises entry, and an IR comparison that names every function it changed and the row that measures it, and is pinned by a lint rule that fails on any site it missed. Every stage also proves, base against head in one container, that no program got slower, bigger or used more memory.
priority: 290
labels: [ready]
issue: 2476
stages:
  - id: s0-gates
    title: WP95 S0 — the gates — idiom counter, same-IR report, compiler-speed row, Nish-0 widened
    goal: Before any rewrite, the repo can count every old-idiom site per rule and file, show which functions a source rewrite changed in the emitted IR, measure the compiler's own speed as an instruction row, and fail any change that makes a program or the compiler slower, bigger or use more memory than its base.
    verification: npm run lint fails on a planted site of each rule and on a removed baseline line; scripts/same-ir.mjs reports zero changed functions for a no-op commit and names the function a planted change touches; bench/instructions.json has a self-compile row and a row reaching every std module the later stages list; node tests/run.js instructions passes; node scripts/no-regress.mjs --self-test exits 0, and its tests/run.js check fails on a planted rise in each of instructions, .text bytes and peak heap; node scripts/no-regress.mjs --base HEAD~0 exits 0 and prints every row with all four metrics.
    issue: 2477
    todos:
      - id: s0-seed
        content: When S0 starts, fetch the latest release's seed (bash scripts/fetch-seed.sh --force; it was 0.50.0 when this plan was written) and take the feature set as it is then, from CHANGELOG.md's feat entries, docs/LANGUAGE.md and the plans closed since, into docs/wp95-adoption.md's feature table, giving each construct, builtin and nish module its release and whether the seed compiles it — see WP95 S0
        status: completed
      - id: s0-new-features
        content: For every construct in the table that the plan's stages do not cover, add an old-idiom rule, an S1 pair and a stage to this plan, filed with plan-issues, or record in the table why it replaces no old spelling — see WP95 S0
        status: completed
      - id: s0-nish0
        content: Record in docs/wp14-selfhost.md and .claude/selfhost.md that Nish-0 now admits every construct the seed compiles, gated by the self-compile row, and list what src/ already uses (for-of, template literals, using, the nullish operators) — see WP95 S0
        status: completed
      - id: s0-old-idioms
        content: Add scripts/old-idioms.mjs with one rule per idiom and a per-rule, per-file baseline scripts/old-idioms.txt that only shrinks, wired into npm run lint with a self-test — see WP95 S0
        status: completed
      - id: s0-same-ir
        content: Add scripts/same-ir.mjs, which compiles the corpus at the merge-base source and at HEAD with one build/nish (native and wasm32) and reports each function as identical, renamed-only or changed — see WP95 S0
        status: completed
      - id: s0-self-compile-row
        content: Add a self-compile row to bench/instructions.json (build/nish compiling src/compile.ts to IR under cachegrind) so a src/ rewrite has a speed gate — see WP95 S0
        status: completed
      - id: s0-no-regress
        content: Add scripts/no-regress.mjs --base <ref>, the owner's before/after gate - for every bench/instructions.json row and the self-compile row it builds base and head in one container and compares instructions (cachegrind), .text bytes (llvm-size; .wasm bytes for wasm32 rows) and memory (valgrind dhat peak heap and total bytes allocated), and for a src/ change also build/nish's own .text and the self-compile peak heap; any rise in any metric exits 1 - see WP95 S0
        status: completed
      - id: s0-coverage
        content: List each std module the later stages touch that no bench/instructions.json row reaches, and add a bench/std-*.ts row for each — see WP95 S0
        status: completed
  - id: s1-zero-cost-audit
    title: WP95 S1 — the zero-cost audit — which new spellings compile to the same or better code
    goal: Each candidate rewrite has a measured verdict (identical, better, or worse) from an old/new pair of test cases. The later stages apply the identical and better ones, and each worse one is filed as a compiler issue.
    verification: docs/wp95-adoption.md has a verdict row per rewrite, each citing its tests/cases pair; node tests/run.js wp95_ passes; every worse verdict has a filed codegen issue linked from its row. Each verdict row gives the pair's instructions, .text bytes and peak heap from scripts/no-regress.mjs, and a shape is better only if at least one of the three fell and none rose.
    issue: 2478
    todos:
      - id: s1-pairs
        content: Add a tests/cases/wp95_<idiom>_old.ts and _new.ts pair per rewrite in S0's feature table, at least covering ternary to ??, guarded field read to ?., field and index loads to destructuring, index loop to for-of, i32 kind constants to enum, prefixed to module-scoped private names, and loop-push to map, filter, some and findIndex — see WP95 S1
        status: completed
      - id: s1-verdicts
        content: Compare each pair's .ll (native and wasm32, --profile speed), write the verdict table in docs/wp95-adoption.md, and file an issue for each worse verdict instead of adopting it — see WP95 S1
        status: completed
  - id: s2-nullish
    title: WP95 S2 — `??` and `?.` in place of null-test ternaries
    goal: Every null-test ternary that picks a value or a default, and every null-guarded field read, in src/, std/, examples/ and bench/ whose shape S1 rules identical or better is written with the nullish operators `??` or `?.`.
    verification: scripts/old-idioms.txt holds no nullish row and the rule allows none; every function scripts/same-ir.mjs reports changed is reached by a row whose count fell or held; node bench/run.mjs --instructions raises no row and bench/instructions.json raises gains no entry; npm run check, npm run lint, npm run lint:dead, node docs/check-links.mjs, node tests/run.js wasi, node tests/run.js performance, node tests/run.js selfhost pass. node scripts/no-regress.mjs --base $(git merge-base origin/main HEAD) exits 0 (no row's instructions, .text bytes, peak heap or bytes allocated rose, and neither did the self-compile row's).
    issue: 2479
    todos:
      - id: s2-rewrite-src
        content: Rewrite the null-test ternaries in src/ as `??` or `?.` — see WP95 S2
        status: completed
      - id: s2-rewrite-rest
        content: Rewrite the null-test ternaries in std/, examples/ and bench/, regenerating the std line pins and the goldens — see WP95 S2
        status: completed
      - id: s2-ratchet
        content: Make the nullish rule of scripts/old-idioms.mjs allow no site — see WP95 S2
        status: completed
  - id: s3-for-of
    title: WP95 S3 — for-of in place of index loops that only read the element
    goal: Every `for (let i = 0; i < xs.length; i++)` loop whose index is used only to read `xs[i]` is a for-of, where S1 rules it identical or better.
    verification: scripts/old-idioms.txt holds no index-loop row; scripts/same-ir.mjs reports only identical or better functions, each changed one backed by a row whose figures fell or held, at least one fell; no instruction row rises; node tests/run.js wasi and node tests/run.js selfhost pass with no new NL9007 warning. node scripts/no-regress.mjs --base $(git merge-base origin/main HEAD) exits 0 (no row's instructions, .text bytes, peak heap or bytes allocated rose, and neither did the self-compile row's).
    issue: 2480
    todos:
      - id: s3-rewrite
        content: Rewrite the element-only index loops in src/, std/, examples/ and bench/ as for-of, leaving loops that write through the index or read a neighbour — see WP95 S3
        status: completed
      - id: s3-ratchet
        content: Make the index-loop rule allow no site and lower each instruction row that fell — see WP95 S3
        status: completed
  - id: s4-enums
    title: WP95 S4 — numeric enums for closed families of kind constants
    goal: Each closed family of i32 kind constants that is only compared and switched on (not a bit flag, not a wire or byte value) is a numeric enum, in src/ and std/.
    verification: docs/wp95-adoption.md lists every constant family with its verdict (enum, or kept with the reason — flag, wire code, arithmetic); every function scripts/same-ir.mjs reports changed is reached by a row whose count fell or held; no instruction row rises; node tests/run.js self passes and the goldens are regenerated. node scripts/no-regress.mjs --base $(git merge-base origin/main HEAD) exits 0 (no row's instructions, .text bytes, peak heap or bytes allocated rose, and neither did the self-compile row's).
    issue: 2481
    todos:
      - id: s4-features
        content: Extend the feature table in docs/wp95-adoption.md with every construct, builtin and nish module released since S0 (0.74 on, such as withCapacity and grow on arrays, builder from nish:string, field initializers that are not literals, and a class renamed on import), each with the old spelling it replaces and the stage that applies it, or the reason it replaces none — see WP95 S4
        status: completed
      - id: s4-kept-list
        content: Add the kept-sites list scripts/old-idioms.mjs reads from docs/wp95-adoption.md, move S2's and S3's kept sites into it, and take their rows out of scripts/old-idioms.txt — see WP95 S4
        status: completed
      - id: s4-inventory
        content: Classify every same-prefix i32 constant family in src/ and std/ as closed kind, bit flag or wire value, in docs/wp95-adoption.md — see WP95 S4
        status: completed
      - id: s4-src
        content: Convert the closed kind families in src/ to enums — see WP95 S4
        status: completed
      - id: s4-std
        content: Convert the closed kind families in std/ to enums, keeping every exported constant exported and spelled as it is — see WP95 S4
        status: completed
  - id: s5-destructuring
    title: WP95 S5 — destructuring declarations in place of consecutive field and index loads
    goal: Runs of `const a = o.a; const b = o.b` and `const a = xs[0]; const b = xs[1]` are destructuring declarations in the src/, std/, examples/ and bench/ files the stage's Owns names, where S1 rules them identical or better.
    verification: scripts/old-idioms.txt holds no consecutive-loads row except for the files listed under "Left out of S5", whose counts are unchanged; every function scripts/same-ir.mjs reports changed is reached by a row whose count fell or held; no instruction row rises; the std line pins in tests/link/*/expected.caps.json, tests/wordings/*.err and docs/reference/diagnostics/ are regenerated. node scripts/no-regress.mjs --base $(git merge-base origin/main HEAD) exits 0 (no row's instructions, .text bytes, peak heap or bytes allocated rose, and neither did the self-compile row's).
    issue: 2482
    todos:
      - id: s5-std
        content: Rewrite the consecutive-load runs in std/ as destructuring declarations and regenerate every std line pin they move — see WP95 S5
        status: pending
      - id: s5-examples-bench
        content: Rewrite the consecutive-load runs in src/, examples/ and bench/, with the self-compile row as the src/ gate — see WP95 S5
        status: pending
  - id: s6-private-names
    title: WP95 S6 — module-scoped names in place of file-stem prefixes on std/ private functions
    goal: A private std/ function no longer carries its file's stem as a prefix (tlsPutU8, yamlRoom, p256Fiat...) now that private names are module-scoped; exported names do not change.
    verification: every function scripts/same-ir.mjs reports changed beyond a rename is reached by a row whose count fell or held; nish-cmp's DECLARED entries cover every program whose IR symbols move; no instruction row rises; node scripts/gen-reference.mjs --check passes (no public name changed). node scripts/no-regress.mjs --base $(git merge-base origin/main HEAD) exits 0 (no row's instructions, .text bytes, peak heap or bytes allocated rose, and neither did the self-compile row's).
    issue: 2483
    todos:
      - id: s6-rename
        content: Drop the file-stem prefix from each private std/ function whose bare name collides with nothing in its module, file by file — see WP95 S6
        status: pending
      - id: s6-declare
        content: Add the nish-cmp DECLARED entries for the renamed symbols and regenerate the goldens — see WP95 S6
        status: pending
  - id: s7-array-methods
    title: WP95 S7 — array methods in place of loop-push and linear-search loops
    goal: A loop that builds an array by push or finds an index by linear search becomes map, filter, some, every or findIndex only where S1's verdict for that shape is identical or better.
    verification: each rewritten site's function is identical in scripts/same-ir.mjs, or changed and better by its row's figures (at least one fell, none rose); shapes S1 ruled worse are left as loops and listed as kept in docs/wp95-adoption.md. node scripts/no-regress.mjs --base $(git merge-base origin/main HEAD) exits 0 (no row's instructions, .text bytes, peak heap or bytes allocated rose, and neither did the self-compile row's).
    issue: 2484
    todos:
      - id: s7-rewrite
        content: Rewrite the loop-push and linear-search loops of the shapes S1 allowed, in src/, std/, examples/ and bench/ — see WP95 S7
        status: pending
  - id: s8-nish0-widening
    title: WP95 S8 — Map, generics and function values in the compiler's own source
    goal: src/'s StringMap and StringSet, its hand-rolled list classes and its int-code dispatch switches are the global Map and Set, generic classes and function references, each only where the self-compile row falls or holds.
    verification: the self-compile row did not rise in any S8 PR and bench/instructions.json raises gains no entry; where the compiler's output moves, the moved programs' rows fell or held, the goldens are regenerated and nish-cmp has DECLARED entries for them; scripts/bootstrap.sh --verify reaches the fixed point; CI's bootstrap job passes; node tests/run.js self, wasi and performance pass. node scripts/no-regress.mjs --base $(git merge-base origin/main HEAD) exits 0 (no row's instructions, .text bytes, peak heap or bytes allocated rose, and neither did the self-compile row's).
    issue: 2485
    todos:
      - id: s8-map-audit
        content: Measure src/support/map.ts's StringMap and StringSet against the global Map and Set on the compiler's own key mix (a bench row driven by the names src/compile.ts interns), and record the verdict — see WP95 S8
        status: pending
      - id: s8-map
        content: Replace StringMap and StringSet in src/ with Map and Set, module by module, where the audit and the self-compile row allow, and delete src/support/map.ts once nothing imports it — see WP95 S8
        status: pending
      - id: s8-generics
        content: Replace the hand-rolled list classes in src/ (ConstraintList, ManifestList, NodeList and the rest) with generic classes or plain arrays — see WP95 S8
        status: pending
      - id: s8-fnrefs
        content: Replace src/'s int-code dispatch switches that emulate a function value with function references, where the self-compile row falls or holds — see WP95 S8
        status: pending
  - id: s10-builtins
    title: WP95 S10 — builtins replace hand-rolled helpers
    goal: The std helpers that hand-roll a 64-bit bit count or a decimal digit loop call the builtin that replaced them (Math.clz64, Math.ctz64, putDecimalI32, putDecimalI64), with each caller's failure answer kept.
    verification: node scripts/old-idioms.mjs reports hand-builtin 0; node scripts/no-regress.mjs --base $(git merge-base origin/main HEAD) exits 0; node tests/run.js for each touched std module passes.
    issue: 3589
    todos:
      - id: s10-rewrite
        content: Replace the hand-builtin sites the rule still counts (four on 2026-12-27) with their builtins, keeping each caller's failure answer, and lower the baseline - see WP95 S10
        status: pending
  - id: s9-close
    title: WP95 S9 — close-out
    goal: Every rule in scripts/old-idioms.mjs allows no site, the guide and docs/AI.md teach only the new spellings, and the measured gains are recorded.
    verification: scripts/old-idioms.txt is empty and the script refuses a new baseline line; docs/wp95-adoption.md has the before and after table, of instructions, .text bytes, peak heap and bytes allocated from every stage, each measured against that stage's own merge-base, none of them higher; no old-idiom site is left in a code block of docs/AI.md or docs/guide/**; node docs/check-links.mjs passes.
    issue: 2486
    todos:
      - id: s9-ratchet
        content: Empty scripts/old-idioms.txt and make the script refuse any baseline — see WP95 S9
        status: pending
      - id: s9-markdown
        content: Teach scripts/old-idioms.mjs to scan the Nish code blocks of docs/AI.md and docs/guide/**, with a planted Markdown site in its self-test — see WP95 S9
        status: pending
      - id: s9-docs
        content: Update docs/AI.md and the docs/guide pages whose examples still spell an old idiom, and write the measured-gains table — see WP95 S9
        status: pending
---

# WP95 — rewrite old code in the language's newer constructs, never slower

## Context

The language has grown faster than its own code. A survey of `src/`, `std/`, `examples/` and `bench/` on 2026-11-28 (seed 0.50.0 on `main`, though this container still had 0.44.0) found many old-idiom sites, approximately (src / std / examples / bench):

| Idiom still spelled the old way | Shipped construct | Sites |
| --- | --- | --- |
| `x === null ? d : x` and kin | `??`, `?.` (0.19.0) | about 123 / 17 / 0 / 17 for the plain forms; wider null-test ternaries 295 / 67 / 8 / 16 |
| `for (let i = 0; i < xs.length; i++)` reading only `xs[i]` | for-of | 109 / 1 / 2 / 23 index loops, of which at least 37 in src read only the element |
| same-prefix `i32` kind constants | numeric `enum` (zero-cost: [`enum_ir`](../../tests/cases/enum_ir.ts) vs [`enum_expanded`](../../tests/cases/enum_expanded.ts)) | 59 / 162 / 6 / 16 families of four or more, an upper bound (many are flags or wire codes) |
| consecutive `const a = o.a; const b = o.b` | destructuring declarations (0.40.0) | 60 / 496 / 4 / 26 runs; destructuring used 0 times |
| file-stem prefixes on private functions | module-scoped private names (WP57 S1, 0.44.0) | 71 / 1461 / 10 / 9 |
| loop + `push`, linear search | `map`, `filter`, `some`, `findIndex` (0.38.0) | 138 / 60 / 15 / 58 |

No plan covers adoption: WP22 (arrows) and [WP91](wp91-wrap-casts.plan.md) (wrap casts) are the only corpus-wide rewrites, and each covers one construct.

The performance machinery already exists for std/ and bench/: [`bench/instructions.json`](../../bench/instructions.json) pins 80 programs at 0.1 % tolerance, and CI's `lint` job fails a raise its `raises` list does not record ([`bench/README.md`](../../bench/README.md) → "Raising a baseline"). There is **no gate on the compiler's own speed**, and no tool that shows whether a *source* rewrite changed the emitted code (nish-cmp compares two compilers on one corpus, not one compiler on two sources).

## Approach

- **Faster, smaller or leaner, never worse (owner, 2026-12-21).** Every WP95 PR measures its base and its head in the same container with `scripts/no-regress.mjs --base <merge-base>` and pastes the table. For every `bench/instructions.json` row and the `self-compile` row it compares four numbers: instructions executed (cachegrind), `.text` bytes of the built program (`.wasm` bytes for a wasm32 row), peak heap and total bytes allocated (valgrind `dhat`). A `src/` change adds `build/nish`'s own `.text` and the compiler's peak heap compiling `src/compile.ts`. Every figure must fall or hold. A rise in any one of them fails the PR, whatever the others gained: a change that is faster but bigger is not made. There are no exceptions and no `raises` entries. All four are deterministic, so each is compared exactly; a row that is not deterministic (threads, clocks) is named in the script with its A-vs-A band, measured by running the base twice.
- **"Never slower" is strict here.** No WP95 PR may raise any instruction count, and none adds a `raises` entry: a rewrite that would need one is not made. A count that falls is lowered with `--update`.
- **The IR may change; no figure may rise (owner, 2026-11-28 and 2026-12-21: pre-1.0, the IR need not stay the same, as long as the program does the same thing and is better: faster, smaller or leaner).** `scripts/same-ir.mjs` is a report: it names every function a rewrite changed. An identical function needs nothing more. A changed one must be reached by a bench row or an S1 pair whose figures (instructions, `.text` or `.wasm` bytes, peak heap, bytes allocated) fell or held, or the site is reverted. Where no row reaches it, the PR adds one first (S0's coverage todo), because a count only sees the paths a bench takes.
- **One idiom per stage, and a lint rule per idiom.** CLAUDE.md requires a sweep of every site to land with a check that fails on a missed one. `scripts/old-idioms.mjs` is that check, built on the model of [`scripts/wrap-casts.mjs`](../../scripts/wrap-casts.mjs): a per-rule, per-file baseline that only shrinks and reaches zero in the rule's stage.
- **What ships worse is a compiler issue, not an adoption.** Worse means any figure higher. When S1 finds a new spelling that compiles worse, it files a codegen issue and the old spelling stays. Fixing the compiler is outside this package.
- **The feature set is the one current when work starts (owner, 2026-11-28).** The list of idioms in this plan is a snapshot from when it was written. S0 takes the feature set again from the latest release, and every construct shipped by then is in scope, including any of the unbuilt work listed below that has landed. Each one gets its own rule, S1 pair and stage, or a recorded reason it has nothing old to replace. Each later stage, when it starts, checks `CHANGELOG.md` for constructs released since S0 and adds them the same way. S9 does a last check before the plan closes. What has still not shipped is out of scope, and its own plan adopts it when it lands.
- **`src/` may use any shipped construct, under the same speed rule (decided by the owner, 2026-11-28).** Nish-0's restrictions came from two facts that are now past: generics and `Map` did not exist when `src/` was written, and stage0, a second compiler, had to accept everything `src/` used. The remaining reason, that each construct `src/` uses is one the compiler must compile correctly to build itself, is met by the fixed point and by the `self-compile` row. S0 records the widening in [`docs/wp14-selfhost.md`](../../docs/wp14-selfhost.md) §2 and [`.claude/selfhost.md`](../selfhost.md) "Nish-0", as rule 5 requires. The rolling freeze still holds: `src/` uses only what the seed compiles. Every src/ rewrite keeps the `self-compile` count no higher. If it also moves what the compiler emits, the moved programs' rows must fall or hold, the goldens are regenerated and nish-cmp gets `DECLARED` entries, as for any codegen change. Without that row there is no gate on src/, which is why S0 builds it first.

**Shared (append-only):** `tests/nish-cmp/` (a file of the PR's own), `docs/wp95-adoption.md` (one section per stage).

Stages run one at a time, in order S0 → S8, then S10, then S9: each one touches the whole corpus, so no two can share a tree. S0–S4 have merged. S5 runs beside other packages, so it edits only the files its `Owns` names and leaves out those an open pull request or a live stage was editing when it started. S7, whose `Owns` covers all four directories, rewrites the left-out files first. S9 does not start while a `consecutive-loads` row is left.

**In every sweep stage** (S4–S7 and S10):

- `docs/security/**` is owned only so that a record quoting a function name or a `file:line` the sweep moved stays true. No finding, scope or count changes.
- The checks live in `tests/suite/*.js`; `tests/run.js` is only their entry point.
- **A kept site is recorded, not counted.** A site whose rewrite raised a figure keeps its old form and gets a row in the kept-sites list of `docs/wp95-adoption.md`, with the figure that rose. A shape S1 ruled worse is one row for the shape, and its rule stops counting that shape. The stage then leaves no row of its rule in `scripts/old-idioms.txt`.

## WP95 S0 — the gates

**Owns:** `.claude/plans/wp95-adopt-new-features.plan.md` (new stages from the feature table, and the stage list), `scripts/old-idioms.mjs`, `scripts/old-idioms.txt`, `scripts/same-ir.mjs`, `scripts/no-regress.mjs`, `docs/wp95-adoption.md`, `docs/wp14-selfhost.md`, `.claude/selfhost.md`, `package.json`, `knip.json`, `bench/instructions.json`, `bench/run.mjs`, `bench/README.md`, `bench/std-*.ts`, `bench/*.ts`, `tests/run.js`, `tests/self/goldens/**`

- **Seed and feature set, at the start.** Run `bash scripts/fetch-seed.sh --force` to get the latest release, whatever it is when S0 starts (0.50.0 when this plan was written). Write the feature table into `docs/wp95-adoption.md`: each construct, builtin and `nish:` module, its release, its plan, and whether the seed compiles it (the rolling freeze). Build the table from `CHANGELOG.md`'s `feat` entries, `docs/LANGUAGE.md` and the plans closed since this one was written, not from the list below.
- **New features.** Compare the table against the idioms S2–S8 cover. Each construct they miss gets one of two things. If an old spelling exists for it, it gets an `old-idioms.mjs` rule, an S1 pair, and a new stage in this plan, filed by rerunning `plan-issues`. If it has no old spelling to replace, it gets a line in the table saying so.
- **Nish-0.** Rewrite `docs/wp14-selfhost.md` §2 and `.claude/selfhost.md` → "Nish-0" to admit every construct the seed compiles, with the rule that a `src/` rewrite may not raise the `self-compile` row, and where it moves the compiler's output, the moved programs' rows must fall or hold. Correct the list to what `src/` already uses. The commit subject says Nish-0 grew (rule 5). Move the `src/` design notes that only described the old limit, §2.1 (one `Node` class) and §2.2 (no `Map`), to the history, and keep the parts that are still the design.
- **`scripts/old-idioms.mjs`.** It has one rule per idiom: `nullish`, `index-loop`, `kind-consts` (driven by S4's classification list, not a regex guess), `consecutive-loads`, `stem-prefix`, `loop-push`. It scans `src/`, `std/`, `examples/` and `bench/`, and checks `scripts/old-idioms.txt` (`rule file count`). It fails on a count above the baseline or below it (the baseline must be lowered with `--update`), and on a planted site under `--self-test`. It is wired into `npm run lint` beside `wrap-casts.mjs`, and a `tests/run.js` check runs it with a planted site.
- **`scripts/no-regress.mjs --base <ref>` (the owner's gate).** It builds the base tree's compiler or corpus beside the head's, as `same-ir.mjs` does, and for each row prints base and head instructions, `.text` (or `.wasm`) bytes, `dhat` peak heap (t-gmax) and total bytes allocated, then exits 1 if any head figure exceeds its base. For a `src/` change it uses each tree's own `build/nish` and adds the compiler's `.text` and its peak heap and bytes allocated compiling `src/compile.ts`. `--self-test` plants a rise in each metric and expects exit 1, and a `tests/run.js` check runs it. Every later stage's PR pastes its table.
- **`scripts/same-ir.mjs --base <ref>`.** It checks out the base source into `build/same-ir/base` (a worktree), compiles the corpus with one `build/nish` from both trees, and diffs the IR per function after normalising the module-prefix and private-name mangling. The corpus is every program a `bench/instructions.json` row builds, every positive `tests/cases/*.ts`, and `examples/*.ts`, for native and `--target wasm32`, at `--profile speed`. It prints `identical`, `renamed-only` and `changed` counts and lists the changed functions. A stage PR pastes that output.
- **Compiler-speed row.** Add `self-compile` to `bench/instructions.json`: the instructions `build/nish` executes compiling `src/compile.ts` to IR (no LLVM tools in the measured process). It is measured by `bench/run.mjs --instructions` like the others, so it gets the same ratchet and raise check.
- **Coverage.** For each std/ module S2–S7 will touch, check which row reaches it (`git grep` its importers through every wrapper, per CLAUDE.md's bench rule). Where no row reaches it, add a `bench/std-<module>.ts` row that calls the shipped functions with their callers' argument shapes. List what was added in `docs/wp95-adoption.md`.

## WP95 S1 — the zero-cost audit

**Owns:** `tests/cases/wp95_*`, `tests/differential/goldens/**`, `tests/self/goldens/**`, `docs/wp95-adoption.md`

For each rewrite, add a pair `tests/cases/wp95_<idiom>_old.ts` / `_new.ts` printing the same output, with goldens (`node tests/differential/goldens.js --update`). Shapes to cover:

| Rewrite | Shapes |
| --- | --- |
| ternary → `??` | local, field, call result, nested in a call argument |
| guard → `?.` | field read, method call, chained |
| loads → destructuring | object fields, array indices 0..n (no defaults: the language refuses a default in a destructuring pattern, "A default in a destructuring pattern is not supported", so a load with a fallback stays a load and `??`) |
| index loop → for-of | `number[]`, `u8[]`, class array, string array; with `break` and `continue` |
| `i32` consts → `enum` | switch, `===` chains, stored in a field, in an array |
| prefixed → module-scoped name | private function, called from an exported one |
| loop-push → `map` / `filter` | primitive and class elements, presized result |
| linear search → `some` / `findIndex` | early exit |
| hand bit count → `Math.clz64` / `Math.ctz64` | zero, one bit in each half, all ones |
| hand digit loop → `putDecimalI32` / `putDecimalI64` | zero, negative, the type's minimum, a buffer one byte short |

Compare the two `.ll` files native and wasm32 at `--profile speed`, and record each verdict in `docs/wp95-adoption.md` as identical, better (with the instruction count of a loop over it) or worse (with the filed issue). A shape is better only if at least one figure fell and none rose: the verdict also compares the function's `.text` bytes (native and the wasm32 function body) and its allocation sites (the `nish_alloc_struct`, `nish_arena_grow` and `nish_array_grow` calls and the inline arena bumps in the `.ll`), and a shape that grows either, or that turns one pass into two (a loop that maps and filters at once rewritten as `map` then `filter`, which allocates an intermediate array), is recorded as worse whatever its instruction count. Later stages may apply only the identical and better shapes.

### Decision needed

None. S1 is measurement; its verdicts decide which shapes S2–S7 apply.

## WP95 S2 — `??` and `?.`

**Owns:** `src/**`, `std/**`, `examples/**`, `bench/**`, `scripts/old-idioms.txt`, `scripts/old-idioms.mjs`, `docs/wp95-adoption.md`, `tests/run.js`, `tests/link/**`, `tests/wordings/**`, `tests/cases/**`, `tests/differential/goldens/**`, `docs/reference/**`, `scalar.config.json`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/**`, `docs/guide/**`, `bench/instructions.json`, `tests/self/goldens/**`

- Rewrite only the exact equivalent forms: `x === null ? d : x`, `x !== null ? x : d`, `x === null ? null : x.f` and the method-call form. A ternary whose two arms read different expressions, or whose test is on a different value, is not this rule.
- An edit that moves `std/*.ts` lines regenerates the pins (`std/<file>.ts:[0-9]` in `tests/link/*/expected.caps.json`, `tests/wordings/*.err`, `docs/reference/diagnostics/`).
- src/ changes also run `node tests/run.js wasi` (with `WASI_SYSROOT=/usr`), `node tests/run.js performance`, `node tests/run.js selfhost`, and `NISH=build/nish bash docs/cookbook/regen.sh --check`.

## WP95 S3 — for-of

**Owns:** `src/**`, `std/**`, `examples/**`, `bench/**`, `scripts/old-idioms.txt`, `scripts/old-idioms.mjs`, `docs/wp95-adoption.md`, `tests/run.js`, `tests/link/**`, `tests/wordings/**`, `tests/cases/**`, `tests/differential/goldens/**`, `docs/reference/**`, `scalar.config.json`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/**`, `docs/guide/**`, `bench/instructions.json`, `tests/self/goldens/**`

- Rewrite only loops whose index is used only as `xs[i]` on the array the loop bounds. Keep a loop that writes through the index, reads `xs[i ± k]`, uses `i` after the loop, or mutates `xs` in its body.
- `src/analysis/bounds.ts` proves both forms. A loop where the for-of loses a proof that an indexed body held (an NL9007 warning, which the ratchet in `node tests/run.js selfhost` counts) is kept.

## WP95 S4 — enums

**Owns:** `src/**`, `std/**`, `examples/**`, `bench/**`, `scripts/old-idioms.txt`, `scripts/old-idioms.mjs`, `docs/wp95-adoption.md`, `tests/run.js`, `tests/suite/**`, `tests/ct-*.js`, `tests/link/**`, `tests/wordings/**`, `tests/cases/**`, `tests/differential/goldens/**`, `tests/self/**`, `docs/reference/**`, `scalar.config.json`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`, `docs/site/break/**`, `demos/**`, `docs/guide/**`, `docs/security/**`, `docs/LANGUAGE.md`

- **The kept-sites list comes first.** `scripts/old-idioms.mjs` reads it from `docs/wp95-adoption.md` between `kept-sites` markers, as it reads `kind-consts`: `rule | file | function | sites | figure that rose`. The script fails on a row with no figure, a row naming no site, and a site above its row's count. S2's and S3's kept sites move into it, so `nullish` and `index-loop` leave `scripts/old-idioms.txt`.
- **New constructs since S0.** The feature table gets a row for each. One that replaces an old spelling is applied by the stage that already rewrites those lines (`withCapacity` by S7, where the final length is known before the loop), under the same speed rule and after its own S1-style pair. One that fits no stage is a follow-up issue named in the PR body, not a new stage.
- Classify every family first. Enum operators are `===`, `!==` and `switch` only (`reject_enum_bitwise`, `reject_enum_arith`), so flags, wire codes, byte values and constants used in arithmetic stay `i32`. The classification goes in `docs/wp95-adoption.md` and drives the `kind-consts` rule.
- In std/, an exported constant keeps its name, type and value: no exported `std/` name is removed or renamed. Only private families convert.
- src/ families of the `NodeKind` kind (for example `kind: i32` fields such as `src/features/parallel/parallel.ts:5994` and `src/checker/program.ts:844` and `:1388`) convert. `TOK_` and `CH_` are checked individually: `CH_` are character codes and stay.

## WP95 S5 — destructuring

**Owns:** `bench/http-app-carrier.ts`, `bench/map-proto-unordered.ts`, `bench/par-nbody.ts`, `bench/treesum.ts`, `examples/break-web/game.ts`, `examples/gfx/demos/arena-draw.ts`, `examples/gfx/demos/fluid-reference.ts`, `examples/gfx/demos/fluid-step.ts`, `examples/gfx/demos/nave-motion.ts`, `examples/gfx/demos/raytrace-kernel.ts`, `examples/gfx/demos/trails-draw.ts`, `examples/http-app/app.ts`, `examples/relay/grant.ts`, `src/analysis/arena-report.ts`, `src/analysis/compact-rule.ts`, `src/analysis/panics.ts`, `src/analysis/ranges.ts`, `src/break/break.ts`, `src/break/director.ts`, `src/break/menu.ts`, `src/checker/constants.ts`, `src/checker/hygiene.ts`, `src/contracts/window.ts`, `src/dump/dump.ts`, `src/emit-ts/numbers.ts`, `src/emit-ts/strings.ts`, `src/features/accumulate/check.ts`, `src/features/async/emit.ts`, `src/features/collections/emit.ts`, `src/features/failure/failure.ts`, `src/features/fnrefs/places.ts`, `src/features/module-storage/storage.ts`, `src/features/parallel/emit.ts`, `src/features/secret/emit.ts`, `src/features/simd/hints.ts`, `src/features/simd/simd.ts`, `src/portability/numbers.ts`, `src/syntax/parser.ts`, `src/tools/schema/emit.ts`, `std/cli-args.ts`, `std/cli-flags.ts`, `std/compress/deflate.ts`, `std/crypto/aes.ts`, `std/crypto/bcrypt-batch.ts`, `std/crypto/bcrypt.ts`, `std/crypto/chacha20poly1305.ts`, `std/crypto/hmac.ts`, `std/crypto/jwt.ts`, `std/crypto/p256.ts`, `std/crypto/p384.ts`, `std/crypto/pki.ts`, `std/crypto/rsa-sign.ts`, `std/crypto/sha1.ts`, `std/crypto/x509.ts`, `std/gpu/context.ts`, `std/gpu/context.wasm32.ts`, `std/gpu/frame.ts`, `std/gpu/pipeline.ts`, `std/json-value.ts`, `std/net/buffer-pool.ts`, `std/net/dns-config.ts`, `std/net/dns-message.ts`, `std/net/dns-resolver.ts`, `std/net/dns.ts`, `std/net/fetch.ts`, `std/net/grpc.ts`, `std/net/hpack.ts`, `std/net/http2-cleartext.ts`, `std/net/http2-tls.ts`, `std/net/http2.ts`, `std/net/http3-frame.ts`, `std/net/http3-server.ts`, `std/net/http3.ts`, `std/net/multipart.ts`, `std/net/oidc.ts`, `std/net/postgres-async.ts`, `std/net/postgres-carrier.ts`, `std/net/prefork.ts`, `std/net/protobuf.ts`, `std/net/quic-datagram.ts`, `std/net/quic-listener.ts`, `std/net/quic-recovery.ts`, `std/net/static.ts`, `std/net/tls-tcp.ts`, `std/net/tls.ts`, `std/net/tls/client.ts`, `std/net/tls/codec.ts`, `std/net/tls/record-client.ts`, `std/net/tls/record-server.ts`, `std/net/tls/record.ts`, `std/net/upstream.ts`, `std/net/url.ts`, `std/net/webtransport.ts`, `std/raster.ts`, `std/regex.ts`, `std/release.ts`, `std/sqlite.ts`, `std/temporal-tzif.ts`, `std/term-io.ts`, `std/term-pixels.ts`, `std/term-probe.ts`, `std/term-rate.ts`, `std/term.ts`, `std/yaml-json.ts`, `std/yaml.ts`, new files `bench/std-*.ts`, `bench/instructions.json`, `scripts/old-idioms.txt`, `scripts/old-idioms.mjs`, `docs/wp95-adoption.md`, `tests/run.js`, `tests/suite/**`, `tests/ct-*.js`, `tests/link/**`, `tests/wordings/**`, `tests/cases/**`, `tests/differential/goldens/**`, `tests/self/**`, `docs/reference/**`, `scalar.config.json`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`, `docs/site/break/**`, `demos/**`, `docs/guide/**`, `docs/security/**`, `docs/LANGUAGE.md`

- Applies to the src/, std/, examples/ and bench/ files named above. The src/ PR is gated by the `self-compile` row.
- A run collapses lines, so each std/ file's line pins move. Regenerate them from the compiler's output in the same PR, never by hand.
- [WP91](wp91-wrap-casts.plan.md) has closed, so nothing else sweeps these files.
- **Left out of S5** (60 files at c752df88e, by who was editing them). Their rows stay in `scripts/old-idioms.txt`, and S7 rewrites them:
  - #4285: `std/net/http1-server.ts`
  - #4337 s13-text-input: `std/gfx.wasm32.ts`, `std/gfx/framebuffer.ts`
  - #4398: `src/analysis/bounds.ts`, `src/contracts/caller.ts`, `src/features/secret/secret.ts`
  - #4457 s3-flat-writer: `src/checker/generics.ts`, `src/features/json/emit.ts`, `std/json-typed.ts`
  - #4457 s3-flat-writer, #4597 s1-named-files, #4598 s3-files-from-builder: `src/codegen/emit.ts`
  - #4457 s3-flat-writer, #4598 s3-files-from-builder, #4598 s5-arena-graphs: `src/analysis/attributes.ts`
  - #4578 s5-json-escape: `std/json-tokenizer.ts`
  - #4578 s8-grow: `std/net/quic-stream.ts`
  - #4578 s9-fnv: `std/net/postgres.ts`
  - #4582, #4337 s13-text-input: `std/gfx/input.ts`
  - #4582, #4361, #4325 big3d-s2-draws, #4337 s13-text-input: `std/gfx.ts`
  - #4584, #4581 s3-atomic-array-acceptance: `src/features/parallel/parallel.ts`
  - #4585: `std/crypto/sha256.ts`, `std/crypto/sha3.ts`, `std/crypto/sha512.ts`, `std/net/http-server.ts`, `std/net/qpack.ts`, `std/net/quic-packet.ts`, `std/net/quic.ts`
  - #4587, #4578 s8-grow: `std/net/handler.ts`, `std/net/http1-client-codec.ts`, `std/net/http1-codec.ts`, `std/net/websocket.ts`
  - #4587, #4578 s8-grow, #4596 s2-dispatch: `std/net/serve.ts`
  - #4588, #4455 lang4-union-loop-gaps: `src/checker/annotations.ts`, `src/checker/expressions.ts`, `src/checker/loop-flow.ts`
  - #4589, #4578 s5-json-escape: `std/json.ts`
  - #4590, #4578 s9-fnv: `std/net/tls/ticket.ts`
  - #4593 d-arrow-tooling: `bench/chacha20/aead.ts`, `bench/crypto/aead/main.ts`, `bench/gfx-idle/main.ts`, `bench/gfx-raytrace/main.ts`, `bench/gfx-sprites/main.ts`, `bench/goose/bintrees.ts`, `bench/http1-parse/old-copy.ts`, `bench/http1-parse/old.ts`, `bench/httparena/server.ts`, `bench/sqlite-feed/main.ts`, `bench/sqlite-feed/out.ts`, `bench/sqlite-feed/rec.ts`, `bench/sqlite/main.ts`, `bench/techempower/async-db-server.ts`, `bench/techempower/db-server.ts`, `bench/web-frameworks/nish/http-server/server.ts`, `src/checker/checker.ts`
  - #4593 d-arrow-tooling, #4596 s12-store-class, #4597 s1-named-files: `src/interop/abi.ts`
  - #4596 s12-store-class, #4597 s1-named-files: `src/features/fnrefs/fnrefs.ts`
  - #4597 s1-named-files, #4598 s3-files-from-builder: `src/features/handles/handles.ts`
  - #4598 s3-files-from-builder: `src/capabilities/report.ts`, `src/codegen/arrays.ts`, `src/codegen/control.ts`, `src/emit-ts/edits.ts`, `src/tools/c-import/c-import.ts`
  - #4598 s3-files-from-builder, #4598 s5-arena-graphs: `src/analysis/escape.ts`

## WP95 S6 — module-scoped private names

**Owns:** `std/**`, `examples/**`, `bench/**`, `scripts/old-idioms.txt`, `scripts/old-idioms.mjs`, `docs/wp95-adoption.md`, `tests/run.js`, `tests/suite/**`, `tests/ct-*.js`, `tests/link/**`, `tests/wordings/**`, `tests/cases/**`, `tests/differential/goldens/**`, `tests/self/**`, `docs/reference/**`, `scalar.config.json`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`, `docs/site/break/**`, `demos/**`, `docs/guide/**`, `docs/security/**`, `docs/LANGUAGE.md`

**Model:** sonnet

- Rename only non-exported functions, and only where the bare name collides with no other binding in the module. Exported names and anything `runtime/nish.d.ts` or `docs/reference/` shows stay unchanged.
- IR symbols change, so `scripts/same-ir.mjs` reports `renamed-only` for most functions; any that change further follow the speed rule above. nish-cmp gains narrow `DECLARED` entries (program + file) whose `changelog:` text is the PR's subject, verbatim.
- Coordinate with WP57 S3b–d, which widens name sharing to classes and interfaces. This stage renames functions only.

## WP95 S7 — array methods

**Owns:** `src/**`, `std/**`, `examples/**`, `bench/**`, `scripts/old-idioms.txt`, `scripts/old-idioms.mjs`, `docs/wp95-adoption.md`, `tests/run.js`, `tests/suite/**`, `tests/ct-*.js`, `tests/link/**`, `tests/wordings/**`, `tests/cases/**`, `tests/differential/goldens/**`, `tests/self/**`, `docs/reference/**`, `scalar.config.json`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`, `docs/site/break/**`, `demos/**`, `docs/guide/**`, `docs/security/**`, `docs/LANGUAGE.md`

- First rewrite the `consecutive-loads` runs in the files S5 left out (the list at the end of S5), under S5's rules, and take their rows out of `scripts/old-idioms.txt`. A file another open pull request still edits waits, and S9 waits with it.
- Apply only the shapes S1 ruled identical or better. Each callee is its own instantiation, so a shape S1 did not measure is not rewritten.
- Hot loops a bench row reaches need that row's count to fall or stay put. Everything kept is listed in `docs/wp95-adoption.md` with its S1 verdict.

## WP95 S8 — Map, generics and function values in src/

**Owns:** `src/**`, `bench/**`, `scripts/arrowify.mjs`, `docs/wp95-adoption.md`, `docs/wp14-selfhost.md`, `docs/wp48-layout-survey.txt`, `THIRD_PARTY_NOTICES.md`, `tests/run.js`, `tests/suite/**`, `tests/cases/**`, `tests/differential/goldens/**`, `tests/self/**`, `tests/wordings/**`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`

The owner decided on 2026-11-28 that `src/` may use any modern construct, provided performance only improves. This stage takes the larger rewrites that the earlier per-idiom stages do not cover:

| Today in `src/` | Becomes | Size |
| --- | --- | --- |
| `StringMap` / `StringSet` ([`src/support/map.ts`](../../src/support/map.ts)) | global `Map` / `Set` | about 500 lines in 51 files (program.ts and compilation.ts 25 `new` each, parallel.ts 17, c-import.ts 17, interop-abi.ts 12) |
| hand-rolled list classes (`ConstraintList` at `src/checker/program.ts:755`, `ManifestList`, `NodeList`, ...) | generic classes or plain arrays | about 6 classes |
| int-code `switch` dispatch standing in for a function value | function references (WP51) | about 11 sites |

- **Measure the map first.** `src/support/map.ts` already uses WP32's layout, so the global `Map` may be no faster. A swap may also cost, through generic instantiation or a different hash. `s8-map-audit` adds a bench row that interns the compiler's real key mix (names, paths, symbols from compiling `src/compile.ts`) through both. A swap goes ahead only where `Map` raises no figure (instructions, .text bytes, peak heap, bytes allocated), and the `self-compile` row then confirms each module's PR.
- **One commit per module family** (the checker tables, emission, interop), each measured with `scripts/no-regress.mjs` before the next, so a rise is traced to its cause and that family is left as it was.
- The compiler's *output* may move (pre-1.0), but only toward better (at least one figure fell, none rose): a PR that moves it regenerates the goldens, adds nish-cmp `DECLARED` entries for each moved program, and shows those programs' rows fell or held.
- `scripts/bootstrap.sh --verify` and CI's `bootstrap` job must pass on every PR. They prove the seed compiles the new `src/` and that the fixed point holds.

## WP95 S10 — builtins replace hand-rolled helpers

**Owns:** `std/**`, `examples/**`, `bench/**`, `scripts/old-idioms.txt`, `scripts/old-idioms.mjs`, `docs/wp95-adoption.md`, `tests/run.js`, `tests/suite/**`, `tests/ct-*.js`, `tests/link/**`, `tests/wordings/**`, `tests/cases/**`, `tests/differential/goldens/**`, `tests/self/**`, `docs/reference/**`, `scalar.config.json`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`, `docs/site/break/**`, `demos/**`, `docs/guide/**`, `docs/security/**`, `docs/LANGUAGE.md`

Added by S0's feature table (`docs/wp95-adoption.md` → "S10"). The `hand-builtin` rule counts six `std/` helpers that a builtin shipped since 0.55 replaces: three 64-bit bit counts built from two `Math.clz32` halves (`Math.clz64`, `Math.ctz64`, 0.61, #2907) and three `% 10` digit writers (`putDecimalI32`, `putDecimalI64` in `nish/bytes`, 0.55, #2686).

- Apply only the shapes S1 ruled identical or better. A helper whose callers a bench row reaches needs that row's count to fall or hold.
- Keep each caller's failure answer: where the hand copy answers something other than the builtin's `-1` when the bytes do not fit, the call site maps it.
- An exported helper (`clz64` in `std/math.ts`) keeps its name and becomes a one-line call, so its callers and its reference page do not move.

## WP95 S9 — close-out

**Owns:** `scripts/old-idioms.mjs`, `scripts/old-idioms.txt`, `docs/wp95-adoption.md`, `docs/AI.md`, `docs/guide/**`, `scalar.config.json`, `tests/run.js`, `tests/suite/**`

Check `CHANGELOG.md` one last time for constructs released since S0, and add any that replace an old spelling as above before closing. Empty `scripts/old-idioms.txt`. Make the script refuse any baseline line, as `wrap-casts.mjs` does now. Give it a Markdown mode that reads the Nish code blocks of `docs/AI.md` and `docs/guide/**`, on in `npm run lint`. There is no exemption: a page that names an old spelling does it in prose. Update [`docs/AI.md`](../../docs/AI.md) and the `docs/guide/` pages whose examples spell an old idiom. Gather each stage's full `no-regress` table into `docs/wp95-adoption.md`, each measured against that stage's own merge-base.

## Acceptance criteria

1. Each stage PR's `scripts/no-regress.mjs` table, measured against that PR's own merge-base, shows no figure higher.
2. No commit of this package adds a `raises` entry to `bench/instructions.json`.
3. `npm run lint` fails on a planted site of every rule in `scripts/old-idioms.mjs`, planted in a folder that rule scans (`stem-prefix` scans `std/` only, `hand-builtin` skips `bench/`), and `kind-consts` lists at least one family.
4. `scripts/old-idioms.txt` is empty, and adding a line to it fails `npm run lint`.
5. `scripts/bootstrap.sh --verify` reaches the fixed point on `main`, and CI's `bootstrap` job is green.
6. All nine CI `test` shards pass with no more skips than before the run, and no exported `std/` name was removed or renamed.
7. No code block in `docs/AI.md` or `docs/guide/**` spells an old idiom, and `npm run lint` fails on a planted one.
8. `docs/wp95-adoption.md` holds a verdict for every shape, every kept site with the figure that rose, and each stage's full before-and-after table.

## Decisions

- **Approved:** by the owner on 2026-12-21 ([the approval](https://github.com/amritk/nish/issues/2476)); the parent issue is `ready`.
- **Each PR is measured against its own start** (owner, 2026-12-22, [#3731](https://github.com/amritk/nish/issues/3731)). A rise from an unrelated merge is out of scope, only `raises` entries this package adds count, and the closing table gathers the stages' results.
- **The enum stage fills the `kind-consts` list**, and `stem-prefix` and `hand-builtin` keep their folders (owner, 2026-12-22, [#3733](https://github.com/amritk/nish/issues/3733)).
- **The list is emptied, lint refuses new entries, and the docs are checked and rewritten too** (owner, 2026-12-22, [#3734](https://github.com/amritk/nish/issues/3734)).
- **A site that would get worse keeps its old form** and is recorded with its figure (owner, 2026-12-21). The kept-sites list is how the script tells it from a missed one.

## Out of scope

- Constructs still unbuilt when a stage starts. When this plan was written that was WP60, WP67, WP56, WP93, WP51 S3 and WP32 S8; any of them that has shipped by then is in scope, per Approach.
- `return -1` sentinels to `Result` (std 728, src 237). That is an API change with its own error-path tests, not a respelling.
- `.close()` to `using` on handle classes. The remaining sites are not `CPtr`-owning classes, so `using` refuses them.
- Wrap casts: [WP91](wp91-wrap-casts.plan.md) owns std/, src/ and examples/. The roughly 15 cast wraps in `bench/` that `wrap-casts.mjs` does not scan are left to a WP91 follow-up.
- Fixing codegen for a spelling that compiles worse. S1 files those as issues.
- Wall-clock benchmarking (`docs/BENCHMARKS.md`). The gate is instruction counts, `.text` bytes, `dhat` heap figures and IR identity, which any container can reproduce base against head.

## Tests

- `tests/run.js`: a check that `scripts/old-idioms.mjs --self-test` fails on a planted site per rule, mirroring the wrap-casts check WP91 S1 added; and a check that `scripts/same-ir.mjs` reports a planted change.
- `tests/cases/wp95_*_old.ts` / `_new.ts` pairs (S1), with `.ll` goldens and `.out`.
- Existing coverage each stage reruns: `node tests/run.js self`, `wasi`, `performance`, `link`, `std-panics`, `instructions`, plus the section of every std module touched.

## Verification

Per stage, before pushing:

```bash
npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
node scripts/old-idioms.mjs                      # the stage's rule at zero
node scripts/same-ir.mjs --base $(git merge-base origin/main HEAD)   # paste the summary in the PR
node bench/run.mjs --instructions                # no row rises; raises gains no entry
node scripts/no-regress.mjs --base $(git merge-base origin/main HEAD)   # exits 0; paste the table (speed, size, memory)
node tests/run.js <sections touched>             # plus wasi and performance for src/
node tests/self/goldens.js --update && git diff --stat tests/self/goldens
node tests/nish-cmp.js                           # DECLARED entries for any IR move (S6)
node scripts/gen-reference.mjs --check
```

CI's nine `test` shards are the full-suite gate. Read each shard's skip count.
