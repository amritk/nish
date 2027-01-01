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
byte-identical to stage2. The self-hosting section of `npm test` holds all of
that, and a change to `src/` selects it. CI's `bootstrap` job holds it on the
Release PR, on every platform with a seed, and on a pull request only for the
files it exists for; while it runs, the `test` job delegates its copy to that
row rather than proving it twice (`.claude/testing.md`).

`src/` is the only implementation of Nish.

**The rolling freeze.** `src/` is compiled by the last release, so it may only
*use* in its own source what that release compiles. A construct is implemented
in `src/` and tested in the same change; `src/` may write it in its own
source from the next release on, when the seed has it. CI's `test` job builds
`src/` with the released seed for every change to it, which is what fails a
change that uses a construct too early.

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
with `src/dump/ast.ts` so the flag and the parser oracle cannot drift — and is
pinned by `tests/cases/dump_ast.stdout`. A broken invariant exits **70** with
the report `src/support/ice.ts` prints, and `NISH_SIMULATE_ICE` is the hook the suite
drives that path with.

## The rules that are specific to this work

1. **A construct enters the language and `src/` in the same change**, with its
   `reject_*` case and its cookbook entry. Wanting it for the compiler's own
   source is not a reason to skip either, and the compiler's own source may not
   use it until the seed compiles it, one release later.
2. **`src/` is an Nish-0 program** (every construct the seed compiles, held
   to the self-compile row; below): a function is a `const` bound to an
   arrow, with a concise body where there is one `return`, and a struct is a
   `class` or an `interface`. The `biome.json` plugin reads `src/`, so a new
   `function` declaration there is a lint error.
3. **A golden is regenerated from the compiler and then read.** With no second
   implementation to compare against, a golden that changes is the only place
   a changed lowering shows, and a diff nobody read is a bug recorded as the
   specification. A `.ll` is written only when it is missing: to regenerate one
   that changed, delete it and run `UPDATE_GOLDENS=1 node tests/run.js <case>`.
   `npm run test:update`, the whole suite in that mode, also rewrites
   `tests/self/goldens/`, `tests/self/dump-ast.golden`, the `tests/emit-ts`
   goldens and the `.err` pins `tests/diagnostic-coverage.js` holds, so read
   those diffs too.
4. **The runtime budget still holds.** Lower inline rather than growing
   `runtime.c`.
5. **Nish-0 does not grow quietly.** The first use of a construct in `src/`
   is an edit to `docs/wp14-selfhost.md` §2's table, and its commit says so,
   because the commit message is the changelog entry.

## Soundness rules that review keeps missing

Each of these reached a hole past review rounds that had read the rule and
found it sound.

**A rule that lets a value outlive its scope pins what it leaves out.** An
escape-analysis rule that lets a value travel with a container says which
element types it covers, and pins the excluded ones with a negative golden run
after `churn()`: a container of containers (`string[][]`) can hide a
use-after-free that reading the rule does not show. Narrowing such a rule
regenerates every golden the wider rule moved, not only the new cases.

**A checker rule covers every way in, not only the one its tests write.**
Three shapes recur:
- A walk over what a function calls covers `new` too: a constructor is a call,
  and it can take a lock or send on a channel.
- A rule about a `using` binding covers every declarator of the statement:
  `using a = m.lock(), b = n.lock()` takes a second lock, and hangs if the rule
  reads only the first.
- A rule about what may reach an object also follows `this` out of its
  constructor: `h.l = this` hands the parent a way to send inside the scope's
  block.

Each shape gets its own negative case. When a review finds one of them, probe
its siblings in the same round.

**An untyped emit-ts walk knows nothing.** In `src/emit-ts/*.ts`, read
types only through `walk.typeAt`, and treat a null binding table
(`nodeCallees`, `nodeLocals`, ...) under `walk.untyped` as unknown:
call `walk.missType()`, never take the "not bound" branch.

## Nish-0, the subset `src/` is written in

**Nish-0 is every construct the seed compiles** (the rolling freeze, rule 1).
Since WP95 it is no longer a fixed list. The gate is the instructions check:
**a rewrite of `src/` may not raise the `self-compile` row** in
`bench/instructions.json`. That row counts the instructions build/nish spends
compiling `src/`. Check it with `node bench/run.mjs --instructions --check`,
and read the result against the same run at base in a cloud session.

