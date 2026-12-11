# Self-hosting: working in `src/`

`src/` is the compiler, written in the language it compiles. The plan of record
is [`docs/wp14-selfhost.md`](../docs/wp14-selfhost.md); this file is the map you
need before touching a line of it.

## The claim, and that it holds

```
IR(stage1, src/)  ==  IR(stage2, src/)      byte for byte
```

The seed is the last released `nish`. stage1 is `src/` built by the seed,
stage2 is `src/` built by stage1, stage3 is `src/` built by stage2 and must be
byte-identical to stage2. `npm test` and CI's `bootstrap` job hold all of that
on every run; in CI the `test` job delegates its copy to the `bootstrap` row
for its platform rather than proving it twice (`.claude/testing.md`).

`src/` is the only implementation of Nish. Until WP19 R6 a second one in
TypeScript, "stage0" (built by `tsc` into `dist/`; it lived in its own `src/`
while this compiler was in `self/`), seeded the chain
and was the oracle every phase was compared with, and the stronger equality
`IR(stage0, src/) == IR(stage1, src/)` held too. R6 deleted it;
[`docs/wp19-stage0-retirement.md`](../docs/wp19-stage0-retirement.md) is the
record of what that cost and of what replaced each of its oracles.

**The rolling freeze.** `src/` is compiled by the last release, so it may only
*use* in its own source what that release compiles. A construct is implemented
in `src/` and tested in the same change; `src/` may write it in its own
source from the next release on, when the seed has it. CI's `bootstrap` job
builds `src/` with the released seed on every pull request, which is what
fails a change that uses a construct too early.

## Milestones

| | Deliverable | State |
| --- | --- | --- |
| S1 | `src/syntax/lexer.ts` tokenises Nish-0 | **done** — `tests/lexer-oracle.js` |
| S2 | `src/syntax/parser.ts` builds the tree | **done** — `tests/parser-oracle.js` |
| S3 | the checker: types, scopes, side tables | **done** — proved against stage0 by `checked_oracle.js` until R6, by `tests/self/goldens/` since |
| S4 | the emitter: IR text | **done** — proved against stage0 by `ir_oracle.js` and `interop_oracle.js` until R6, by the `.ll` goldens and `tests/nish-cmp.js` since |
| S5 | `src/` compiles `src/` | **done** — `tests/self/bootstrap.js`: `IR(stage1) == IR(stage2)`, stage3 == stage2 |
| R1–R6 | stage0 retired | **done** — R6 deleted stage0's `src/`, the `typescript` runtime dependency, the six stage0 oracles, `--parity` and the stage1-only register. The gates, the order and the measurements are in [`docs/wp19-stage0-retirement.md`](../docs/wp19-stage0-retirement.md) §3 and §5 |

## Building it for use

`npm test` builds the compiler it tests into `build/nish-test`, and the
surviving oracles build theirs into temporary directories. To get one you can
keep:

```bash
bash scripts/fetch-seed.sh          # the last release, into build/seed/
npm run build                       # build/nish (stage2, speed)
scripts/bootstrap.sh --verify       # the same, plus the two equalities, with cmp
NISH_BOOTSTRAP=<released nish> scripts/bootstrap.sh --verify   # another seed
build/nish hello.ts --link hello    # -o, --link, --profile, its own directories
```

`--verify` asserts `IR(stage1) == IR(stage2)` and `stage3 == stage2`, and
reports `IR(seed) == IR(stage1)` as a note: with a released seed that
comparison asks whether codegen has changed since that release, so a codegen
improvement is expected to move it. What the seeded run enforces is the rolling
freeze, and it enforces it by stage1 building at all
(`docs/wp19-stage0-retirement.md` G3, and the header of `scripts/bootstrap.sh`).

`src/compile.ts` is the whole command line (`docs/wp14-selfhost.md` §7a). It
plans `-o <file.ll>`, `-o <dir>/` and `--link <exe>`, validates
`--profile speed|size|debug|wasi` before compiling anything, makes every
directory in the way of the IR, a sidecar or the binary with `mkdirSync`, and
runs `bash scripts/build.sh` through `spawnSync` for the link, found one level
up from the binary's own path (as invoked, then through a symbolic link), or in
the working directory only when the binary itself lies inside it
(`packageRootCandidates`; `docs/security/cli.md`, CLI-2). An install keeps
`bin/nish` beside `scripts/`, `runtime/` and `std/`. `-g` goes into the
`.ll` *and* on to that script. `--json`, `--emit-ast`, `--emit-checked`,
`--version`, `--target host` and the interop sidecars (`--emit-header`,
`--emit-dts`, `--emit-napi`, and the loader `--emit-dts` writes beside its
declarations) are all answered there. `--emit-ast` prints the flattened tree
`src/syntax/nodes.ts` defines, with byte offsets, through `src/syntax/ast-text.ts` — shared
with `src/dump/dump-ast.ts` so the flag and the parser oracle cannot drift — and is
pinned by `tests/cases/dump_ast.stdout`. A broken invariant exits **70** with
the report `src/base/ice.ts` prints, and `NISH_SIMULATE_ICE` is the hook the suite
drives that path with.

