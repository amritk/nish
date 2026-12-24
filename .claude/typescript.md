# Writing TypeScript

You write TypeScript code that is clear, predictable, and easy to maintain. The
goal is to make the codebase safer, more understandable, and easier to refactor
without over-engineering.

Two kinds of code live in this repo, and the rules differ because what runs
them differs:

- **Nish programs** — the compiler itself (`src/`), `std/`, `tests/nish/`,
  `examples/`, `tests/cases/`, `tests/link/`, `tests/layout/`,
  `tests/differential/corpus/`, `docs/cookbook/`, `bench/*.ts`,
  `playground/examples/`, and every snippet in `docs/` and `README.md`. These
  are compiled by `nish`, and the language reference (`docs/LANGUAGE.md`) is
  the style guide: a construct the compiler refuses is not a style choice, it
  is a compile error. A function is
  a `const` bound to an arrow (`docs/wp22-arrow-functions.md`), and a struct is
  a `class` or an `interface`, because a `type` alias only renames a type that
  already exists.
- **The JavaScript tooling** — `tests/**/*.js`, `scripts/`, `bin/`,
  `bench/**/*.mjs`, `web/`, `playground/` outside `playground/examples/`,
  `docs/*.mjs` and `.claude/hooks/`. This runs under Node, so the full
  language is available; the rule here is to write it *as if* Nish were the
  target wherever that costs nothing, so that the code reads like the language
  it tests and the dynamic corners are the ones a reader can point at.

The compiler is a Nish program like any other, held, on top of the rules below,
to [`selfhost.md`](./selfhost.md).

## Principles

- Type safety over flexibility.
- Clarity over cleverness.
- One value, one layout: a type should describe one fixed shape, and a
  function should take and return exactly what its signature says.
- Explicit over inferred at every boundary; inference is for locals.

## Writing Nish programs

Everything the validator and checker refuse is listed in `docs/LANGUAGE.md`
("Forbidden constructs (Phase 0 validator)", "Rejected by the checker") with the exact message and
the `reject_*` case that pins it.