A rewrite that moves the compiler's output must also do three things:
- the rows it moves fall or hold;
- `node tests/self/goldens.js --update` regenerates the goldens, and someone
  reads them;
- each corpus program whose IR moves gets a `DECLARED` entry, in a file of its
  own under `tests/nish-cmp/`.

`node scripts/same-ir.mjs --base <ref>` names the functions it changed.
`docs/wp14-selfhost.md` §2 lists what `src/` already uses. The history of the
fixed subset is in its §2.4. What stays by design:

- **One `Node` class** with a `kind: NodeKind` discriminant and the union of the
  fields any node needs (`src/syntax/nodes.ts`). The child layout per kind is
  the contract and is written beside each kind there. `Node.id` is dense, so
  side tables are arrays.
- **One `TypeInfo`**: a type is an `i32` interned in a `TypeTable`
  (`src/checker/types.ts`), so type equality is an integer compare.
- **`StringMap` / `StringSet`** (`src/support/map.ts`): parallel arrays with
  FNV-1a and linear probing, in the layout WP32 chose for the global `Map`
  (`docs/wp32-map.md` §2).
  - A `u32` bucket holds eight fingerprint bits above an entry index plus one.
  - Each entry's full hash is stored beside its key, so a probe reads a key
    only on a fingerprint and hash match, and growth never hashes a key again.
  - Iteration is insertion order, which is what a golden-compared dump needs.

  `src/` constructs no `Map` yet. A move from these to `Map` is a WP95
  rewrite, held to the self-compile row.
- **Error-value threading, not exceptions**: `ctx.error(node, msg)` reports
  and returns; callers test a status or a `T_ERROR` sentinel. `panic(msg)` is
  for the internal invariants.
- **Side tables are arrays indexed by `Node.id`**, not `WeakMap`s
  (`src/checker/program.ts`).
- **String building goes through `StringBuilder` + `join`**, never `s = s + t`
  in a loop: that is quadratic in time *and* arena, and measured 180 MB of peak
  RSS for 88 KB of IR.
- **Bit flags stay `i32` module constants**; a closed family of kinds is a
  numeric `enum` (`docs/LANGUAGE.md` → "Enums").

## The modules

`src/` is grouped by domain: one folder per pipeline phase, and one folder
under `features/` per language feature that reaches across phases. The entry
point `compile.ts` stays at the top: every build of the compiler names it. The
map a reader of `src/` starts from is [`src/README.md`](../src/README.md): the
pipeline, one line per folder and where new code goes. This table is the detail.