## The rules that are specific to this work

1. **A construct enters the language and `src/` in the same change**, with its
   `reject_*` case and its cookbook entry. Wanting it for the compiler's own
   source is not a reason to skip either, and the compiler's own source may not
   use it until the seed compiles it, one release later.
2. **`src/` is an Nish-0 program**: a function is a `const` bound to an
   arrow, with a concise body where there is one `return`, and a struct is a
   `class` or an `interface`. The `biome.json` plugin reads `src/`, so a new
   `function` declaration there is a lint warning rather than a convention
   somebody has to remember.
3. **A golden is regenerated from the compiler and then read.** With no second
   implementation to compare against, a golden that changes is the only place
   a changed lowering shows; `npm run test:update` writes what the compiler
   says, and a diff nobody read is a bug recorded as the specification.
4. **The runtime budget still holds.** Lower inline rather than growing
   `runtime.c`.
5. **Nish-0 does not grow quietly.** Adding a construct to the subset is an
   edit to `docs/wp14-selfhost.md`, and its commit says so, because the commit
   message is the changelog entry.

## Soundness rules that review keeps missing

Each of these reached a hole past review rounds that had read the rule and
found it sound.

**A rule that lets a value outlive its scope pins what it leaves out.** An
escape-analysis rule that lets a value travel with a container says which
element types it covers, and pins the excluded ones with a negative golden run
after `churn()`: #520's second review round reproduced a use-after-free through
`string[][]` that every reading review had missed. Narrowing such a rule
regenerates every golden the wider rule moved, not only the new cases — #520's
`perf_alloc_quiet.ll` kept the wider rule's release and turned CI red.

**A checker rule covers every way in, not only the one its tests write.**
Three shapes recur:
- A walk over what a function calls covers `new` too: a constructor is a call.
  #562 accepted a lock taken in a constructor reached by `new`. #566 accepted a
  constructor that sent on a channel, and native and Node printed different
  answers.
- A rule about a `using` binding covers every declarator of the statement.
  `using a = m.lock(), b = n.lock()` slipped past #562's no-second-lock rule
  and hung.
- A rule about what may reach an object also follows `this` out of its
  constructor. In #566, `h.l = this` handed the parent a way to send inside the
  scope's block.

Each shape gets its own negative case. When a review finds one of them, probe
its siblings in the same round.

## Nish-0, the subset `src/` is written in

No generics, closures (capturing arrow arguments are allowed: they
shipped in 0.29.0, which the seed is past), nested functions or function values (in `src/`, until the release after WP51); no `type` aliases,
`namespace`, `static` members, getters or setters; no `try`/`catch`; no
inheritance and no downcasts. **Arrow functions came off that list in WP22**:
a top-level `const` bound to an arrow is a *declaration*, not a value, and the
prohibition that matters — a function is never a value — is untouched by it.
**Numeric `enum` came on**: a closed family of kinds is an enum whose members
are compared with `===` / `!==` and switched on (`NodeKind` in `src/syntax/nodes.ts`);
bit flags stay `i32` module constants, as `docs/LANGUAGE.md` → "Enums" rules
for every program. What the rest forces:

- **One `Node` class** with a `kind: NodeKind` discriminant and the union of the
  fields any node needs (`src/syntax/nodes.ts`). No hierarchy, no downcast; the child
  layout per kind is the contract and is written beside each kind there.
- **One `TypeInfo`**: a type is an `i32` interned in a `TypeTable`
  (`src/checker/types.ts`), so type equality is an integer compare.
- **No `Map`**: `StringMap` / `StringSet` over parallel arrays with FNV-1a and
  linear probing (`src/base/map.ts`), in the layout WP32 chose for the global `Map`
  (`docs/wp32-map.md` §2): a `u32` bucket of eight fingerprint bits above an
  entry index plus one, and each entry's full hash stored beside its key, so a
  probe reads a key only on a fingerprint and hash match and growth never
  hashes a key again. Iteration is insertion order, which is what a
  golden-compared dump needs.
- **No `try`/`catch`**: error-value threading. `ctx.error(node, msg)` reports and
  returns; callers test a status or a `T_ERROR` sentinel. `panic(msg)` is for
  the internal invariants.
- **Side tables are arrays indexed by `Node.id`**, not `WeakMap`s
  (`src/checker/program.ts`). The parser hands out dense ids, so the size is known
  before the checker starts.
- **String building goes through `StringBuilder` + `join`**, never `s = s + t`
  in a loop: that is quadratic in time *and* arena, and measured 180 MB of peak
  RSS for 88 KB of IR.

## The modules

`src/` is one folder per compiler stage, with `compile.ts` (the CLI) at its
root. A module's basename is unique across the tree: the compiler names each
module's IR file by it (`-o dir/` writes `dir/<basename>.ll`).