That document says what the language is, and this file keeps no second list of
it: look a construct up there before you write that Nish lacks it. `src/` may use
less than the tree's compiler accepts, because the last release builds it
(["Nish-0"](./selfhost.md#nish-0-the-subset-src-is-written-in)).

**The paradigm is data-oriented and procedural**, and it is a deliberate
"neither" rather than a compromise: pure OOP puts a pointer chase between the
CPU and the data, pure FP puts an allocation between them, and this compiler
cannot afford either. So flat structs in contiguous memory, top-level
functions that LLVM inlines, explicit mutation, and functional idioms only
where they remove runtime work. The reasoning and the enforcement table are in
[docs/wp15-performance.md](../docs/wp15-performance.md) §1a; the practical
consequence for a Nish program is that a loop over an array of structs is
the fast shape and a chain of small objects linked by pointers is not.

What the reference leaves to style:

- **A function is an arrow bound to a module-level `const`** —
  `const add = (a: i32, b: i32): i32 => a + b`, with a concise body where it has
  one `return`. The `function` keyword still compiles and is the legacy
  spelling, so convert one when you open its file and write new code as an
  arrow.
- **`let` is normal for a loop counter or an accumulator**, and `const` is for
  what does not change.
- **A numeric `enum` names a closed family of kinds.** Bit flags stay
  `i32` constants ([`docs/LANGUAGE.md`](../docs/LANGUAGE.md#enums)).
- **Write the program so the allocation pattern is visible.** There is no GC:
  locals that do not escape are stack slots, temporaries die with the
  function's arena scope, and `Arena.*` is for explicit control. Hoist an array
  out of a loop when it is reused, and do not build a string one character at a
  time inside a hot loop expecting a rope.

When a snippet is meant to *fail*, say which rule it breaks in a one-line
comment at the top and put the expected fragment in the `.err` file; a
`reject_*` case that also fails for a second, accidental reason is a weaker
test than it looks.

## Writing the compiler (`src/`)

`src/` is a Nish program, so everything in the section above holds, and it is
written in Nish-0 on top of that (`.claude/selfhost.md`): every construct the
seed compiles, closures and `Map` included, so long as a rewrite does not raise
the `self-compile` row in `bench/instructions.json`. What stays by design is one
`Node` class and side tables as arrays indexed by `Node.id`. What the compiler
adds as house rules:

- **The checker records, the emitter reads.** The checker writes the side
  tables in `src/checker/program.ts`; the emitter reads them, never re-derives a type,
  and never reports a user-facing error (an unexpected node there is an
  internal error, exit 70).
- **Dispatch by a central `switch` on the node kind, not by `if` chains**
  across constructs. A new construct is a new case in each layer, mirrored.
- **A module owns a construct family**, and the family's checker and emitter
  halves are named for each other (`src/checker/arrays.ts` /
  `src/codegen/arrays.ts`).
- **The rolling freeze.** `src/` is built by the last release, so it may only
  use what that release compiles, however much the tree it sits in can.

## Writing the tooling (JavaScript)

- **`===` / `!==` only**, and a boolean condition where the value could be
  `0` or `""`: `if (list.length > 0)`, not `if (list.length)`. Biome enforces
  the `.length` half (`useExplicitLengthCheck`) and `noDoubleEquals`; the rest
  is on you, because the language has no truthiness and the source should read
  the same way.
- **Nullable means `null`**, checked with `!== null`. Prefer that over `?.` and
  `??` when the null case is a real branch with its own meaning; keep `?.` /
  `??` for optional lookups where spelling the branch out would only add
  lines. Do not introduce `undefined` as a value when `null` will do.
- **Prefer `const`;** `let` is for a genuine reassignment (a loop counter, an
  accumulator, a cursor).
- **Arrow functions bound to a `const`, never a `function` declaration.**
  Biome has no built-in rule for this, so it is a plugin,
  `biome-plugins/no-function-declaration.grit`, and an error in the files its
  override in `biome.json` lists; elsewhere it is on you
  ([`linting.md`](linting.md#the-rule-set)). A `const` is not hoisted, so a
  table of handlers has to sit *below* the handlers it names, and a helper that
  module-level code calls is defined above that code. Class methods stay
  methods, because an arrow property would rebind `this`.
- **Classes only where there is state with an invariant.** Everything else is
  plain functions over plain objects, and a class must not become a home for
  unrelated helpers.
- **`Map` / `Set` for lookups, not a mutable object used as a dictionary.** An
  object literal is for a table that is written once.
- **Node built-ins carry the `node:` prefix** (`node:fs`, `node:path`,
  `node:child_process`).
- **ES modules, Node 22.18+, no bundler.** A `.js` file that Node runs and an
  `.mjs` file are both ESM, and `__dirname` is `import.meta.dirname`. The only
  CommonJS is the two manual smokes, `tests/game-page/smoke-manual.cjs` and
  `tests/page-frame/smoke-manual.cjs`. Four `.js` files are classic browser
  scripts, with no `import` or `export` statement: `docs/site/page.js`,
  `docs/site/site.js`, and the service worker `coi-sw.js` in `demos/` and in
  `examples/gfx/demos/web/`.

## What differs from the sibling repos

The `.claude/` rules in `mjst`, `mini` and `agent-ummo` say "always arrow
functions", "always `type` over `interface`", "one function per file", "no
classes" and "use `satisfies` instead of `as`". The first holds here and is
linted. What still differs:

- **Classes stay** where there is state with an invariant, as above. A repo of
  pure functions is the sibling ideal; an SSA builder and a scope chain are not
  that.
- **`interface` stays** in a Nish program, because a Nish struct is a `class`
  or an `interface` and a `type` alias only renames a type that exists.
- **A module owns a construct family, not one function.** `src/checker/structs.ts`
  holds the class and interface rules because they share the switch they are
  reached through and the side tables they write. Splitting them one per file
  would scatter a family across a directory.

## Naming Conventions

- **camelCase for values, PascalCase for types** — TypeScript's own
  convention, with no repo dialect on top of it. Functions, locals,
  parameters, class fields and object properties are camelCase
  (`checkExpression`, `emitCall`); classes, interfaces and `type` aliases are
  PascalCase (`CheckContext`, `FunctionSig`); a module-level constant that is
  a frozen table or a fixed scalar is CONSTANT_CASE (`T_ERROR`,
  `EFFECT_WRITE`). An acronym keeps its own case rather than being
  title-cased: `IRBlock`, `IRFunction`, not `IrBlock` or `IrFunction`. An object key
  that names an environment variable is CONSTANT_CASE too (`NISH_BOOTSTRAP`).
- **File and directory names are kebab-case**: `ast-text.ts`, not
  `ast_text.ts` or `astText.ts`. Biome's `useFilenamingConvention` checks
  the files Biome reads, and `scripts/check-filenames.mjs` checks the rest of
  the tree. ALL-CAPS documents (`README.md`, `docs/LANGUAGE.md`), the test
  fixture trees and a `node_modules` directory are exempt
  ([`linting.md`](./linting.md)).
- **Three kinds of name are exempt, because the spelling is the meaning.**
  A name that is a JavaScript global or builtin keeps that global's exact
  spelling, since the name *is* the identifier being matched — `Proxy` and
  `Reflect` as the validator refuses them, `Int32Array`, `parseInt` and
  `Number` as the language's builtins. A name that crosses an ABI keeps the
  ABI's spelling: `nish_*` runtime symbols, WASI's `fd_write` and `args_get` in
  `web/wasi.mjs`. And a benchmark ported from another language keeps the
  source program's constants, so `bench/nbody.ts` has `SOLAR_MASS` and `PI` as
  locals. It keeps the source's licence notice too, at the top of the file,
  and is listed in `THIRD_PARTY_NOTICES.md` ([`licensing.md`](./licensing.md)).
- **Biome enforces this**, through `useNamingConvention` with three
  allowances: `strictCase` off for the acronyms, CONSTANT_CASE for a `const`
  and for an object key, and snake_case keys where the keys are someone else's
  ABI (`web/wasi.mjs`, the hook payloads in `.claude/hooks/`). [`linting.md`](./linting.md) has the details.
- Be descriptive.
- Use suffixes appropriately: `check*` for checker handlers, `emit*` for
  emitters, `collect*` for passes that gather facts, `is*` for
  predicates, `*Sig` / `*Info` for the side-table records they name.
- Basic blocks are named `kind.role` (`if.then`, `for.cond`, `while.end`) so
  an IR diff reads as prose. Runtime symbols are `nish_*` on both sides of
  the ABI.
- In Nish programs, name the function after what it computes and the
  test case after the rule it proves (`cf_while_break`, `reject_null_field_access`).
