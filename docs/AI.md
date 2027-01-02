# Writing Nish: the rules card

This is the **language, stated as rules, for a model that has to write Nish and
get it accepted on the first try**. It is a digest, not the authority:
[`LANGUAGE.md`](https://github.com/amritk/nish/blob/main/docs/LANGUAGE.md) is normative and settles every disagreement, and
[`IR_COOKBOOK.md`](https://github.com/amritk/nish/blob/main/docs/IR_COOKBOOK.md) shows the exact IR each construct lowers to.
LANGUAGE.md is a long reference; this page gives an author the rules, with the
traps first. A library module gets a short entry here: its import, its main
calls, its worst trap, and links to its guide page and the `std/` file that
ships with the compiler.

The page is about 150 KB, too long for one read in most tools. Read
[the loop](#the-loop-compile-read-the-code-fix) and
[what you must unlearn](#what-you-must-unlearn) first, then the sections your
program needs from the contents below.

> Its short form, published to agents by the docs site, is the
> [`writing-nish` skill](../skills/writing-nish/SKILL.md): a change here to the
> loop, the unlearn table or the checklist below moves it too.

> Working **on the compiler** rather than **in the language**? That is a
> different document: [`AGENTS.md`](https://github.com/amritk/nish/blob/main/AGENTS.md) and [`.claude/`](https://github.com/amritk/nish/tree/main/.claude/).

Nish is a strictly static subset of TypeScript compiled ahead of time to LLVM
IR. Every Nish program is legal TypeScript *syntax* — it is parsed by the
official TypeScript parser — and with
[`runtime/nish.d.ts`](../runtime/nish.d.ts) on the include path it type-checks
under `tsc --strict` too. That is the trap this page exists for: **your
TypeScript instincts produce programs that parse, that `tsc` accepts, and that
`nish` rejects.** The subset is much smaller than it looks.

Contents: [The loop](#the-loop-compile-read-the-code-fix) ·
[A whole program](#a-whole-program) ·
[What you must unlearn](#what-you-must-unlearn) · [Types](#types) ·
[Failure](#failure-result-not-exceptions) · [Absence](#absence-nullable-types) ·
[Declarations](#declarations) · [Generics](#generic-functions) ·
[Threads](#data-parallelism-nishthreads) · [Calling C](#calling-c) ·
[Statements](#statements) · [Expressions](#expressions) ·
[The builtins, in full](#the-builtins-in-full) · [Map and Set](#map-and-set) ·
[Typed JSON](#typed-json-nishjson-typed) · [Memory](#memory) ·
[Recipes](#recipes-for-what-is-missing) ·
[Proving it cannot panic](#proving-it-cannot-panic) ·
[Before you say it compiles](#before-you-say-it-compiles)

## The loop: compile, read the code, fix

Do not reason about whether a program is legal. Ask the compiler — it is fast,
and it is the only authority.

```bash
nish program.ts --json            # one JSON object per diagnostic, on stdout
nish --fix program.ts             # apply every machine-applicable fix, then report what is left
nish program.ts -o out.ll         # emit LLVM IR
nish program.ts --link prog       # build a native binary (needs clang)
nish run program.ts a b           # build into a cache, then run it with `a b`
                                  # (the C runtime is cached too: ~/.cache/nish/runtime)
nish --help                       # the full flag list, stdout, exit 0; plain text
                                  # under an agent (NISH_AGENT=1, CLAUDECODE, GEMINI_CLI)
```

`--json` is the surface to automate against. One flat object per line on
stdout, nothing on stderr, every field 1-based with `endLine`/`endColumn`
exclusive:

```json
{"file":"p.ts","line":3,"column":17,"endLine":3,"endColumn":22,"severity":"error","code":"NL2249","message":"Unknown method `shift` on i32[] (supported: push, pop, indexOf, includes, join, set, fill, sort, map, filter, some, every, find, findIndex, forEach, reduce, slice)"}
```

- **Key on `code`, never on `message`.** A code is a promise: `NL2249` means
  the same rule next release. The prose may improve; the code may not.
- **`doc`**, after `code`, is the repository path of the code's entry in
  `docs/reference/diagnostics/` (`nl1xxx.md#nl1047` for `NL1047`): read it for
  the rule and an example.
- **`severity`** is `"error"`, `"performance"`, `"portability"` or
  `"deprecation"`. A warning of any kind never changes the exit code — it is
  advice, not a rejection. Portability warnings, the sites where the program's
  TypeScript reading answers differently, print only under
  `--warn-portability`; a deprecation warning names a form a later release
  takes away, or one kept only for ported code, and what to write instead, and
  always prints. The one you will meet is `NL7003`: write `i32` or `f64`, never
  a bare `number`.
- **Bands**: `NL1xxx` the Phase 0 forbidden-syntax sweep, `NL2xxx` the checker,
  `NL3xxx` the driver and modules, `NL4xxx` the interop sidecars, `NL7xxx`
  deprecation, `NL8xxx` portability, `NL9xxx` performance, `NL0001` syntax, `NL0002` toolchain, `NL0003` internal,
  `NL0000` a diagnostic with no rule yet.
- **Exit codes**: `0` ok, `1` the program was rejected, `2` usage, `3` the C
  toolchain is unusable, `70` an internal compiler error — that last one is a
  bug in `nish`, not in your program, and is worth reporting. `nish run`
  answers the same codes until the program starts, and the program's own
  status after that.
- Every failure is a `--json` object, toolchain and internal errors included,
  so you never have to parse stderr to find out why a run failed.

Some diagnostics carry a **`fix`**: the edits that make the line compile,
when the rewrite is mechanical and keeps the program's meaning. It comes last,
and each edit is placed exactly as the diagnostic is — `text` replaces the span,
and a span whose start equals its end is an insertion:

```json
{"file":"p.ts","line":2,"column":10,"endLine":2,"endColumn":16,"severity":"error","code":"NL1047","doc":"docs/reference/diagnostics/nl1xxx.md#nl1047","message":"Loose equality is forbidden; use === / !==","fix":[{"line":2,"column":12,"endLine":2,"endColumn":14,"text":"==="}]}
```

A diagnostic with no safe rewrite has no `fix` key at all. `nish --fix
program.ts` applies every fix to the files named on its command line (never to
an import from `std/` or `node_modules`), recompiles, and repeats until nothing
changes or five rounds pass; then it reports what is left exactly as a plain
run would, `--json` included, and exits with that run's code. It writes no IR,
so it refuses `-o` and `--link`. It rewrites your files in place, with no
backup, so run it on a committed or backed-up tree. Run it first, then read
what remains. A warning can carry a fix too, and `--fix` applies it only when the program
compiles and the warning would be printed: `NL9007`'s inserts the guard that
proves an index in range (not under `--no-warn-performance`).

Under `--warn-portability`, a portability warning can carry a **`review`**
after `fix`, in the same edit shape: a rewrite that makes the line read the
same under Node and compiles to byte-identical IR, but changes the source's
words, so `--fix` never applies it. Today that is `NL8006`, an integer
division, which `review` wraps in its type's conversion (`toI32(a / b)`).
The loop: run `--fix`, compile with `--warn-portability --json`, apply each
`review` you agree with, compile again and check the warning is gone.

When it compiles, **check the native build against the program's TypeScript
reading**. Run the project's tests natively; where it has none, write the
program back out and run both:

```bash
nish program.ts --emit-ts out/    # the program as TypeScript, plus out/entry.ts
npm install --no-save nish@"$(nish --version | cut -d' ' -f2)"   # once, in the directory that holds out/
node out/entry.ts                 # Node 22.18 or newer; compare with the binary
```

The emitted files import `nish/runtime` and `nish/runtime/node`, and Node finds
them only through the `nish` npm package from `out/`. A compiler installed by
`install.sh` ships no `package.json`, so without that install `node out/entry.ts`
stops with `ERR_MODULE_NOT_FOUND: Cannot find package 'nish'`; one installed with
`npm install -g nish` still needs the package resolvable from `out/` (a local
install, as above). Install the version `nish --version` prints, so the runtime
matches the compiler.

The two must print the same and exit the same, a panic included: `--emit-ts`
keeps the overflow and bounds checks the native build makes, but not a ranged
integer's range (`integer<0, 255>` is a plain `number`). Where they differ,
the difference is a row of [the user guide's table](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/to-typescript.md),
or a bug in `nish` worth reporting. A program on `nish:net`, the signal
descriptor or a C declaration (NL4010, NL4011), a compound assignment whose
index would run twice (NL4012) or a generic whose element type decides its
code (NL4013, NL4014) is refused and has no TypeScript to run. An `async`
program is written as Node async/await, whose spawned tasks may print in
another order than native.

Two more surfaces worth knowing: `nish --emit-ast f.ts` prints what was parsed
and `nish --emit-checked f.ts` prints the side tables the emitter reads. Both
are one node per line, which is to say diffable.

## A whole program

This program builds under the default: its `%` sits behind the loop's
`y > 0` test ([Proving it cannot panic](#proving-it-cannot-panic)). So do
the examples below: a sum checks each value against its range and caps the
running total, and the few that still build with `--allow-panics` say why above
the block.

<!-- nish:ok -->
```ts
const gcd = (a: i32, b: i32): i32 => {
  let x = a;
  let y = b;
  while (y > 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
};

export const main = (): i32 => {
  console.log(`gcd = ${gcd(1071, 462)}`);
  return 0;
};
```

That is the shape: top-level `const` arrows, an exported `main`, explicit types
everywhere, a template literal instead of `String(n)`.

- A module is one `.ts` file. At the top level it may hold **only**
  declarations: `const` arrows (functions), `class`, `interface`, module
  `const`s, `type` aliases, `enum`s (numeric or string), and `import`s. There is no
  top-level code; the one order to keep is that a `const` stands below the
  constants its initialiser reads. The exception is an entry module with no
  `main`: its top-level statements run as `main` ([Top-level
  code](https://github.com/amritk/nish/blob/main/docs/LANGUAGE.md#top-level-code)).
  Declare every function above the first statement, and pass a function what it
  needs rather than naming a variable of the code.
- `export const main` lives in the entry module only, takes no parameters, and
  returns `void` or `i32` — the process exit code.
- `number` is `i32` by default and `f64` under `--number-mode f64`. Write the
  explicit width (`i32`, `f64`) when you mean one; it reads the same in both
  modes.

## What you must unlearn

Every row is something a TypeScript-trained model writes by reflex and Nish
rejects. This table is the highest-value part of the page.

| Your reflex | What happens | Write instead |
| --- | --- | --- |
| `if (xs.length)`, `!xs.length`, `if (s.length && ok)` | `Condition must be boolean … (Nish has no truthiness)` / `` Unsupported unary operator `!` on i32 `` / `` Operator `&&` requires boolean operands, got i32 and boolean `` | `if (xs.length !== 0)`, `xs.length === 0`, `if (s.length !== 0 && ok)`; `nish --fix` writes each where it is the test `tsc` reads (an operand of `&&` or `\|\|` only where the whole is a condition or under `!`) |
| `x == y` | `Loose equality is forbidden` | `x === y` |
| `if ((a = f()) === 0)`, `a = b = 1`, `s.charCodeAt(i++)`, `while (n-- > 0)`, `(x) => (x.done = true)` | `` `a = ...` is a statement, not a value: … `` (NL2953) | the store on a line of its own; `for (let l = read(); l !== null; l = read())`; `while (n > 0) { n--; … }`; `(x) => { x.done = true }` |
| `throw new Error(m)` | `` `throw` is forbidden `` | `return Err(m)`, or `panic(m)` to end the process |
| `try { … } catch { … }` | `` `try`/`catch`/`finally` is forbidden `` | `Result<T, E>` and `isErr()` |
| `xs.shift()`, `.splice` | `` Unknown method `shift` on i32[] (supported: push, pop, indexOf, includes, join, set, fill, sort, map, filter, some, every, find, findIndex, forEach, reduce, slice) `` | a `for` loop; `map`, `filter`, `forEach`, `some`, `every`, `find`, `findIndex` and `slice` work with a one- or two-parameter callback, `reduce` with a two- or three-parameter one |
| `xs.concat(ys)` | `` `concat` would build a new array out of two on every call, and no array method of Nish does: push each element onto a copy, `const out = xs.slice(); for (const y of ys) { out.push(y) }` `` | that loop; to grow `xs` itself, push onto `xs` |
| `rows.flat()`, `xs.flatMap(f)` | `` `flat` would build a new array out of nested ones, and no array method of Nish does: push each element, `for (const row of rows) { for (const x of row) { out.push(x) } }` `` | the push loop into an array you declare |
| `xs.includes(x, from)`, `s.includes(sub, from)` | `` `includes` takes what to look for and no index to start from: … `` | on a string `s.indexOf(sub, from) >= 0`; on an array a loop that starts at `from` |
| `xs.reduce(f)` | `` `reduce` needs a second argument, the accumulator's first value … `` (NL2950) | `xs.reduce(f, 0)` |
| `xs.reduce(f, "")`, `xs.reduce(f, [])` | `` The accumulator of `reduce` is a number or a boolean … `` (NL2945) | a `for` loop that pushes, or `join` |
| `xs.reduceRight(f, 0)`, `xs.findLast(f)`, `xs.findLastIndex(f)` | `` `findLast` walks the array from its last element … `` (NL2946) | `for (let i = xs.length - 1; i >= 0; i--)` |
| `let x = xs.find(f)`, `g(xs.find(f))` | `` `xs.find(...)` is `T \| undefined` and cannot be … `` (NL2361 to NL2371) | `const x = xs.find(f); if (x !== undefined) { ... }`, or `xs.find(f) ?? d` |
| `xs.find(f)` over a `(T \| null)[]` | `` `find` is not supported over an array of … `` (NL2948) | `const i = xs.findIndex(f); if (i >= 0) { ... xs[i] ... }` |
| `s.split()`, `s.trim()`, `s.replace()` | `` Unknown method … on string `` | `split(s, sep)`, `trim(s)` and `replaceAll(s, from, to)` from `nish/text`; or index bytes with `charCodeAt` / `substring` |
| `x.toFixed(2)`, `s.split(sep, limit)` | `` Unknown method `toFixed` on f64 `` | `toFixed(x, 2)` and `splitLimit(s, sep, limit)` from `nish/text` |
| `a?.b`, `a ?? b` | `?.` only in a chain that ends in `??`; `??` only on a `T \| null`, a chain or `m.get(k)` | `a?.b ?? d`, `a ?? d`, or `if (a !== null)` first |
| `x as T`, `<T>x`, `x satisfies T` | `Unsupported expression in Phase 1: AsExpression` (to `any` or `unknown`: `` Type assertion to `any` is forbidden ``); `x!` is a syntax error | there are no casts; `implements` is the only widening |
| `typeof x`, `x instanceof C`, `"k" in o`, `delete o.k`, `void 0`, `a, b` | each refused by name (`` `typeof` is forbidden ``, …) | there is no runtime type information: a value's type is its declared one |
| `a ** b`, `[...xs]`, `[1, , 2]` | `` Unsupported binary operator `**` `` / `Spread in array literals is not supported` / `Holes in array literals are not supported` | `Math.pow` on `f64`, a loop, every element written out |
| `any`, `unknown` | forbidden | name the real type |
| `undefined` | forbidden, except `x === undefined` on a `Map.get` result | `null`, with a `T \| null` type |
| `let total = 0` at the top level | `` Top-level `let` is not supported `` | a module `const`, or a local |
| `for (const k in o)` | `` `for...in` is forbidden `` | `for (const x of xs)` over an array, or `for (const k of m.keys())` over a `Map` |
| a capturing arrow in a generic function, in a method of a generic class, written `async`, or at module level: `const cb = (n: T) => k` | `` this arrow captures `k`: only an arrow written in the body of a function that is not generic and not a method of a generic class carries what it captures; … `` | pass `k` as an argument, or pass the arrow straight to a [function parameter](#function-parameters), where it may read `k`. In any other function's body an arrow that reads `const` locals or parameters is a closure: it may be stored and returned, carries up to four captures, and is never compared with `===` |
| `type Pair<T> = [T, T]` (a generic alias of anything but a function type) | `Generic type parameters are forbidden on a type alias` | a generic **function**, **class**, **interface** and **method** all work — see below; an alias renames a type that already exists, so it has nothing to specialise. `type Derive<C, T> = (ctx: C) => T` is allowed: a generic function can take and store a `Derive<C, T>` reference |
| `constructor<T>(x: T)` | a syntax error: `a constructor cannot have type parameters` | put the parameter on the class (`class Box<T>`), or on a method |
| `h.get<i32>(7)` (type argument at a method call) | `Type arguments are not written at a call site in Nish` | `h.get(7)` — a generic method infers like a generic function |
| `<T>(p: T) => p.x` (a member of a type parameter) | `` Cannot read `x` of `T`: an unconstrained type parameter has no members `` | `<T extends Point>(p: T) => p.x`, where `Point` is a class or interface that declares `x` |
| `identity<i32>(7)` (type argument at a call) | `Type arguments are not written at a call site in Nish` | `identity(7)` — `T` is inferred from the arguments |
| a promise in a variable, `.then`, `Promise.all` | forbidden: a promise is never a value | `await` each call where it is made; see [Async functions](#async-functions) |
| `namespace N { }`, `declare global { }`, `@decorator` | forbidden | one module per file; a plain function in place of a decorator |
| `keyof T`, `<T = i32>` (a default type argument) | `` Unsupported type `keyof T` (Phase 1 supports …) `` / `a default type argument … is not supported` | name the type; a type argument is always inferred |
| `class B extends A` | `` `extends` is not supported: Nish has no inheritance `` | repeat the fields and `implements` an interface |
| `static` members, `get x()` / `set x(v)` | `` … `static` members are not supported `` / `` Getters and setters are not supported in class `C` (use a method) `` | module `const`s and plain methods |
| `[a, b] = [b, a]`, `const { x = 0 } = p`, `({ x }: Point) =>`, `(n?: i32)`, `(n = 1)`, `f(...xs)` | `Destructuring assignment is not supported` / `A default in a destructuring pattern is not supported` / `Destructured parameters are not supported` / `Optional parameters are not supported` / `` Parameter `n` has a default and no type annotation `` / `Spread arguments are not supported` | one name per binding; `n: i32 = 1` (a constant or an earlier parameter) for a default, `o: Opts | null = null` for an options argument; `...ns: i32[]` as the last parameter, or pass the array itself |
| `const { a, b } = config` at module level | `Destructured constants are not supported` | one module `const` per name (a module constant is a compile-time value folded into each use, with nothing at run time for a pattern to read), or destructure inside a function |
| `function f(): void;` (an overload), `export default function ()` | `Functions must have a body` / `Functions must be named` | one named function, with its body (overload signatures compile under [the compatibility dialect](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/compat.md)'s `overloads` feature) |
| `get x(): i32;`, `area?(): i32;`, `static` or a generic method in an `interface` | `` Interface `I` cannot declare `area` that way: an interface method is a plain signature, `area(params): R;`, … `` | a plain signature, `area(): i32;` |
| `s.area()` on a plain interface value `s: Shape` | `` `area` is called on a `Shape`, which names no class: write `<T extends Shape>` to call it on one class at a time, or `Dyn<Shape>` for any of them `` | `<T extends Shape>(s: T) => s.area()`, or `(s: Dyn<Shape>) => s.area()` with `Dyn` from `nish:dyn` |
| `abstract class`, a `declare class` with methods, `constructor(public x: i32)`, `interface B extends A`, `[k: string]: T` | `Abstract classes are not supported` / `` `declare class Point` cannot have a method or accessor `` (a `declare class` is a C struct: fields only) / `Parameter properties … are not supported; declare the field and assign it` / ``Interface inheritance (`extends`) is not supported; list every field`` / `Index signatures are not supported …` | a plain class with its fields declared and assigned in the constructor; every field listed; a `Map` for a keyed table |
| `{ m() { … } }`, `{ "a": 1 }`, `const C = class { }` | ``Unsupported object literal member: MethodDeclaration (only `key: value`)`` / `Object literal keys must be plain identifiers` / `Classes must be named` | fields with identifier keys, a top-level function over the interface, a named top-level class |
| `const o = { ...base }` with no annotation; `{ ...maybe }` for a `T \| null`; `{ ...base }` copying a field the target lacks | ``An object literal with a spread needs a contextual class or interface type…`` / ``Spread of `T \| null` into `T` may spread `null`…`` / ``Spread of `Point3` into `Point` copies field `z`, which `Point` does not declare…`` | annotate the literal's type (`const p: Point = { ...base, x: 1 }`); narrow the source first; spread a value whose fields the target declares, or set the fields by name |
| `{ [k]: v }`, `[k]: i32` in a class or interface | `Computed property names are forbidden in Nish (member names are fixed at compile time)` | a `Map` for a keyed table |
| `type Pair = { a: i32 }` (inline object type) | `` Unsupported type `{ a: i32 }` `` | declare an `interface` |
| `A \| B` unions of anything but tagged classes and interfaces | `` Union types other than `T \| null` are forbidden `` | a [discriminated union](#discriminated-unions): a tag field first in each variant |
| `String(n)`, `n.toString()` | `` Unknown function `String` `` / `` Unknown method `toString` on i32; use a template literal: `${n}` `` | `` `${n}` `` |
| `xs.length = 0` | `` Cannot assign to `length` of i32[] (array length is read-only; use `push`) `` | build a new array |
| `import { readFileSync } from "fs"` | `` Cannot find package `fs` `` — a bare specifier is a **package name**, so it is looked for in `node_modules`; one that is installed but has no `nish` condition is `` Package `fs` has no Nish entry point `` | `readFileSync` is a global; no import needed (or `import { readFileSync } from "nish:fs"`) |
| `export default f` | `` `export default` / `export =` are not supported; use a named `export function` `` | `export const f = …` |
| `export { f }`, `export * from "./m"`, `export default function f` | `` `export { ... }` / `export * from` are not supported; put `export` on the function declaration itself `` / `` `export default` is not supported; use a named `export function` `` | `export` on the declaration itself |
| `import d from "./m"`, `import * as m from "./m"`, `import "./m"`, `import type { T } from "./m"` | `` Default imports are not supported; use `import { d } from "./m"` `` / `` Namespace imports (`import * as m`) are not supported; import functions by name `` / `` Side-effect imports (`import "./m"`) are not supported; modules have no top-level code `` / `Type-only imports are not supported` | `import { d, T } from "./m"`, naming what you use |
| `total += xs[i]` in a loop, with `i` from somewhere the compiler cannot bound | it compiles, with an `NL9007` performance warning: `` `i` is not proven to be in range for `xs` here, so this access keeps its bounds check `` | a guard before the statement, `if (!(i >= 0 && i < toI32(xs.length))) { panic("index out of range") }`, which proves both ends in either number mode; `nish --fix` inserts it where it changes nothing the program does |
| `if (m.has(k)) { … m.get(k) … }` | it compiles, with `NL9022`: `` `m.has(k)` and then `m.get(k)` hash the key and search the table twice `` | `const v = m.get(k); if (v !== undefined) { … }`: one lookup, and the test narrows `v` |
| `xs.filter(f).length` | it compiles, with `NL9023`: `` `filter(...).length` builds an array of the matches only to count them `` | count with an `i32` in a `for...of` loop |
| `xs.map(f).filter(g)` | it compiles, with `NL9024`: `` `map(...).filter(...)` builds a whole array only for `filter` to walk it once and drop it `` | one `for...of` loop that maps, tests and pushes |
| `const seen = new Set<i32>()` (or a `Map`) inside a loop, dropped at the end of the pass | it compiles, with `NL9025`: `` `seen` is a new `Set` on every pass of this loop and nothing keeps it past the pass `` | create it once above the loop and call `seen.clear()` at the start of each pass |
| `const c = xs.slice()` inside a loop that changes neither `c` nor `xs` | it compiles, with `NL9026`: `` `c` copies all of `xs` on every pass of this loop `` | read `xs` where it stands, or copy it once above the loop |
| `xs.sort(cmp)` inside a loop | it compiles, with `NL9027`: `` `xs.sort` sorts all of `xs` again on every pass of this loop `` | sort once after the loop, or insert each element where a binary search puts it |
| `xs.includes(x)` in a loop that only reads `xs` by index or pushes to it, where `xs` is a local or parameter declared outside the loop and a `Set` can key on its elements | it compiles, with `NL9033`: `` `xs.includes` searches `xs` from its first element on every pass of this loop `` | build a `Set` once before the loop and ask `has`, with an `add` beside each `push`; keep the search if the loop also changes the array through another name or a function |
| `m.get(a + ":" + b)` (or `` m.get(`${a}:${b}`) ``) inside a loop | it compiles, with `NL9028`: `` this `get` key is a string built on every pass of the loop `` | key the table by one number packed from the parts, or nest a `Map` per part |
| `for (let i = 0; i < xs.length; i++) acc += xs[i]` with `xs` an `f64[]` or `f32[]` | it compiles, with an `NL9029` performance warning: the loop stays scalar because LLVM keeps a floating-point sum in source order | add 2 (`f64`) or 4 (`f32`) lanes at once with `nish:simd` (`add`, `loadF64x2`, `sum`) and add the elements left over one by one; the total can differ in its last bits ([SIMD](https://github.com/amritk/nish/blob/main/docs/guide/language/simd.md#when-the-compiler-suggests-simd)) |
| `for (let i = 0; i < xs.length; i++) if (xs[i] === c) return i` over `u8[]`, `u16[]`, `i32[]` or `u32[]` | it compiles, with an `NL9030` performance warning: LLVM does not vectorise a loop with an early exit | test a block at a time with `any(eq(loadU8x16(xs, i), splatU8x16(c)))` from `nish:simd`, then scan only the matching block and the elements left over ([SIMD](https://github.com/amritk/nish/blob/main/docs/guide/language/simd.md#when-the-compiler-suggests-simd)) |
| `new Date()` | `` `new Date()` is refused: Nish's `Date` reads no time zone and parses no string; it is `Date.now()`, the wall clock in milliseconds, and under the compatibility dialect's `date` feature a UTC `Date` object, ... `` | `Date.now()` for the wall clock, `monotonicNanos()` for elapsed time; `nish/temporal` for a calendar date, a time zone or parsing one |
| `JSON.parse`, `RegExp`, `/re/` literals, `Promise` | unknown / forbidden | none of these are built in: `regexCompile(pattern, flags)` from `nish/regex` for a pattern, `jsonDecode` from `nish/json-typed` for JSON; restructure around `Promise` |
| `for (const [k, v] of m)`, `m.entries()`, `new Map(entries)` | each refused by name | `Map` and `Set` exist, with `size`, `get`, `set` / `add`, `has`, `delete`, `clear`, `forEach`, and `keys()` / `values()` in a `for...of` — see [Map and Set](#map-and-set) |
| `let v = m.get(k)`, `f(m.get(k))`, `m.get(k) + 1` | `` `m.get(k)` is `i32 \| undefined` and cannot be held in a `let` `` (and one message per place) | `m.get(k) ?? 0`, or `const v = m.get(k); if (v !== undefined) { … }` |
| `let x = 5; x = "s"` | `Cannot initialize …` | types never change and never convert implicitly |

A worked pair. This is the single most common rejection:

<!-- nish:err-body NL2188 -->
```ts
const xs = [1, 2, 3];
if (xs.length) {
  console.log("non-empty");
}
```

<!-- nish:ok-body -->
```ts
const xs = [1, 2, 3];
if (xs.length !== 0) {
  console.log("non-empty");
}
```

### Lines that type-check and are still refused

Some mistakes have nothing wrong with their types. rustc warns about them and
Clippy denies some. Nish refuses all of them, because each is a bug far more
often than a choice
([LANGUAGE.md](https://github.com/amritk/nish/blob/main/docs/LANGUAGE.md#mistakes-every-type-accepts)). They are reported
only once the program has no other error, so they show up last.

| You wrote | Code | Write instead |
| --- | --- | --- |
| a local nothing reads, or only stores into (`n++` that nothing reports) | NL2712 | use it, delete it, or name it `_n`; a loop that only counts is `for (const _x of xs)` |
| a statement with no call, store or `await` in it: `a === b;`, `p.x + 1;` | NL2713 | `a = b`, or delete the line |
| `x = x`, `p.x = p.x` | NL2714 | the value you meant to store |
| the same operand on both sides: `a.w === a.w`, `xs[i] - xs[i]`, `ok && ok` | NL2715 | the other operand you meant; to compare a value with itself, copy it to a second `const` first. On a float, `x !== x` (NaN) and `x - x` are allowed |
| `if (c) … else if (c) …`, the same condition again | NL2716 | the condition you meant for the second branch |
| `u < 0` or `u >= 0` on a `u8`, `u16`, `u32`, `u64` | NL2717 | test before the subtraction that would wrap, or use a signed type |
| `if (c) { a } else { a }`, both branches the same code | NL2868 | make one branch do what it was meant to, or keep one branch without the `if` |
| `c ? x : x`, both arms the same | NL2869 | the arm you meant, or `x` alone |
| an empty block: `if (c) {}`, `else {}`, `if (c) {} else { … }` | NL2870 | delete it, test the other way round (`if (!(c)) { … }`), or put a comment in it saying why it is empty |
| `n % 2 === 1` (or `!== 1`) on a signed integer, false for every negative odd `n` | NL2871 | `n % 2 !== 0` (or `=== 0`) |
| a `switch` over an enum or a union's tag that names no `case` for a member and has no `default` | NL2872 | the missing `case`, or a `default` that says what the rest do |

<!-- nish:err-body NL2712 -->
```ts
const xs: u8[] = [3, 4];
let total = 0;
for (const x of xs) {
  if (total > 1000000) {
    process.exit(1);   // past what this sum is for
  }
  total = total + toI32(x);
}
const average = total / 2;
console.log(`${total}`);
```

<!-- nish:ok-body -->
```ts
const xs: u8[] = [3, 4];
let total = 0;
for (const x of xs) {
  if (total > 1000000) {
    process.exit(1);   // past what this sum is for
  }
  total = total + toI32(x);
}
const average = total / 2;
console.log(`${average}`);
```

## Types

Every type is exactly one LLVM first-class type. No boxing, no runtime tag, no
structural subtyping, **no implicit conversion of any kind**: two values are
compatible only when their types are identical.

| Type | Is | Notes |
| --- | --- | --- |
| `number` | `i32`, or `f64` under `--number-mode f64` | the mode's default width; kept for ported TypeScript, and a warning (`NL7003`) where it means `i32` in your own modules, never in a dependency, `std/` or a `--compat` build |
| `i32`, `i64` | signed integers | overflow not proven to fit is a compile error by default, and **panics** (exit 1) under `--allow-panics`; `wrappingAdd`/`wrappingSub`/`wrappingMul` from `nish:unsafe` wrap |
| `i8`, `i16` | small signed integers, C's `signed char` and `short` | checked at their own width and never proven: `+`, `-`, `*`, unary `-`, `++` and `--` need `--allow-panics`, so compute in `i32` and convert with `toI8`/`toI16` |
| `u8`, `u16`, `u32`, `u64` | unsigned integers | arithmetic **always** wraps; `>>` is logical |
| `f32`, `f64` | IEEE-754 | `f32` is never the lowering of `number` |
| `boolean` | `i1` | no truthiness anywhere |
| `string` | immutable UTF-8 bytes | `length` is the **byte** length |
| `T[]`, `Array<T>` | one element type, bounds-checked | `readonly T[]` refuses every write |
| `Int32Array`, `Float32Array`, `Float64Array`, `BigInt64Array` | aliases of `i32[]`, `f32[]`, `f64[]`, `i64[]` | not distinct types; fixed length, so no `push` or `pop` (NL2415): declare `f64[]` to grow one |
| `class C`, `interface I` | a struct, fields in declaration order | no header, no vtable |
| `enum K` | a **distinct** type represented as `i32` | never interchangeable with `i32` |
| `enum K { A = "a" }` | a string enum: a distinct type, its member's ordinal as `i32` | never interchangeable with `string`; `String(k)` reads the member's string |
| `K.M` | an enum member type: the one member `K.M`, as `i32` | holds only that member; a read is a `K` |
| `T \| null` | `T` a class, interface, array, string or function reference | a scalar can never be nullable |
| `A \| B` of tagged variants | a pointer to the variant; its first field is the tag | [Discriminated unions](#discriminated-unions); only the tag is read until a test of it narrows |
| `Result<T, E>` | the only way to report failure | `E` may not be `void` |
| `void` | return type only | |

**An unchecked index and a defined wrap are `nish:unsafe` imports**, written at
the site: `uncheckedGet(xs, i)` and `uncheckedSet(xs, i, v)` on an array of
numbers with an `i32` index (out of range is undefined behaviour), and
`wrappingAdd` / `wrappingSub` / `wrappingMul` on two `i32`s or two `i64`s.
`readCString`, `readStruct` and `readCBytes` copy a C string, a C struct or
bytes out of a `CPtr`, `writeCBytes` copies bytes to one, and the tenth,
`cErrno()`, reads the errno the last C call left
([Calling C](#calling-c)). Calling one without the import is NL2456. No flag
turns the checks off for a whole program: `--unchecked-indexing` and
`--wrapping` were removed before 1.0 and are refused with exit 2.

<!-- nish:ok -->
```ts
import { uncheckedGet, wrappingAdd, wrappingMul } from "nish:unsafe";

export const hash = (bytes: u8[]): i32 => {
  let h: i32 = 17;
  for (let i: i32 = 0; i < toI32(bytes.length); i++) {
    h = wrappingAdd(wrappingMul(h, 31), toI32(uncheckedGet(bytes, i)));
  }
  return h;
};
```

**Mixing widths is an error, always.** `f32 + f64`, `i64 + number`, even
`u32 + i32` (same LLVM type, different signedness) are rejected. Convert
explicitly: `toI32` `toI64` `toI8` `toI16` `toU8` `toU16` `toU32` `toU64` `toF32` `toF64`.

**Signed overflow panics.** By default an operation the compiler cannot
prove fits is a compile error (NL2457). Under `--allow-panics`, `+ - *`,
unary `-`, `++`, `--` and `op=` on an
`i8`, `i16`, `i32` or `i64` stop the program with `attempt to add with overflow` (or
`subtract`, `multiply`, `negate`) and exit 1 when the result leaves the type;
it is never a silent wrap and never undefined. The compiler drops the check
where it can prove the result fits — a loop counter under `i < n`, a byte
widened with `toI32`, an `integer<Lo, Hi>`, a value masked with `& c`. Arithmetic
that is *meant* to wrap — a hash, a PRNG, a checksum — goes in `u32` or `u64`,
which always wrap and are never checked; convert back with `toI32` (free), or
call `wrappingAdd` / `wrappingSub` / `wrappingMul` at the site. Never cast an
`i32` through `u32` and back to make it wrap (`toI32(toU32(a) + toU32(b))`).

<!-- nish:ok -->
```ts
// FNV-1a: the multiply overflows on purpose, so the state is a `u32`.
export const fnv1a = (bytes: u8[]): u32 => {
  let h: u32 = 2166136261;
  for (const b of bytes) {
    h = (h ^ toU32(b)) * 16777619;
  }
  return h;
};
```

<!-- nish:err NL2231 -->
```ts
const bad = (a: f32, b: f64): f64 => {
  return a + b;
};
```

<!-- nish:ok -->
```ts
const good = (a: f32, b: f64): f64 => {
  return toF64(a) + b;
};
```

**`integer<Lo, Hi>` is an `i32` that stays in `[Lo, Hi]`.** The bounds are two
integer literals (a sign allowed) inside `i32`, and it is an `i32` everywhere
the machine can see. Putting a value *into* one is checked: an `i32` or
another range is compared once (a check the default refuses unless it is
proven; under `--allow-panics` the program panics, exit 1, outside the
range), a literal outside it is a compile error, and a literal inside it or a
narrower range costs nothing. So does a value a loop condition or a guard
already bounds (`b` below), and `toI32` of a `u8`; a check left inside a loop
is a performance warning (NL9013) naming the guard that removes it. A range
bounds an index too: `integer<0, 255>`, like `u8`, needs only a length guard of
256. Taking one *out* is free: every operator reads
it as `i32`, a `const` keeps the range and a `let` widens to `i32`. A `u8` is
not an `integer<0, 255>` (convert with `toI32`), and a `declare function` may
not mention a range. Put the range on the value you use, not on a loop
counter, which has to leave the range to end the loop.

<!-- nish:ok -->
```ts
const getByte = (buf: u8[], i: integer<0, 255>): u8 => (i < buf.length ? buf[i] : 0);

const sumAll = (buf: u8[]): i32 => {
  let sum = 0;
  for (let i = 0; i < 256 && i < buf.length; i++) {
    const b: integer<0, 255> = i;
    if (sum > 1000000) {
      return -1;
    }
    sum = sum + toI32(getByte(buf, b));
  }
  return sum;
};
```

<!-- nish:err-body NL2384 -->
```ts
const digit: integer<0, 9> = 12;
```

Declaring a type alias, enum, class, interface or function named `integer` is
refused, because the name is the type. A value named `integer` (a local or a
module constant) is fine.

<!-- nish:err NL2332 -->
```ts
class integer {
  value: i32 = 0;
}
```

### Numeric literals take their type from the immediate context

A literal is the mode's default (`i32`, or `f64` in f64 mode) **unless its
immediate context demands another numeric type**, and the contexts that do are
a closed list: an annotated initializer, a `return`, an argument to a user
*function*, a method or a constructor, the other operand of a binary operator whose
type is already known (a method call included) or is `f64` / `f32` whatever
its shape, an operand of `+ - * / %` on literals alone inside a context that
wants `f64` / `f32` (`const f: f64 = 0.1 + 0.2`; `toF64(100 + i * 10)` stays
`i32` arithmetic), `Math.min` / `Math.max` with the
literal on either side, the f64-only `Math.*` and
`toF64` / `toF32`, `process.exit`, `Number`, an element of an array literal
that itself has a `T[]` or `T[] | null` context, an **object literal's
property value** (the field's type), a class field's literal initializer, a field
or element assignment target, a ternary arm taking the conditional's own
context, and the argument of `push` / `indexOf` / `includes` / `fill` on any
receiver (`this.marks.push(1)`).

Everything else leaves the literal at the default, however obvious the intent.
The one that catches you out is a **`Result` payload**: `Ok(3)` for a
`Result<i32, string>` is refused in f64 mode. A context converts nothing, so a
literal that does not fit is refused where it is written: `300` in a `u8` field.

<!-- nish:err NL2052 -->
```ts
interface Pixel { r: u8; g: u8; b: u8; }

export const main = (): i32 => {
  const p: Pixel = { r: 300, g: 0, b: 0 };
  console.log(`${p.r}`);
  return 0;
};
```

<!-- nish:ok -->
```ts
interface Pixel { r: u8; g: u8; b: u8; }

export const main = (): i32 => {
  const p: Pixel = { r: 255, g: 0, b: 0 };
  console.log(`${p.r}`);
  return 0;
};
```

`const b: u8 = 1 + 2` is refused — that is a sum of two `i32`
literals, not a literal in a `u8` context: only a float context reaches an
operator's operands. Name the value first, or convert.

## Failure: `Result`, not exceptions

There is no `throw`, no `try`, and no unwinding anywhere in the language. A
function that can fail says so in its return type.

<!-- nish:ok -->
```ts
const half = (n: i32): Result<i32, string> => {
  if (n % 2 !== 0) {
    return Err("odd");
  }
  return Ok(n / 2);
};

const quarter = (n: i32): Result<i32, string> => {
  const h = half(n).orReturn();   // Rust's `?`: propagates the error
  return half(h);
};

export const main = (): i32 => {
  const outcome = quarter(8);
  if (outcome.isErr()) {
    console.error(outcome.error);
    return 1;
  }
  console.log(`${outcome.value}`);
  return 0;
};
```

The surface: `Ok(v)` / `Ok()`, `Err(e)`, `r.isOk()`, `r.isErr()`, `r.ok`,
`r.value`, `r.error`, `r.orReturn()`, `r.unwrapOr(d)`, `r.expect(msg)`,
`r.context(code, msg)`. There
is deliberately no `unwrap()` — `expect` insists on a reason — and no
`map`/`andThen`: narrow with `isErr()`, or propagate with `orReturn()`.

**Three rules, and they are the ones that catch you out:**

1. **A `Result` cannot be dropped.** A call answering one may not stand as an
   expression statement, and a local holding one must be read at least once.
   Passing it on — as an argument, as a `return` — counts as reading it.
2. **The error arm comes first.** `r.value` is legal only where the checker
   proved `isOk()`; `r.error` only where it proved `isErr()`. There is no
   spelling that reaches the success payload without deciding what happens to
   the failure.
3. **Propagation is contagious.** `r.orReturn()` is legal only inside a
   function that itself returns a `Result` whose error arm accepts `E`. There
   is no implicit error conversion, and converting by hand must keep the
   failure as the new error's cause: a `return Err(x)` in a branch that
   narrowed `r` to its error, where `x` does not carry `r.error`, is NL2851
   (see "Errors keep their cause" below).

<!-- nish:err NL2044 -->
```ts
const half = (n: i32): Result<i32, string> => {
  return Ok(n / 2);
};

export const main = (): i32 => {
  const r = half(8);
  console.log(`${r.value}`);
  return 0;
};
```

Narrowing follows the same engine as `T | null` below: it applies to a
**variable**, never a property path; it ends at any assignment to that
variable; and it is dropped before a loop that assigns it. `if (r.isOk()) A
else B` narrows in `A`, and after the `if` when `B` cannot fall through.
The proof stays with `r`: `const y = r`, `c ? r : q` and `[r]` are plain
`Result`s, so test `y` itself before `y.value`.

`panic(message)` is the other ending: message to stderr, exit 1. It is for an
invariant that cannot hold, not for a failure a caller should handle. It
terminates control flow, so a non-`void` function may end with it.

### Errors keep their cause

Every error with a cause starts with TypeScript's `Error` fields, `name`,
`message`, `cause`. Pick by who the error is for:

- **An application uses `Failure<C>`**, a built-in: `C` is a string enum of
  codes. `r.context(code, msg).orReturn()` converts and propagates in one
  line; `Failure.internal(code, msg)` / `Failure.public(code, msg)` build one
  fresh, `Failure.from(e, code, msg)` and `f.wrap(code, msg)` wrap a cause.
  `new Failure` is refused.
- **A library defines `class X implements Error`** with `readonly name`,
  `message`, `cause: Error | null` as the **first three fields, in that
  order**, then its own. `implements`, never `extends` (there is no
  inheritance). `new Error(msg)` and `new Error(msg, { cause })` build a
  plain one; never an object literal.

<!-- nish:ok -->
```ts
enum ConfigError {
  BadPort = "BAD_PORT",
}

const parsePort = (text: string): Result<i32, string> => {
  if (text !== "8080") {
    return Err(`cannot parse '${text}'`);
  }
  return Ok(8080);
};

const loadPort = (text: string): Result<i32, Failure<ConfigError>> => {
  const port = parsePort(text).context(ConfigError.BadPort, "bad port").orReturn();
  return Ok(port);
};

export const main = (): i32 => {
  const r = loadPort("80x");
  if (r.isErr()) {
    console.error(errorText(r.error));   // BAD_PORT: bad port (main.ts:13:16)
    return 1;                            // caused by: Error: cannot parse '80x'
  }
  return 0;
};
```

<!-- nish:ok -->
```ts
class ParseError implements Error {
  readonly name: string = "ParseError";
  readonly message: string;
  readonly cause: Error | null;
  readonly offset: i32;

  constructor(message: string, cause: Error | null, offset: i32) {
    this.message = message;
    this.cause = cause;
    this.offset = offset;
  }
}

const check = (text: string): Result<i32, string> => {
  return text === "7" ? Ok(7) : Err(`'${text}' is not 7`);
};

export const parse = (text: string): Result<i32, ParseError> => {
  const r = check(text);
  if (r.isErr()) {
    return Err(new ParseError("bad number", new Error(r.error), 0));
  }
  return Ok(r.value);
};

export const main = (): i32 => parse("7").unwrapOr(0) === 7 ? 0 : 1;
```

The guard (NL2851), in a narrowed error branch, accepts `return
r.context(…)` with no `Err` around it, and `return Err(x)` where `x` is
`r.error`, `r.error.wrap(…)`, `Failure.from(r.error, …)` (any of those three
with `withContext` or `withTime` after), `new Error(msg, { cause: r.error })`,
`new Error(r.error)` for a `string` error, or a `new` of your class whose
constructor stores `r.error` in `cause`. It reads only the `return`, so
`Err(toAppError(r.error))` and `const e = r.error; return Err(e)` are refused.
Interpolating `` `${r.error}` `` into a message does **not** keep it.

<!-- nish:err NL2851 -->
```ts
enum ConfigError {
  BadPort = "BAD_PORT",
}

const parsePort = (text: string): Result<i32, string> => {
  return text === "8080" ? Ok(8080) : Err("not a port");
};

const loadPort = (text: string): Result<i32, ConfigError> => {
  const r = parsePort(text);
  if (r.isErr()) {
    return Err(ConfigError.BadPort);
  }
  return Ok(r.value);
};

export const main = (): i32 => loadPort("8080").unwrapOr(80) === 8080 ? 0 : 1;
```

Reading a chain: `e.hasCode("CODE")` searches every `Failure` link;
`const p: ParseError | null = findCause(e)` finds a link by class (the
declared type is required, NL2846); `errorText(e)` is one line per link;
`f.toLogJson()` is one JSON line for a log; `f.toPublic()` /
`f.toPublicJson()` show a client only a `Failure.public`/`wrapPublic` code
and message, and `INTERNAL` otherwise. `Result<T, A | B>` with two error
classes is refused (NL2523): use one class with a `kind` enum field, or one
`Failure` code enum. Guide: `docs/guide/language/errors.md`.

## Absence: nullable types

`T | null` is available for `T` a class, interface, array, string or function
reference — never a scalar, which has no null value. It is the same pointer
(or, for a function reference, the same tag) with `null` as one more value, so
nothing is boxed.

<!-- nish:ok -->
```ts
class Node {
  value: i32;
  next: Node | null = null;
  constructor(value: i32) {
    this.value = value;
  }
}

// Values run 0 to 1,000,000, so a total at most 1,000,000,000 has room for one.
const total = (head: Node | null): i32 => {
  let sum = 0;
  let cur = head;
  while (cur !== null) {
    const v = cur.value;
    if (v < 0 || v > 1000000 || sum > 1000000000) {
      return -1;
    }
    sum = sum + v;
    cur = cur.next;
  }
  return sum;
};

export const main = (): i32 => {
  const a = new Node(1);
  a.next = new Node(2);
  console.log(`${total(a)}`);
  return 0;
};
```

- Reading anything off an un-narrowed nullable is an error: narrow with
  `!== null` first, or read it through a `?.` chain that ends in `??`.
- `a ?? d` defaults a nullable: it is `a` where that is not `null`, `d` where
  it is, and its type is `T` when `d` is a `T`, so it needs no narrowing. It
  reads `a` once, so a property path works: `cur = cur.next ?? cur`. `d` that
  may be `null` keeps the `T | null`. An element read (`xs[i] ?? d`) is
  refused, because Node answers `d` past the end where Nish panics. `??` also
  defaults a `Map.get` result (see [Map and Set](#map-and-set)).

<!-- nish:ok -->
```ts
class Node {
  value: i32;
  next: Node | null = null;
  constructor(value: i32) {
    this.value = value;
  }
}

const label = (name: string | null): string => name ?? "anonymous";

export const main = (): i32 => {
  const a = new Node(1);
  const after = a.next ?? a;     // `Node`, no narrowing needed
  console.log(`${label(null)} ${after.value}`);   // anonymous 1
  return 0;
};
```

<!-- nish:err-body NL2489 -->
```ts
const names = new Array<string | null>(2);
console.log(names[2] ?? "none");
```

- `a?.b?.c ?? d` reads each link only where the receiver before its `?.` is
  not `null`, and is `d` where one is. A `?.` is allowed **only in a chain
  that is the left operand of `??`** (NL1062): `const x = a?.b`, `f(a?.b)` and
  `` `${a?.b}` `` are refused, because on its own a chain answers
  `undefined`. The last link may be any type, a number included
  (`o?.next?.id ?? -1` is an `i32`), and a method call is a link
  (`c?.greeting() ?? ""`). Only a `?.` skips: `a?.next.v` with a nullable
  `next` needs `a?.next?.v`. `?.` on something that cannot be `null` is
  NL2490; `?.[i]` and `f?.()` are refused.

<!-- nish:ok -->
```ts
class Order {
  id: i32;
  next: Order | null = null;
  constructor(id: i32) {
    this.id = id;
  }
}

const nextId = (o: Order | null): i32 => o?.next?.id ?? -1;

export const main = (): i32 => {
  const a = new Order(1);
  a.next = new Order(2);
  console.log(`${nextId(a)} ${nextId(null)}`);   // 2 -1
  return 0;
};
```

<!-- nish:err-body NL1062 -->
```ts
const s: string | null = "x";
const n = s?.length;
```
- Narrowing applies to a **local or parameter**, never a property path. `if
  (n.next !== null) n.next.v` is rejected — copy into a local first.
- A narrowing ends at any assignment to the variable, including one in an
  earlier operand of the same `&&` / `||` chain, and is dropped before a loop
  whose body, condition or update assigns it.
- Two nullables cannot be compared with each other; compare each with `null`.
- `new Array<T | null>(n)` is allowed: the zero fill *is* `null`.

## Declarations

### Functions

<!-- nish:ok -->
```ts
const add = (a: i32, b: i32): i64 => {
  return toI64(a) + toI64(b);   // two `i32`s always fit an `i64`
};

const double = (n: i32): i64 => toI64(n) * 2;   // a concise body is that one `return`
```

- A function is a **module-level `const` bound to an arrow**. `let` is
  rejected; annotating the `const` is rejected (the signature is written once,
  on the arrow). The `function` keyword is
  accepted as the legacy spelling and compiles to identical IR.
- **Every parameter and the return type must be annotated.**
- **A capture-free top-level function is a value** — a
  [function reference](#function-references): `const h: Op = double`, a field
  `op: Op`, an `Op[]`, a returned `Op`, where `type Op = (n: i32) => i64`. An
  arrow written inside a function that is not generic is one too, and carries
  the `const` locals and parameters it reads: a [closure](#function-references).
- **Parameters are immutable**: `p = 1`, `p++`, `p += 1` are all rejected. Copy
  into a `let` first.
- A non-`void` function must return on every path.
- Rejected: generators, a method that is `async`, destructured and optional
  (`x?: T`) parameters, overloads, nested function declarations ([the compatibility dialect](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/compat.md)
  accepts `x?: T` read through `??`, a default that is not a constant and
  overload signatures). A default
  (`n: i32 = 1`) or a rest parameter (`...ns: i32[]`) is allowed on a
  function, a method, a constructor or a module `const` arrow — see
  "Optional parameters" in [Recipes for what is missing](#recipes-for-what-is-missing). Type parameters *are*
  allowed — see [Generic functions](#generic-functions).

### Generic functions

A function may declare type parameters, and **each instantiation is compiled to
its own specialised function** — no boxing, no dictionary, no runtime type
information. The IR is what somebody would have written by hand at that type.

<!-- nish:ok -->
```ts
const identity = <T>(x: T): T => x;

export const main = (): i32 => {
  console.log(identity(7));
  console.log(identity("hi"));
  return 0;
};
```

- **The type argument is inferred from the arguments and is never written at a
  call site.** `identity<i32>(7)` is
  `Type arguments are not written at a call site in Nish`. Inference matches the
  shape of each declared parameter against its argument — `T` against `i32`,
  `T[]` against `i32[]`, `Result<T, string>` against `Result<i32, string>` —
  left to right, first binding wins.
- **A type parameter that appears in no parameter is an error at the
  declaration**, because it could never be inferred.
- **Every other rule still applies inside.** A type parameter is not a hole to
  smuggle something through: each instantiation is checked with `T` bound to a
  concrete type.
- **A template may be exported and instantiated from another module.** Each
  instantiation is defined once, in the module that declares the template, and
  `declare`d everywhere else — so one imported name becomes one symbol per
  distinct type-argument tuple, and two modules asking for the same tuple share
  the one definition. A type argument may be a class the declaring module has
  never heard of. A template that is not exported cannot be imported, and an
  imported one may be renamed (`import { identity as id }`) without moving the
  symbol. A type-argument list on an imported name that is *not* a template is
  `` `Point` in `./lib` takes no type arguments ``.
- **A type parameter has no members unless it is constrained.** Passing a `T`
  on, returning it, storing it and comparing it are fine; `p.x`, `p.x = 1` and
  `p.m()` through a `T` are `` Cannot read `x` of `T`: an unconstrained type
  parameter has no members ``, even when every call passes a type with an `x`.
  It is where the value came from that counts — a local copied from a `T`, an
  element of a `T[]` and a narrowed `T | null` are all a `T` — never its type.

<!-- nish:err NL2329 -->
```ts
interface Point { x: i32; y: i32; }

const getX = <T>(p: T): i32 => p.x;

export const main = (): i32 => {
  const p: Point = { x: 1, y: 2 };
  return getX(p);
};
```

- **`<T extends Shape>` gives `T` exactly `Shape`'s members**: its fields, and
  its methods when `Shape` is a class. A constraint is a declared class or
  interface (or `Container<i32>`, with its arguments written out) — never a
  scalar, `string`, an array or another type parameter. Each instantiation still
  reads its own struct directly, with no vtable.
- **A type argument must satisfy the constraint**: be `Shape` itself, or a
  class that declares `implements Shape`. Matching field names are not enough.
  A class constraint is satisfied by that class alone. The refusal is at the
  call: `` `T` of `areaOf` requires `T extends Shape`, and `i32` does not
  implement it ``.
- **A constraint is a declaration, not a name.** A `Shape` your module declares
  is not the `Shape` another module's `<T extends Shape>` names, even with the
  same fields, so implementing your own is refused the same way; import the
  template's `Shape` instead.

<!-- nish:ok -->
```ts
interface Shape { area: f64; }

class Circle implements Shape {
  area: f64;
  radius: f64;
  constructor(r: f64) { this.area = 3 * r * r; this.radius = r; }
}

const areaOf = <T extends Shape>(s: T): f64 => s.area;   // s.radius would be refused

export const main = (): i32 => (areaOf(new Circle(2)) === 12 ? 0 : 1);   // 0
```

- **Each type parameter is named once**: `<T, T>` is
  `` Duplicate type parameter `T` ``, on a function, method, class or
  interface, and in a template nothing calls too.
- **Not supported yet**: a default type argument (`<T = string>`) and type
  parameters on a **constructor**, each with its own message, and a generic
  **type alias** of anything but a function type (NL1054; see
  [Function references](#function-references)).
  A generic `main` is refused. There are no multiple bounds (`T extends A & B`)
  and no bound that mentions another parameter.
- **`$` may not appear in a function, class or interface name** — it is what
  separates a generic's name from its type arguments in the emitted symbol.
- **Read `identity<i32>` in a message, `identity$i32` in the IR.** Diagnostics,
  `--emit-checked` and the `-g` debug names spell an instantiation as written
  (`identity<Box<i32>>`, `Box<i32>.get`); symbols and `%struct` names are
  mangled (`@identity$$Box$i32`, `%struct.Box$i32`).
- **A host calls an exported instantiation as `nish_gen_…`**: `identity<i32>`
  is `nish_gen_identity_i32` in the C header, the `.d.ts`, the wasm loader and
  the N-API addon, and `identity<i32[]>` is `nish_gen_identity_arr_i32`. There
  is no `identity` to call — only the instantiations the program makes.
- **With a sidecar flag, a generic a named file exports must be instantiated**
  (any file of the package, under `--no-strict-exports`). Nothing
  instantiated means no symbol, so `--emit-header`, `--emit-dts` and
  `--emit-napi` refuse it (NL4007) rather than leave it out; call it somewhere,
  or do not export it. The same flags refuse two names that are one C
  identifier, such as a method `Point.shifted` and a function `Point_shifted`
  (NL4008).

<!-- nish:err NL4007 --emit-dts build/docs-ai/nl4007.d.ts -->
```ts
export const identity = <T>(x: T): T => x;   // exported, never called

export const main = (): i32 => 0;
```

### Generic classes and interfaces

A `class` or an `interface` may take type parameters too, and an instantiation
is **an ordinary struct**: `Box<i32>` is `%struct.Box$i32` with `Box`'s fields
at `T = i32`, and everything the language does to a struct works on it.

<!-- nish:ok -->
```ts
class Box<T> {
  value: T;
  constructor(v: T) { this.value = v; }
  get(): T { return this.value; }
}

interface Pair<A, B> { first: A; second: B; }

export const main = (): i32 => {
  const b = new Box<i32>(7);
  const p: Pair<i32, string> = { first: 1, second: "hi" };
  console.log(p.second);
  return b.get();
};
```

- **Write the type arguments out.** `Box` on its own is not a type — there is
  no layout until `T` is bound — so it is `` `Box` is generic: it must be
  written with its type arguments ``. The two positions that take them are an
  annotation (`const b: Box<i32>`) and `new` (`new Box<i32>(7)`); a *call*
  infers instead. A class that is not generic takes none.
- **A type argument may be anything a type may be**, including another
  instantiation: `Box<Point>`, `Box<Box<i32>>`, `Box<i32[]>`,
  `Box<Result<i32, string>>`.
- **`implements` may name an instantiation**: `class Box<T> implements
  Container<T>` is checked per instantiation by the usual field-prefix rule.
- **A field may not grow its own type argument.** `class Nest<T> { inner:
  Nest<T[]> | null }` is `` Monomorphising `Nest` would not terminate ``;
  `Nest<T>` and a type that mentions no parameter are both fine.
- **A type parameter takes no type arguments of its own.** `T` is whatever the
  instantiation bound it to, so `const y: T<i32>` is
  `` Unsupported type reference `T<i32>` ``.
- **A template obeys every rule a declared class obeys**: `export default
  class Box<T>`, `abstract class Box<T>` and `interface Box<T> extends Base`
  are refused in the words their non-generic spellings are refused in, and
  `declare class Box<T>` (a C struct has one layout) is
  `` A generic `declare class` is not supported ``.
- **A template claims its name.** `class Box<T>` is a declaration of `Box`, so
  a function, constant, alias, enum or second class of that name is refused
  whichever was written first: `` `Box` is already declared in this module ``,
  or `` Duplicate declaration of `Box` `` for a second class.
- **Two modules may each keep a private generic class of one name**: each has
  its own `%struct.<module>$.Box$i32`. Two *exported* ones are refused once
  both are instantiated at the same type arguments:
  `` Generic class `Holder` is also declared in helper.ts, and both are exported ``.
- **A generic class or interface may be imported**, and the rule is a generic
  function's: `%struct.Box$i32` and every `@Box$i32.*` symbol are defined once,
  by the module that declares `Box<T>`, and `declare`d by every module that
  holds one. It may be renamed on import, as a declared class may. Named
  without its type arguments it is `` `Crate` is generic: it must be written with its type arguments ``.
- **A class or interface may constrain its parameters** — `class Holder<T
  extends Shape>` — by the rules a function's follow: its methods may read
  `this.item.area` through a field of type `T`, and `new Holder<Point>` or an
  annotation `Holder<Point>` is refused unless `Point` satisfies `Shape`.

### Generic methods

A method — of a generic class or not — may declare its own type parameters.
They are inferred from the arguments like a generic function's, and each
(receiver, method type arguments) pair is its own `define`:
`@Chooser.pick$i32`, `@Box$i32.keep$str`.

<!-- nish:ok -->
```ts
class Chooser {
  flip: boolean = false;
  pick<T>(a: T, b: T): T { return this.flip ? b : a; }
}

class Box<T> {
  value: T;
  constructor(v: T) { this.value = v; }
  keep<U>(other: U): T { return this.value; }
}

export const main = (): i32 => {
  const c = new Chooser();
  const word: string = c.pick("left", "right");
  console.log(word);
  console.log(`${c.pick(0, 1)} ${new Box<i32>(7).keep("seven")}`);   // 0 7
  return 0;
};
```

- **Never write the type arguments at the call**: `c.pick<i32>(1, 2)` is
  `` Type arguments are not written at a call site ``. A method type parameter
  that no parameter mentions is `` Cannot infer `U` for `Holder.make` ``.
- **Do not reuse a class parameter's name**: `class Box<T> { map<T>(…) }` is
  `` Type parameter `T` of `Box.map` shadows `Box`'s own `T` `` (NL2331) —
  call the method's `U`.
- **Constrain it like a function's** — `apply<U extends Shape>(u: U)` reads
  `u.area` — but the constraint may not mention a type parameter, the class's
  included.
- **A constructor takes none**; its class's are written after `new`.

<!-- nish:err NL2331 -->
```ts
class Box<T> {
  value: T;
  constructor(v: T) { this.value = v; }
  map<T>(other: T): T { return other; }   // shadows Box's T: call it U
}

export const main = (): i32 => new Box<i32>(1).value;
```

### Function parameters

A parameter of a top-level function may have a **function type**. Its argument
is a top-level function named at the call, or an arrow written right there, and
each one is compiled into its **own copy** of the function, with a direct call
where the parameter is called — there is no function pointer at run time.

<!-- nish:ok -->
```ts
const map = <T, U>(xs: T[], f: (x: T) => U): U[] => {
  const out: U[] = [];
  for (const x of xs) {
    out.push(f(x));
  }
  return out;
};

const fold = <T>(xs: T[], f: (acc: T, x: T) => T, identity: T): T => {
  let acc = identity;
  for (const x of xs) {
    acc = f(acc, x);
  }
  return acc;
};

const add = (a: f64, b: f64): f64 => a + b;   // an `f64` sum cannot overflow

export const main = (): i32 => {
  const xs: f64[] = [1, 2, 3];
  const doubled = map(xs, (n) => n * 2);         // U is bound from the body
  return fold(doubled, add, 0) === 12 ? 0 : 1;   // 0
};
```

- **Call it, or pass it on to another function parameter. Nothing else**:
  `const g = f`, `return f` and `[f]` are
  `` `f` is a function parameter and can only be called or passed on as a function argument ``.
- **An arrow may read the `const` locals and parameters of the function it is
  written in**, and write through a captured reference
  (`(x) => { if (x > limit) { hits.push(x) } }`); each capture becomes one more
  argument of the direct call. It may not assign to one, read a `let`
  (`` The arrow reads `k`, a `let` of the function it is written in: ... bind the value to a `const` before the call ``),
  read `this` (bind `const self = this`), or read a function-typed parameter
  of its function. An arrow inside another arrow, or given to `expose` or
  `exposeWith`, captures nothing; outside generic code, one given to an
  alias-typed parameter of a method or a constructor is a
  [closure](#function-references). The callbacks of
  the array methods `sort`, `map`, `filter`, `some`, `every`, `find`,
  `findIndex`, `forEach` and `reduce`, and of `Map` and `Set` `forEach`, capture as an arrow argument
  does.
- **The argument's type must match exactly**: `(x: i32) => i64` for a
  `(x: i32) => i32` parameter is refused. A generic function cannot be passed
  by name — write `(x) => identity(x)`.
- **Annotate what cannot be inferred**: an arrow parameter whose type no value
  argument binds, and the return type of a block-bodied arrow whose result is a
  type parameter.
- **Only a top-level function's parameter, written inline**, is one. On a
  method or constructor parameter an inline function type is refused; type it
  through an alias and it is an ordinary [function reference](#function-references)
  parameter. A local, field or element holding a reference is a function
  argument too, read once at the call as JavaScript reads it; the runners that check their body (`parallelMap`,
  `parallelReduce`, `spawn`, `expose`, `region`, ...) refuse one (NL2734).

<!-- nish:err NL2585 -->
```ts
const apply = (f: (x: i32) => i32, x: i32): i32 => f(x);

export const main = (): i32 => {
  let k = 3;
  k = k + 1;
  return apply((x) => x + k, 1);   // reads the `let` `k`: bind `const kNow = k` before the call
};
```

### Function references

A **top-level function**, or an **arrow written inside a function**, is a value
of a function type written through an alias. It can sit in a local, a field, an
array element or a return value, be passed for an alias-typed parameter, called
and, while no closure is stored as that type, compared with `===` / `!==`. In a
generic function or a method of a generic class an arrow is no such value, even
one that captures nothing (NL2876): name a top-level function there.

<!-- nish:ok -->
```ts
type Op = (x: i32) => i32;

const inc = (x: i32): i32 => x + 1;
const square = (x: i32): i32 => x * x;

class Stage {
  op: Op;
  constructor(op: Op) { this.op = op; }
  run(x: i32): i32 { return this.op(x); }
}

export const main = (): i32 => {
  const ops: Op[] = [inc, square];
  const s = new Stage(ops[1]);
  console.log(`${s.run(3)}`);            // 9
  s.op = inc;
  console.log(`${s.run(3)}`);            // 4
  console.log(`${s.op === inc}`);        // true
  return 0;
};
```

<!-- nish:err NL2876 -->
```ts
type Op = (x: i32) => i32;
const pick = <T>(value: T): i32 => {
  const op: Op = (x: i32): i32 => x * 2;   // declare it at the top level and name it
  return op(1);
};
export const main = (): i32 => pick("a");
```

- **A top-level function, an arrow, or a closure.** Outside generic code, an
  arrow inside a function that reads nothing of it is lifted to a top-level
  function and is a reference; one that reads `const` locals or parameters is a
  closure that carries them, except where the table above refuses it (NL2731).
  `===`, `indexOf` or `includes` where both sides may hold one arrow is refused (NL2875),
  since JavaScript makes a new function each time an arrow runs. So are a
  generic (NL2725), `async` (NL2727), `declare` (NL2728) or rest-parameter
  (NL2729) function, one with a function parameter (NL2726), and a method
  (NL2732). A written function type has no rest, optional or defaulted parameter
  either: `(x: i32, y?: i32) => i32` is NL2729. A guard helper, a function
  taking a `MutexGuard`, is only ever called by name (NL2739).
- **A closure copies what it reads**, when the arrow is evaluated. Making,
  returning or calling one allocates nothing, nor does storing it in a local, a
  stack array or a stack object's field (pinned by `closure_no_alloc`); a `Map`,
  a heap object or a growing array that holds one allocates as for any value. It
  reads at most four `const` locals or parameters (NL2886), each a number,
  `boolean`, string, array or object (NL2888; not a scope, lock, guard or
  channel, NL2892). It may not read a `let` (NL2889), assign what it captured
  (NL2890) or read `this` (NL2891), so bind a `const` first. Once one is stored
  as a function type, no two values of that type are compared, named functions
  included, only one with `null` (NL2887). A closure is not sent on a `Channel`
  (NL2475), handed to C (NL2881) or the host (NL2733), given to a task (NL2893),
  or called in a task or a parallel body. An arrow at module level captures
  nothing, nor does an `async` one that is stored, returned or alias-typed
  (NL2731). In a generic function or a method of a generic class, an arrow
  captures only when it is given to an array method, to `Map` or `Set`
  `forEach`, or to a parameter whose function type is written out
  ([Closures](https://github.com/amritk/nish/blob/main/docs/LANGUAGE.md#closures)).

<!-- nish:ok -->
```ts
type Test = (n: i32) => boolean;

class Filter {
  keep: Test;

  constructor(keep: Test) {
    this.keep = keep;
  }
}

const atLeast = (min: i32): Test => (n: i32): boolean => n >= min;   // returned, with its own copy of `min`

export const main = (): i32 => {
  const limit = 10;
  const small = new Filter((n: i32): boolean => n < limit);   // stored in a field
  const adult = atLeast(18);
  console.log(`${small.keep(4)} ${adult(4)}`);                 // true false
  return 0;
};
```

- **No empty value but `null`.** `new Array<Op>(n)` is refused (NL2730);
  `Op | null` is allowed and `new Array<Op | null>(n)` fills with `null`. A
  call needs a `!== null` test first (NL2758); read a nullable field into a
  `const` and test that. A module `const` cannot hold a reference.
- **A `Map` value, not a key.** `Map<K, Op>`, `Map<K, Op[]>` and
  `Map<K, Op | null>` work; a call through what `get` returns dispatches over
  the functions stored into any `Map` value or array of that type. A
  function-type key is refused.
- **Not in a `Result` arm.** `Result<Op, E>`, `Result<Op | null, E>` and
  `Result<T, Op>` are refused (NL2762); `Result<Op[], E>` works, or return a
  class that holds the reference.
- **Called, compared, stored, passed — nothing else.** Not printed or
  interpolated (NL2737), ordered, joined or encoded as JSON.
- **A function argument**: a local, field or element holding one fills an
  inline function-typed parameter (`apply(ops[0], 3)`), read once at the
  call; a nullable one is refused until a `const` holding it is narrowed
  (NL2760); `parallelMap`,
  `spawn`, `expose`, `region` and the other runners that check their body take
  only a named function or arrow (NL2734).
- **A set that mixes keeping a pointer argument with leaving it alone.**
  When one function a reference can hold keeps a class, array or
  string argument (stores it, returns it, hands it on to a function that
  does) and another does not, a call through it
  that passes a fresh `new` or a local is refused (NL2736): every call would
  have to allocate that argument in the arena. An argument read out of a field
  or an element (`h.p`, `ps[i]`) is already on the heap, so the same call on
  it compiles. Otherwise call the keeping function by name.
- **A generic alias of a function type**, `type Derive<C, T> = (ctx: C) => T`,
  is the function type with its arguments put in at each use:
  `Derive<Todo, i32>` is `(ctx: Todo) => i32`. A generic function, class or
  constructor can take a `Derive<C, T>` parameter and store it; a call infers
  `C` and `T` from the reference argument's types. Type arguments are never
  written at a call site, and an alias is only a second name for its function
  type, so a type parameter that function type never uses is bound by nothing
  and the call is refused (NL2301): give every type parameter a place in it.
  Any other generic alias is NL1054.
- **It stays in the program**: in a `-o` library, a file the command line names
  cannot export a function (under `--no-strict-exports`, no file of the package
  can hold one, exported or not) whose parameter or return type holds one, nor a class a host-visible signature
  reaches (through a parameter, a result or another class's field) with a
  field of one (NL2733). A class no such signature reaches keeps its
  function-typed field. The sidecars `--emit-dts`, `--emit-napi` and
  `--emit-header` (and `--emit-hpp` and `--emit-rust`, which need it) follow
  `-o` with the same rule; `--link` can pass
  references between modules.

### Async functions

`async` compiles natively: a function that awaits becomes a frame and a resume
switch, one that awaits nothing a plain function, and `export async function
main` runs to its end, then finishes every task it spawned. A task waits on
the outside world only through `nish:async`: `await sleep(ms)`,
`await readable(fd)` or `await writable(fd)` (and their `...Within` forms)
suspend it while the executor runs the others.
`--emit-ts` writes it as Node async/await, where `spawn`ed tasks resume in
Node's order, not the native one. A call
that can fail answers `Promise<Result<T, E>>`: test the `Result` after the
`await`. The rules:

- `async` goes on a top-level `function` or an arrow, never a method
  (`NL1063`). Its return type is `Promise<T>` (`NL2655`), and `Promise<T>`
  appears nowhere else — not on a parameter, field, local or alias (`NL2654`).
- **`await` takes a direct call to an `async` function** (`NL2643` for a value,
  `NL2644` for a plain function's call), **at the top of a statement**: alone,
  as a `const`/`let` initializer, after `return`, or right of a plain `=`.
  Anywhere inside a larger expression is `NL2642`, so bind first:
  `const n = await load(1); console.log(n);`.
- An `async` call that is not awaited is `NL2645`: a promise is never a value.
  No `.then` (`NL2650`), no `Promise.all` or `Promise.race` (`NL2649`, or
  `NL2643` under an `await`), no `for await` (`NL2133`).
- Several at once: `import { awaitAll, spawn } from "nish:async"`, then
  `const [a, b] = await awaitAll(f(x), g(y))` (two to eight calls, one name
  each, `NL2647`). When every call answers a `Result`, the first `Err` cancels
  the others (their waits answer at once, `cancelled()` is true) and every
  answer is still bound; bind an `orReturn()` before the join (`NL2962`).
  `const [i, a, b] = await raceAll(f(x), g(y))` cancels the others when the
  first call ends, whatever it answers, and binds its position first, then
  every answer (`NL2963`); for a timeout, race an `async` function that awaits
  `sleep`.
  `spawn(f(x))` starts a task without waiting; `f` answers
  `void` or a `Result` (`NL2646`).
- No recursion through `await`, direct or mutual (`NL2648`): write a loop.
- An `async` arrow goes only to a parameter whose function type answers
  `Promise<T>` (`NL2639`), and only an `async` one goes there (`NL2640`).
- No `async` under a wasm target or `--profile wasi` (`NL2652`).
- `spawn(f(x))` runs `f` at once, until it first waits on the outside world,
  before it returns; Node runs `f` only to its first `await` and the rest
  after the spawning task yields. Do not rely on either order.

<!-- nish:err NL2642 -->
```ts
const load = async (id: i32): Promise<i32> => {
  return id;
};

const run = async (): Promise<void> => {
  console.log(await load(1));
};

export const main = (): i32 => 0;
```

### Data parallelism: `nish/threads`

`parallelMapInto(src, dst, f)`, `parallelMap(src, f)`, `parallelFrom(n, f)` and
`parallelReduce(src, f, identity)` run `f` on as many threads as the array is
long enough for; a short array stays on one, so don't guard by size. The import
turns on `--threads`.

<!-- allow-panics: calls `std/threads.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { parallelFrom, parallelMap, parallelMapInto, parallelReduce } from "nish/threads";

export const main = (): i32 => {
  const src = parallelFrom(3, (i) => `w${i}`); // a new array: w0 w1 w2
  const lens = parallelMap(src, (s) => toF64(s.length));
  const dst = new Array<f64>(lens.length);     // make once, reuse; src's length or more
  parallelMapInto(lens, dst, (x) => x * x);
  return toI32(parallelReduce(dst, (a, b) => a + b, 0.0)); // 12
};
```

- **`f` writes and prints nothing its caller can see** (NL2345), takes no lock,
  and reads only `const` locals and parameters around it, never a `let`
  (NL2500: `const kNow = k`). Answer the value; write after the call.
- **It answers** a number, a `boolean`, an enum, a `string` or an array of the
  first three; never an object, a `Map` or a `string[]` (NL2348). A reduce folds
  only the first three, with an associative `f` and its true identity.
- **What `f` allocates is freed per element**, and each element pays for it
  (warning NL9012).

[More](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/threads.md#one-function-over-an-array-parallelmapinto-and-parallelreduce);
everything below ships in [`std/threads.ts`](../std/threads.ts).

### Tasks, locks and counters: `scope`, `Mutex`, `AtomicI32`

<!-- nish:ok -->
```ts
import { AtomicI32, Mutex, MutexGuard, scope } from "nish/threads";

class Stats {
  count: i32 = 0;
}
const bump = (g: MutexGuard<Stats>): void => { // a helper under the caller's lock
  const n = g.value.count;
  if (n < 1000) {                              // the bound `+ 1` needs
    g.value.count = n + 1;
  }
};
const square = (n: i32): i64 => toI64(n) * toI64(n);

export const main = (): i32 => {
  const stats = new Mutex<Stats>(new Stats()); // a fresh value
  const hits = new AtomicI32(0);
  const out: i64[] = [0];
  {
    using s = scope();
    if (out.length > 0) {
      s.spawn(square, 12, out, 0);             // out[0] = square(12)
    }
    s.spawn(() => {
      hits.add(1);
      using g = stats.lock();                  // held to the end of the block
      bump(g);
    });
  }                                            // every task has run
  using g = stats.lock();
  if (out.length > 0) {
    console.log(`${out[0]} ${g.value.count} ${hits.load()}`); // 144 1 1
  }
  return 0;
};
```

- **Tasks run when the block ends.** From the first `spawn` to there, don't
  touch a destination's elements (NL2394), read an atomic (NL2513), write memory
  a task reads, or take a lock tasks share (NL2472). A `scope()` needs `using`
  (NL2388); a task follows a parallel `f`'s rules but may lock and send, not
  open a scope or call a parallel function. An answer's destination is a fresh
  `const` array that is only indexed, walked with `for...of`, measured with
  `.length`, given as a destination or used through `push`, `pop`, `indexOf`,
  `includes`, `join`, `set` or `fill`: never pass, bind, return or `slice` it, or call a
  method that takes a callback (NL2394).
  Deep recursion: `scopeWithStack(bytes)`, whose `s.join()` you must test
  (NL2852).
- **A guard is only `g.value`**, its fields and elements. Only a number,
  boolean, enum or `string` read through it may be passed, bound, stored or
  returned. Anything else it reaches (`g.value`, `g.value.xs`) is only the base
  of a further field or element, never walked with `for...of` (NL2467); read a
  `string | null` through `?.`. Do not bind, store or return `g` itself
  (NL2466). Hand it, once per call, only to a top-level, non-generic function
  named at the call whose parameter is a `MutexGuard<T>`, like `bump`, never to
  a method or constructor (NL2536). Call only a string's methods through it
  (NL2469). Store only numbers, booleans, enums and strings, and `null` only
  into a `string | null` slot (NL2537). One lock at a time, with no scope,
  parallel call or receive under it.
- **An atomic** has `load`, `store`, `add`, `sub`, `min`, `max`, `exchange` and
  `compareExchange`; updates answer the old value. `AtomicI64` holds an
  `i64`; many counters go in one `AtomicI32Array` or `AtomicI64Array`,
  `bins.add(i, 1)`. Add once per batch, not per value.
- **Make updates commute** (an integer sum, not an `f64` one): the order is the
  scheduler's.

[Scopes](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/threads.md#different-tasks-at-once-using-s--scope),
[`Mutex`](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/threads.md#sharing-a-value-mutext),
[atomics](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/threads.md#counting-without-a-lock-atomici32-and-atomici64).

### Passing values between tasks: `Channel<T>`

<!-- nish:ok -->
```ts
import { Channel, scope } from "nish/threads";

const produce = (ch: Channel<i32>): void => {
  ch.send(7);                    // never waits
};

export const main = (): i32 => {
  const ch = new Channel<i32>(); // a `const` right before its scope
  {
    using s = scope();
    s.spawn(produce, ch);
  }
  let last: i32 = 0;
  for (const x of ch) {          // ends once every sender has returned
    last = x;
  }
  return last;
};
```

It carries a number, a `boolean`, an enum or a `string`. One receiver: the
parent after the block, or one task spawned after every sender (NL2481). Hand it
to a top-level function as its argument or a field of it, never to an arrow
(NL2484). [More](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/threads.md#passing-values-channelt).

What leaves a thread is copied: scalars, enums, strings and scalar arrays only.
`nish --fix` writes the usual repairs; the
[refusal table](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/threads.md#refused-and-what-to-write-instead)
has a compiling example per code.

### Calling C

`declare function name(params): T;` declares a C function the program calls. It
has no body, the symbol is the identifier unmangled, and two declarations of
one name must agree.

<!-- nish:ok -->
```ts
declare class Timespec {
  sec: i64;
  nsec: i64;
}
declare function clock_gettime(clock: i32, ts: Timespec): i32;
declare function write(fd: i32, buf: readonly u8[], n: u64): i64;
declare function strerror(errnum: i32): string | null;

export const main = (): i32 => {
  const now = new Timespec();           // zero-filled, lent by pointer
  const failed = clock_gettime(1, now);
  const hi: u8[] = [104, 105, 10];
  write(1, hi, toU64(hi.length));       // a buffer, then its u64 count
  console.log(strerror(2) ?? "unknown error");
  return failed;
};
```

- **What crosses.** A parameter is a scalar, a `CPtr`, a `string`, a buffer
  with its count or a `declare class`; a return is a scalar, `void`, a `CPtr`,
  a `string` or an opaque `declare class`. A C struct passed or returned itself,
  not by pointer, is `ByValue<T>` of its `declare class`, only on a
  `declare function` (NL2960); a bare struct result is NL2742.
  Packed, aligned, bitfield and union layouts are `CPacked`, `CAligned<N>`, `CSized<N>`, `CBits<T, N>` and
  `CAt<T, Offset>` on a `declare class`; a tagged C union is a field of type `A | B`, whose read may panic (`ffi-tag`). Any other array, a Nish class and an interface are refused.
- **A variadic C function ends in `...args: CVarArg[]`**, after at least one
  named parameter: `declare function printf(format: string, ...args: CVarArg[]): i32`.
  Declaring `printf`, `open` or another variadic function of the C library the
  compiler lists without it is NL2986. An argument is an `i32`, `i64`, `u32`, `u64`, `f64`, `string` or `CPtr`;
  narrower integers and `boolean` widen; write `toF64(x)` for an `f32` (NL2992).
- **A `printf` format is a string literal** (NL2997) checked against its
  arguments (NL2994, NL2996): `%d` an `i32`, `%u` a `u32`, `%lld` an `i64`,
  `%llu` a `u64`, `%f` an `f64`, `%s` a `string`, `%p` a `CPtr`. `%n` is
  refused (NL2995). Type your own function's format `CFormat<"printf">`. A
  `scanf` argument is a `CPtr` (NL2993).
- **A buffer** is a `u8[]`, `u16[]`, `u32[]`, `i32[]` or `f32[]`, `readonly` for
  C's `const`, never `| null` (NL2552). Each run of adjacent buffers, all
  of one type (else NL2824), is followed by one `u64`, the count in elements
  (missing NL2549, other type NL2550). A count past a buffer's end is an `ffi-length` panic: pass
  `toU64(buf.length)` of the buffer itself.
- **A `string` argument is lent** for the call: C may not keep or write it. One
  holding a NUL byte panics (`ffi-nul`): pass a literal with no NUL, or rule it
  out with `includes("\u0000")` or `indexOf("\u0000")`. **A `string` result is copied** and never
  freed. Declare it `string | null` with `??`, since a `NULL` would panic; one
  the caller must `free` is `CPtr | null`.
- **A callback** is a parameter `(row: CPtr | null, n: i32) => i32`, passed a
  top-level function by name, not an arrow or a variable. C may call it only
  during the call (`ffi-callback` panic). `null` needs the parameter declared
  `((…) => …) | null` (NL2941).
- **A `declare class`** is a C struct in declaration order: fixed-width
  integers, `f32`, `f64`, `CPtr` and nested ones, fields only, no `number`
  (NL2755). One with fields is not itself exported (NL2746). An export may name
  it for a C host (`--emit-header` defines the struct), not under `--emit-dts`,
  `--emit-napi` or wasm (NL2756). One module may `export declare function` and an
  opaque `export declare class Handle {}` for others to import; they are not
  re-exported.
- **A C variable** is `declare const name: T` (read) or `declare let name: T`
  (read and write), with no initialiser. Copy it to a local before a `!== null`
  test. A `char *` is a `CPtr`; `errno` is `cErrno()`. An import of one only
  reads it (NL2929): the declaring module writes it. A struct is
  `declare const origin: Point & CPtr`, copied by `readStruct(origin)` and not
  exported (NL2930). No write in a program with threads (NL3069), and no C
  variable at all on wasm32 (NL2920).
- **A C array** is `declare const table: CAddress`: its address, a `CPtr` never
  `null`, read with `readCString` or `readCBytes` and never assigned (NL2943).
- **`nish:unsafe`** has `readCString(p)`, `const s: Stat = readStruct(p)` and
  `cErrno()` (read it straight after the call). The first two panic on `NULL`,
  so the no-panic default refuses them.
  `readCBytes(p, n)` copies `n` bytes to a `u8[]` and `writeCBytes(p, src)`
  copies one to `p`. Neither tests `p`; a negative `n` panics.
- A nullable pointer in a variable is not a `CPtr | null` argument (NL2539):
  pass the literal `null` or narrow it.
- **A class with a `CPtr` field is a handle class.** Open it with
  `using f = new File(p)`, which closes it at every exit of the block; never
  close it yourself, copy it to a local or capture it. Its owned fields are
  `readonly` and set first in the constructor. `[Symbol.dispose]` closes the
  pointers only: the compiler closes a handle-class field itself.
  Neither a panic nor `process.exit` closes it. An export may name it for a C
  host, which closes it with the header's `<Class>_free`. Rules: `LANGUAGE.md` → "A handle class".
- **A handle opened from a lent handle closes before it** (NL2939): never
  return a child from the function whose `using` opened its parent, and in a
  class that owns both declare the parent's field first. A factory borrows the
  parent as a parameter: `const mk = (g: Gpu): Buf => new Buf(g)`.
- **A page links C too** (`--target wasm32`): pass `--emit-link <file>` to
  `nish` and `--link-file <file>` to `build.sh`. Declare a `size_t` as `u32`
  there. No C variable and no `cErrno`: return the value from a function.
  A C function and a `--host` function cannot share a name (NL3074).
- **A function the page's own TypeScript supplies is no `declare function`**:
  import it from the module named by `--host`, where scalars, enums,
  `HostHandle<"kind">` and buffer windows cross.
- A function that calls C, and all above it, loses `readnone` and `willreturn`.

<!-- nish:err NL2549 -->
```ts
declare function SHA256(d: readonly u8[], n: u64, md: u8[]): CPtr;

export const main = (): i32 => {
  return 0;
};
```

More: [Calling C from Nish](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/interop.md#calling-c-from-nish-declare-function),
[bindings from a header](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/c-import.md),
[`nish.d.ts`](../runtime/nish.d.ts).

### Module constants

<!-- nish:ok -->
```ts
const TOKEN_NAME: i32 = 1;
const TOKEN_END: i32 = TOKEN_NAME + 1;
export const PROMPT: string = "> ";
```

A top-level `const` names a value the compiler already knows. **No symbol is
emitted and no initialiser runs** — every use lowers to the value itself.

- The **type annotation is required**, and so is an initialiser.
- The type must be a number type (`i32`, `i64`, `i8`, `i16`, `u8`, `u16`, `u32`, `u64`,
  `f32`, `f64`, `number`), `boolean`, or `string`. A class or interface
  constant would need an allocation, and there is no code to run it.
- The initialiser is literals, other constants (declared above it, or
  imported), arithmetic over them — on integers the shifts and bitwise
  operators too — and the conversions `toI32` … `toF64`. Any other call, a
  local — anything else — is rejected. The one `new` allowed is module
  storage, below.
- Folding uses the language's own arithmetic, so a constant is the value the
  same expression gives at run time: a signed overflow is an error rather
  than a wrap, unsigned arithmetic wraps, `1 / 0` is refused at compile time,
  and `const M: u64 = (toU64(HI) << 32) | toU64(LO)` is exact.
- An `i64` or `u64` literal is read exactly, past 2^53 too, in a constant
  and in a function body alike (`const MASK: u64 = 0x1111111111111111`,
  `const lo: i64 = -9223372036854775808`); only one outside the type, or an
  exponent literal past 2^53 (`2e16`, already rounded), is refused.

### Module storage

<!-- nish:ok -->
```ts
const SCORES = new Int32Array(4);

const sum = (xs: Int32Array): i32 => {
  let total: i32 = 0;
  for (const x of xs) {
    if (x < 0 || x > 1000000 || total > 1000000000) {
      return -1;                                     // outside the range of a score
    }
    total += x;
  }
  return total;
};

export const main = (): i32 => {
  SCORES[0] = 30;
  SCORES[3] = 4;
  console.log(`${sum(SCORES)} ${SCORES[1]}`);   // 34 0
  return 0;
};
```

A top-level `const` holding `new Array<T>(n)` or a typed-array `new` of a
constant length is **module storage**: a static, zero-filled array that keeps
its values between calls, with no initialiser that runs. It is the only
state a module keeps (there is no top-level `let`).

- The length is a constant from 1 to 16,777,216, at most 256 MiB in all. The element is pointer-free:
  a number, `boolean`, an enum or range whose zero is a member, a
  `HostHandle`, or an interface no class implements with fields of those.
- **It never grows or moves**: no method call on it (`push`, `pop`, `sort`,
  NL2688) and no `length =`. Keep a count beside it.
- **Its name is a place, not a value**: index it and read `length`; never bind,
  store or return it. Lend it only to a parameter spelled with a typed-array
  name (`xs: Int32Array`) or to a host function's buffer window. A record
  element is a place too: `bodies[i].x = 1` and `bodies[i] = bodies[j]` are
  fine, `const b = bodies[i]` is refused; pass the index.
- Under `--profile wasm-host` the page reads and writes it through `layout`
  and `views()` in the `.d.ts`. The rules: `LANGUAGE.md` → "Module storage".

### Classes and interfaces

<!-- nish:ok -->
```ts
interface Shape { width: i32; height: i32; }

class Rect implements Shape {
  width: i32;
  height: i32;
  label: string = "r";

  constructor(width: i32, height: i32) {
    this.width = width;
    this.height = height;
  }

  area(): i64 {
    return toI64(this.width) * toI64(this.height);   // two `i32`s multiply into an `i64` without overflow
  }
}

const describe = (s: Shape): i64 => toI64(s.width) + toI64(s.height);

export const main = (): i32 => {
  const r = new Rect(3, 4);
  console.log(`${r.area()} ${describe(r)}`);
  return 0;
};
```

- Fields need annotations; an initializer must be a **literal** of the field's
  type. Layout is declaration order, exactly as clang lays out the same C
  struct.
- At most one constructor, no parameter properties, no overloads (outside
  [the compatibility dialect](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/compat.md)). **Definite
  assignment** is checked syntactically: after the constructor returns every
  field holds a value, and reading `this.f` before every field is assigned is
  an error.
- Methods need a body and an explicit return type. `readonly` fields may be
  assigned only as `this.f = v` in their own class's constructor.
- `===` / `!==` on two values of one class is pointer identity; `<` and friends
  are rejected.
- **No inheritance.** `extends` and `super` are rejected in every spelling.
- An **interface** is a struct of fields that may also declare plain method
  signatures, `area(): i32;` — no bodies, no `extends`, no `new`. Every
  class that `implements` it defines each signature with the same types, and
  a signature is called through `<T extends I>` or a `Dyn<I>` (`nish:dyn`),
  never on a plain `I`.
- **`class C implements I` requires `I`'s fields to be `C`'s first fields**, in
  order, with identical types; `C` may declare more after them. A `C` then
  converts to an `I`, or to a `Dyn<I>` (`nish:dyn`), wherever one is expected.
  **`implements` is the only widening in the language**, and nothing converts back — no downcast, no `instanceof`.

### An array of records is one contiguous block

`Point[]` where `Point` is a class or interface stores the records themselves,
back to back — not an array of pointers. So `ps[i]` is an *interior* pointer,
and `push` may move the whole block to grow it. **Holding an element across a
`push` on the same array is therefore refused**, because the write would land
in the old storage:

<!-- nish:err NL2290 -->
```ts
interface Point { x: i32; }

export const main = (): i32 => {
  const ps: Point[] = [{ x: 1 }];
  const p = ps[0];
  ps.push({ x: 2 });
  p.x = 3;
  return 0;
};
```

Index again after the `push` instead of holding the element across it:

<!-- nish:ok -->
```ts
interface Point { x: i32; }

export const main = (): i32 => {
  const ps: Point[] = [{ x: 1 }];
  ps.push({ x: 2 });
  if (ps.length > 0) {
    ps[0].x = 3;
    console.log(`${ps[0].x}`);
  }
  return 0;
};
```

### A tree links first child and next sibling

A tree node keeps `first` and `next` links, **not a `kids: Node[]` per
node**. Every `kids` is a 24-byte header plus a block that doubles as it
grows, and the blocks it outgrows stay in the arena; a walk over `kids`
follows two pointers per child where the links follow one. On a 4M-node
tree the links took 0.52x the memory and 0.68x the time of `kids`.

<!-- nish:ok -->
```ts
class Node {
  kind: i32;
  parent: Node | null;
  first: Node | null = null;
  next: Node | null = null;

  constructor(kind: i32, parent: Node | null) {
    this.kind = kind;
    this.parent = parent;
  }
}

// `last` is the parent's last child so far, or null before the first.
const add = (parent: Node, last: Node | null, kind: i32): Node => {
  const kid = new Node(kind, parent);
  if (last === null) {
    parent.first = kid;
  } else {
    last.next = kid;
  }
  return kid;
};

// -1 marks a tree whose total leaves the range it is for.
const sum = (n: Node): i32 => {
  let s = n.kind;
  let kid = n.first;
  while (kid !== null) {
    const k = sum(kid);
    if (s < 0 || s > 1000000000 || k < 0 || k > 1000000000) {
      return -1;
    }
    s = s + k;
    kid = kid.next;
  }
  return s;
};

export const main = (): i32 => {
  const root = new Node(1, null);
  const a = add(root, null, 2);
  add(root, a, 3);
  add(a, null, 4);
  console.log(`${sum(root)}`);
  return 0;
};
```

- Where a pass needs a node's children by index, keep a child count and a
  `Node[]` filled once, when the node is complete, not pushed to as each child
  arrives. `new Array<Node>(n)` is refused for a class, so fill it with `push`
  in one go.
- A **hot, closed table** (a token stream, a type or symbol table) uses
  **columns**: one `i32[]` per field, each `new Array<i32>(n)` at its final
  length, a row an `i32` index, `-1` for none. Write one out per type; no
  generic `Pool<T>`. Measured: 0.32x the memory and 0.63x the time of `kids`.
- `uncheckedGet` / `uncheckedSet` belong in that table's code only: an index
  out of range there is undefined behaviour, not a panic.

<!-- nish:ok -->
```ts
import { uncheckedGet, uncheckedSet } from "nish:unsafe";

// One column per field, each allocated once at its final length.
class Tokens {
  kind: i32[];
  start: i32[];
  count: i32 = 0;

  constructor(capacity: integer<0, 1048576>) {
    this.kind = new Array<i32>(capacity);
    this.start = new Array<i32>(capacity);
  }

  add(kind: i32, start: i32): i32 {
    const id = this.count;
    if (id >= this.kind.length) {
      return -1;
    }
    uncheckedSet(this.kind, id, kind);
    uncheckedSet(this.start, id, start);
    this.count = id + 1;
    return id;
  }
}

export const main = (): i32 => {
  const t = new Tokens(3);
  t.add(7, 0);
  t.add(9, 4);
  let s = 0;
  for (let i = 0; i < t.count; i++) {
    const kind = uncheckedGet(t.kind, i);
    const start = uncheckedGet(t.start, i);
    if (kind < 0 || kind > 1000 || start < 0 || start > 1000000 || s > 1000000000) {
      return 1;                     // a kind or an offset out of its range
    }
    s = s + kind * start;
  }
  console.log(`${s}`);   // 36
  return 0;
};
```

### Object literals

An object literal takes its type from context — a variable annotation, the
enclosing function's return type, the parameter it is passed to, the field it
is assigned to, or a field of an enclosing literal. It must set every field
exactly once, with plain identifier keys.

<!-- nish:ok -->
```ts
interface Pair { first: i32; second: i32; }

const swap = (p: Pair): Pair => ({ first: p.second, second: p.first });

export const main = (): i32 => {
  const p: Pair = { first: 1, second: 2 };
  console.log(`${swap(p).first}`);
  return 0;
};
```

The context reaches every property value: a nested object literal, a `null`, a
numeric literal, which takes the field's type (above), and an array literal, so
`{ xs: [] }` fills an array field.

A class with methods is made only by `new`: a literal typed as one would be a
plain object under Node, without the methods (NL2556), and so is an
interface that declares method signatures (NL2908). A class with fields
alone, and an interface of fields alone, still take a literal.

<!-- nish:err NL2556 -->
```ts
class Counter {
  n: i32;
  constructor(n: i32) {
    this.n = n;
  }
  get(): i32 {
    return this.n;
  }
}

export const main = (): i32 => {
  const c: Counter = { n: 5 }; // write `new Counter(5)`
  return c.get();
};
```

### Type aliases and enums

<!-- nish:ok -->
```ts
type Byte = u8;
type Bytes = Byte[];

enum Kind {
  If = 1,
  While = 2,
}

const name = (k: Kind): string => {
  switch (k) {
    case Kind.If:
      return "if";
    default:
      return "while";
  }
};

export const main = (): i32 => {
  console.log(name(Kind.If));
  return 0;
};
```

- A `type` alias is a second name for an existing type, **not a type of its
  own** — the same program with and without its aliases emits byte-identical
  IR. A generic alias is refused (NL1054) unless it aliases a function type,
  `type Derive<C, T> = (ctx: C) => T`, which is instantiated at each use
  ([Function references](#function-references)); built-in names may not be
  aliased.
- A numeric `enum` is a **distinct type** represented as `i32`, and that is the
  point: `Kind` and `i32` never convert in either direction. A member is an
  integer literal that fits `i32`, or has no value and is the one before it plus
  one (the first is `0`); an enum has at least one member, no two of one name, and
  a computed value or a mix with strings is refused (NL1043). `===` and `!==`
  are the **only** operators — no `<`, no arithmetic, no bitwise, so **bit flags
  stay `i32` module constants**. A `switch` takes an enum, with that enum's
  members as its only labels, and a member is also a type: a field
  `readonly kind: Kind.While = Kind.While` holds nothing else (NL2519).
- A **string enum** gives every member a string literal (`Admin = "admin"`),
  and is just as distinct: it is stored as its member's `i32` ordinal, `===`,
  `!==` and `switch` compare ordinals, and `String(r)` is the only way to its
  string (no allocation). `Role` and `string` never convert either way:
  `r === "admin"` is NL2788, `const s: string = r` and `` `${r}` `` NL2789,
  `const r: Role = "admin"` NL2790.
  Mixing string and numeric members is NL1043, a member without a value NL1064,
  a template or computed value NL1065/NL1066, two members of one string NL2786,
  a value that is not valid UTF-8 NL2787. A `Role | null` is NL2010. There is
  no `Role.parse` yet: test `s === String(Role.Admin)` per member, or decode it
  with typed JSON.

<!-- nish:ok -->
```ts
enum Role {
  Admin = "admin",
  Guest = "guest",
}

const parse = (s: string): Role => (s === String(Role.Admin) ? Role.Admin : Role.Guest);

const rank = (r: Role): i32 => {
  switch (r) {
    case Role.Admin:
      return 2;
    default:
      return 1;
  }
};

export const main = (): i32 => {
  const r = parse("admin");
  console.log(`${String(r)} ${rank(r)}`);
  return r === Role.Admin ? 0 : 1;
};
```
- **A member is also a type.** `Kind.While` as an annotation is a slot that
  holds exactly that member, as a union's tag field does. Only the member's own
  constant (or a value already of that member type) enters it; any other
  member, or a `Kind` value, is NL2519. A member type converts to its enum, and
  a read of one *is* the enum, so it compares, switches and passes as a `Kind`.
  A generic call takes the member's constant where the member type is wanted
  (`fold(xs, Kind.Array)` with `xs: Kind.Array[]`), but binds a type parameter
  only from the arguments, so `id(Kind.Array)` into a `Kind.Array` slot binds
  `T` to `Kind` and is refused: pass a value already of the member type. An
  unannotated `let` keeps the member type of a value already of it, and widens
  the constant to `Kind`; so do a ternary, an array literal, `??` and an arrow's
  result. Arms or elements that differ where one is a member type or an array
  of one (`c ? a : k`, `[a, Kind.Array]`) are refused: annotate the variable.
  `new Array<Kind.Array>(n)` zero-fills, so it is NL2520 unless the member is 0;
  build such an array with `[]` and `push`. A `parallelMap`, `parallelFrom` or
  `parallelReduce` body answering one is NL2521: answer `Kind` instead.

<!-- nish:ok -->
```ts
enum Kind {
  Scalar,
  Array,
}

class ArrayNode {
  readonly kind: Kind.Array = Kind.Array;
  size: i32 = 0;
}

const isArray = (k: Kind): boolean => k === Kind.Array;

export const main = (): i32 => {
  const n = new ArrayNode();
  return isArray(n.kind) ? 0 : 1;
};
```

<!-- nish:err NL2519 -->
```ts
enum Kind {
  Scalar,
  Array,
}

const pick = (k: Kind): Kind.Array => k; // a `Kind` could be any member

export const main = (): i32 => (pick(Kind.Array) === Kind.Array ? 0 : 1);
```

- **Both can be exported.** `export enum Kind` is imported like a function,
  `import { Kind } from "./kinds"` (or renamed with `as`), and in the
  importer it *is* the exporter's `Kind`: the members fold to the exporter's
  integers and a `Kind` value crosses a call as itself. A second module's own
  `Kind` is a different type, however alike. `export type Conn = Socket | null`
  is imported the same way, and is resolved in the module that wrote it, so the
  importer need not import `Socket`. A module does not re-export an enum or
  alias it imported.
- Both are top-level only.

### Discriminated unions

<!-- nish:ok -->
```ts
enum Kind {
  Circle,
  Square,
}

class Circle {
  readonly kind: Kind.Circle = Kind.Circle;
  r: f64 = 3;
}

class Square {
  readonly kind: Kind.Square = Kind.Square;
  side: f64 = 4;
}

type Shape = Circle | Square;

const pick = (round: boolean): Shape => (round ? new Circle() : new Square());

export const main = (): i32 => {
  const shapes: Shape[] = [pick(true), new Square()];
  let circles = 0;
  let area: f64 = 0;
  for (const s of shapes) {
    if (s.kind === Kind.Circle) {
      if (circles < shapes.length) { // a count of shapes never passes their number
        circles = circles + 1;       // `s` is a `Circle` here
      }
      area = area + 3 * s.r * s.r;
    } else {
      area = area + s.side * s.side; // and a `Square` here
    }
  }
  return circles === 1 && area === 43 ? 0 : 1;
};
```

- A **variant** is a class or interface, not generic, whose **first field is
  its tag**, of one enum member type: `readonly kind: Kind.Circle =
  Kind.Circle`. All variants of a union take their tags from one enum, under
  one field name, with different members; a union names at least two. Each
  broken rule has its code (NL2522–NL2527); a tag that is not `readonly` is
  NL2535, one typed as the whole enum (`readonly kind: Kind`) NL2559. Any
  other union is still NL1053.
- A union is a local, parameter, field, return, array element, or nullable
  (`Shape | null`), and a `Map`'s value is any of those (`Map<string, Shape>`,
  `Map<string, Shape[]>`, `Map<string, Shape | null>`), and a type argument:
  `Box<Shape>`, `Stack<Shape>`, a generic call binding `T` to a union,
  `Result<Shape, E>` / `Result<T, Shape>`, and `nish/map`'s `getOrInsert` /
  `reserve` on a `Map<K, Shape>`. An alias may name another union, which is flattened. A
  variant, or a smaller union, converts into it wherever the union is
  expected — argument, `return`, `push`, an annotated array literal, a
  ternary arm or `??` default whose other side is the union, and a generic's
  `T` bound to it (`new Box<Shape>(new Circle())`, `Ok(new Square())`). A class that
  implements an interface variant converts to that interface first. A union
  crosses modules but not a sidecar (NL4009).
- **Test the tag to read a variant.** Before a test, the tag is the only
  member (NL2528 for anything else, even a field every variant has). A test of
  a local's or parameter's tag narrows it as `tsc` does: `if`/`else`, a
  ternary, `&&`, `||`, `!==`, an early `return`/`break`/`continue`, each
  `case` of a `switch (s.kind)`, and composed with `s !== null &&`. Two or
  more variants left still give only the tag; an assignment drops the
  narrowing. Where `a || b` held (or `a && b` failed), the variable is what
  either side proved, `Circle | Square` after two tag tests. Past an `if`, the
  variable is what the arms that fall through left it (an `else if` chain
  that returns leaves the variant no test named), including what a test nested
  in each arm proved: two arms that each return when `s.kind === Kind.A` leave
  `s` not a `VA`; a `switch`'s exits join the same way. A path does not narrow the
  union (`h.s.kind` then `h.s.r` is NL2558): copy it into a local and test
  that. The tag read through a path (`h.k`, `this.k`, `h.s.kind`,
  `xs[0].kind`, `xs[i].kind`) does stay narrowed for later comparisons, until a store to
  the path, a prefix of it or its root. An index `i` is part of the path when
  it holds one value: a parameter, a `const` (`const i = 0` makes `xs[i]` the
  path `xs[0]`, and so does `const j = i` after it), a module constant
  (`const IDX: i32 = 0` makes `xs[IDX]` the path `xs[0]`), or a `let` nothing
  assigns; through a `let` that is assigned
  or stepped, `xs[i]` is not narrowed, and `xs[j] = t` drops nothing. A read where every variant was excluded is
  NL2557.
- The tag reads as the enum: `const k: Kind = s.kind` — annotate it,
  `const k = s.kind` is NL2530. `k` holds only the variants' members. A
  union is read-only, even for a field every variant has (NL2529). Comparing
  the tag (or such a `k`) with a member it cannot hold — one no variant has,
  or one a test already excluded — is NL2531, a `case` for one NL2532.
- A `switch` whose subject reads a variant's tag field (`s.kind`,
  `h.shape.kind`, `xs[i].kind`, the receiver typed as the union) and whose
  labels name every variant, with no `default`, is complete: if every
  clause returns, it ends a function that returns a value, and its unmatched
  case is `unreachable` in the IR. A statement after it is unreachable code
  when every clause returns; a clause's `break` reaches it.
  With a variant unnamed it is the missing-return error, as TS2366. A
  `switch (k)` on an enum variable (a parameter, or `const k: Kind = s.kind`,
  `let` or `const`), or on an enum field assigned from a tag
  (`b.k = s.kind`), is never complete, whatever its labels
  (C may pass an enum any `i32`): give it a `default` or return after it.
  A path's tag a test narrowed (`h.s.kind` after
  `if (h.s.kind === Kind.A) return`) needs every tag of the whole union; a
  narrowed union local is complete with the variants left to it.
- An enum variable, a parameter `k: Kind` as much as such a tag local, narrows
  on `k === Kind.A` / `!==` in the same forms as a union, `switch (k)`
  included: after `if (k === Kind.A) return`, `k === Kind.A` is NL2531.
  Narrowed to one member, `let j = k` is a `Kind.A`; to several,
  `const j = k` is NL2530 (annotate it `Kind`). `s.kind === k` narrows `s`
  to the variants of `k`'s members where they are equal. An enum local an
  `if`, ternary, loop or `switch` stores into holds, after it, what it held
  or any member stored; after a `switch`, what its exits left (each `break`,
  the last clause's end, and the unmatched case when there is no `default`);
  after a loop, what its condition leaves false at the head, joined until it
  no longer changes, and each `break`, as `tsc` reads it. In a loop, a
  local or a path `h.k` in a shape LANGUAGE.md lists under "Accepted here,
  refused by `tsc`" (a field read through an element, a swap) holds every member
  the body stored, or the whole type, so a few comparisons `tsc` refuses
  compile.
- **Refused by design:** unions as `Map`/`Set` keys (NL2353), a generic
  class as a variant (NL2522), covariant arrays (`Circle[]` is not
  `Shape[]`), inferred unions (an unannotated ternary or array of two
  variants, or one a generic call would infer: NL2172), a union meeting a
  constraint `<T extends I>` (NL2328), and a union inside a `Secret`
  (NL2428), a typed-JSON class (NL2486) or a C header / N-API signature
  (NL4009), generic instance or not.
- **Declare what you store.** A store of a value that is only some of the
  variants into a union slot is NL2534, because `tsc` would narrow the slot
  from there on. Declare the slot as the variant, or store a value of the
  whole union (a call returning `Shape`):

<!-- nish:err NL2534 -->
```ts
enum Kind {
  Circle,
  Square,
}

class Circle {
  readonly kind: Kind.Circle = Kind.Circle;
}

class Square {
  readonly kind: Kind.Square = Kind.Square;
}

type Shape = Circle | Square;

export const main = (): i32 => {
  const s: Shape = new Circle(); // tsc treats `s` as a Circle from here
  return s.kind === Kind.Circle ? 0 : 1;
};
```

### Modules

- `export` goes on `const` (function or constant), `class`, `interface`,
  `enum` and `type` declarations. No `export default`, no `export { … }`, no
  `export *`, no `export =`: each is refused by its own rule, once.
- The only import form is a **named import**:
  `import { square, cube as pow3 } from "./math"`. `.ts` is optional. Default
  imports, namespace imports, side-effect imports, type-only imports,
  `import x = require(…)`, import attributes (`with { … }`) and
  `import defer` are all rejected, each by its own rule and before anything
  is loaded. `type`, `as` and `from` are still names: `import { type } from`
  imports a function called `type`.
- A specifier is a relative path (`./x`, `../x`), a builtin module (`nish:fs`),
  a standard-library module (`nish/text`, `nish/pair`), or a **package name** (`hash`,
  `@scope/hash`, with a subpath after it if you want one).
- **A package is resolved through `node_modules` and compiled from source.**
  The package's `package.json` must offer the file under the `nish` export
  condition — `{"exports": {".": {"nish": "./src/index.ts"}}}` — and the mode
  gets a spelling of its own, `nish-i32` / `nish-f64`, for source that is only
  correct under one `--number-mode`. The mode-qualified condition wins wherever
  the package declares it. A package with none of the three, as most on
  npm, is `` Package `lodash` has no Nish entry point ``. One that offers only
  the other mode is `` supports Nish in f64 mode only ``, one whose
  `"engines": {"nish": ">=X.Y.Z"}` is above this compiler `` needs a newer
  compiler ``, and a `package.json` that is not JSON names its line and
  column — each with its own `--json` code (`NL3017`–`NL3021`).
- Anything exported may be renamed on import, classes and interfaces included:
  `import { Point as P }`. Only `P` is bound; a private class of the module may
  be called `Point`, except under `--no-strict-exports`. C headers and symbols
  still say `Point`. An error message may say either.
- Import cycles are allowed; a shared dependency is compiled once.
- **An exported function name is unique across the whole program**; two
  modules may each keep a *private* function or generic of one name (its
  symbol becomes `<module>$.<name>`, e.g. `helper$.add`), except under
  `--no-strict-exports`, where every function name is unique.
- **So is an exported class or interface name**, dependencies included; a
  *private* one may share its name with any other module's. The two are
  different types, whatever fields they share: a value of one is refused where
  the other is expected. Under `--no-strict-exports` every class and interface
  name is unique.
- **A host sees the exports of the files the command line names.** Each is an
  external C-ABI symbol. In a build for a host (`-o`, a sidecar, wasm), an
  exported function of a file they only import is importable inside the program:
  no sidecar declares it and its symbol is `hidden`, spelled as no C name is. The
  header may still define the struct of a class or interface that file declares.
  To hand the function out, name its
  file too (`nish api.ts util.ts …`) or export a function that calls it from a
  named file. `--no-strict-exports` hands over every function of the package
  instead. Every other function gets `internal` linkage so LLVM may inline or
  drop it.
- **So an exported function is not named after a C library function**
  (`write`, `read`, `free`, `exit`, `strlen`, `sin`, …, the list in
  `src/capabilities/c-symbols.ts`) and does not begin with `_`, `napi_` or `node_api_`: its symbol would
  replace the C one in the linked program, in a native, a wasm or an N-API
  build alike. `` `write` is the C library's `write`: an exported function of the program's own package keeps its name as its symbol, so the references the C library and the runtime make to that name would reach this function instead; rename it ``
  (NL3037). Name it `writeLine`, or leave it private: a private function with
  such a name gets a symbol ending in `$`.
- **Nor, in a wasm build, `memory`**: a wasm `--target`, `--profile wasi` or
  `--emit-dts` refuses it, because the `--profile wasm` module exports its
  linear memory under that name; wasi reserves it too, so a program that
  builds for wasi also builds as a freestanding wasm module. `` `memory` is the name a wasm module exports its linear memory under: an exported function of the program's own package keeps its name as its symbol, so the module would export two things named `memory` and no host could load it; rename it ``
  (NL3038). A native build keeps it.

## Statements

- **Conditions must be `boolean`.** There is no truthiness, in `if`, `while`,
  `for`, the ternary, `&&` or `||`.
- `let` / `const` need an initializer and take their type from it; an
  annotation must match **exactly**. `const` freezes the binding, not the
  contents: `xs[0] = 1` and `xs.push(1)` on a `const xs` are fine.
- `var` is forbidden.
- A local or a `for...of` head may destructure: `const { x, y: py } = p`,
  `let [a, , c] = xs`, `for (const { x, y } of points)`. Each name is one
  field read, or one bounds-checked element read (past the end panics; it is
  never `undefined`). No defaults, rests, nested patterns, computed keys or
  assignment patterns; no pattern over a `Map`, a `string` or a nullable
  value, and no pattern as a parameter (`const { w, h } = s` over a
  parameter `s` is fine). A module constant may not destructure either, because a
  module constant is a compile-time value folded into each use, and a
  pattern's names are reads of a receiver at run time.
- **Semicolons are optional**, where TypeScript would insert one: at a line
  break, before `}` and at the end of the file. It is TypeScript's rule, so a
  line starting with `(` or `[` continues the one before it, and `return`
  followed by a line break returns nothing. Here, the value left on the next
  line is an unreachable-code error rather than a silent bug.
- `for (init; cond; update)` with every clause optional, and
  `for (const x of xs)` over an **array**, a `Set`, a `Map`'s `keys()` or
  `values()` and a `Channel` — over an array `x` gets the element type and
  must not be annotated. The array's `length` is re-read each iteration, so a
  `push` inside the body extends the loop. `for...in`, `for await` and
  `for (x of xs)` over an existing `x` are each refused by name.
- `switch` takes an **integer or enum** discriminant; every `case` label is an
  integer constant expression of that type. A clause with statements **must not
  run into the next one** (NL2944): end it with `break`, `return`, `continue`,
  `process.exit` or `panic`. An *empty* clause is how `case 1: case 2:` shares
  a body, which narrows a union to all the variants its labels name. To do extra
  work first, put the shared part in a function both clauses call. A clause
  cannot declare a variable directly; wrap its body in a block.
- **No labels.** `outer: for (…)`, `break outer` and `continue outer` are
  refused (NL1069). Put the labelled statement in a function and `return` where
  the jump would leave it, as `firstPair` does below; for `continue outer`, put
  the inner loop in a function that returns whether to go on. Only
  the compatibility dialect accepts them, under `--compat`,
  `--compat=labels` or `"nish": { "compat": ["labels"] }` in `package.json` ([the compatibility dialect](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/compat.md#labels)).
- `process.exit(code)` and `panic(msg)` **terminate control flow**, so a
  non-`void` function may end with either.
- **Unreachable code is an error**, not a warning: anything after a `return`,
  `break`, `continue`, `process.exit`, an `if` whose branches all return, or an
  infinite loop.

<!-- nish:ok -->
```ts
const firstPair = (limit: i32, target: i32): i32 => {
  for (let i: i32 = 0; i < limit; i++) {
    for (let j: i32 = 0; j < limit; j++) {
      if (i * j === target) {
        return i * 100 + j;   // leaves both loops
      }
      if (j > i) {
        break;                // the next `i`
      }
    }
  }
  return -1;
};

const classify = (n: i32): i32 => {
  let score: i32 = 0;
  switch (n) {
    case 0:
      score = 10;
      break;         // required: a clause never runs into the next
    case 1:
    case 2:          // an empty clause shares the next body
      score = 1;
      break;
    default:
      score = -1;
  }
  return score;
};

export const main = (): i32 => {
  console.log(`${firstPair(10, 12)} ${classify(0)} ${classify(1)}`);   // 304 10 1
  return 0;
};
```

## Expressions

- Arithmetic `+ - * / %` takes **two numbers of one type**. `+` on two strings
  concatenates; `string + number` is rejected (use a template literal).
- **Integer division is checked**, Rust-style: a zero divisor, or `MIN / -1`,
  prints to stderr and exits 1. Float division is never checked.
- Bitwise `& | ^ ~` and shifts `<< >> >>>` take **integers of one type**.
  `>>` is arithmetic on a signed type and logical on an unsigned one; the shift
  count is masked to the operand width.
- `=== !==` on any two values of the same type: integers and booleans by value,
  `f64` by `fcmp` (so `x !== x` is true for `NaN`), **strings by content**,
  arrays and objects by **identity**.
- `< <= > >=` on two numbers of one type and nothing else — not booleans, not
  strings, not structs.
- **An assignment, `op=`, `++` or `--` is a statement, never a value**
  (NL2953, in both dialects): an expression statement, or the whole initializer
  or incrementor of a `for` header. To the right of `&&`, `||`, `??` or `?`, or
  in an `else if`, nest an `if` rather than storing on the line above, which
  would always run.
- `++` / `--` work on **numeric mutable locals only**, not fields or elements.
- Compound assignment `+= -= *= /= %=` requires a numeric target (so `+=` never
  concatenates strings); the bitwise forms need an integer target.
- **Forbidden**: `,` `in` `instanceof` `typeof` `delete` `void expr` `==`
  `!=` `**` unary `+`, `?.[i]` and `f?.()`, `?.` outside a chain that ends in
  `??`, and `??` on anything but a `T | null`, a `?.` chain or a `Map.get`
  result.
- Element access `a[i]` needs an array and a numeric index, and is
  bounds-checked (negative indices fail too). String-keyed access is forbidden.
  The index is a name, a literal, a call, a member or element access, or
  arithmetic or bitwise operators over those (`a[i & 3]`). A
  conditional is refused as the whole index or as an operand of a binary
  operator or `~`: compute it into a `const` first.
  The check comes off where the compiler proves the index in range — a loop
  condition `i < xs.length`, or `i < h.xs.length` on a field path — if
  nothing between the test and the access calls a function, stores to a field
  the path names, or reassigns its root.
- Array literals need one element type; `[]` needs a contextual `T[]`. Holes
  and spread are not supported.
- Template literals accept holes of type `string`, `number`, `i64`, `f64` or
  `boolean` — this is how you convert a number to a string.

## The builtins, in full

Call these with no import, except `misuse`, what `nish:unsafe`, `nish:secret`,
`nish:async`, `nish:simd`, `nish:compact` and `nish:region` export, and the
`nish/` modules; a user function of the same bare name shadows the builtin.
**This list is exhaustive**: a method not on it does not exist, so never invent
one. Every signature, errno and target is in the doc comments of
[`runtime/nish.d.ts`](../runtime/nish.d.ts): grep the name there before the
first use of a system call. The host, child, socket and Unix-socket calls are
for native builds: most are refused on wasm and throw under Node.

**Output.** `console.log(x)` and `console.error(x)` take exactly one
`string | number | i64 | f64 | boolean`, **statement position only**.
`write(s)` / `writeError(s)` take a `string` and add no newline.
`panic(message)` writes to stderr and exits 1.

**`Math`.** `f64` in and out: `sqrt` `floor` `ceil` `trunc` `sin` `cos` `tan`
`exp` `log` `pow(x, y)` `atan2(y, x)` `hypot(x, y)` `round(x)` `random()`,
`Math.PI`, `Math.E`; an `i32` is rejected, so write `Math.sqrt(toF64(n))`. Any
numeric type: `abs(x)`, `sign(x)`, `min(a, b)` / `max(a, b)` (exactly two, one
type). Bits: `imul(a, b)`; `clz32(x)` `ctz32(x)` `popcount32(x)` on an `i32`
or `u32`; `clz64(x)` `ctz64(x)` `popcount64(x)` on an `i64` or `u64`. Bare
names, not `Math`'s: `mulHigh(a, b)` (high 64 bits of a `u64` product) and
`mulHighIsNative()`.

**Conversions.** `toI32` `toI64` `toI8` `toI16` `toU8` `toU16` `toU32` `toU64` `toF32`
`toF64`; `f64ToBits(x)` / `bitsToF64(b)` and `f32ToBits(x)` / `bitsToF32(b)`
reinterpret; `Number(x)`, `parseFloat(s)`, `parseInt(s)` (base 10, `i32`, no
`NaN`: no digits give `0`).

**Arrays.** `a.length` (read-only), `a.push(v)`, `a.pop()` (panics when empty),
`a.indexOf(v)`, `a.includes(v)` (finds a `NaN`), `a.join(sep)` (**`string[]` only**), `a.slice(start, end)`;
with a callback of the element, and the index if it names two parameters:
`a.map(f)` `a.filter(f)` `a.some(f)` `a.every(f)` `a.findIndex(f)`
`a.forEach(f)`, and `a.find(f)`, whose `T | undefined` is read as `m.get(k)`'s
is. `a.reduce((acc, x) => ..., init)` folds into a number or a `boolean`;
`init` is required and types the accumulator. Arrays of numbers only, as statements: `dst.set(src[, offset])`
(past the end panics) and `a.fill(v[, start[, end]])` (clamps). `a.sort(cmp)`
is in place and stable; the comparator is required and may read `const` locals
and parameters, not a `let`; `a - b` panics on `i32`s a full range apart
(`a > b ? 1 : a < b ? -1 : 0` does not); a readonly array and `process.argv`
are refused. There is no view type: a window is `(buf, offset, length)`.

**Strings.** `s.length` (**bytes**), `s.charCodeAt(i)` (the byte,
bounds-checked), `s.substring(start[, end])` (**clamps**),
`s.slice(start[, end])` (**panics** unless `0 <= start <= end <= s.length`;
faster), `s.indexOf(sub[, from])`, `s.includes(sub)`, `s.startsWith(sub)`, `s.endsWith(sub)`,
`s.toUpperCase()`, `s.toLowerCase()` (Unicode's mapping, no locale; `s` itself
when nothing changes), `String.fromCharCode(c)`, `String.fromBytes(bytes, start, end)` (one
allocation, panics out of range; never build text with a `fromCharCode` per
byte). Every offset is a **byte** offset, so a cut can split a character. The
rest (`split`, `trim`, `replaceAll`, `codePointLength` to count characters) is
functions in [`nish/text`](../std/text.ts).

**Constant time.** `ctEq(a, b)` (all-ones or zero) and `ctSelect(mask, a, b)`,
over `u32` or `u64`, never become a branch: use them on a secret, never `if`,
`?:`, `===` or `table[secret]`. `secureZero(bytes)`, a statement, clears a
`u8[]` in stores the optimiser keeps.

**Secrets.** Hold a key as a `Secret<T>` from `nish:secret` (`T` an integer
array or a record of integer fields). It cannot be printed, indexed or
compared with a value (`k === null` narrows); read it only with `expose(s, f)` or `exposeWith(s, arg, f)`, `f` a
top-level function or an arrow with a declared return type, which reaches no
I/O, clock, entropy or C, keeps nothing of the value and returns no `Secret`. One your function makes is
`wipe`d or returned **on every path** (NL2440), moved by `const j = k`, and
never read after `wipe`; never wipe (NL2548) or return (NL2546) a parameter.
`secret(v)` takes only a value nothing else holds
(NL2512): a fresh one, or a copy (`copy.set(raw)`). A class keeps one only in a
`readonly` `Secret<T>` field, set in the constructor, never bound or returned
(NL2544), and wiped by its own `wipe(): void`, which nothing checks you call:

<!-- nish:ok -->
```ts
import { Secret, expose, secret, wipe } from "nish:secret";

const width = (k: u8[]): i32 => toI32(k.length);

class Session {
  readonly key: Secret<u8[]>;
  constructor() {
    this.key = secret(new Array<u8>(32));
  }
  size(): i32 {
    return expose(this.key, width);
  }
  wipe(): void {
    wipe(this.key);
  }
}

export const main = (): i32 => {
  const s = new Session();
  const n: i32 = s.size();
  s.wipe();
  return n === 32 ? 0 : 1;
};
```

The other rules, with each refusal:
[`nish:secret`](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/standard-library.md#nishsecret).

**Process.** `process.exit(code)`, `process.argv` (`argv[0]` is the program
path, one index earlier than Node), `process.platform`, `process.arch`,
`getenv(name)` (`string | null`).

**Files.** Each answers a `Result` whose `Err` is a **positive** errno (`2`
missing), and a dropped one is refused: `.orReturn()` it, or read `.value`
after `isOk()`.
`readFileSync(path)`, `readBytesSync(path)` (`u8[]`),
`writeFileSync(path, data)` (a `string` or `u8[]`; with a third argument,
`mode`, a `string` only),
`createFileSync(path, data, mode)` (`Err(17)` if it exists),
`appendFileSync(path, data)`, `renameSync(from, to)` (atomic on one
filesystem), `unlinkSync(path)`, `mkdirSync(path)`, `mkdirSyncMode(path, mode)`,
`readdirSync(path)`, `realpathSync(path)`, `statMtimeSync(path)`,
`lstatOwnerModeSync(path)`; a window at a time, `fileOpen(path)`,
`fileSize(fd)`, `fileReadAt(fd, buf, off, len, pos)` (short reads: loop to
`Ok(0)`), `fileClose(fd)` (once only); `fileOpenNoLinks(path)` (`Err(40)` for a
symlink anywhere in the path; Linux 5.6 or later, `Err(38)` or `Err(1)` means
not checked), `fileMtime(fd)`. Not `Result`s: `isDirectorySync(path)`,
`isExecutableSync(path)`, `geteuid()`, `writeBytes(bytes, off, len)` (to
stdout). `readFileBytesSync`, `writeFileBytesSync`, `writeFileSyncMode`,
`createFileExclusiveSync` and every `…Result` name are gone.

**Clocks and the host.** `Date.now()` (**the only `Date`**), `Temporal`
([`std/temporal.ts`](../std/temporal.ts)), `monotonicNanos()` (elapsed time),
`wallClockNanos()`, `crypto.getRandomValues(bytes)` (a `Result`; 65,536 bytes
a call), `signalFd()` once at the top of `main`, then `readSignal(fd)`: 15 or 2.

**Children and the machine.** `spawnSync(argv)`,
`spawnSyncTo(argv, outPath, errPath)`,
`spawnPiped(argv, stdin, stdout, stderr)` (how to hand a child a secret),
`spawnPipedWithin(argv, stdin, stdout, stderr, timeoutMs)`, `spawn(argv)`,
`spawnWithFds(argv, fds)`, `kill(pid, sig)`, `waitPid(pid, flags)`,
`availableParallelism()`, `totalMemory()`, `setNice(n)`, `setIdlePriority()`,
`setCpuAffinity(cpu)`. The `spawnSync` and `spawnPiped` calls answer the exit
status, `128 + signal` or `-1` when the child cannot start; `spawnPiped` also
`-2` past 16 MiB of output, and `spawnPipedWithin` `-3` at the deadline.
`waitPid` answers `[pid, status]`, or `[-errno, 0]`; with flag `1` it does not
block, and `[0, 0]` means a child remains and none has exited. The rest fail
with a **negative** number: test `pid > 0` before passing a pid on, since `-1`
to `waitPid` means any child. In a task or a parallel body only
`availableParallelism` and `totalMemory` may be called.

**Sockets** (`nish:net`, or globals). Each answers an `i32`: **a negative
number is a failure, not an exception** (`-11` is "call again"), and every
socket is non-blocking. `tcpListen(host, port, backlog)`,
`tcpListenFlags(host, port, backlog, flags)`, `tcpAccept(fd, peer)`,
`tcpConnect(addr)` then `connectResult(fd)` once writable,
`netRead(fd, buf, off, len)`, `netWrite(fd, buf, off, len)` (short writes:
loop), `netWrite2(fd, a, aOff, aLen, b, bOff, bLen)`, `netShutdown(fd, how)`,
`netClose(fd)`, `netLocalPort(fd)`, `netAddress(out, host, port)` (numeric
hosts only), `netMss(fd)`, `netSetOption(fd, option, value)` with
`NET_TCP_NODELAY` `NET_TCP_QUICKACK` `NET_SO_KEEPALIVE` `NET_SO_SNDBUF`
`NET_SO_RCVBUF` `NET_RING_RESERVE`; rings `NET_LISTEN_RING`
`NET_LISTEN_RING_SPREAD` `NET_LISTEN_RING_WIDE` `netRingState`. UDP:
`udpBind(host, port, flags)`, `udpSendTo(fd, buf, off, len, to, segment, ecn)`,
`udpRecvFrom(fd, buf, off, len, from, meta)`, `udpSendBatch`, `udpRecvBatch`.
Readiness: `pollCreate()`, `pollAdd(loop, fd, events, token)`, `pollModify`
(the same), `pollRemove(loop, fd)`, `pollWait(loop, ready, timeoutMs)` (0 is a
timeout **or a signal**), `pollWaitBatch`, `pollWaitBatchUs`; or
`await readable(fd)` / `await writable(fd)` from `nish:async`. Above them:
`fetch` / `fetchSync` / `FetchSyncClient` ([`nish/net/fetch`](../std/net/fetch.ts);
https speaks HTTP/2 when the server picks it, unless `HttpOptions.http2` is false;
async https fetches with one `RequestInit.pool` share an HTTP/2 connection),
`DnsClient` / `resolveHost` ([`nish/net/dns`](../std/net/dns.ts)),
`PreforkConfig` / `preforkListener` ([`nish/net/prefork`](../std/net/prefork.ts)).
Worked loops:
[networking](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/networking.md#a-server).

**Unix sockets.** `unixListen(path, backlog, flags)`,
`unixListenMode(path, backlog, flags, mode)`, `unixConnect(path)`,
`unixAccept(fd)`, `unixSocketPair(kind, fds)` with `NET_UNIX_STREAM` or
`NET_UNIX_SEQPACKET`, `sendFd(sock, fd, buf, off, len)`,
`recvFd(sock, buf, off, len, fd)`, `peerCredentials(sock, out)`. A path that
exists is `-98`; `NET_UNIX_UNLINK_STALE` replaces a dead socket (Linux only):
[the socket file](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/unix-sockets.md#the-socket-file).

**Terminal and unsafe.** `nish:term`: `isTerminal` `terminalSize` `setRawMode`
`setTerminalRestore` `readStdin` `waitStdin`. `nish:unsafe`: `wrappingAdd`
`wrappingSub` `wrappingMul` `uncheckedGet` `uncheckedSet` `readCString`
`readStruct` `readCBytes` `writeCBytes` `cErrno`. `nish:panic`: `misuse`. On an error class: `errorText`
`errorChain` `findCause`. `nish:simd` and `nish:compact` are in `nish.d.ts`;
`nish:region` is below.

**Arena.** `Arena.mark()`, `Arena.used()` and `using a = arena()` (see below),
which replaces the removed `Arena.release(m)` and `Arena.reset()`.

### Map and Set

`Map<K, V>` and `Set<T>` are global, as in JavaScript: no import, insertion
order, SameValueZero keys (`-0` is `+0`, `NaN` finds `NaN`). What they have is
exactly `size` (a read-only `number`), `get(k)`, `set(k, v)` / `add(x)` (both
answer the receiver, so they chain), `has(k)`, `delete(k)` (answers whether it
was there) and `clear()`, and `keys()` / `values()` as the iterable of a
`for...of` and nowhere else, and `forEach(f)`: `m.forEach((value, key) => ...)`
and `s.forEach((x) => ...)` compile to that `for...of` walk with `f` inlined,
and answer `void`. `entries` is refused by name.

<!-- nish:ok-body -->
```ts
const seen = new Set<string>();
const counts: Map<string, i32> = new Map();
seen.add("a").add("b").add("a");
counts.set("a", 1).set("b", 2);
counts.delete("b");
console.log(`${seen.size} ${counts.size} ${seen.has("b")}`);
```

- Write the type arguments on `new`, or annotate the declaration and write
  `new Map()`. `new Map(entries)` and `new Set(array)` are refused: start empty
  and `set` / `add` in a loop.
- A key is a string, any number type, a `boolean`, an enum or a class instance
  (by identity). An interface, an array, a nullable type or a `Result` is not a
  key; a value is anything but `void` or an interface.
- A pair of `i32`s is one `i64` key, not a string: `(toI64(a) << toI64(32)) |
  toI64(toU32(b))`. Every operand is an `i64` so it also runs
  under Node, where `i64` is a `BigInt`; it is exact for every pair. A `+` in
  place of `|` overflows at `a = -2^31` with a negative `b`.
- A module that declares its own `Map` or `Set` keeps it, but then no other
  module of the program may name the global one.

`m.get(k)` is `V | undefined`, as under `tsc`, and it is read in exactly one of
three ways: a default with `??`, a `const` tested with `!== undefined` (or
`=== undefined` and an early `return`), or a bare test. Each is one probe.

<!-- nish:ok-body -->
```ts
const counts = new Map<string, i32>();
for (const w of ["a", "b", "a"]) {
  const n = counts.get(w) ?? 0;
  if (n < 2147483647) {   // the bound the `+ 1` needs
    counts.set(w, n + 1);
  }
}
const a = counts.get("a");
if (a !== undefined) {
  console.log(`${a} ${counts.get("z") === undefined}`);   // 2 true
}
```

- Anywhere else — a `let`, an argument, a `return`, a field or element, a
  template hole, an arithmetic operand, the default of another `??`, a `const`
  annotated `i32` — the maybe is refused with a message naming the place.
  Default it with `??` first: `m.get(a) ?? (m.get(b) ?? 0)`.
- The only spelling of the type is `const a: i32 | undefined = m.get(k)`.
- `xs.find(f)` answers a maybe under the same rules. Over an array of
  `interface` records it is a reference into the array: do not hold it across a
  `push`. Its callback is an arrow written in the call that neither writes an
  array of that record type nor hands one, or anything holding one, to a call,
  and calls no function value or closure (NL2949); `findIndex` has no such rule.
- `??` does not mix with `||` or `&&` without parentheses, and its default must
  be the value type. For a `Map<K, Node | null>` it replaces a stored `null`
  too, but the result is still `Node | null`.

<!-- nish:err-body NL2361 -->
```ts
const m = new Map<string, i32>();
let v = m.get("a");
```

Walk a map with `for (const k of m.keys())` or `for (const v of m.values())`,
and a set with `for (const x of s)`: insertion order, deleted keys skipped. You
may `set`, `delete` or `clear` the table inside the walk and get exactly what
JavaScript gives (a new key is visited later in the same walk; a key deleted
before it is reached is not).

<!-- nish:ok-body -->
```ts
const ages = new Map<string, i32>();
ages.set("ada", 36).set("alan", 41);
ages.delete("alan");
ages.set("grace", 85);
let total = 0;
for (const name of ages.keys()) {
  console.log(name);                     // ada, then grace
}
for (const age of ages.values()) {
  if (age < 0 || age > 150 || total > 1000000) {
    return 1;                            // not an age, or too many of them
  }
  total += age;
}
console.log(`${total}`);                 // 121
```

- An iterator is not a value: `keys()` / `values()` stored, passed, returned or
  spread are refused. Pass the map itself and walk it where it is used.
- `for (const e of m)` over a `Map` itself is refused, and there is no
  `entries()`: `m.forEach((value, key) => ...)` visits each key with its value.
  To stop early, or to assign a local, walk `m.keys()` and call `m.get(k)`: a
  `forEach` callback cannot `break`, `return` from the function around it, assign
  that function's locals or read its `let`s.

<!-- nish:err-body NL2375 -->
```ts
const m = new Map<string, i32>();
for (const e of m) {
}
```

Asking about one key twice costs one probe when the second call writes
through the first: `m.set(k, E)` whose `E` reads `m.get(k)` or `m.has(k)`
once, and `if (m.has(k)) { m.set(k, E); … }`, `if (!m.has(k)) { m.set(k, E); … }`
or `if (!s.has(x)) { s.add(x); … }` with the write first in the branch. The
receiver and key must be a local, a parameter or a `this.<field>` path (the key
may be a literal), spelled the same in both calls, and nothing in between may
call anything, allocate (`new`, a literal array or object, a template, a
string `+`) or assign. Anything else still compiles, as one probe per call.
`nish/map` adds `getOrInsert(m, k, v)` — the value of `k`, or `v` after
inserting it — and `reserve(m, n)`, which sizes the table for `n` entries; both
are one module with the program and run unchanged under Node.

<!-- allow-panics: counts in one probe, `counts.set(w, (counts.get(w) ?? 0) + 1)`, whose `+ 1` no guard the checker reads bounds yet -->
<!-- nish:ok --allow-panics -->
```ts
import { getOrInsert, reserve } from "nish/map";

export const main = (): i32 => {
  const words = ["to", "be", "or", "not", "to", "be"];
  const counts = new Map<string, i32>();
  reserve(counts, words.length);
  for (const w of words) {
    counts.set(w, (counts.get(w) ?? 0) + 1);   // one probe per word
  }
  const first = new Map<string, i32>();
  for (let i = 0; i < words.length; i++) {
    getOrInsert(first, words[i], i);           // one probe; inserts only the first time
  }
  console.log(`${counts.get("to") ?? 0} ${first.get("be") ?? -1}`);   // 2 1
  return 0;
};
```

### Typed JSON: `nish/json-typed`

`jsonDecode(d, out)` fills a class from one JSON object and `jsonEncode(w,
value)` writes one, with code the compiler writes from the class's fields.

<!-- nish:ok -->
```ts
import { JsonWriter } from "nish/json";
import { JsonDecoder, JsonNumber, jsonDecode, jsonEncode } from "nish/json-typed";

class Order {
  static readonly json = { rename: { orderId: "order_id" }, optional: ["note"] };
  orderId: i32 = 0;
  note: string = "";                    // missing key: back to ""
  total: JsonNumber;                    // any number, kept as written
  constructor() {
    this.total = new JsonNumber();
  }
}

export const readOrder = (d: JsonDecoder, o: Order): i32 => jsonDecode(d, o);

export const writeOrder = (w: JsonWriter, o: Order): void => {
  jsonEncode(w, o);                     // {"order_id":..,"note":..,"total":..}
};
```

- **Fields**: `i32`, `u32`, `i64`, `u64`, `f64`, `boolean`, `string`, an enum,
  `JsonNumber`, `JsonRaw`, a class, a tagged union of classes, an array or
  `Map<string, V>` of those; a `string`, class, union, array or map may be
  `| null`. Anything else, `f32` and `Set` included, is NL2485.
- **Decoding is strict** unless an option below relaxes it: a missing,
  repeated or unknown key is an error, a negative code returned and kept in `d.failed`, never a panic. Make `d` with
  `new JsonDecoder(bytes, 0, toI32(bytes.length), new JsonLimits())`
  (`JsonLimits` is in `nish/json-tokenizer`).
- **Options** are that one literal, the only `static` a class may have. They
  include `rename`, `optional` (a missing key gives the field its default: the
  initializer or, without one, the `[]`, `new Map()` or `new C()` its
  constructor assigns), `unknown: "ignore"` or `"error"`, `rest`, `tag`, and
  `coerce: true`, read with `jsonDecodeCoerce(d, out)`, `d` a
  `JsonCoerceDecoder` made the same way. That always answers OK, a broken body
  included: a field whose key is missing or whose value cannot be converted
  gets its default. Test `d.reason`: it is 0 only if all was read and nothing
  repaired.
- **A bare tagged union** is written by `jsonEncode` and decoded with
  `const u = jsonDecodeUnion(d, prev)`, never `jsonDecode` (NL2719).

More: [`nish/json-typed`](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/standard-library.md#nishjson-typed),
[`json-typed.ts`](../std/json-typed.ts).

## Memory

There is **no garbage collector and no `free`**, and none of this changes
what a program computes, only where memory lives. Mostly, do not manage it:

1. **Stack allocation** for a `new`, object literal, array literal or
   `new Array<T>(literal)` whose value provably does not outlive its function.
2. **Automatic arena scopes** for a function whose temporaries all die with it:
   a mark on entry, a release before every `ret`.
3. **A reclaim at the call site** for a function that returns a string.
4. **Explicit control** with `using a = arena()`, for code that manages
   batches itself.

**To free a batch, wrap it in a block with `using a = arena()`**: what
the block allocates after that line is released when the block ends, on every
exit, and the compiler refuses the block if anything allocated in it could
outlive it — so allocate what must outlive the block before it, and let only
numbers, booleans and enums out. `arena()` is only ever a `using` initialiser,
and `a` is never read.

<!-- nish:ok-body -->
```ts
const rows: string[] = ["a", "bb"];
let total = 0;
for (const row of rows) {
  using a = arena();
  const line = `${row}: ${row.length}`;
  const n = line.length;
  if (n > 1000000 || total > 1000000000) {
    return 1;                 // past what this count is for
  }
  total = total + n;
}
```

**Do not hand an outer local a new allocation on every pass.** `let last = ""`
above a loop whose body runs ``last = `item ${i}` `` keeps every pass's string
(392 MB over 10,000,000 passes): nothing frees a value a later pass replaced.
The compiler warns (NL9016). Declare the value with `const` inside the loop
when only the pass reads it, or keep numbers across passes and build the value
once after the loop. Compile any long-running program (a server, a worker, a
watcher) with `--deny-retention`, which makes this warning and the five like it
errors.

**Build a request's temporaries in an arena block.** A pass of an unbounded
loop (`while (true)`, a server's poll loop) that calls `accept`, `respond` or
anything else that stores is refused its own scope, so a reply string it builds
stays until the loop ends: NL9018. Build it in `{ using a = arena(); ... }`
inside the loop body, copy what must outlive the block into a buffer made
before the loop, and call what stores after it.

Everything else is released when `main` returns. `Arena.release` and
`Arena.reset` are gone (NL2244).

### Regions: `nish:region`

**For memory a long-running program frees itself — per connection, per cache
entry — use a region.** `region(f)` / `regionWith(arg, f)` make one and run
`f` in it, and what `f` answers is the root; `enter(r, f)` /
`enterWith(r, arg, f)` run `f(root)` / `f(root, arg)` in it again; `free(r)`
gives all of it back. `f` is a named function or an arrow that captures
nothing. `Region<T>` is a number.

<!-- allow-panics: calls `std/region.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { Region, enter, free, region } from "nish:region";

class Session {
  hits: i32 = 0;
}

const open = (): Session => new Session();
const touch = (s: Session): i32 => {
  const n = s.hits;
  if (n < 2147483647) {   // the bound the `+ 1` needs
    s.hits = n + 1;
  }
  return s.hits;
};

export const main = (): i32 => {
  const r: Region<Session> = region(open);
  console.log(enter(r, touch));
  free(r);
  return 0;
};
```

The checker refuses region memory that could outlive `free`, and any pointer
from inside to outer memory: only numbers, booleans, enums and `Region` handles
cross. `enter` answers a scalar or a handle (NL2611), `f` may not store region
memory into `arg` or other outer memory (NL2609) nor outer memory into the
region (NL2610), nor `push`/`set`/`add` to an outer collection (NL2615). A
handle stays on its thread (NL2612, NL2613, NL2351), is never a `using`
(NL2387) and is never `new Region` (NL2618). A bad handle, a double `free` or a
nested `enter` of one region stops the program. `--emit-ts` refuses the module
(NL4015).

## Recipes for what is missing

**Accumulate** — `reduce` folds into a number or a `boolean` only,
`xs.reduce((sum, x) => sum + x, 0)`, and a callback may not assign a local of
its caller. For every other accumulator (a string, an array, two totals at
once), fold in a loop:

<!-- nish:ok-body -->
```ts
const xs: f64[] = [1, 2, 3];
let sum: f64 = 0;      // an `f64` sum cannot overflow
for (const x of xs) {
  sum += x * 2;
}
console.log(`${sum}`);
```

**Number to string** — a template literal: a number has no `toString`, and
`String()` converts only a [string enum](#type-aliases-and-enums)'s value.

<!-- nish:ok-body -->
```ts
const n = 42;
const s = `${n}`;
console.log(s);
```

**Return two values** — there are no tuples: declare an interface, or return
`Pair<A, B>` from `nish/pair` as `{ first, second }` (for returning, not storing).

<!-- nish:ok -->
```ts
interface Split { head: string; rest: string; }

const cut = (s: string, at: i32): Split => ({
  head: s.substring(0, at),
  rest: s.substring(at),
});

export const main = (): i32 => {
  console.log(cut("hello", 2).rest);
  return 0;
};
```

**A map or a set** — the global [`Map` and `Set`](#map-and-set): `m.get(k) ?? d`,
`for (const k of m.keys())`, `m.values()` or `forEach`.

**Shared behaviour over several shapes** — no inheritance. Give
each class the interface's fields **first**, `implements` it, and write a free
function over the interface:

<!-- nish:ok -->
```ts
interface Sized { width: i32; height: i32; }

class Photo implements Sized {
  width: i32;
  height: i32;
  path: string = "";
  constructor(width: i32, height: i32) {
    this.width = width;
    this.height = height;
  }
}

const area = (s: Sized): i64 => toI64(s.width) * toI64(s.height);

export const main = (): i32 => {
  console.log(`${area(new Photo(3, 4))}`);
  return 0;
};
```

**One of several classes, chosen at run time** — `Dyn<I>` from `nish:dyn`, over
an interface's methods. A class that `implements I` converts where the `Dyn<I>`
is expected:

<!-- nish:ok -->
```ts
import { Dyn } from "nish:dyn";

interface Codec { size(n: i32): i32; }

class Raw implements Codec {
  size(n: i32): i32 { return n; }
}

class Half implements Codec {
  size(n: i32): i32 { return n / 2; }
}

const pick = (small: boolean): Dyn<Codec> => {
  if (small) {
    return new Half();
  }
  return new Raw();
};

const sizeWith = <T extends Codec>(c: T, n: i32): i32 => c.size(n);

export const main = (): i32 => {
  const codec = pick(true);
  console.log(`${codec.size(10)} ${sizeWith(new Raw(), 10)}`); // 5 10
  return 0;
};
```

- Each call has one class, known where you write it: `<T extends I>`, as
  `sizeWith` does. It compiles to direct calls; a `Dyn` call is a `switch` over
  the classes that can reach it, or a direct call when only one can.
- A `Dyn<I>` is a local, a parameter or a return. In a field, an array, a `Map`,
  a `Result` or an argument for a generic `T` it is refused (NL2935; NL2328 for
  `<T extends I>`), and so is `Dyn<I> | null` (NL2010): store a `kind` field and
  `switch`, or a discriminated union.
- **Declare a class in the same module as the interface it implements.** Where
  another module of yours or a library declares the interface, a class that is
  not generic is refused (NL2079; NL2137 for a generic interface). Do not write
  a generic class instead: some are accepted and then fail to link. To mix your
  class with a library's, declare your own interface and wrap the library's
  class in one that implements it. `Error`, and `Compact` and `Wide` from
  `nish:compact`, can be implemented anywhere.
- An exported function with a `Dyn` in its signature is refused (NL2936) except
  in a native `--link` build that declares no C function and writes no header,
  typings or Node-API module.

[Guide](https://github.com/amritk/nish/blob/main/docs/guide/language/dynamic-dispatch.md)

**Optional parameters** — `x?: T` is refused; write a default, `(n: i32 = 1)`: a
literal, an enum member or an earlier parameter, which the call site fills in.
Options are `(opts: Options | null = null)`: `null` is the one default of a
`T | null` parameter. A variable count of one type is a rest parameter,
`(...ns: i32[])`, last in the list; a call never spreads (`f(...xs)`), it passes
`xs` to an array parameter.

**From the library**, each with its guide page:

- [`nish/text`](../std/text.ts): `toFixed(x, n)` (panics outside 0–100), `splitLimit(text, sep, limit)`, `indexOfAny(text, bytes, from)` (-1 if none; never on secrets). [Guide](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/standard-library.md#nishtext)
- [`nish/regex`](../std/regex.ts): `regexCompile(pattern, flags)` is a `Result`; no backreferences or lookaround; compile outside the loop. [Guide](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/standard-library.md#nishregex)
- [`nish/net/url`](../std/net/url.ts): `urlDecode(s, flags)`, `urlQueryGet(target, name)`, both `null` on failure. [Guide](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/standard-library.md#nishneturl)
- [`nish/compress/gzip`](../std/compress/gzip.ts): `GzipCompressor`, `GzipDecompressor` (pass a `limit`); a negative answer is an error; `conn.respondEncoded` for HTTP. [Guide](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/compression.md)
- [`nish/compress/inflate-reader`](../std/compress/inflate-reader.ts): `InflateReader(limit)` for a gzip, zlib or bare DEFLATE body in pieces, with no panic: `startGzip` / `startZlib`, then `read`, `feed` and `endInput`. [Guide](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/compression.md#a-reader-that-never-panics)
- [`nish/net/postgres`](../std/net/postgres.ts): a list is one parameter, `= any($1::int8[])`, bound with `paramIntArray`, never spliced SQL; `PgBatcher` batches keyed reads. [Guide](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/postgres.md#array-parameters)
- [`nish/net/serve`](../std/net/serve.ts): `await serve(port, router, limits, handle)`, an `async` server. [Guide](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/async-server.md)
- [`nish/net/fetch`](../std/net/fetch.ts): `await fetch(url)`; concurrent https fetches with one `init.pool = new FetchPool()` share an HTTP/2 connection. [Guide](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/http-client.md) Never in a server (NL3028): there, [`nish/net/upstream`](../std/net/upstream.ts), and `release` each call once. [Guide](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/calling-services.md)
- [`nish/term-io`](../std/term-io.ts): `runTerminal(options, state, update, render)`; `Err` on a pipe. [Guide](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/terminal.md)
- [`nish/temporal`](../std/temporal.ts): `plainDateFrom(text)`, a `Result`, `nowInstant()`, `ZonedDateTime`. [Guide](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/dates-and-times.md)
- [`nish/fsm`](../std/fsm.ts): `fsmBuild(rules, initial, allowUnreachable)` checks a state machine's rules; `machine.step(state, event)` is a `Result`; `FsmTrace`, `toMermaid`. [Guide](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/state-machines.md)

**A state machine**: copy this, then change the enums and every line that names
a member of them. The rules and the machine cannot be module constants, so a function builds them.
The state is your own variable or field: the machine does not hold it. A rule
has no condition: test it first and send a different event (`Retry` or
`GiveUp`). Leave `default` out of the effect `switch`, so that a new effect does
not compile until it has a `case`.

<!-- nish:ok -->
```ts
import { FsmBuildError, FsmRule, Machine, fsmBuild } from "nish/fsm";

enum State { Idle, Sending, Done, Failed }
enum Event { Start, Sent, Retry, GiveUp }
enum Effect { None, Send, Report }

const uploadMachine = (): Result<Machine<State, Event, Effect>, FsmBuildError> => {
  const rules: FsmRule<State, Event, Effect>[] = [
    { from: State.Idle, event: Event.Start, to: State.Sending, effect: Effect.Send },
    { from: State.Sending, event: Event.Sent, to: State.Done, effect: Effect.None },
    { from: State.Sending, event: Event.Retry, to: State.Sending, effect: Effect.Send },
    { from: State.Sending, event: Event.GiveUp, to: State.Failed, effect: Effect.Report },
  ];
  return fsmBuild(rules, State.Idle, false); // false: refuse an unreachable state
};

const run = (effect: Effect): void => {
  switch (effect) {
    case Effect.None: break;
    case Effect.Send: console.log("sending"); break;
    case Effect.Report: console.error("the upload failed"); break;
  }
};

class Upload {
  private readonly machine: Machine<State, Event, Effect>;
  private state: State;

  constructor(machine: Machine<State, Event, Effect>) {
    this.machine = machine;
    this.state = machine.initial;
  }

  handle(event: Event): boolean {
    const move = this.machine.step(this.state, event);
    if (!move.ok) {
      return false; // no rule for this event in this state
    }
    this.state = this.machine.next(move.value);
    run(this.machine.effect(move.value));
    return true;
  }
}

export const main = (): i32 => {
  const built = uploadMachine();
  if (!built.ok) {
    return 1;
  }
  const upload = new Upload(built.value);
  return upload.handle(Event.Start) && upload.handle(Event.Sent) ? 0 : 2;
};
```

### Proving it cannot panic

Every module of the program's own package is held to no panic by default:
every place it could stop with a panic is an error (NL2457) until a proof
removes it. Four kinds are allowed, because no guard removes them or the
module opted in: `oom` (out of memory), `unchecked` (an unchecked `nish:unsafe`
read or write, whose import warns in your own package),
`misuse` (a `nish:panic` call, allowed unless `--deny-misuse` is passed) and
`map-seed` (a `Map` or `Set` key's secret, drawn before `main`).
`--allow-panics` relaxes
that to the modules the root `package.json` lists in
`"nish": { "noPanic": [...] }`, and `--deny-panics` spells the default out.
**Fix a refusal; do not relax it.** Keep the default, add the guard the error
names, and never reach for `--allow-panics`, a `nish:unsafe` import or a guard
that proves nothing (one whose `else` branch returns a made-up value the
caller cannot tell from a real one) to make an error go away. Each error names
its fix:

- **Guard** what the checker cannot prove: `if (i >= 0 && i < xs.length)` before
  `xs[i]` (`if (toU32(i) < toU32(xs.length))` for a `u8`, `u16` or `u32` index,
  whose type is the lower end; `toI32(xs.length)` for the bound under
  `--number-mode f64`; an `i64`, `u64` or float index — `number` under
  `--number-mode f64` — has no guard, so index with an `i32` or a `u32`),
  `if (d !== 0 && d !== -1)` before `a / d` (a
  constant divisor needs nothing), `if (xs.length > 0)` before `xs.pop()`,
  `if (n >= 0 && n <= 9)` before `n` enters `integer<0, 9>`, `if (n >= 0)`
  before `new Array<T>(n)` of an `i32` (a local of `integer<0, N>` needs
  nothing), `if (start >= 0 && start <= end && end <= bytes.length)` before
  `s.slice(start, end)`, `xs.slice(start, end)` or
  `String.fromBytes(bytes, start, end)`, `if (src.length <= dst.length)`
  before `dst.set(src, 0)`, and `if (n >= 0 && n <= buf.length)` before
  `writeBytes(buf, 0, n)` or `netRead(fd, buf, 0, n)`.
- **Bound a signed `+ - *`, or say it wraps**: an `i32`/`i64` operation the
  checker cannot prove fits is an `overflow` site; bound its operands (a loop
  below a length, a guard on the value), compute in `u32`/`u64`, or write
  `wrappingAdd`, `wrappingSub` or `wrappingMul` from `nish:unsafe`. An `i8` or
  `i16` operation is never proven: widen the operands to `i32` locals, compute
  there, and convert the result with `toI8` or `toI16`. A guard that holds each
  operand between 0 and a limit proves the `i32` operation; where one may be
  negative use the matching `wrapping*` function, which is exact on widened
  values.
- **Swap `expect` for `orReturn` or `unwrapOr`**, which hand the error on or
  supply a value instead of stopping.

To **read the list**, `nish file.ts --allow-panics --emit-panics panics.json`
writes every site per function, proven or not, and the `"panics"` of
`--emit-capabilities` the same. Pass `--allow-panics` to get it: a build the
default refuses writes neither file. A tool that reads the list tells an
allowed site by its `"allowed": true`, not by its kind's name: the kinds
grow, and `misuse` is allowed in one build and not under `--deny-misuse`
([the table of kinds](https://github.com/amritk/nish/blob/main/docs/LANGUAGE.md#panic-sites)).

<!-- nish:ok --deny-panics -->
```ts
const at = (xs: i32[], i: i32): i32 => {
  if (i >= 0 && i < xs.length) {
    return xs[i];
  }
  return 0;
};

const byte = (xs: i32[], i: u8): i32 => {
  if (toU32(i) < toU32(xs.length)) {
    return xs[i];
  }
  return 0;
};

const ratio = (a: i32, d: i32): i32 => {
  if (d !== 0 && d !== -1) {
    return a / d;
  }
  return a / 2;
};

const size = (path: string): i32 => {
  const text = readFileSync(path);
  return text.isErr() ? -1 : text.value.length;
};

export const main = (): i32 => {
  console.log(`${at([4, 5], 1)} ${byte([4, 5], 0)} ${ratio(9, 3)} ${size("missing.txt")}`);
  return 0;
};
```

The same function without its guard is refused, and the error names the guard:

<!-- nish:err NL2457 --deny-panics -->
```ts
export const at = (xs: i32[], i: i32): i32 => xs[i];
```

A call into the standard library or a dependency that may panic is refused at
the call (NL2458), because only its own author can prove it: call a function
that cannot panic. The exception is a function whose first statements are
`if (start < 0 || end > toI32(buf.length)) { panic(m) }`-style guards on its
own parameters (a [`contract`](https://github.com/amritk/nish/blob/main/docs/LANGUAGE.md#panic-sites) site): a call whose
arguments the caller proves in range passes, as with
`routerDecode(t, 0, toI32(t.length), out)`, when every call to it in the
program is proven. `Map`, `Set`, `split`, `nish/regex` and `jsonDecode`
pass, but for a `jsonDecode` into a class that bounds a `JsonNumber` field. The
standard library is not yet panic-free: a call such as `base64urlEncode(data)`,
`new Upstream(h, origin, limits)` or a `JsonNumber`'s `text()` is refused. A
program that needs one builds with `--allow-panics`, and says why where it is
built.
`uncheckedGet` and `uncheckedSet` are not proofs, but
they cannot panic, and their `nish:unsafe` import is the module's visible
opt-in to an index out of range being undefined behaviour, so the scope allows
them (as `"allowed": true` sites) and a call into them is never refused. The
import warns in your own package (NL9032, exit 0), as an import of `readCString`,
`readStruct`, `readCBytes` or `writeCBytes` does; the `wrapping*` functions and `cErrno` do
not. Do not import one to silence a refusal: write the guard the message names:

<!-- nish:ok --deny-panics -->
```ts
import { uncheckedGet } from "nish:unsafe";

export const first = (xs: i32[]): i32 => uncheckedGet(xs, 0);
```

Without the import the call is refused (NL2456), scope or not:

<!-- nish:err NL2456 --deny-panics -->
```ts
export const first = (xs: i32[]): i32 => uncheckedGet(xs, 0);
```

### Holding it to its capabilities

A package that must not touch the network says so in `package.json`,
`"nish": { "capabilities": { "deny": ["net"] } }`, and `--deny net` or an
allowlist such as `--allow fs.read,exit` says the same on the command line.
The `"nish"` field holds `noPanic`, `capabilities` and `host` and nothing
else, each written once; anything more is refused (NL3036) rather than skipped. A
program whose `main` — or, in a library or a header build, any export —
reaches more is refused (NL2459), spanned at the first call and naming the
whole chain to the builtin; nothing changes in a program
that keeps to it ([LANGUAGE.md](https://github.com/amritk/nish/blob/main/docs/LANGUAGE.md#the-capability-policy)). Under an
allowlist `exit` is a capability like the others, and `unsafe` can be denied
but never allowed: importing `nish:unsafe` is the opt-in, and importing a
function of it that can break memory warns in your own package (NL9032).

<!-- nish:err NL2459 --deny fs.read -->
```ts
const settings = (): string => readFileSync("settings.txt").unwrapOr("");

export const main = (): i32 => settings().length;
```

The policy judges the source; `--sandbox` (Linux, `--link` and `nish run`)
makes the kernel hold the running binary to the same set. Before any C
constructor runs, it withholds every file, process and socket operation `main`
does not reach, C code it links included. A file operation it refuses fails
like a missing permission; a refused process or socket call ends the program
with `SIGSYS` (status 159); a kernel that cannot apply it exits 126 before
`main` unless built with `--sandbox=best-effort`. A darwin target, a library
with no `main` and `--emit-napi` refuse the flag
([LANGUAGE.md](https://github.com/amritk/nish/blob/main/docs/LANGUAGE.md#the-sandbox)). Only under `--sandbox` may an
`--allow` list scope `fs.read` or `fs.write` to a directory
(`--allow fs.read=/srv/data`): the directory must exist at build time, and
the kernel grants the capability beneath it alone — except that a `main`
reaching `process.spawn` can still read every file beneath `/`, so that
`exec` can load a program. Any other scope, a scope
in `--deny` and a scope without `--sandbox` are usage errors, exit 2.

## Before you say it compiles

Run it. `nish file.ts --json` is one command and it is the only proof.

1. Did you **run the compiler**? Nothing else counts.
2. Are all conditions `boolean` — no `if (x)` on a number, string or array?
3. Did you invent a method? Check it against
   [the builtins list](#the-builtins-in-full).
4. Is every parameter, return type, field and module constant annotated?
5. Does every numeric type match exactly — no `i32` meeting `i64`, no literal
   too big for the width its place wants?
6. Is every `Result` read, and is every `.value` behind an `isOk()`?
7. Is every nullable narrowed with `!== null` before it is touched?
8. Is every local read, and does every statement do something? An unread
   local, `x = x`, `a === a` or a repeated `else if` is an error
   ([Lines that type-check and are still refused](#lines-that-type-check-and-are-still-refused)).
9. Did you use `throw`, `try`, `any`, `undefined` or `??` (outside a `T | null`, a chain or `Map.get`), `?.` without a `??`, a cast,
   a closure over a `let` or `this`, a generic alias of anything but a function
   type, or `extends`?
10. Does it reach only what you meant it to? `nish file.ts --emit-capabilities
   caps.json` lists every capability each function can reach — files, processes,
   the network, the environment, the clock, entropy, signals, `exit`, C calls —
   with the call chain that reaches it, and `nish run --capabilities file.ts`
   prints the one-line summary ([LANGUAGE.md](https://github.com/amritk/nish/blob/main/docs/LANGUAGE.md#capabilities)).
   A package that must not touch the network says so in `package.json`
   ([Holding it to its capabilities](#holding-it-to-its-capabilities)).
11. Must it never panic? It is held to that by default: every index, division,
   signed `+ - *`, `pop`, range entry, `expect` and exiting call it cannot
   prove is an error
   naming the guard ([Proving it cannot panic](#proving-it-cannot-panic)); an
   `uncheckedGet` or `uncheckedSet` behind its `nish:unsafe` import is allowed.

Every block under a `<!-- nish:ok -->` or `<!-- nish:err -->` comment on this page is compiled by
`npm test`, so an example that has gone stale is a failing test rather than a
program that no longer works.