The folders run in pipeline order, and a file imports only from its own
folder's stage or an earlier one: `base/`, then `syntax/`, then `checker/`
`features/` `modules/` (one stage, importing each other freely), `analysis/`,
`emit/`, `emit-ts/` `interop/`, and last `cli/` `tools/` `dump/` `break/` and
`compile.ts`. `scripts/stage-order.mjs` (in `npm run lint`) holds the ranks and
fails on an import from a later stage; the backward imports that predate it are
listed in `scripts/stage-order-allowed.txt`, which only shrinks. Code two stages
share goes to the earlier one, as the tree queries went to
`syntax/node-queries.ts` and `checker/tree-queries.ts`.

| `src/` | holds |
| --- | --- |
| `base/` | what every stage reads: `strings.ts` `map.ts` `paths.ts` (the standard library the compiler needs and Nish-0 does not have), `diagnostics.ts` `codes.ts` (the diagnostic sink and the hand-kept code registry), `branding.ts` (the language name every diagnostic reads — the one source file that spells it), `ice.ts` (the exit-70 report a broken invariant prints, which the language's `panic` (exit 1) is not), `options.ts` |
| `syntax/` | `tokens.ts` `lexer.ts` (the scanner), `nodes.ts` `parser.ts` `parents.ts` (the tree, and the parent links it does not carry itself), `script.ts`, `ast-text.ts` (the `--emit-ast` text), `node-queries.ts` (questions about the tree's shape alone: `unwrapParens`, `dottedName`, `isAssignmentOperator`, …) |
| `checker/` | `validator.ts` (Phase 0); `types.ts` `symbols.ts` (interned types, the scope chain and locals); `program.ts` `context.ts` (the side tables, and the checker's context); `checker.ts` `declarations.ts` `structs.ts` `annotations.ts` `constants.ts` `assignment.ts` (pass 1, pass 1b and the declaration-level rules); `generics.ts` `result.ts` (monomorphisation (WP18) and `Result<T, E>` (WP16)); `expressions.ts` `statements.ts` `members.ts` `arrays.ts` `builtins.ts` (pass 2, one module per construct family); `overloads.ts` `defaults.ts` `compat.ts` `loop-flow.ts` `hygiene.ts`; `tree-queries.ts` (questions about the tree that read the checked program's side tables, asked by every later stage: `builtinNameOf`, `builtinArgumentLetters`, `rangedStoreOf`, …) |
| `features/` | the checker's rules for one construct or `nish:` module each: `secret.ts` (`nish:secret`: where a `Secret` may not go, the wiped-or-returned walk, the `expose` rules over the facts), `simd.ts` (`nish:simd`: the rules for the six vector types' constructors, `splat…`, `load…`, `store`, `extract` and `replace`, and their lowering to `insertelement`, `shufflevector` and a vector `load` or `store`; the bounds check of a load or store is `emitVectorAccess` in `emit/emit-arrays.ts`), `inline-arrays.ts` (which array fields are stored inside their objects, decided once every body is checked: docs/LANGUAGE.md, "Fixed-length array fields are stored inline"), `region*.ts`, `parallel.ts`, `async-check.ts`, `fnrefs.ts`, … |
| `modules/` | `compilation.ts` (the whole-program driver); `packages.ts` `nish-modules.ts` `std-modules.ts` `manifest.ts` (module resolution: which package a module is in and the prefix its symbols carry, the `nish:` builtin modules, the `nish/` standard library, and the `nish` condition of a `package.json` (WP21)); `c-symbols.ts`, `host-module.ts`, `visibility.ts`, … |
| `analysis/` | the whole-program facts the emitter reads: `bounds.ts` (the WP15 §2 bounds-check proof, whose verdicts the emitter reads out of `nodeProvenIndex`), `escape.ts` `attributes.ts` (escape analysis and the whole-program attribute fixpoint), `tbaa.ts` (the type-based alias metadata on class field accesses (WP9)), `panics.ts`, `capabilities.ts`, `kernels.ts`, the contracts, … |
| `emit/` | `ir.ts` `runtime.ts` `target.ts` (the IR builder, the runtime ABI table, the target triples), `debug.ts` (the DWARF metadata `-g` emits), `emit.ts` `emit-ops.ts` `emit-control.ts` `emit-strings.ts` `emit-arrays.ts` `emit-classes.ts` `emit-builtins.ts` `emit-result.ts` … (the emitter), `emit-secret.ts` (the volatile body of `wipe`) |
| `interop/` | `interop-abi.ts` `interop-header.ts` `interop-dts.ts` `interop-wasm.ts` `interop-napi.ts`: the WP8 sidecars, one module per file |
| `emit-ts/` | `emit-ts.ts` `emit-ts-edits.ts` `emit-ts-numbers.ts` `emit-ts-strings.ts` `emit-ts-records.ts` `emit-ts-control.ts` … (`--emit-ts` (wp33 §3): where each module is written and what its imports name, the composer that turns the checked tree into edits over the source, and one hook module per row of the translation table), and `portability*.ts` |
| `cli/` | `cli-style.ts` (the `--help` text, for `compile.ts`; its colour policy and the agent check are `std/cli.ts`'s, imported by a relative path, so that module is under the rolling freeze too), `run-cache.ts` (`nish run`'s cache: where an entry lives, the key a hit is compared on, and the hash that names it), `build-cache.ts`, `watch.ts`, `fix.ts`, `upgrade.ts`, `files.ts` |
| `dump/` | `dump.ts` (the `--emit-checked` text, printed by both the driver and the dump entries), `dump-tokens.ts` `dump-ast.ts` `dump-checked.ts` (the dump entry points the oracles spawn) |
| `break/` | `nish break`: the director `break.ts` and its scenes `break-*.ts` |
| `tools/` | `c-import*.ts` (`nish c-import`) and `proto-*.ts` (the protobuf generator) |

Cyclic imports between family modules are fine and already used
(`checker/expressions.ts` ↔ `checker/members.ts`), because the dispatch entry point and its
handlers live on opposite sides of the cycle.

## Adding a builtin

A builtin is a function the checker knows by name, lowered by the emitter and
supplied by both runtimes. It touches more files than its size suggests, and
`tests/capabilities.js` and `tests/nish-cmp.js` fail the change that adds it,
before any program calls it, so take the list whole. The worked examples are `secureZero` (#417), one call to a new
`nish_wipe` in `runtime/runtime.c`, and the owner builtins `lstatOwnerModeSync`,
`geteuid` and `isExecutableSync` (#425), each one call to an RT-9 primitive
`runtime/runtime-host.c` already carried. #425 shows the whole list; #417
predates #423's capabilities audit, so its `CAP_NONE` row came later.

- **`src/checker/builtins.ts`**: the name in `isBuiltinFunction`, and its rule in
  `checkBuiltinFunctionNamed` (arity, argument types, a statement position
  where there is nothing to answer, a refusal on wasm32 where its runtime unit
  is empty).
- **`src/emit/runtime.ts`**: the `declare` of the runtime function it calls, in the
  runtime ABI table, with the effect and attributes the C keeps — an LLVM
  attribute the runtime does not honour is a finding (CG-8).
- **`src/emit/emit-builtins.ts`**: the lowering in `emitIdentifierBuiltinCall`, and
  the runtime functions it reaches in `identifierBuiltinCalleesNamed`, which
  the attribute fixpoint reads.
- **`src/checker/tree-queries.ts`**: only for a builtin that writes an argument's
  elements: its letters in `builtinArgumentLetters` (`secureZero` is `w`), so
  the attribute fixpoint (`src/analysis/attributes.ts`) and the region rules
  (`src/features/parallel.ts`) see the write.
- **`src/analysis/capabilities.ts`**: exactly one row in `builtinCapability`, a
  capability or a deliberate `CAP_NONE`. `tests/capabilities.js` audits the
  table against the checker's own lists and fails a builtin with no row, two
  rows, or a row for a name the checker no longer accepts — before any program
  calls it.
- **`runtime/nish.h`** and a runtime unit, when the builtin needs a new runtime
  function, inside that unit's `.text*` ceiling in `tests/runtime-budgets.js` (#417 raised
  `runtime.c`'s by the measured 21 bytes, with its reason beside the number).
- **`runtime/shim.mjs`** (the Node twin, answering what the C answers),
  **`runtime/nish.mjs`** (its `provide` line), and **`runtime/nish.d.ts`** (the
  ambient declaration `npm run check` reads).
- **`tests/nish-cmp.js`**: the released compiler refuses the new case and the
  new cookbook entry with `Unknown function`, so each gets its own `DECLARED`
  entry, one `program` (and one `file` where only one moves: a new runtime
  function adds a `declare` to `docs/cookbook/runtime-prelude.ll`, as #417's
  did), never an every-program declaration. Its
  `changelog` is the pull request's subject as the generator renders it. The
  rule: [`CLAUDE.md`](../CLAUDE.md#definition-of-done).
- The construct's usual set besides: a golden case with its `.ll` and `.out`,
  a `reject_*` case for each refusal, its `docs/LANGUAGE.md` rule, its
  `docs/IR_COOKBOOK.md` entry and `docs/cookbook/` program, and a line in
  `tests/differential/goldens/unfrozen.txt` for a case with no frozen rewrite.

`src/` may not call the builtin until the seed declares it (the rolling
freeze), which is why CLI-7 and CLI-9 waited a release after #425 (fixed by #486).

## Changing the runtime

Five pairings CI checks and a local run on one machine does not:

- **A new runtime unit is paired in `scripts/build.sh` and `src/cli/run-cache.ts`
  in one commit**: `build.sh`'s `halves` and `run-cache.ts`'s `runtimeUnits()`
  together. In `halves` alone, the cache entry lacks the unit's object, so
  `build.sh --runtime-from` exits 2 on every cached `nish --link` and
  `nish run`. In `runtimeUnits()` alone, moving the objects into the entry
  fails, the entry never gets its key, and the runtime cache is silently off.
  #594 added `runtime/runtime-aes.c` and left the pairing to #598.
- **A declaration added to `src/emit/runtime.ts` moves `docs/IR_COOKBOOK.md`'s
  runtime prelude.** The `<!-- cookbook:begin runtime-prelude -->` block is the
  generated `--runtime-decls` output: regenerate it with
  `docs/cookbook/regen.sh` in the same change, or CI's `regen.sh --check`
  fails. #598's five `nish_aes_*` declarations moved it.
- **A lowering skipped for wasm32 also covers the freestanding
  `--profile wasm` route.** `scripts/build.sh --profile wasm` links IR that was
  compiled for the host, so a wasm32 guard in the compiler never sees it. On
  #598's first head, such a link of AES IR referenced `nish_aes_*` without
  `runtime-aes.c`. A lowering that is not skipped there needs its unit in
  that link: `build.sh`'s `wasm)` arm adds `runtime-aes.c` and
  `runtime-bytes.c` to IR that names their symbols, and the `simd` section
  links both IR kinds that way.
- **A positive check gated on `/proc/cpuinfo` has a CI step that greps its
  PASS line.** A runner that masks the instructions takes the check's other arm
  and stays green, so the line that says the path ran is required in
  `.github/workflows/ci.yml`, where the instructions are known to exist. #598's
  "calls all four kernels" check was gated that way and required nowhere until
  review.
- **A new libc call in `runtime/*.c` is reserved in `src/modules/c-symbols.ts`.** A
  program function that takes a C library name as its symbol is refused
  (NL3037), and the list it is refused from is held to what the toolchain
  reaches: `node tests/run.js c-symbols` reads `llvm-nm` over the runtime's
  objects (natively, with `-DNISH_THREADS` and for wasm32-wasi) and fails on a
  name they leave undefined that the list does not reserve. Add the name to
  `isCLibrarySymbol` in the same change, and run the section after any change
  to `runtime/`. Read its skip line: the wasm32-wasi leg is skipped without
  `WASI_SYSROOT` and the whole section without clang and `llvm-nm`. A call made
  only on Darwin or the BSDs is listed by hand, since no Linux run sees it.

## How `src/` is tested

Before pushing a `src/` change, run locally the sections it touches,
`node tests/run.js wasi` (with `WASI_SYSROOT=/usr`; read its skip line) and
`node tests/run.js performance`, and regenerate the goldens; the whole suite
is CI's `test` shards ([`CLAUDE.md`](../CLAUDE.md#definition-of-done)).

A new index in `src/` the prover cannot discharge is an NL9007 warning, and the
`src/` ratchet in `node tests/run.js performance` fails on it. Prove it away
with a guard; never raise `tests/perf-baseline.json`, which only moves down
(`testing.md` → ["The performance gate"](testing.md#the-performance-gate)).

Every tool below builds its compiler from `src/` with the seed
(`tests/self/seed.js`: `--seed`, then `NISH_BOOTSTRAP`, then `build/nish`, then
the fetched release in `build/seed/`), and all of them are wired into `tests/run.js`, skipped without
clang.

| Tool | Compares |
| --- | --- |
| the golden cases | every `tests/cases/` and `tests/link/` program against its `.ll`, `.out`, `.err` and `.stdout` — the specification of every lowering and every refusal |
| `tests/nish-cmp.js` | the last **released** compiler against the one HEAD builds, byte for byte over the corpus: every module's IR and the four WP8 sidecars. A difference fails unless `DECLARED` names it and `CHANGELOG.md` carries the words — the successor to `ir_oracle.js` and `interop_oracle.js` |
| `tests/self/goldens.js` | stage1 against `tests/self/goldens/`: the `--emit-checked` dump of the corpus and of `src/`, and the stdout of the types, diagnostics and symbols drivers — the successor to the four stage0 oracles that compared those (WP19 G2.4) |
| `tests/lexer-oracle.js` | `src/syntax/lexer.ts` against the `typescript` scanner, token for token |
| `tests/parser-oracle.js` | `src/syntax/parser.ts` against the `typescript` parser, node for node and span for span |
| `tests/self/support-oracle.js` | `strings.ts` / `map.ts` / `paths.ts` against `node:path`, `JSON.stringify`, `Buffer` and `Map`, and the escapes stage0 used to answer, frozen in `tests/self/goldens/` |
| `tests/self/reject-oracle.js` | every `reject_*` case and every `tests/link/` negative, against its own expected fragments. The comparison is driven over fabricated inputs by a `selfCheck` on every run |
| `tests/diagnostic-coverage.js` | the compiler against `tests/wordings/`, one program per diagnostic code, and against **the registry**: a code in `src/base/codes.ts` that no program provokes and no line of `tests/wordings/unreachable.txt` explains fails the run (WP19 G2.4, "The wording gap") |
| `tests/self/bootstrap.js` | the stages: `IR(stage1) == IR(stage2)`, and stage3 byte-identical to stage2 |
| `tests/differential/` | every whole program natively against its **frozen** JavaScript rewrite under Node, and `fuzz.js --stage1` over random programs the WP13 generator invents |

The corpus is `tests/cases/`, `examples/`, `src/`, `docs/cookbook/`, `bench/`,
`tests/parser/`, `tests/differential/corpus/` and `tests/link/`, plus the
`main.ts` of any directory inside one of those — the multi-module shape, which
is `examples/multi/` and the three `modules_*` / `const_modules` programs of
the differential corpus. `tests/self/corpus.js` enumerates it and answers what
flags each program is compiled with. **When this list changes, re-derive the
numbers that quote it rather than editing the list alone**: until 2026-09-22 it
claimed `tests/differential/corpus/` and the directory programs for weeks
before any tool read them (wp19 §A9).

The fuzzer's `--stage1` mode has no corpus at all: it generates its programs
from a seed, so the only thing that reproduces a failure is the seed it prints
(`--stage1 --seed <s> --count 1`) and the program it saves under
`build/test/differential/`.

A skip in a tool's summary is a fact about what was not compared, not a file
that is allowed to disagree, and a skip prints only under `--verbose`: a new
corpus file whose `.args` names a flag a tool does not know is dropped from
the comparison in silence — the WP15 `--wrapping` cases once took a tool from
one skip to seven without failing anything. Run the tools with `--verbose` and read the reasons before believing
a count.

### The mutation checks

Some checks in `tests/run.js` prove a gate can fail by feeding it a copy of
`src/` with one line changed: `codes: --check rejects …` edits
`src/base/codes.ts` for `scripts/gen-diagnostic-codes.mjs --check`, and
`capabilities: the audit check refuses …` edits `src/checker/builtins.ts` and
`src/analysis/capabilities.ts` for `tests/capabilities.js --src`. Each finds its line
by exact text with `String.replace` — `'  if (name === "getenv") {'`,
`'    name === "getenv" ||\n'`, `'"NL2186",'` — which replaces the first match
and nothing else. **When an edit touches a line one of them targets, keep that
line byte-identical and add the change beside it.** Folded into the line, the
text no longer matches and the check fails with "the mutation did not apply";
moved, it can match somewhere else first, and the mutation then tests a line
the gate was never about. #425 met this against #423's capabilities audit:
`geteuid` is `CAP_ENV` like `getenv`, and it went in as its own
`if (name === "geteuid")` below the untouched `if (name === "getenv") {`
rather than into that condition. Before editing `src/base/codes.ts`,
`src/checker/builtins.ts` or `src/analysis/capabilities.ts`, grep `tests/run.js` for the text.

### Running one

```bash
npm run build                          # build/nish, from the seed
node tests/lexer-oracle.js
node tests/parser-oracle.js  --verbose
node tests/self/goldens.js checked --verbose
node tests/nish-cmp.js                 # the seed against HEAD; NISH_BOOTSTRAP names the seed
node tests/differential/fuzz.js --stage1 --count 300
node tests/run.js self                 # all of them, as the suite runs them
```

Each program is independent of every other, so the corpus-wide tools compare
`--jobs` at a time, one job per core and capped at eight (`tests/pool.js`).
Results are walked in corpus order whatever order they finish in, so the
summary and the named failures are the same at any width: **`--jobs 1` is the
sequential runner, and is the first thing to reach for when a parallel run says
something surprising.**

### The goldens

```bash
node tests/self/goldens.js                  # verify all of them, ~2.5 min
node tests/self/goldens.js checked --verbose
npm run test:update                         # regenerate, with the .ll goldens
node tests/self/goldens.js --update         # regenerate these alone
npm run sync-main                           # merge origin/main, regenerate, stage
```

They were written by stage1 while stage0 still agreed with it byte for byte,
which is what made them the agreed behaviour rather than one compiler's
opinion. Regenerating one now records what the compiler says today, so read the
diff before committing it. **One store is frozen rather than regenerated**:
`tests/differential/goldens/rewrites.txt`, the WP13 oracle's JavaScript, whose
reference was stage0's *checker* — the rewrite needs the static type of every
expression and `src/` has no rewriter — so it cannot be rewritten at all, only
checked for freshness (`node tests/differential/goldens.js --fresh`, and wp19
§6 item 6 for what the freeze does not save). A corpus program with no frozen
rewrite is named in a register rather than silently skipped. The checked dump
is stored one file per module under `checked/`, each module once however many
programs load it (the generator fails if two programs dump one module
differently), and each body's positions counted from its first, so that two
pull requests collide only when they change the same module.

**`checked/` is regenerated, never edited or merged by hand.** It is stage1's
`--emit-checked` dump of the corpus and of `src/`, so any change to `src/`, to
`std/` or to a positive `tests/cases/*.ts` moves the files of the modules it
touches, and a plan stage that changes `src/` or `std/` owns them (#532
regenerated them outside its declared files). `npm run sync-main` fetches,
merges `origin/main`, drops every conflicted golden under
`tests/self/goldens/`, runs both `--update`s and stages what they wrote; it
stops on any other conflict, the frozen `tests/differential/goldens/` store's
included, for `-- --continue` once it is resolved, and never commits, so read
the staged diff before `git commit --no-edit`. When another `src/` or `std/`
pull request lands first, sync even if git reports no conflict, and merge only
once CI is green on that head: the goldens and the `.ll` the two changes share
move without a textual conflict (#549 after #547). Where the merge queue is on
for `main`, CI's `merge_group` run catches that pair by testing each pull
request on top of the ones queued ahead of it. A new positive `tests/cases/*`
is registered with `node tests/differential/goldens.js --update` in the same
commit, or `differential: the frozen rewrites` fails (#548).

## Habits that have paid off

- **Write the oracle before the phase.** Four bugs across S1 and S2 were found
  in minutes, all in the same direction: the front end having opinions the
  scanner does not.
- **Lex and parse what is written; refuse in the phase that owns the rule.**
  A construct the language forbids is parsed into a node, and Phase 0 (an
  NL1xxx code) or the checker (an NL2xxx code) refuses it with its rule's
  message and exactly one diagnostic — never the parser, whose only sentence
  is the token it expected. WP33 R1 fixed the shape, and every construct that
  comes off `tests/self/parser-refusals.txt` follows it; the full statement is
  beside the flags in `src/syntax/nodes.ts`:
  - it **resembles a node that exists** → that node with a flag: `var` is an
    `NodeKind.Var` with `FLAG_VAR`, `for...in` and `for await` a `NodeKind.ForOf` with
    `FLAG_FOR_IN` / `FLAG_AWAIT`, a top-level `let` a `NodeKind.ModuleConst`
    without `FLAG_CONST`, `x?: T` and `static` a field or method with a flag,
    `a?.b` a `NodeKind.Member` (or `NodeKind.Index`, `NodeKind.Call`) with `FLAG_OPTIONAL`,
    `async` and `function*` a function, method or arrow with `FLAG_ASYNC` /
    `FLAG_GENERATOR`, a default type argument the type parameter with
    `FLAG_DEFAULT`, a default, optional or rest parameter the parameter with
    `FLAG_DEFAULT`, `FLAG_OPTIONAL` or `FLAG_REST` (since
    default and rest parameters landed, the checker accepts the first and
    third and refuses only `FLAG_OPTIONAL`), `get x()` / `set x(v)`
    a method with `FLAG_ACCESSOR`, `abstract` the class or member with
    `FLAG_ABSTRACT`, `declare class`, `declare interface` and `declare enum`
    theirs with `FLAG_FOREIGN`, a parameter property the parameter with
    `FLAG_PROPERTY`, a computed name `[k]` — in an object literal, a class or
    an interface — the property, field or method with `FLAG_COMPUTED` and the
    key's expression where its name would be (a `NodeKind.Property`'s second child,
    as a string key is), `export default function f`, `class C` and
    `interface I` theirs with `FLAG_DEFAULT`, and `import type` (or `type`
    in front of one name), `import defer`, attributes after the specifier, a
    specifier that is not a string literal and `export import` the
    `NodeKind.Import` (or `NodeKind.ImportSpec`) with `FLAG_TYPE_ONLY`, `FLAG_DEFER`,
    `FLAG_ATTRIBUTES`, `FLAG_COMPUTED` and `FLAG_EXPORTED`. An operator is
    the operator node whose text it is: `==`,
    `in`, `**` and the comma a `NodeKind.Binary`, `typeof`, `void`, `delete`,
    `await` and `yield` a `NodeKind.Unary`;
  - it **resembles nothing** → a kind of its own with its child layout written
    beside it: `NodeKind.Try`, `NodeKind.With`, `NodeKind.Labeled`, `NodeKind.Regex`, `NodeKind.As` (with
    `FLAG_ANGLE` / `FLAG_SATISFIES` for `<T>x` and `satisfies`), `NodeKind.Spread`,
    `NodeKind.Decorator` (around what it decorates), `NodeKind.Namespace` (`namespace`,
    `module` and `declare global`, its body passed over unread) and
    `NodeKind.TypeOperator` (`keyof T`), `NodeKind.BindingPattern` (a destructuring
    pattern where a name is bound, passed over unread),
    `NodeKind.IndexSignature` (`[k: string]: T`, in a class or an interface),
    `NodeKind.ExportAssignment` (`export default <value>`, `export =`),
    `NodeKind.ExportDeclaration` (`export { a }`, `export * from`),
    `NodeKind.ImportEquals` (`import x = require("./m")`) and
    `NodeKind.NamespaceExport` (`export as namespace X`);
  - it **differs in what one child is** → the same node with that child, when
    the child's kind is the tell: `for (x of a)` is a `NodeKind.ForOf` whose head
    is an expression, a top-level statement is the statement itself in the
    `NodeKind.SourceFile`, a hole is a `NodeKind.Empty` element of a `NodeKind.Array`, and
    `new a.B()` a `NodeKind.New` whose callee is the member access, `import.meta`
    a `NodeKind.Member` whose receiver is the IDENT `import`, as `import(...)` is
    a `NodeKind.Call` whose callee is, type
    parameters on an alias a third child of the `NodeKind.TypeAlias`, there only
    when written, a missing name, return type or body an EMPTY child of the
    `NodeKind.FunctionDecl` or `NodeKind.Method`, a method signature a `NodeKind.Method` among an
    interface's fields, a top-level `let` bound to an arrow the module
    constant whose initialiser is the `NodeKind.Arrow`, the names after the
    first in `const f = (): i32 => 1, g = 2` a sixth child of the
    `NodeKind.FunctionDecl`, an anonymous class (`export default class { }` with
    `FLAG_DEFAULT`, or a class expression, a `NodeKind.Class` where an operand
    stands) an EMPTY name, a method or constructor without a body an EMPTY
    body, a constructor's return type a third child of the `NodeKind.Constructor`,
    a member named `"a b"` or `0` the `NodeKind.String` or `NodeKind.Number` where its
    name would be, `static { }` the `NodeKind.Block` among a class's members, an
    interface's call signature a `NodeKind.Method` with an EMPTY name (a construct
    signature with `FLAG_CONSTRUCT`), `interface I extends A` a fourth child
    of the `NodeKind.Interface`, a key written as a string or a number a second
    child of the `NodeKind.Property`, a method in an object literal the
    `NodeKind.Method` that is the property's value, object spread `{ ...a }` the
    `NodeKind.Spread` an array's `...a` is, among the `NodeKind.Object`'s properties, a
    namespace import an
    `NodeKind.Import` whose bindings child is the IDENT after `* as`, a side-effect
    import one whose bindings child is EMPTY, a default import a second
    child, a module export name written as a string the `NodeKind.String` where
    the specifier's IDENT would be, and a function or an import declared
    where a statement stands the `NodeKind.FunctionDecl`, `NodeKind.Import` or
    `NodeKind.ImportEquals` it would be at the top level.

  The refusal runs before anything else reads the node, so no later rule has
  to know the shape exists. An NL2xxx rule that needs no type is a sweep over
  the module in pass 1, never a rule in the body check: a template's body is
  checked only when something instantiates it, so a rule stated there lets an
  uninstantiated one compile (`tests/cases/reject_for_await_template`,
  `reject_type_keyof_template`). The
  sweep (`refuseUnsupportedForms`) runs on each declaration before it is
  collected, so a declaration that holds a refused form reports that alone,
  and it reads a declaration's type parameters first, constraints included,
  where the source has them, though the tree keeps them last; resolving a
  constraint stays quiet about a `keyof` the sweep refused
  (`tests/cases/reject_type_keyof_constraint`). A rule about a node's shape
  is asked where its form is written — a missing return type after the
  parameters, a default after the parameter's type, a declarator's pattern
  before its initialiser — so that the first form in the source is the one
  reported (`tests/cases/reject_fn_sweep_together`), and a method's missing
  return type is the sweep's rather than the collector's, because a generic
  class's members are collected only once instantiated
  (`reject_method_return_template`).
  `src/syntax/ast-text.ts` prints every flag so that `--emit-ast` and
  `tests/parser-oracle.js` compare it. A word the lexer treats as an
  identifier (`var`, `try`, `with`, `in`, `await`, `typeof`, `as`, …) is
  matched by text where it opens the construct, as `of` and `using` are, so
  the lexer and its oracle stay as they are — and only where the word could
  not be a name. **Every program the last release compiles must still
  compile, to the same bytes**, and a variable called `typeof` is one: a
  prefix word is an operator only before an operand on its line
  (`Parser.operandAhead`), an infix one only after an operand, a declaration
  word only where TypeScript reads it as one — `async` before `function`, an
  arrow's parameters or a member's name on its line, `namespace` and `module`
  before a name or a string on theirs, `keyof` before a type on its line,
  `abstract`, `declare` and the accessibility words before what they modify
  on theirs, `static` before `{` on any, and `type` and `defer` after
  `import` and in an import's braces exactly where TypeScript's
  `parseImportDeclarationOrImportEqualsDeclaration` and
  `parseImportOrExportSpecifier` read the modifier (`asyncArrowAhead`,
  `namespaceAhead`, `keyofAhead`, `declaredTypeAhead`,
  `parameterModifierAhead`, `typeModifierAhead`, `deferModifierAhead`,
  `Parser.parseSpecifier`) — and `tests/parser/names*.ts` pin the name
  readings. Where an import binds a new name, a word TypeScript reserves and
  the lexer reads as an identifier (`with`, `var`, `in`, …) is the syntax
  error it is in TypeScript (`bindingNameAhead`). Check a new word against the
  seed in every position a name can stand, line breaks included, before it
  goes in. A regex is the one token the lexer cannot decide alone: the parser
  asks it again where an operand is due (`Lexer.scanRegex`). When a case comes off, it leaves both
  parser-refusal registers (and its code's line in
  `tests/wordings/unreachable.txt`, if it has one) in the same change, with
  its `.err` re-pinned to the rule.
- **A parse path stops at its first failed `expect`.** `expect` reports and
  returns `false`; a caller that ignores the `false` and parses on is a
  cascade, the second and third diagnostics describing the first one's
  wreckage. A malformed form costs no more diagnostics than it did before the
  path existed, and usually one. Check a new path by truncating the form at
  every token, followed by a real declaration, against the last release
  (`reject_import_malformed`, `reject_import_equals_malformed`; #337 found two
  such cascades in review).
- **A disagreement is triaged before the next phase starts.** Three stage0 bugs
  came out of S3 that way and three more out of S4 — all wrong *attributes*
  rather than wrong instructions, which is the class of bug a golden `.ll` is
  worst at catching — and every one shipped with a case in `tests/`.
- **A skip in an oracle is a to-do list.** S2's "needs ParenthesizedType" skip
  sat there for three milestones and named exactly the grammar S5 turned out
  to need.