| `src/` | holds |
| --- | --- |
| `compile.ts` | the CLI: flags, output planning, exit codes, `nish run` |
| `driver/` | the whole-program driver (`compilation.ts`), the options, the `--help` text (`cli-style.ts`; its colour policy and the agent check are `std/cli.ts`'s, imported by a relative path, so that module is under the rolling freeze too), the one file that spells the language's name (`branding.ts`), `nish upgrade`, `nish run`'s cache (`run-cache.ts`: where an entry lives, the key a hit is compared on, the hash that names it), the module cache, `--watch`, and module resolution (`packages.ts`, `manifest.ts`: which package a module is in, the prefix its symbols carry, the `nish` condition of a `package.json`, WP21) |
| `support/` | the library code the compiler keeps for itself (`strings.ts` `map.ts` `paths.ts`), and the exit-70 report a broken invariant prints (`ice.ts`), which the language's `panic` (exit 1) is not |
| `syntax/` | the scanner (`tokens.ts` `lexer.ts`), the tree (`nodes.ts` `parser.ts`), the parent links it does not carry itself (`parents.ts`), and the `--emit-ast` text (`ast-text.ts`) |
| `diagnostics/` | the diagnostic sink, the hand-kept code registry (`codes.ts`), and `nish --fix` (`fix.ts`) |
| `checker/` | Phase 0 (`validator.ts`); interned types and the scope chain (`types.ts` `symbols.ts`); the side tables and the context (`program.ts` `context.ts`); pass 1, pass 1b and the declaration-level rules (`checker.ts` `declarations.ts` `structs.ts` `annotations.ts` `constants.ts` `assignment.ts`); pass 2, one module per construct family (`expressions.ts` `statements.ts` `members.ts` `arrays.ts` `builtins.ts`); monomorphisation (`generics.ts`, WP18) and `Result<T, E>` (`result.ts`, WP16); the `nish:` builtin modules and the `nish/` standard library (`nish-modules.ts` `std-modules.ts`) |
| `analysis/` | the WP15 §2 bounds-check proof (`bounds.ts`, whose verdicts the emitter reads out of `nodeProvenIndex`) and its call-site ranges (`ranges.ts`); escape analysis and the whole-program attribute fixpoint (`escape.ts` `attributes.ts`); the panic sites (`panics.ts`); which array fields are stored inside their objects (`inline-arrays.ts`, decided once every body is checked) |
| `contracts/` | the caller, window and fault contracts (#2296), the compile-time run of a fault function, and the call that breaks one (WP96) |
| `capabilities/` | the capabilities a program can reach and the audit that gives every builtin one (WP35), the lockfile (WP40), the `--emit-capabilities` report, and the C symbols a function of the program may not take as its own (#618) |
| `codegen/` | the IR builder (`ir.ts`), the runtime ABI table (`runtime.ts`), the target triples, the DWARF metadata `-g` emits (`debug.ts`), the type-based alias metadata (`tbaa.ts`, WP9), and the emitter: `emit.ts` and one module per construct family (`util` `ops` `control` `strings` `arrays` `classes` `builtins` `result`) |
| `features/<name>/` | one language feature across the phases it touches, a `check.ts` beside an `emit.ts` where it has both: `accumulate`, `async`, `collections`, `compat`, `failure`, `fnrefs`, `handles`, `json`, `module-storage`, `parallel`, `region`, `secret` (where a `Secret` may not go, the wiped-or-returned walk, the volatile body of `wipe`), `shm-window`, `simd` (the six vector types' rules and their lowering; the bounds check of a load or store is `emitVectorAccess` in `codegen/arrays.ts`), `temporal` |
| `emit-ts/` | `--emit-ts` (wp33 §3): where each module is written and what its imports name (`emit-ts.ts`), the composer that turns the checked tree into edits over the source (`edits.ts`), and one hook module per row of the translation table |
| `portability/` | the WP33 portability pass: the sites where a program and its TypeScript reading both run and answer differently, with its number, record and string rows |
| `interop/` | the WP8 sidecars, one module per file: `abi.ts` `header.ts` `dts.ts` `wasm.ts` `napi.ts` |
| `tools/` | the bundled generators: `c-import/`, `proto/`, `schema/` |
| `dump/` | the `--emit-checked` text (`dump.ts`), printed by both the driver and the dump entries, and the dump entry points the oracles spawn (`tokens.ts` `ast.ts` `checked.ts`) |
| `break/` | `nish break`, undocumented on purpose: the director is `break.ts`, its scenes the other modules |

Two modules that share a basename in one program (the `emit.ts` files, the
`strings.ts` files) get their `.ll` named by their path below the entry's
directory, `codegen_strings.ll`, rather than by the basename alone
(`Compilation.outputStems`).

Cyclic imports between family modules are fine and already used
(`checker/expressions.ts` ↔ `checker/members.ts`), because the dispatch entry point and its
handlers live on opposite sides of the cycle.

## Adding a builtin

A builtin is a function the checker knows by name, lowered by the emitter and
supplied by both runtimes. It touches more files than its size suggests, and
`tests/capabilities.js` and `tests/nish-cmp.js` fail the change that adds it,
before any program calls it, so take the list whole. The worked examples are
`secureZero`, one call to `nish_wipe` in `runtime/runtime.c`, and the owner
builtins `lstatOwnerModeSync`, `geteuid` and `isExecutableSync`, each one call
to an RT-9 primitive in `runtime/runtime-host.c`.

- **`src/checker/builtins.ts`**: the name in `isBuiltinFunction`, and its rule in
  `checkBuiltinFunctionNamed` (arity, argument types, a statement position
  where there is nothing to answer, a refusal on wasm32 where its runtime unit
  is empty).
- **`src/codegen/runtime.ts`**: the `declare` of the runtime function it calls, in the
  runtime ABI table, with the effect and attributes the C keeps — an LLVM
  attribute the runtime does not honour is a finding (CG-8).
- **`src/codegen/builtins.ts`**: the lowering in `emitIdentifierBuiltinCall`, and
  the runtime functions it reaches in `identifierBuiltinCalleesNamed`, which
  the attribute fixpoint reads.
- **`src/codegen/util.ts`**: only for a builtin that writes an argument's
  elements: its letters in `builtinArgumentLetters` (`secureZero` is `w`), so
  the attribute fixpoint (`src/analysis/attributes.ts`) and the region rules
  (`src/features/parallel/parallel.ts`) see the write.
- **`src/capabilities/capabilities.ts`**: exactly one row in `builtinCapability`, a
  capability or a deliberate `CAP_NONE`. `tests/capabilities.js` audits the
  table against the checker's own lists and fails a builtin with no row, two
  rows, or a row for a name the checker no longer accepts — before any program
  calls it.
- **`runtime/nish.h`** and a runtime unit, when the builtin needs a new runtime
  function, inside that unit's `.text*` ceiling in `tests/runtime-budgets.js`.
  When it does not fit, a separate area gets a unit of its own; only an
  addition to the unit's own area raises the ceiling, with a measurement
  ([`architecture.md`](architecture.md) → "The runtime has a budget per
  translation unit").
- **`runtime/shim.mjs`** (the Node twin, answering what the C answers),
  **`runtime/nish.mjs`** (its `provide` line), and **`runtime/nish.d.ts`** (the
  ambient declaration `npm run check` reads).
- **`tests/nish-cmp.js`**: the reference compiler refuses the new case and the
  new cookbook entry with `Unknown function`, so each gets its own `DECLARED`
  entry, in a file of its own under `tests/nish-cmp/`, one `program` (and one
  `file` where only one moves: a new runtime function adds a `declare` to
  `docs/cookbook/runtime-prelude.ll`), never an every-program declaration. Its
  `changelog` is the pull request's subject as the generator renders it. The
  rule: ["The goldens"](#the-goldens).
- The construct's usual set besides: a golden case with its `.ll` and `.out`,
  a `reject_*` case for each refusal, its `docs/LANGUAGE.md` rule, its
  `docs/IR_COOKBOOK.md` entry and `docs/cookbook/` program, and a line in
  `tests/differential/goldens/unfrozen.txt` for a case with no frozen rewrite.

`src/` may not call the builtin until the seed declares it (the rolling
freeze).

## Changing the runtime

Five pairings CI checks and a local run on one machine does not:

- **A new runtime unit is paired in `scripts/build.sh` and `src/driver/run-cache.ts`
  in one commit**: `build.sh`'s `halves` and `run-cache.ts`'s `runtimeUnits()`
  together. In `halves` alone, the cache entry lacks the unit's object, so
  `build.sh --runtime-from` exits 2 on every cached `nish --link` and
  `nish run`. In `runtimeUnits()` alone, moving the objects into the entry
  fails, the entry never gets its key, and the runtime cache is silently off.
- **A declaration added to `src/codegen/runtime.ts` moves
  `docs/IR_COOKBOOK.md`'s runtime prelude.** The `<!-- cookbook:begin
  runtime-prelude -->` block is the generated `--runtime-decls` output:
  regenerate it with `docs/cookbook/regen.sh` in the same change, or CI's
  `regen.sh --check` fails.
- **A lowering skipped for wasm32 also covers the freestanding `--profile wasm`
  route.** `scripts/build.sh --profile wasm` links IR that was compiled for the
  host, so a wasm32 guard in the compiler never sees it, and the link
  references symbols whose unit it does not have. A lowering that is not
  skipped there needs its unit in that link: `build.sh`'s `wasm|wasm-host)`
  arm adds a unit only for IR that needs it, and the `simd` section links both
  IR kinds that way.
- **A positive check gated on `/proc/cpuinfo` has a CI step that greps its
  PASS line.** A runner that masks the instructions takes the check's other arm
  and stays green, so the line that says the path ran is required in
  `.github/workflows/ci.yml`, where the instructions are known to exist.
- **A new libc call in `runtime/*.c` is reserved in `src/capabilities/c-symbols.ts`.** A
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
`node tests/run.js selfhost`, and regenerate the goldens; the whole suite
is CI's `test` shards ([`CLAUDE.md`](../CLAUDE.md#definition-of-done)).

A new index in `src/` the prover cannot discharge is an NL9007 warning, and the
`src/` ratchet in `node tests/run.js selfhost` fails on it. Prove it away
with a guard; never raise `tests/perf-baseline.json`, which only moves down
(`testing.md` → ["The performance gate"](testing.md#the-performance-gate)).

Every tool below builds its compiler from `src/` with the seed
(`tests/self/seed.js`: `--seed`, then `NISH_BOOTSTRAP`, then `build/nish`, then
the fetched release in `build/seed/`), and all of them are wired into `tests/run.js`, skipped without
clang.

| Tool | Compares |
| --- | --- |
| the golden cases | every `tests/cases/` and `tests/link/` program against its `.ll`, `.out`, `.err` and `.stdout` — the specification of every lowering and every refusal |
| `tests/nish-cmp.js` | a reference compiler against the one HEAD builds, byte for byte over the corpus: every module's IR and the four WP8 sidecars. The reference is the compiler of the pull request's base commit in CI, and the last **released** one on the Release PR and by default here. A difference fails unless a `DECLARED` entry, in `tests/nish-cmp/` or the older list in the tool, names it and `CHANGELOG.md` carries the words — the successor to `ir_oracle.js` and `interop_oracle.js` |
| `tests/self/goldens.js` | stage1 against `tests/self/goldens/`: the `--emit-checked` dump of the corpus and of `src/`, and the stdout of the types, diagnostics and symbols drivers — the successor to the four stage0 oracles that compared those (WP19 G2.4) |
| `tests/lexer-oracle.js` | `src/syntax/lexer.ts` against the `typescript` scanner, token for token |
| `tests/parser-oracle.js` | `src/syntax/parser.ts` against the `typescript` parser, node for node and span for span |
| `tests/self/support-oracle.js` | `strings.ts` / `map.ts` / `paths.ts` against `node:path`, `JSON.stringify`, `Buffer` and `Map`, and the escapes stage0 used to answer, frozen in `tests/self/goldens/` |
| `tests/self/reject-oracle.js` | every `reject_*` case and every `tests/link/` negative, against its own expected fragments. The comparison is driven over fabricated inputs by a `selfCheck` on every run |
| `tests/diagnostic-coverage.js` | the compiler against `tests/wordings/`, one program per diagnostic code, and against **the registry**: a code in `src/diagnostics/codes.ts` that no program provokes and no line of `tests/wordings/unreachable.txt` explains fails the run (WP19 G2.4, "The wording gap") |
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
`src/diagnostics/codes.ts` for `scripts/gen-diagnostic-codes.mjs --check`, and
`capabilities: the audit check refuses …` edits `src/checker/builtins.ts` and
`src/capabilities/capabilities.ts` for `tests/capabilities.js --src`. Each finds its line
by exact text with `String.replace` — `'  if (name === "getenv") {'`,
`'    name === "getenv" ||\n'`, `'"NL2186",'` — which replaces the first match
and nothing else. **When an edit touches a line one of them targets, keep that
line byte-identical and add the change beside it.** Folded into the line, the
text no longer matches and the check fails with "the mutation did not apply";
moved, it can match somewhere else first, and the mutation then tests a line
the gate was never about. For example,
`geteuid` is `CAP_ENV` like `getenv`, and it is its own
`if (name === "geteuid")` below the untouched `if (name === "getenv") {`
rather than into that condition. Before editing `src/diagnostics/codes.ts`,
`src/checker/builtins.ts` or `src/capabilities/capabilities.ts`, grep `tests/run.js` for the text.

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
`--jobs` at a time: one job per two cores, capped at eight and at one per 3 GB
of half the machine's memory, or of all its cores and memory on a runner GitHub
hosts (`tests/pool.js`).
Results are walked in corpus order whatever order they finish in, so the
summary and the named failures are the same at any width: **`--jobs 1` is the
sequential runner, and is the first thing to reach for when a parallel run says
something surprising.**

### The goldens

```bash
node tests/self/goldens.js                  # verify all of them, ~2.5 min
node tests/self/goldens.js checked --verbose
npm run test:update                         # regenerate these, and write any missing .ll
node tests/self/goldens.js --update         # regenerate these alone
npm run sync-main                           # merge origin/main, regenerate, stage
```

Regenerating one records what the compiler says today, so read the diff before
committing it. **One store is frozen rather than regenerated**:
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
touches, and a plan stage that changes `src/` or `std/` owns them. `npm run
sync-main` fetches, merges `origin/main`, drops every conflicted file a
generator writes whole (the goldens under `tests/self/goldens/`,
`docs/reference/`, `docs/site/break/`, `demos/`), runs each generator of
[`CLAUDE.md`](../CLAUDE.md#definition-of-done)'s table whose inputs or outputs
moved on either side and stages what they wrote; it
stops on any other conflict, the frozen `tests/differential/goldens/` store's
included, for `-- --continue` once it is resolved, and never commits, so read
the staged diff before `git commit --no-edit`. When your pull request changes
`src/`, `std/`, `tests/cases/` or a golden and another's `src/` or `std/` change
lands after your CI run was created, sync even if git reports no conflict, and
merge only once CI is green on that head: the goldens and the `.ll` the two
changes share move without a textual conflict, and no run on `main` catches that
pair afterwards: the next pull request does, or the Release PR. Sync the same way
when it changes `std/` or what a test section compiles and
`tests/section-reads.json` has changed on `main` since. A new positive
`tests/cases/*` is registered with
`node tests/differential/goldens.js --update` in the same commit, or
`differential: the frozen rewrites` fails.

A change to `std/` or `src/` that moves any nish-cmp corpus program's IR adds
narrow `DECLARED` entries (program + file, the PR's release-note words) in the
same PR; run nish-cmp before pushing. They go in a file of the change's own,
`tests/nish-cmp/<slug>.js`, whose format is
[`tests/nish-cmp/README.md`](../tests/nish-cmp/README.md), so two PRs that both
move IR do not conflict. The `DECLARED` list in `tests/nish-cmp.js` is still
read and takes no new entries. After the release that ships the change, the
file is deleted.

CI compares a pull request with its base commit, so a red `nish-cmp` there is
this change's own output, an entry it adds that matches no difference from the
base or from the last release, an `undo` it adds that matches none from the base
(the release does not count for an `undo`), or `changelog` words no release note
carries ([the rules](../tests/nish-cmp/README.md)). A plain local run compares
with the seed and also reports what `main` moved since the release; to see what
CI sees, build the base in a worktree and pass it, with `NISH_BOOTSTRAP` naming
the seed: `node tests/nish-cmp.js --reference <base>/build/nish --base <base>
--verbose`
([`docs/wp10-ci.md`](../docs/wp10-ci.md#what-a-pull-request-is-compared-with)).
CI then runs the same command with `--no-sidecars` over the programs that run
printed as `refused <program>: both refuse it` (only `--verbose` prints them),
named one by one; without it a moved `.ll` in one of those goes unseen. Output
that moves on one architecture only is declared with `arch`, and a pull
request's CI judges `x86_64-linux` alone unless it carries `ci:full`.

**A PR that moves IR lists what it regenerated.** Its body names each pin
command it ran with its exit status: `node tests/nish-cmp.js --no-sidecars`
on the programs it moves, `NISH=build/nish bash docs/cookbook/regen.sh
--check` (a new `docs/cookbook/*.ts` snippet needs its `cookbook:begin`
marker, which `--check` does not enforce), and an `--emit-panics` run on each
new runtime check the emitter writes outside the panic-site path.

A change that makes a refused program compile (or a compiling one refuse)
adds `file: "exit"` `DECLARED` entries, in a file of its own under `tests/nish-cmp/`,
for each corpus program it flips, and greps `docs/wp*.md`, `docs/MASTER_PLAN.md` and
`tests/**` comments for the old rule's wording and its test names, not only
`docs/LANGUAGE.md` and the guide.

**`std/` line moves and panic proofs are pinned.** An edit that adds or
removes lines in a `std/*.ts` file moves every `std/<file>.ts:LINE:COL` in
`tests/link/*/expected.caps.json`, `tests/wordings/*.err` and
`docs/reference/diagnostics/`, the layout and panic-message pins in
`tests/run.js` (`std/compress/deflate.ts:909:14: layout: ...`), and every
`"module":"std/<file>.ts"` site's `"line"` and `"column"` in
`tests/link/*/expected.panics`: grep `std/<file>.ts:[0-9]` and
`"module":"std/<file>.ts"` across `tests/` and `docs/`, and regenerate them
from the compiler's output in the same PR (`expected.panics` with
`node tests/run.js <name> --update-link-goldens`). A `nish:simd` access whose
lanes `bounds.ts` proves in range is recorded as a proven index site and an
unguarded one as unproven (`src/analysis/attributes.ts`), so `std/` code a
`--deny-panics` caller can reach uses only guarded ones.

**nish-cmp hides a wasm32 program behind its sidecars.** A default run reports
a wasm32 program whose sidecar build both compilers refuse as "refused by
both", not as a difference. Before concluding that a wasm32 change needs no
`DECLARED` entry, run it again with `--no-sidecars`.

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
