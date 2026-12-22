# Writing Nish: the rules card

This is the **whole language, stated as rules, for a model that has to write
Nish and get it accepted on the first try**. It is a digest, not the authority:
[`LANGUAGE.md`](https://github.com/amritk/nish/blob/main/docs/LANGUAGE.md) is normative and settles every disagreement, and
[`IR_COOKBOOK.md`](https://github.com/amritk/nish/blob/main/docs/IR_COOKBOOK.md) shows the exact IR each construct lowers to.
This page exists because LANGUAGE.md is a long reference, and what an author
needs is the rules in one pass with the traps first.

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
[Calling C](#calling-c) · [Statements](#statements) ·
[Expressions](#expressions) · [The builtins, in full](#the-builtins-in-full) ·
[Memory](#memory) · [Recipes](#recipes-for-what-is-missing) ·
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
{"file":"p.ts","line":3,"column":17,"endLine":3,"endColumn":23,"severity":"error","code":"NL2249","message":"Unknown method `reduce` on i32[] (supported: push, pop, indexOf, join, set, fill, sort, map, filter, some, every, findIndex, forEach, slice)"}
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
  `--warn-portability`; a deprecation warning names a call a later release
  takes away and what to write instead, and always prints.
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
  top-level code, so there is no initialisation order to think about. The
  one exception is an entry module with no `main`: its top-level statements
  run as `main` ([Top-level code](https://github.com/amritk/nish/blob/main/docs/LANGUAGE.md#top-level-code)). Declare every
  function above the first statement, and pass a function what it needs
  rather than naming a variable of the code.
- `export const main` lives in the entry module only, takes no parameters, and
  returns `void` or an `i32`-lowered `number` — the process exit code. Under
  `--number-mode f64`, declare it `main(): i32`.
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
| `throw new Error(m)` | `` `throw` is forbidden `` | `return Err(m)`, or `panic(m)` to end the process |
| `try { … } catch { … }` | `` `try`/`catch`/`finally` is forbidden `` | `Result<T, E>` and `isErr()` |
| `xs.reduce(f)`, `.shift` | `` Unknown method `reduce` on i32[] (supported: push, pop, indexOf, join, set, fill, sort, map, filter, some, every, findIndex, forEach, slice) `` | a `for` loop; `map`, `filter`, `forEach`, `some`, `every`, `findIndex` and `slice` work, with a one- or two-parameter callback |
| `xs.find(f)` | `` `find` is not supported: TypeScript types its answer `T \| undefined` … `` (NL2697) | `const i = xs.findIndex(f); if (i >= 0) { ... xs[i] ... }` |
| `s.toUpperCase()`, `s.split()`, `s.trim()`, `s.replace()` | `` Unknown method … on string `` | `asciiUpper(s)`, `split(s, sep)`, `trim(s)` and `replaceAll(s, from, to)` from `nish/text`; or index bytes with `charCodeAt` / `substring` |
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
| `s.area()` on a plain interface value `s: Shape` | `` `area` is called on a `Shape`, which names no class: write `<T extends Shape>` to call it on one class at a time `` | `<T extends Shape>(s: T) => s.area()` |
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
| `number` | `i32`, or `f64` under `--number-mode f64` | the mode's default width |
| `i32`, `i64` | signed integers | overflow not proven to fit is a compile error by default, and **panics** (exit 1) under `--allow-panics`; `wrappingAdd`/`wrappingSub`/`wrappingMul` from `nish:unsafe` wrap |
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
explicitly: `toI32` `toI64` `toU8` `toU16` `toU32` `toU64` `toF32` `toF64`.

**Signed overflow panics.** By default an operation the compiler cannot
prove fits is a compile error (NL2457). Under `--allow-panics`, `+ - *`,
unary `-`, `++`, `--` and `op=` on an
`i32` or `i64` stop the program with `attempt to add with overflow` (or
`subtract`, `multiply`, `negate`) and exit 1 when the result leaves the type;
it is never a silent wrap and never undefined. The compiler drops the check
where it can prove the result fits — a loop counter under `i < n`, a byte
widened with `toI32`, an `integer<Lo, Hi>`, a value masked with `& c`. Arithmetic
that is *meant* to wrap — a hash, a PRNG, a checksum — goes in `u32` or `u64`,
which always wrap and are never checked; convert back with `toI32` (free), or
call `wrappingAdd` / `wrappingSub` / `wrappingMul` at the site. Never cast an
`i32` through `u32` and back just to make it wrap (`toI32(toU32(a) + toU32(b))`):
that hides an overflow the compiler would have caught, where a `wrapping*` call
says the wrap is meant.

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
*function* or to a constructor, the other operand of a binary operator whose
type is already known (a method call included) or is `f64` / `f32` whatever
its shape, an operand of `+ - * / %` on literals alone inside a context that
wants `f64` / `f32` (`const f: f64 = 0.1 + 0.2`; `toF64(100 + i * 10)` stays
`i32` arithmetic), `Math.min` / `Math.max`, the f64-only `Math.*` and
`toF64` / `toF32`, `process.exit`, `Number`, an element of an array literal
that itself has a `T[]` context, a class field's literal initializer, a field
or element assignment target, a ternary arm taking the conditional's own
context, and `push` / `indexOf` through a receiver that is a **plain name**.

Everything else leaves the literal at the default, however obvious the intent.
The three that catch you out: an **object-literal property**, a `Result`
payload, and a **method's** argument.

<!-- nish:err NL2269 -->
```ts
interface Pixel { r: u8; g: u8; b: u8; }

export const main = (): i32 => {
  const p: Pixel = { r: 255, g: 0, b: 0 };
  console.log(`${p.r}`);
  return 0;
};
```

<!-- nish:ok -->
```ts
interface Pixel { r: u8; g: u8; b: u8; }

export const main = (): i32 => {
  const p: Pixel = { r: toU8(255), g: toU8(0), b: toU8(0) };
  console.log(`${p.r}`);
  return 0;
};
```

The same rule refuses `const b: u8 = 1 + 2` — that is a sum of two `i32`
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
- **With a sidecar flag, an exported generic must be instantiated.** Nothing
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
- **Two modules may not both declare a generic class of one name** once both
  instantiate it: `%struct.Box$i32` is program-wide, so
  `` Generic class `Holder` is also declared in helper.ts ``.
- **A generic class or interface may be imported**, and the rule is a generic
  function's: `%struct.Box$i32` and every `@Box$i32.*` symbol are defined once,
  by the module that declares `Box<T>`, and `declare`d by every module that
  holds one. Unlike a declared class it may be renamed on import, because the
  name that crosses the ABI is the template's. Named without its type arguments
  it is `` `Crate` is generic: it must be written with its type arguments ``.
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
  `exposeWith`, captures nothing; one given to an alias-typed parameter of a
  method or a constructor is a [closure](#function-references). The callbacks of
  the array methods `sort`, `map`, `filter`, `some`, `every`, `findIndex` and
  `forEach`, and of `Map` and `Set` `forEach`, capture as an arrow argument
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
  `===` or `indexOf` where both sides may hold one arrow is refused (NL2875),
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
- **It stays in the program**: a `-o` library cannot export a function whose
  parameter or return type holds one, nor a class a host-visible signature
  reaches (through a parameter, a result or another class's field) with a
  field of one (NL2733). A class no such signature reaches keeps its
  function-typed field. The sidecars `--emit-dts`, `--emit-napi` and
  `--emit-header` follow `-o` with the same rule; `--link` can pass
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
  No `.then` (`NL2650`), no `Promise.all` (`NL2649`), no `for await`
  (`NL2133`).
- Several at once: `import { awaitAll, spawn } from "nish:async"`, then
  `const [a, b] = await awaitAll(f(x), g(y))` (two to eight calls, one name
  each, `NL2647`). `spawn(f(x))` starts a task without waiting; `f` answers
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

`parallelMapInto(src, dst, f)` writes `f(src[i])` into `dst[i]`, and
`parallelReduce(src, f, identity)` folds `src` with `f` — each on as many
threads as the array is long enough for. `f` is a [function parameter](#function-parameters).
Importing the module compiles the program with `--threads`; there is nothing
else to switch on and no thread count to choose. `parallelMap(src, f)` and
`parallelFrom(n, f)` answer a new array instead (`f(src[i])`, `f(i)`), under
the same rules for `f`.

<!-- allow-panics: calls `std/threads.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { parallelMapInto, parallelReduce } from "nish/threads";

const square = (x: f64): f64 => x * x;

export const main = (): i32 => {
  const src: f64[] = [1.0, 2.0, 3.0];
  const dst = new Array<f64>(src.length);                    // one slot per element, made once
  parallelMapInto(src, dst, square);
  const total = parallelReduce(dst, (a, b) => a + b, 0.0);   // 14, the same bits on any core count
  return toI32(total);
};
```

<!-- allow-panics: calls `std/threads.ts` code that keeps panic sites no proof removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { parallelFrom, parallelMap } from "nish/threads";

export const main = (): i32 => {
  const names = parallelFrom(3, (i) => `w${i}`);    // each string copied out at the join
  const lens = parallelMap(names, (n) => n.length); // 2 2 2
  if (names.length > 2 && lens.length > 0) {
    console.log(`${names[2]} ${lens[0]}`);          // w2 2
  }
  return 0;
};
```

- **`f` writes nothing its caller can see.** No field or element store
  through its argument and no `console.log` — each is refused at the call,
  naming the write (NL2345): answer the value and write after the call. An
  arrow may read the `const` locals and parameters around it, never write
  them (NL2503: answer the value from the body instead, and fold the answers with `parallelReduce`,
  `const sumTotal = parallelReduce(xs, (a, b) => a + b, 0)`, or read them from the array the call
  gives back, `const kValues = parallelMap(xs, (x): i32 => x)`)
  and never read a `let` (NL2500: snapshot it first, `const kNow = k`). Reading is fine; so are a bounds check, an integer
  division and `panic`.
- **What `f` allocates is freed after every element.** A string, array or
  object built on the way to the result compiles, with performance warning
  NL9012: each element pays for building it and for the release. Storing an
  allocation into another object (NL2352) and touching `Arena` (NL2351) are
  refused, because either would make that release unsound.
- **A map's result is a number, a `boolean`, an enum (of either kind), a
  `string` or an array of numbers, booleans or enums**: a string or a scalar array is copied out of
  the worker's arena at the join. An array of strings, a nested array, a class,
  a `Map` or a `Set` is refused (NL2348): answer a string or a number per
  element and build the structure after the call. **A reduce's `T` stays a number, a
  `boolean` or an enum**: map strings to numbers first.
- **`dst` may not be reachable from an element of `src`**: mapping `Row[]` into
  `f64[]` is refused when `Row` holds an `f64[]`, because it could be `dst`.
  A `Map` or `Set` in `Row` reaches only its keys and values, so `f` may
  `get`, `has` and `size` a `Map<string, i32>` (but not `set`, `delete`,
  `clear` or iterate it); a `Map<string, f64[]>` is refused.
- **A reduce's `f` is associative and `identity` is its identity** — `0` for
  `+`, `1` for `*`. The array is folded in fixed blocks and the blocks combined
  in order, so `-` or a wrong identity is refused when `f` is an arrow of one
  operator; a named function is trusted.
- A short array runs on the calling thread at the cost of the loop, so there
  is no reason to guard a call by size. How short is sized from what `f`
  costs: a body estimated at 3, such as `(x) => x + 1`, is divided only past
  about 700,000 elements, a cheaper one later, one with a loop far sooner.

<!-- nish:err NL2350 -->
```ts
import { parallelReduce } from "nish/threads";

export const main = (): i32 => parallelReduce([1, 2, 3], (a, b) => a + b, 1);   // `+` folds from 0
```

### Scoped tasks: `using s = scope()`

Different functions at once, one thread each: open a scope with `using`, give
it tasks with `spawn(entry, arg, dst, at)`, and every task has run and stored
`entry(arg)` into `dst[at]` when the block ends.

<!-- nish:ok -->
```ts
import { scope } from "nish/threads";

const sumOf = (xs: f64[]): f64 => {
  let total: f64 = 0;
  for (const x of xs) {
    total += x;
  }
  return total;
};
const square = (n: i32): i64 => toI64(n) * toI64(n);   // an `i32` squared fits an `i64`

export const main = (): i32 => {
  const xs: f64[] = [1.5, 2.5];
  const sums = new Array<f64>(1);
  const squares = new Array<i64>(1);
  {
    using s = scope();
    if (sums.length > 0) {                   // each slot is tested where it is spawned
      s.spawn(sumOf, xs, sums, 0);
    }
    if (squares.length > 0) {
      s.spawn(square, 12, squares, 0);
    }
  }                                          // joined here, on every exit
  if (sums.length > 0 && squares.length > 0) {
    console.log(`${sums[0]} ${squares[0]}`); // 4 144
  }
  return 0;
};
```

- **The tasks run when the block ends**, together, and each answer is stored
  after the last one finishes. So read a destination after the block. A
  destination is a `const` bound to a fresh array (`[0, 0]`, `new Array`) that
  you only index; never pass it on. Between the first `spawn` and the block's
  end, don't read a destination, and don't write memory a task could read (a
  store into an argument, a call that writes through its argument).
- **`using` takes only `scope()`**, a `Mutex`'s `lock()` (below), `arena()`
  (under [Memory](#memory)) or a handle class (a class that owns a `CPtr`), and `scope()` only comes from `using`
  (NL2388): `using s = scope()`.
  The scope is only ever the receiver of a `spawn` statement: never pass it,
  store it or return it.
- **A task that recurses deeply gets a bigger stack from `scopeWithStack`.**
  `using s = scopeWithStack(64 * 1024 * 1024)` is a scope whose tasks each run
  on a new thread with a 64 MiB stack; a thread's default is 8 MiB. Ask for at
  least 131072 bytes: a number below it is refused (NL2584). Under Node the size
  is ignored, so run Node with `--stack-size` too.
- **The task is a top-level function named in the `spawn`, or an arrow written
  there.** `s.spawn(entry, arg)` with no destination runs an entry that
  answers `void`; `s.spawn(() => work(a, b))` runs an arrow that reads the
  `const` locals and parameters around it (never a `let` or `this` (NL2506):
  bind a `const` first, `const kNow = k`) and answers `void`. An entry that
  answers a value has a destination (NL2511): `const answer = new Array<i32>(1)`
  above the scope and `s.spawn(entry, arg, answer, 0)`. Either follows the
  data-parallel rules: it writes nothing anybody else can see but what it
  writes through a `Mutex`'s guard or sends on a `Channel` (below), answers a number,
  a `boolean`, an enum of either kind, a `string` or an array of numbers, booleans or enums
  (copied out of its arena at the join), and leaves `Arena` alone. A task cannot open a scope
  of its own or call `parallelMapInto`.
- **Any argument will do** — an array, an object — because nothing writes
  memory while the tasks run. There is no thread count: one task, one thread.

<!-- nish:err NL2388 -->
```ts
import { scope } from "nish/threads";

const one = (n: i32): i32 => n + 1;

export const main = (): i32 => {
  const out: i32[] = [0];
  const s = scope();   // a scope must be introduced by `using`
  s.spawn(one, 1, out, 0);
  return out[0];
};
```

### Sharing a value between tasks: `Mutex<T>`

When tasks must update one value, put it in a `Mutex` and reach it only through
`using g = m.lock()`: the lock is held until that block ends, on every exit.

<!-- nish:ok -->
```ts
import { Mutex, scope } from "nish/threads";

class Tally {
  bins: i32[];
  constructor() {
    this.bins = [0, 0, 0, 0];
  }
}

class Shard {
  xs: i32[];
  tally: Mutex<Tally>;
  constructor(xs: i32[], tally: Mutex<Tally>) {
    this.xs = xs;
    this.tally = tally;
  }
}

const binAll = (s: Shard): void => {
  for (const x of s.xs) {
    const bin: i32 = x & 3;
    using g = s.tally.lock();                  // held to the end of this pass
    if (bin < g.value.bins.length) {
      const n = g.value.bins[bin];
      if (n < 2147483647) {                    // the bound the `+ 1` needs
        g.value.bins[bin] = n + 1;
      }
    }
  }
};

export const main = (): i32 => {
  const tally = new Mutex<Tally>(new Tally()); // a fresh value: `new` or a literal
  {
    using s = scope();
    s.spawn(binAll, new Shard([1, 2, 3], tally));
    s.spawn(binAll, new Shard([4, 5, 6], tally));
  }
  using g = tally.lock();                      // after the join: lock freely
  if (g.value.bins.length > 1) {
    console.log(`${g.value.bins[1]}`);         // 2
  }
  return 0;
};
```

- **Only `g.value`, and only as the base of a field or element access.** Read
  a number, a `boolean`, an enum of either kind or a `string` through it, or store one into a
  field or an element that already exists (a string is copied each way) (for a `Mutex<i32>`, `g.value = g.value + 1`).
  Don't bind, store, return or walk `g` itself (NL2466), nor bind, store, return
  or walk `g.value` or an array it holds (NL2467); store only a scalar or a
  `string` into it (NL2468), never `null` (NL2537), and call no method
  through it (no `push`).
- **A guard goes only to a helper**: a top-level function named at the call,
  whose parameter is `MutexGuard<T>`, once per call — `note(g, x)` with
  `const note = (g: MutexGuard<Stats>, x: i32): void => { … }`. The helper is
  held to the block's rules. A method, a constructor or a generic is refused
  (NL2536): `this` or `T` would be a way to keep the guard.
- **Make the data fresh all the way down**: `new Mutex<Hist>(new Hist())`, not
  `new Hist(bins)` with a `bins` you still hold.
- **`lock()` only as `using g = m.lock()`** (NL2465), one lock per `using`. The lock is
  released at every exit of the block, and at a `return` after the returned
  value is computed, so `return g.value.n` reads under the lock.
- **One lock at a time, and no waiting while it is held**: inside the guard's
  block, directly or through any call or `new`, no second `lock()`, no
  `scope()` or `spawn`, no `parallelMapInto` or `parallelReduce`. So a program
  cannot deadlock.
- **Only a scope's tasks and the thread that opened it lock**: the function
  given to `parallelMapInto` or `parallelReduce` takes no lock, even through a
  call (NL2474).
- **A `Mutex` reaches a task as its argument or a field of its argument's
  class** — not in an array. From the statement holding a scope's first
  `spawn` to its block's end the parent doesn't lock what the tasks share,
  even through a call; before and after, it may.
- **Make the updates commute exactly** (an integer sum or count, a histogram;
  not an `f64` sum): the critical sections run in the scheduler's order
  natively and in spawn order under Node.

<!-- nish:err NL2467 -->
```ts
import { Mutex } from "nish/threads";

class Counter {
  n: i32 = 0;
}

export const main = (): i32 => {
  const m = new Mutex<Counter>(new Counter());
  using g = m.lock();
  const c = g.value;   // what the guard reaches would outlive the lock
  return c.n;
};
```

<!-- nish:ok -->
```ts
import { Mutex, MutexGuard } from "nish/threads";

class Stats {
  count: i32 = 0;
}

const bump = (g: MutexGuard<Stats>): void => {
  const n = g.value.count;
  if (n < 2147483647) {                // the bound the `+ 1` needs
    g.value.count = n + 1;             // a helper: the block's rules, the block's lock
  }
};

export const main = (): i32 => {
  const m = new Mutex<Stats>(new Stats());
  using g = m.lock();
  bump(g);
  return g.value.count === 1 ? 0 : 1;  // 0
};
```

### Counters without a lock: `AtomicI32` and `AtomicI64`

A shared counter, minimum, maximum or flag is an atomic: `new AtomicI32(0)`,
`new AtomicI64(toI64(0))`, updated from any task or parallel `f` by one
indivisible method call.

<!-- nish:ok -->
```ts
import { AtomicI32, parallelMapInto } from "nish/threads";

export const main = (): i32 => {
  const hits = new AtomicI32(0);
  const top = new AtomicI32(0);
  const xs: i32[] = [3, 9, 4];
  const ys = new Array<i64>(xs.length);                     // two `i32`s always fit an `i64`
  parallelMapInto(xs, ys, (x) => toI64(hits.add(1)) + toI64(top.max(x))); // each answers the old value
  console.log(`${hits.load()} ${top.load()}`);              // 3 9
  return 0;
};
```

- **Only its methods**: `load`, `store`, `add`, `sub`, `min`, `max`,
  `exchange`, `compareExchange(expected, desired)`; each update answers the
  value held just before it. No field to read.
- **Not inside a scope's block after the first `spawn`** (NL2513): read it
  before, or after the block. Two scopes of one `using` share no atomic
  (NL2516): give each scope a block of its own, `{ using s = scope(); … }`
  then `{ using t = scope(); … }`.
- **Make the updates commute** — `add`, `sub`, `min`, `max` — or native and
  Node differ.
- **Add once per batch**: count into a local array, then one `add` per bin.
  One `add` per value makes the cores wait on each other.
- **`AtomicI64` takes `i64` values**, exact under Node within ±2^53.
- **Many counters — a histogram, a count per route — go in one atomic
  array**: `new AtomicI32Array(16)` (or `AtomicI64Array`) is 16 counters in
  one buffer, each `0`; every method takes the index first,
  `bins.add(b, 1)`, `bins.load(b)`, and checks it as an array index. Prefer it
  to an `AtomicI32[]`, whose counters are separate objects on separate cache
  lines. Same rules as above.

<!-- nish:err NL2513 -->
```ts
import { AtomicI32, scope } from "nish/threads";

const bump = (a: AtomicI32): i32 => a.add(1);

export const main = (): i32 => {
  const a = new AtomicI32(0);
  const done: i32[] = [0];
  let seen: i32 = 0;
  {
    using s = scope();
    s.spawn(bump, a, done, 0);
    seen = a.load();   // the task may not have run yet
  }
  return seen;
};
```

### Passing values between tasks: `Channel<T>`

When one task produces values and another consumes them, give both a
`Channel`: the producers `send`, and the consumer walks the channel with
`for...of`, which waits for values and ends once every producer has returned.
Nobody closes a channel.

<!-- nish:ok -->
```ts
import { Channel, scope } from "nish/threads";

class Pipe {
  ch: Channel<i32>;
  n: i32;
  constructor(ch: Channel<i32>, n: i32) {
    this.ch = ch;
    this.n = n;
  }
}

const produce = (p: Pipe): void => {
  for (let i: i32 = 0; i < p.n; i++) {
    p.ch.send(i + 1);                             // 1 to n; never waits
  }
};

const consume = (ch: Channel<i32>): i32 => {
  let sum: i32 = 0;
  for (const x of ch) {                           // ends once every sender has returned
    if (x < 0 || x > 1000000 || sum > 1000000000) {
      return -1;                                  // out of the range this sum is for
    }
    sum = sum + x;
  }
  return sum;
};

export const main = (): i32 => {
  const sums = new Array<i32>(1);
  const ch = new Channel<i32>();                  // a `const`, right before its scope
  {
    using s = scope();
    s.spawn(produce, new Pipe(ch, 10));           // every sender first
    s.spawn(produce, new Pipe(ch, 20));
    if (sums.length > 0) {
      s.spawn(consume, ch, sums, 0);              // then the one receiver
    }
  }
  if (sums.length > 0) {
    console.log(`${sums[0]}`);                    // 265
  }
  return 0;
};
```

- **It carries a number, a `boolean`, an enum of either kind or a `string`** (copied in by
  `send`, out by the receive), never an array or an object.
- **Declare it as a `const` right before its scope** — in the block that holds
  `using s = scope()`, or in the block around the scope's block — and hand it
  to tasks only as the task's argument or a field of the object you build for
  it in the `spawn` (`new Pipe(ch, 10)`). Don't bind it to another name, store
  it, return it, or name any member but `send`. Passing it to a function
  whose parameter is declared `Channel<T>` is fine; pushing it onto an array,
  putting it in a `Map`, or passing it as a generic's `T` is not. A `spawn`
  hands a task only a channel the function itself declared, never one the
  function was handed, and no task gets one channel in two fields. Hold it
  only as `Channel<T>` (no `| null`, no `Channel<T>[]`, no `Map` of them), and
  use it only in a top-level function's body, never inside an arrow
  (NL2484): write the task as a module function,
  `const sendAll = (ch: Channel<i32>): void => { … }`, and spawn that.
  `new Channel<i32>()` takes no capacity: it is unbounded.
- **One scope, one receiver.** Only one scope's tasks use a channel. Its one
  receiver is either a single task spawned outside any loop, or the parent
  after the scope's block; never both, never two. The parent sends only before
  the scope's block, and receives nothing inside it.
- **Senders before the receiver.** Spawn every task that may send before the
  task that receives (NL2481: `s.spawn(produce, …)` above
  `s.spawn(consume, …)`), and never let one task both send and receive on the
  same channel. So channels cannot deadlock.
- **No receive while a lock is held**, even through a call. A `send` under a
  guard is fine.
- **Print what the interleaving cannot change**: two senders' values arrive in
  the scheduler's order natively and in spawn order under Node, so a count or an
  integer sum prints the same both ways.

<!-- nish:err NL2481 -->
```ts
import { Channel, scope } from "nish/threads";

const one = (ch: Channel<i32>): i32 => {
  ch.send(1);
  return 1;
};

const drain = (ch: Channel<i32>): i32 => {
  let sum: i32 = 0;
  for (const x of ch) {
    sum = sum + x;
  }
  return sum;
};

export const main = (): i32 => {
  const out: i32[] = [0, 0];
  const ch = new Channel<i32>();
  {
    using s = scope();
    s.spawn(drain, ch, out, 0);   // the receiver first: under Node it finds nothing
    s.spawn(one, ch, out, 1);
  }
  return out[0];
};
```

### What crosses between threads, and `nish --fix`

- **Crosses, by copy:** a number, a `boolean`, an enum, a `string`, an array
  of numbers, booleans or enums — a task's answer, a `parallelMap` element, a
  `Channel<string>` value, a string stored through a guard. A string enum
  crosses as its `i32` ordinal, like a numeric one: its strings sit in a
  constant table every thread reads. Each thread moves
  the `parallelMap` elements it answers into blocks of its own, and the caller
  takes the blocks whole at the join; a task's answer under 64 KB is copied in
  by the joining thread. On one thread every element still pays the move, so
  cheap work that answers strings can be slower there than sequential.
- **Doesn't cross:** a class value, a nested array, a `string[]`, a `Map`, a
  `Set`. Answer what it is built from, and build it after the join.
- **`nish --fix` writes the usual repair**: `const` to `using` for a scope or a
  guard (NL2388, NL2465), a destination for a number or `boolean` answer
  (NL2511), a `const kNow = k` snapshot of a `let` an arrow reads (NL2506,
  NL2500), and a channel arrow hoisted to a top-level `const` (NL2484). It
  leaves to you a `spawn` in a loop, a `let` another argument names or a `for`
  header declares, and a channel arrow that captures or leaves a parameter's or
  its result's type out.
- **Every thread refusal ends with the code to write**, in your names where
  the compiler has them; the guide's
  [refusal table](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/threads.md#refused-and-what-to-write-instead)
  pairs each code with an example that compiles.

<!-- nish:err NL2506 -->
```ts
import { scope } from "nish/threads";

export const main = (): i32 => {
  let k: i32 = 3;
  const out: i32[] = [0];
  {
    using s = scope();
    s.spawn((n: i32): i32 => n + k, 1, out, 0);   // --fix: `const kNow = k;` above, the arrow reads `kNow`
  }
  return out[0];
};
```

### Calling C

`declare function name(params): T;` declares a C function this program calls but
does not define. The symbol is the identifier, unmangled, in any package
(a package's own functions are prefixed, its declarations are not), and the
call is an ordinary call. Two declarations of one name must have the same
types.

<!-- nish:ok -->
```ts
declare function abs(n: i32): i32;

export const main = (): i32 => {
  console.log(`${abs(-5)}`);
  return 0;
};
```

- **A parameter is a scalar, a `CPtr`, a borrowed `string`, a buffer with its
  count or a borrowed `declare class`; a return is a scalar, a `CPtr` or a
  copied `string`.** The scalars are the integer and float widths, `boolean`
  and `void`. A buffer is a `u8[]`, `u16[]`, `u32[]`, `i32[]` or `f32[]`,
  readonly or not. Any other array, a Nish class or an interface is rejected,
  in either position, and a `declare class` is never a return.
- **A `declare class` is a C struct, lent by pointer.** Its fields are laid out
  in declaration order at C's alignment, and `new Name()` zero-fills it. A
  field is `i32`, `i64`, `u8`, `u16`, `u32`, `u64`, `f32`, `f64`, `CPtr`,
  `CPtr | null` or another `declare class`, embedded by value. `number` is
  refused by any spelling, parentheses or an alias included, because `--number-mode` picks
  its width; spell `i32` or `f64`. Fields only: no initializer, `readonly`,
  method or constructor. C borrows it for the call, may write its fields, and
  may not keep the address. It stays in its module: no exported signature
  holds one, however deep (NL2746, NL2756), and a page module (freestanding
  wasm, `--emit-dts`) refuses one (NL2757).
- **One module may export its bindings.** `export declare function` and an
  opaque `export declare class Handle {}` are imported by name like any
  export; each module that calls one is charged `ffi`. A `declare class` with
  fields is never exported (NL2746), nor is a function whose signature holds
  one (NL2756), and a binding is not re-exported. `nish c-import` writes
  `export` on every binding that may cross.

<!-- nish:ok -->
```ts
declare class Timespec {
  sec: i64;
  nsec: i64;
}
declare function clock_gettime(clock: i32, ts: Timespec): i32;

export const main = (): i32 => {
  const now = new Timespec();
  clock_gettime(1, now);
  console.log(`${now.sec >= 0}`);
  return 0;
};
```

<!-- nish:err NL2755 -->
```ts
type Coord = number;

declare class Point {
  x: Coord;
}

export const main = (): i32 => {
  return 0;
};
```

- **A run of buffer parameters is followed by exactly one `u64`**, the
  count of elements C may touch in each (`memcpy(dst: u8[], src: readonly
  u8[], n: u64)`, `scale(xs: f32[], n: u64, k: f32)`). The five element types
  are `u8`, `u16`, `u32`, `i32` and `f32` (C's `uint8_t`, `uint16_t`,
  `uint32_t`, `int32_t`, `float`); the count is in elements, so 4 for an
  `f32[]` of 4 is 16 bytes. `readonly` is C's `const`. A run without its count
  is NL2549, a count that is not `u64` NL2550, any other element (`f64[]`,
  `i64[]`) NL2551, `u8[] | null` NL2552, and a run that mixes element types
  (`f32[]` then `readonly u8[]`) NL2824: give each its own count. Declare
  `fwrite` as `(buf: readonly u8[], n: u64, one: u64, f: CPtr)` and pass `1`
  for `one`. A call passes the data pointer and first checks the count against
  every buffer of the run: a larger count is an `ffi-length` panic, and only
  `toU64(buf.length)` of the buffer itself is proved. C borrows the elements
  for the call and may write a buffer that is not `readonly`; a spawned task
  may not make the call.

<!-- nish:err NL2549 -->
```ts
declare function SHA256(d: readonly u8[], n: u64, md: u8[]): CPtr;

export const main = (): i32 => {
  return 0;
};
```

- **A `string` parameter is lent for the call.** C gets a NUL-terminated
  `const char *` that it may read until it returns, and may neither keep nor
  write; a C function that does either is declared to take a `CPtr` instead.
  `string | null` passes `NULL` for `null`. A string with a NUL byte in it
  panics (`ffi-nul`) before the call, because C would read only up to it; a
  literal with no NUL is not checked, nor is a local after
  `if (s.indexOf("\u0000") >= 0) { return … }`, which is how a
  `--deny-panics` program hands C a string it did not write.

<!-- nish:ok -->
```ts
declare function puts(s: string): i32;

export const main = (): i32 => {
  puts("hello");
  return 0;
};
```

- **A `string` result is copied out of C's `const char *`** into the arena at
  the call, so it lives like any other string and C may reuse its buffer.
  `string | null` maps `NULL` to `null`; a `string` result that comes back
  `NULL` panics (`ffi-null`), so the no-panic default refuses a `string`
  result: declare it `string | null` and default it with `??`. The copy never
  frees: a result the caller must `free` (`strdup`) is declared `CPtr | null`
  instead.

<!-- nish:ok -->
```ts
declare function strerror(errnum: i32): string | null;
declare function getenv(name: string): string | null;

export const main = (): i32 => {
  console.log(strerror(2) ?? "unknown error");
  const home = getenv("HOME");
  console.log(home === null ? "unset" : "set");
  return 0;
};
```

- **A buffer C allocated is read with `readCString` from `nish:unsafe`, then
  freed.** `readCString(p: CPtr): string` copies the NUL-terminated bytes at
  `p` into a new string; a dangling or unterminated `p` is undefined
  behaviour, which is why it needs the import. It takes a `CPtr`, so narrow a
  `CPtr | null` with `!== null` first. A `NULL` `p` panics (`ffi-null`) before
  the copy, so the no-panic default refuses the call.
- **A struct C owns is copied out with `readStruct` from `nish:unsafe`.**
  `const lc: Lconv = readStruct(p)` copies the bytes at `p` into a new
  instance of the `declare class` the context names; write the annotation,
  since `readStruct<Lconv>(p)` is refused (NL2763) and a call with no context
  is NL2764. A `NULL` `p` panics (`ffi-null`) before the copy, so
  the no-panic default refuses the call; a dangling `p`, or a class that does not
  match C's fields, is undefined behaviour.
- **Bytes C owns are copied with `readCBytes` and `writeCBytes` from
  `nish:unsafe`.** `readCBytes(p, n)` answers a new `u8[]` of the `n` bytes at
  `p`; `writeCBytes(p, src)` stores the bytes of `src` at `p`. Neither tests
  `p`: a `NULL` or dangling one, or fewer bytes there than the count, is
  undefined behaviour. `n` is an `i32`, and a negative one panics
  (`array-length`), so under the no-panic default write it as a literal or a
  `.length`, or guard it with `if (n >= 0)`.
- **errno is read with `cErrno()` from `nish:unsafe`.** It answers the errno
  the most recent `declare function` call on this thread left; naming it makes
  every C call in the program zero errno before and save it after, so read it
  straight after the call you are checking. It is refused on wasm32 without
  `--profile wasi`.
- **A `CPtr | null` parameter takes the literal `null` or a narrowed pointer.**
  `realpath(path, null)` passes `NULL`; a nullable pointer held in a variable
  is NL2539, so C is never handed a `NULL` by accident.

<!-- allow-panics: calls `readCString`, whose `NULL` check not even an earlier `p === null` return removes yet -->
<!-- nish:ok --allow-panics -->
```ts
import { readCString } from "nish:unsafe";

declare function realpath(path: string, resolved: CPtr | null): CPtr | null;
declare function free(p: CPtr): void;

export const main = (): i32 => {
  const p = realpath(".", null);
  if (p === null) {
    return 1;
  }
  const dir = readCString(p);
  free(p);
  console.log(dir.startsWith("/") ? "absolute" : "relative");
  return 0;
};
```

- **No body, and it cannot be `export`ed.**
- **Not in a `--target wasm32` build, nor an `--emit-dts` one with no
  `--target`** (NL2666; `--target wasm32-wasi` keeps it): there a function the page
  supplies is imported from a host module, the page's own TypeScript file
  named by `--host`, and becomes a wasm import from module `host`. Only
  scalars, enums, `HostHandle<"kind">` (a nominal `i32` for an object the
  page keeps) and buffer windows (an array, then `at: u32, n: u32`) cross; `import { Canvas, fill } from "./host.ts"`, no `type`
  modifier.
- **A class with a `CPtr` field is a handle class: open one with `using`.**
  `using f = new File(p)` closes `f` once at every exit of its block (falling
  off the end, `return`, `break`, `continue`, `orReturn()`), so never call the
  close yourself. The class is checked: each owned field is `readonly`, one
  of `CPtr`, `CPtr | null`, an opaque `declare class`, a `HostHandle<"k">` or
  another handle class, written once at the top of the constructor (a native
  field from a foreign call, a handle field from a parameter of its type or a
  `new` right there), read only as `this.f` in its own methods; the
  `[Symbol.dispose]` closes the native fields; every owned field, child
  handles included, closes in reverse declaration order. A handle is never
  copied, stored in a local, or captured: it is called, lent to a parameter
  of its type (an exported function's too, across modules, but never one the
  entry module exports), moved into an owning field, or
  returned by a top-level factory as `H`, `H | null` or `Result<H, E>`
  (`using g = openGpu().expect("gpu")`). `new` of one appears only as a
  `using` initialiser, a factory's result or an owning argument. A panic or `process.exit` does not close it, so
  `fflush` a written `FILE *` before code that may panic. The rules:
  `LANGUAGE.md` → "A handle class". A resource with one owner is shaped
  this way (a `HostHandle` field on `wasm32`); keep an id into a table, as
  `nish/sqlite` does, only for an object that is shared, kept in a
  collection or owned by the JS side.
- **It costs the caller its attributes.** Nothing about a body the compiler
  cannot see is provable, so a function that calls C loses `readnone` and
  `willreturn`, and so does everything above it in the call graph. A program
  that calls C is no longer one the compiler can reason about end to end — that
  trade *is* the feature.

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
- The type must be a number type (`i32`, `i64`, `u8`, `u16`, `u32`, `u64`,
  `f32`, `f64`, `number`), `boolean`, or `string`. A class or interface
  constant would need an allocation, and there is no code to run it.
- The initialiser is literals, other constants (declared anywhere, or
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
  a signature is called only through `<T extends I>`, never on a plain `I`.
- **`class C implements I` requires `I`'s fields to be `C`'s first fields**, in
  order, with identical types; `C` may declare more after them. A `C` then
  converts to an `I` wherever one is expected. **This is the only widening in
  the language**, and nothing converts back — no downcast, no `instanceof`.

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

The context reaches a nested literal and a `null`, and stops there: a numeric
literal in a property keeps the mode's default type (above), and `[]` has no
element type at all in that position.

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
  string (one load from a constant table, no allocation). `Role` and `string`
  never convert either way — `r === "admin"` is NL2788,
  `const s: string = r` and `` `${r}` `` NL2789, `const r: Role = "admin"`
  NL2790 — because a string compare or a hidden conversion is exactly the cost
  the ordinal exists to avoid: compare members, or write `String(r)` once.
  Mixing string and numeric members is NL1043, a member without a value
  NL1064, a template or computed value NL1065/NL1066, two members of one string
  NL2786, a value that is not valid UTF-8 NL2787. A `Role | null` is NL2010, as for every enum. There is no
  `Role.parse` yet: test `s === String(Role.Admin)` per member, or decode it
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
  holds exactly that member — the shape of a tag field that says which case
  its object is. Only the member's own constant (or a value already of that
  member type) enters it; any other member, or a `Kind` value, is NL2519. A
  member type converts to its enum, and a read of one *is* the enum, so it
  compares, switches and passes as a `Kind`. The IR is the enum's `i32`. A
  generic call takes the member's constant where the member type is wanted
  (`fold(xs, Kind.Array)` with `xs: Kind.Array[]`), parenthesised or not.
  It binds a type parameter only from the arguments, so `id(Kind.Array)`
  into a `Kind.Array` slot, and `apply(take, Kind.Array)` with
  `take: (x: Kind.Array) => Kind.Array`, bind `T` to `Kind` and are refused:
  pass a value already of the member type instead. An unannotated `let`
  keeps the member type of a value already of it, and widens the member's
  constant to `Kind`, as `tsc` does; so do a ternary, an array literal, `??`
  and an arrow's result (`[a]` is a `Kind.Array[]`, and so is
  `map([a], (k) => k)`; `(k) => Kind.Array` answers `Kind`). Arms or elements
  that differ where one is a member type or an array of one (`c ? a : b`,
  `c ? a : k`, `[a, Kind.Array]`, `[[a], [Kind.Array]]`) are refused:
  annotate the variable.
  `new Array<Kind.Array>(n)` zero-fills, so it is NL2520 unless the member is
  0; build such an array with `[]` and `push`. A `parallelMap`,
  `parallelFrom` or `parallelReduce` body answering one is NL2521: answer
  `Kind` instead.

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
  `import { Kind } from "./kinds"` (renamed with `as` if you like), and in the
  importer it *is* the exporter's `Kind`: the members fold to the exporter's
  integers and a `Kind` value crosses a call as itself. A `Kind` a second
  module declares for itself is a different type, however alike the two are.
  `export type Conn = Socket | null` is imported the same way and is, in the
  importer, the type it names; its right-hand side is resolved in the module
  that wrote it, so the importer need not import `Socket`. A module does not
  re-export an enum or alias it imported.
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
  either side proved, `Circle | Square` after two tag tests. A test reads
  through an assignment: `(t = next()).kind === Kind.Square` narrows `t`. Past an `if`, the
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
  no longer changes, and each `break`, as `tsc` reads it — a variable the
  loop only tests included, and an `if` or `switch` inside the loop narrowing
  as it does outside; a `for` update is read after the body. A loop holding
  a path (`h.k`), a store inside an expression (an argument, an initializer,
  a chain's inner `=`), a store of a field or method call read through an
  element, a call or a receiver the loop declares (`gs[0].b`,
  `makeG().b`), of a `let` the loop declares or of a `const` it declares
  from a tracked variable (a swap's `const t: Kind = a`), a ternary arm
  reading the stored variable where it holds no member
  (`k = k === Kind.A ? Kind.B : k`), or a type of more than 29 members
  falls back to every member the body stored
  anywhere or the whole type, which accepts a few comparisons `tsc` refuses
  (TS2367; LANGUAGE.md, "Accepted here, refused by `tsc`").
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
  the package declares it, so a manifest carrying both never compiles the wrong
  one of the two. A package without that condition is
  `` Package `lodash` has no Nish entry point ``, which is what an ordinary npm
  package gets: there is nothing to compile in a `.js` file. One that offers
  only the other mode is `` supports Nish in f64 mode only ``, one whose
  `"engines": {"nish": ">=X.Y.Z"}` is above this compiler `` needs a newer
  compiler ``, and a `package.json` that is not JSON names its line and
  column — each with its own `--json` code (`NL3017`–`NL3021`).
- Functions and enums may be renamed on import; classes and interfaces may
  not — the type name is part of the ABI.
- Import cycles are allowed; a shared dependency is compiled once.
- **An exported function name is unique across the whole program**; two
  modules may each keep a *private* function or generic of one name (its
  symbol becomes `<module>$.<name>`, e.g. `helper$.add`), except under
  `--no-strict-exports`, where every function name is unique.
- An `export`ed function is an external C-ABI symbol; every other function gets
  `internal` linkage so LLVM may inline or drop it.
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
  integer constant expression of that type. A clause that does not end in
  `break`, `return`, `continue` or `process.exit` **falls through** into the
  next, as in TypeScript; an *empty* clause is how `case 1: case 2:` shares a
  body. A clause reached by falling into it is not narrowed by its label. A
  clause cannot declare a variable directly; wrap its body in a block.
- **Labels** go on a loop, a block or a `switch`: `break outer` leaves the
  statement named `outer` from any depth, `continue outer` starts the next
  turn of the loop named `outer`. A label on any other statement is refused,
  and a jump cannot leave an arrow for a label outside it.
- `process.exit(code)` and `panic(msg)` **terminate control flow**, so a
  non-`void` function may end with either.
- **Unreachable code is an error**, not a warning: anything after a `return`,
  `break`, `continue`, `process.exit`, an `if` whose branches all return, or an
  infinite loop.

<!-- nish:ok -->
```ts
const firstPair = (limit: i32, target: i32): i32 => {
  outer: for (let i: i32 = 0; i < limit; i++) {
    for (let j: i32 = 0; j < limit; j++) {
      if (i * j === target) {
        return i * 100 + j;
      }
      if (j > i) {
        continue outer;   // the next `i`
      }
    }
  }
  return -1;
};

const classify = (n: i32): i32 => {
  let score: i32 = 0;
  switch (n) {
    case 0:
      score = 10;    // no `break`: falls into `case 1`
    case 1:
      if (score < 100) {
        score += 1;
      }
      break;
    default:
      score = -1;
  }
  return score;
};

export const main = (): i32 => {
  console.log(`${firstPair(10, 12)} ${classify(0)} ${classify(1)}`);   // 304 11 1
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
- `++` / `--` work on **numeric mutable locals only**, not fields or elements.
- Compound assignment `+= -= *= /= %=` requires a numeric target (so `+=` never
  concatenates strings); the bitwise forms need an integer target.
- **Forbidden**: `,` `in` `instanceof` `typeof` `delete` `void expr` `==`
  `!=` `**` unary `+`, `?.[i]` and `f?.()`, `?.` outside a chain that ends in
  `??`, and `??` on anything but a `T | null`, a `?.` chain or a `Map.get`
  result.
- Element access `a[i]` needs an array and a numeric index, and is
  bounds-checked (negative indices fail too). String-keyed access is forbidden.
  The check comes off where the compiler proves the index in range — a loop
  condition `i < xs.length`, or `i < h.xs.length` on a field path — as long as
  nothing between the test and the access calls a function, stores to a field
  the path names, or reassigns its root.
- Array literals need one element type; `[]` needs a contextual `T[]`. Holes
  and spread are not supported.
- Template literals accept holes of type `string`, `number`, `i64`, `f64` or
  `boolean` — this is how you convert a number to a string.

## The builtins, in full

No import is needed; these are resolved by name, and a user function of the
same bare name shadows the builtin. **This list is exhaustive** — anything not
on it does not exist, and inventing a method is the most common way to write a
program that does not compile.

**Output.** `console.log(x)` and `console.error(x)` take exactly one argument
of `string | number | i64 | f64 | boolean` and are **statement position only**.
`write(s)` / `writeError(s)` take a `string` and add no newline.
`panic(message)` writes to stderr and exits 1.

**`Math`.** `sqrt` `floor` `ceil` `trunc` `sin` `cos` `exp` `log` (all `f64`
argument, `f64` result), `pow(x, y)`, `round(x)`, `abs(x)` (any numeric type),
`min(a, b)` / `max(a, b)` (exactly two, one type), `clz32(x)` (an `i32` or `u32` in,
the leading zero bits out, 0 to 32), `ctz32(x)` and `popcount32(x)` (the
same in, the trailing zero or set bits out, 0 to 32), `clz64(x)`, `ctz64(x)`
and `popcount64(x)` (an `i64` or `u64` in, 0 to 64 out), `random()`, and the
constants `Math.PI` / `Math.E`. The f64-only ones reject an `i32`: write
`Math.sqrt(toF64(n))`.

**Conversions.** `toI32` `toI64` `toU8` `toU16` `toU32` `toU64` `toF32`
`toF64`; `f64ToBits(x)` / `bitsToF64(b)` and `f32ToBits(x)` / `bitsToF32(b)`
reinterpret rather than convert;
`Number(x)`, `parseInt(s)` (base 10, `i32`, no `NaN` — no digits give `0`),
`parseFloat(s)`.

**Constant time.** `ctSelect(mask, a, b)` is `(a & mask) | (b & ~mask)` and
`ctEq(a, b)` is all-ones when equal and zero otherwise, both over `u32` or
`u64` only, every operand one type. The mask sits behind an optimisation
barrier, so neither ever becomes a branch; select and compare on a secret with
these, never with `if`, `?:`, `===` or `table[secret]`, which they cannot fix.
`secureZero(bytes)` sets every byte of a `u8[]` to zero in stores the optimiser
may not drop, as a statement: how a key in a plain array is cleared once used.
`mulHigh(a, b)` is the high 64 bits of the 128-bit product of two `u64`s
(with `a * b` for the low half, the whole product), one multiply on x86-64 and
AArch64 and four 32 × 32 products on wasm32, neither branching on an operand;
`mulHighIsNative()` is `true` where it is one instruction.

**Secrets.** Hold a key as a `Secret<T>` from `nish:secret` (`T` an integer
array or a record of integer fields). It is opaque: no printing, interpolating,
comparing with a value, branching, indexing, `.value`, array element or
`Result` payload, a field other than a holder's `readonly` one (below), and no
builtin takes one. Read it only with `expose(s, f)` or
`exposeWith(s, arg, f)`, where `f` is a top-level function or an arrow that
declares its return type, reaches no I/O and no C, keeps nothing of the value
and returns no `Secret` — that return is what leaves. A `Secret` your function
makes must be `wipe`d or returned **on every path** (each `return`, `break`,
`orReturn()`), is moved by `const j = k`, and is never read after `wipe`;
`secret(local)` moves the local too. `secret(v)` takes only a value nothing
else holds (NL2512): a literal, a `new`, a call that makes one, or a local that
is the only name for its value. A second name made before the move — `const
alias = raw`, a field or element store, `push`, `Ok(raw)`, a ternary arm, a
function that keeps its parameter, a data-parallel arrow that captures it — is
refused with where it was made; pass a fresh value, or a copy
(`const copy: u8[] = new Array<u8>(raw.length); copy.set(raw)`, then
`secret(copy)`). `std/crypto`'s `p256`, `x25519` and
`x509ParseP256PrivateKey` take and give keys this way.

<!-- nish:ok -->
```ts
import { Secret, expose, secret, wipe } from "nish:secret";

const key = (): u8[] => [7, 1, 9];
const width = (k: u8[]): i32 => toI32(k.length);

export const main = (): i32 => {
  const k: Secret<u8[]> = secret(key());
  const n: i32 = expose(k, width);
  wipe(k);
  return n === 3 ? 0 : 1;
};
```

<!-- nish:err NL2440 -->
```ts
import { Secret, expose, secret } from "nish:secret";

const key = (): u8[] => [7, 1, 9];
const width = (k: u8[]): i32 => toI32(k.length);

export const main = (): i32 => {
  const k: Secret<u8[]> = secret(key());
  return expose(k, width); // NL2440: `k` leaves unwiped
};
```

<!-- nish:err NL2512 -->
```ts
import { Secret, secret, wipe } from "nish:secret";

export const main = (): i32 => {
  const raw: u8[] = [7, 1, 9];
  const alias = raw; // a second name for the bytes
  const k: Secret<u8[]> = secret(raw); // NL2512: `raw` has a second reference
  wipe(k);
  return toI32(alias[0]);
};
```

**A key kept in an object.** A class keeps a key as long as it lives in a
`readonly` field of exactly `Secret<T>` (the class not generic). Set it once,
in the constructor, with `this.k = secret(fresh)`; rewrite it only in place
through `exposeWith`; read `this.k` only as a call or `new` argument (`expose`,
`exposeWith`, a function taking a `Secret`; `wipe` only in the holder's own `wipe()`) or a `===`/`!==` operand —
never bind, return or store it. The class declares `wipe(): void`, no
parameters, calling `wipe(this.k)` itself for every such field on every path
(NL2540, NL2541); a field is wiped nowhere else (NL2547). A function taking a
`Secret` borrows it: it neither returns it (NL2546) nor wipes it (NL2548). Nothing checks that `wipe()` is called: call it when the
holder is done.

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

<!-- nish:err NL2544 -->
```ts
import { Secret, secret, wipe } from "nish:secret";

class Session {
  readonly key: Secret<u8[]>;
  constructor() {
    this.key = secret(new Array<u8>(32));
  }
  wipe(): void {
    wipe(this.key);
  }
}

export const main = (): i32 => {
  const s = new Session();
  const k = s.key; // NL2544: a second owner of the key
  s.wipe();
  return 0;
};
```

**Arrays.** `a.length` (read-only), `a.push(v)`, `a.pop()` (panics when empty —
there is no `undefined` to return), `a.indexOf(v)`, `a.join(sep)` — **`join` is
`string[]` only** — and, on an array of numbers only, `dst.set(src[, offset])`
(one `memmove`; a range past the end panics) and `a.fill(v[, start[, end]])`
(ends clamped and counted back from the end when negative, as in JavaScript;
never panics). Both are statements. `a.sort(cmp)` sorts in place, stably, and
answers `a` — the same order Node gives; the comparator is required (`a.sort()`
is refused, since JavaScript would compare strings), a readonly array and
`process.argv` are refused, `a - b` panics on `i32` values a full range apart
(compare with `a > b ? 1 : a < b ? -1 : 0` there), and the comparator may read the caller's `const` locals and parameters but not
a `let`, as any arrow argument may. `a.map(f)`, `a.filter(f)`, `a.some(f)`,
`a.every(f)`, `a.findIndex(f)` and `a.slice(start, end)` answer as in JavaScript
(a callback takes the element, and the index if it names two parameters). That is
every array method there is. A
window into a buffer is `(buf, offset, length)`; there is no view type.

**Strings.** `s.length` (**bytes**), `s.charCodeAt(i)` (the byte, bounds-checked),
`s.substring(start[, end])`, `s.slice(start[, end])`, `s.indexOf(sub)`,
`s.startsWith(sub)`, `s.endsWith(sub)`, `String.fromCharCode(c)`, and
`String.fromBytes(bytes, start, end)` (a `u8[]` range as one string, one
allocation; the range panics outside `0 <= start <= end <= bytes.length`; build
text from bytes with it, never a `fromCharCode` per byte). That is every string
method there is. `substring` **clamps** an out-of-range offset the
way JavaScript does; `slice` instead **panics** unless
`0 <= start <= end <= s.length`, and is the faster of the two when you have
already established the range. Every offset is a **byte** offset, so cutting a multi-byte character
in half is possible. To count characters rather than bytes, `codePointLength(s)`
from `nish/text` counts code points natively and, for text written in the
source, under Node alike; under Node a string built from bytes (`String.fromBytes`,
a `\u` escape `nish/json` decodes) is one unit per byte, and counts its bytes.

**Process.** `process.exit(code)`, `process.argv` (a read-only `string[]`;
`argv[0]` is the program path, one index earlier than Node),
`process.platform`, `process.arch`.

**Files and the system.** `readFileSync(path)` (`Result<string, i32>`: the
contents, or `Err` of the positive errno, `2` missing, `21` a directory),
`readBytesSync(path)`
(`Result<u8[], i32>`, the bytes as they are on disk), and a file a window at a
time: `fileOpen(path)` (`Result<i32, i32>`: `Ok` of a descriptor for a
regular file, or `Err` of the positive Linux errno: `2` missing, `13` denied,
`21` a directory, `22` not a regular file), `fileReadAt(fd, buf, off, len,
pos)` (`Result<i32, i32>`: at most `len` bytes from `i64` byte `pos` into
`buf[off, off + len)`, a `u8[]`; `Ok` of the count, `Ok(0)` at the end, short
reads allowed so loop; the window panics like `netRead`'s),
`fileSize(fd)` (`Result<i64, i32>`, which can change between calls),
`fileClose(fd)` (`Result<void, i32>`, `Err(9)` for a closed descriptor; never
call it twice: the number may name another file by then); all four
`fs.read`, refused on freestanding `wasm32` (NL2718) but not under
`--profile wasi`; `writeFileSync(path, data)` and
`appendFileSync(path, data)` (`Result<void, i32>`: `Ok()`, or `Err` of the
positive errno; drop neither, as no `Result` may be dropped), `writeFileSync(path, bytes)` (a `u8[]` as
it is; `Result<void, i32>`), `renameSync(from, to)` (`Result<void, i32>`; atomic on
one filesystem, `Err(18)` across two, so write the temporary beside the
target), `unlinkSync(path)` (`Result<void, i32>`; a directory is `Err(21)` or
`Err(1)`), `writeFileSync(path, data, mode)` (the file left
at exactly `mode`, `0..0o777`, set before the first byte and written in place;
a symbolic link refused; `Result<void, i32>`), `createFileSync(path, data, mode)`
(the same, but `Err(17)` when the name exists: a lock file), `mkdirSyncMode(path, mode)`
(`Result<void, i32>`, `Err(17)` when it exists, the umask applies), `writeBytes(bytes, off, len)` (a `u8[]` range to stdout
as it is, the length or a negative errno; the range panics like
`netWrite`'s), `mkdirSync(path)` (one level, `Result<void, i32>`: `Ok` when a
directory is there afterwards, an existing one included, `Err(17)` for a plain
file), `isDirectorySync(path)`, `readdirSync(path)` (`Result<string[], i32>`,
sorted by bytes, no `.`/`..`), `spawnSync(argv)`, `spawnSyncTo(argv, outPath, errPath)`,
`spawnPiped(argv, stdin, stdout, stderr)` (stdin from a `u8[]`, both outputs
appended to `u8[]`s, the status; `-2` past 16 MiB; the way to hand a child a
secret, never argv or the environment),
`spawnPipedWithin(argv, stdin, stdout, stderr, timeoutMs)` (the same with a
deadline in milliseconds, negative for none: `-3` when it passes, the child
killed and its bytes so far kept; only the child's pid is killed),
`getenv(name)` (`string | null` — unset and empty are different answers),
`realpathSync(path)` (`Result<string, i32>`; symbolic links resolved,
absolute, and `Err` of the errno when it does not resolve),
`monotonicNanos()` (`i64`; elapsed time only), `wallClockNanos()` (`i64`,
nanoseconds since the Unix epoch; the wall clock, which can step), and, for checking a path before
trusting it, `lstatOwnerModeSync(path)` (`Result<i64, i32>`: the owner's uid in the
high 32 bits, `st_mode` in the low 32, `Err` of the errno when it does not
resolve; a symbolic link answers for itself), `geteuid()` (`i64`) and `isExecutableSync(path)`
(`boolean`). `readFileBytesSync`, `writeFileBytesSync`, `writeFileSyncMode`
and `createFileExclusiveSync` are gone, and a call to one is refused: write
`readBytesSync`, the byte and mode forms of `writeFileSync`, and
`createFileSync`. These twelve calls (`renameSync`, `unlinkSync`,
`mkdirSync`, `mkdirSyncMode`, `readdirSync`, `realpathSync`, the four file
window calls, `lstatOwnerModeSync`, `statMtimeSync`) answer a `Result` whose
`Err` is a positive errno, and a dropped one is refused: write
`renameSync(tmp, dest).orReturn();` inside a function that answers a
`Result`, or read `.value` after `isOk()`. Their old `…Result` names
(`renameSyncResult`, `fileOpenResult`, …) are gone, and a call to one is
refused: call the plain name.

**The host.** `Date.now()` (an `f64` of whole milliseconds, the wall clock —
**the only `Date` there is**: `new Date()`, `Date.parse` and the rest are
refused; the compatibility dialect's `date` feature admits a UTC `Date`), `crypto.getRandomValues(bytes)` (a `u8[]` only, at most 65,536
bytes a call, from the kernel's CSPRNG; it answers a `Result<u8[], i32>` that
must be handled: `Ok` holds the same array, filled, `Err` an errno, 22 past
65,536 bytes or the failing source's own; it never exits, so a program built
without `--allow-panics` calls it),
`statMtimeSync(path)` (`Result<f64, i32>`: `Ok` of milliseconds, `Err` of the
errno when the path cannot be stat'd), and `signalFd()` / `readSignal(fd)`:
call `signalFd()` once at the top of `main`, then `readSignal(fd)` blocks until
SIGTERM or SIGINT and answers 15 or 2. None of them exists on a wasm target.

**Children and the machine.** `spawn(argv)` starts a child like `spawnSync` but
answers its pid (`i32`) at once, without waiting; `kill(pid, sig)` sends 0, 2,
9 or 15 and answers 0 (any other signal is `-22`); `waitPid(pid, flags)` answers
`[pid, status]` as an `i32[]` — pid `-1` is any child, flag `1` does not block,
`[0, 0]` means none has exited yet, and the status is the exit code or 128 plus
the signal. Each answers a **negative errno** on failure (`[-10, 0]`: no child
left), so test `pid > 0` before passing a pid on: `-1` (EPERM) handed to
`waitPid` means any child. After `signalFd()` a blocking `waitPid` restarts
through SIGTERM, so a supervisor reaps with flag `1` on a `pollWait` tick that
also watches the signal fd. None of `spawn`, `kill`, `waitPid` may be called in
a task or a parallel body; the two host facts may. `availableParallelism()` (`i32`, at least 1, no `--threads` needed) and
`totalMemory()` (`i64` bytes, or `-1`) size a program to the machine. None of
the five exists on a wasm target, and `spawn` and `waitPid` throw under Node.
`spawnWithFds(argv, fds)` is `spawn` that hands the child `fds[i]` as
descriptor `3 + i` (systemd's `LISTEN_FDS` numbering); every other descriptor
still closes at exec. More than 64, or a negative one, is `-22`; it needs
`process.spawn` under `--sandbox`, refuses a wasm target and throws under Node.
`setNice(n)` sets the nice value, and it is lower-only even as root: `n` takes
0..19 (`-22` outside it) and a value below the current one is `-13`, with no
system call either way. `setIdlePriority()` moves the program to Linux's `SCHED_IDLE`
(`-95` on Darwin); each answers 0 or a negative errno. Call them at the top of
`main`, never in a task. An unprivileged process can never leave `SCHED_IDLE`
and an idle one can starve on a saturated machine, so keep a normal-priority
fallback. Neither exists on wasm; both throw under Node.
`setCpuAffinity(cpu)` pins the process to one CPU, narrow-only: a CPU outside
the mask it already has is `-22`; `-95` on Darwin and under Node, refused on
wasm. `nish/net/prefork`'s `PreforkConfig` takes `pin = true` to pin worker
`k` to CPU `k` (more workers than CPUs panics), and `listenPort` (with
`listenHost`, `listenBacklog`, `listenFlags` 0 or 2) to have the supervisor
bind one `SO_REUSEPORT` listener per worker, steered on Linux by the receiving
CPU when pinned; a worker takes its own with `preforkListener(process.argv)`.

**Sockets** (`nish:net`, or the same names as globals). `tcpListen(host, port,
backlog)`, `tcpAccept(fd, peer)`, `netRead(fd, buf, off, len)`,
`netWrite(fd, buf, off, len)`, `netShutdown(fd, how)`, `netClose(fd)`,
`netLocalPort(fd)` and `netAddress(out, host, port)`. Every one answers an
`i32`: **a negative number is a failure, not an exception** — `-11` means "would
block, call again", `-32` a peer that has gone (never SIGPIPE), `-98` the port
is in use, `-111` refused, `-22` a bad argument. Every socket is non-blocking,
and there is no callback: either your `main` is the loop, or an `async`
function waits on a socket with `await readable(fd)` / `await writable(fd)`
from `nish:async`. A client calls
`tcpConnect(addr)`, which answers the descriptor while it is still connecting;
wait for it to be writable, then `connectResult(fd)` is 0 or the failure. Buffers
are `u8[]` only; an address is 18 bytes of one (IPv4 as `::ffff:a.b.c.d`, then
the port big-endian); hosts are numeric literals; to reach a name, resolve it first with
`nish/net/dns` (`DnsClient` on your loop, or the blocking `resolveHost`).
To fetch a URL from a CLI, skip all of this: `nish/net/fetch`'s
`fetchSync(new HttpRequest("GET", url), new HttpOptions())` blocks until the
response's head is in and answers it with `body.readAll(limit)`, or null on a
failure (a `FetchSyncClient` keeps the connection and says why in `error`).
`netRead` / `netWrite` panic on a range outside the buffer.
`netWrite2(fd, a, aOff, aLen, b, bOff, bLen)` writes two ranges in one
`sendmsg` (a header and a body without a copy) and answers the bytes written,
which may stop inside either range; it checks both ranges, the first one first.
`tcpListenFlags(host, port, backlog, flags)` is `tcpListen` with flag 1
`SO_REUSEPORT`, so several listeners, in one process or many, share a port (Linux
spreads the connections), and flag 2 `TCP_NODELAY` on every socket `tcpAccept`
takes from it; flags add, and any other bit is `-22`. UDP is
`udpBind(host, port, flags)` (flag 1 `SO_REUSEPORT`, flag 2 GRO),
`udpSendTo(fd, buf, off, len, to, segment, ecn)` and
`udpRecvFrom(fd, buf, off, len, from, meta)`: a `segment` above 0 sends one
buffer as many datagrams of that size, `meta` is an `i32[]` of at least 2 that
receives the GRO segment size (0 when nothing was coalesced) and the ECN bits,
and an empty datagram answers 0. GSO, GRO and ECN are Linux's: on Darwin they
answer `-95`. To wait for whichever descriptor is ready, `pollCreate()` makes a
loop, `pollAdd(loop, fd, events, token)` / `pollModify(...)` watch `fd` for
`events` (1 readable, 2 writable) under a `token` you choose, and
`pollRemove(loop, fd)` stops. `pollWait(loop, ready, timeoutMs)` waits (forever
for `-1`), fills `ready: i32[]` with pairs — `ready[2k]` a token,
`ready[2k + 1]` its events, 4 added for a hang-up or error — and answers how
many, **0 on a timeout or a signal**. It is level-triggered, so what you leave
unread is reported again. Add `signalFd()` to the loop to wake on SIGTERM.
`netSetOption(fd, option, value)` sets one socket option from a whitelist:
`NET_TCP_NODELAY`, `NET_TCP_QUICKACK` (Linux; `-95` on Darwin),
`NET_SO_KEEPALIVE`, `NET_SO_SNDBUF` and `NET_SO_RCVBUF`, `i32` ids exported
beside it; any other id is `-22`. `NET_RING_RESERVE` on a `NET_LISTEN_RING`
listener makes the rings for `value` connections up front, about 2.3 MiB each
at 1,024 slots (`-95` on any other descriptor: serve anyway). Linux drops
quick-ACK mode on its own, so set it again after each response. The ids are
not module constants: pass them directly. `netMss(fd)` answers a connected TCP socket's send MSS, the payload
bytes one segment carries, and `-1` for anything else (never an errno), so size
writes by it with a fallback. None but `netMss` exists on a wasm target (there
it is always `-1`), and under Node each throws.

Unix-domain stream sockets: `unixListen(path, backlog, flags)` listens on a
socket file left at 0600 (`unixListenMode(path, backlog, flags, mode)` for
another mode), `unixConnect(path)` and `unixAccept(fd)` answer descriptors
that `netRead`, `netWrite`, `netShutdown`, `netClose` and the loop take as
they are, and `unixSocketPair(NET_UNIX_STREAM, fds)` fills `fds: i32[]` with
two connected ends (`NET_UNIX_SEQPACKET` keeps message boundaries; Linux
only, `-95` on Darwin). A path starting with `@` is Linux's abstract
namespace and makes no file (`-95` on Darwin); write `./@name` for a socket
file so named. A path that exists is `-98`; flag `NET_UNIX_UNLINK_STALE`
first removes a socket file nobody listens on (Linux; on Darwin it is `-95`
at a socket file, since a full backlog and a dead file both refuse there).
`NET_UNIX_UNLINK_STALE`, `NET_UNIX_STREAM` and `NET_TCP_NODELAY` are all `1`,
so pass the constant each call names. A path as written is at most 107
bytes (103 on Darwin) and an abstract name at most 107 after its `@`; longer
is `-36`. A full backlog makes `unixConnect`
`-11` on Linux and `-111` on Darwin. Under `--sandbox`, a listener on a path
also needs `fs.write` (`-13` without it); an abstract name does not, and a
connect to a path is not confined. `sendFd(sock, fd, buf, off, len)` sends
`buf[off, off + len)` with descriptor `fd` attached (`len` 0 is `-22`) and
answers the bytes sent, which on a stream socket can be short: the descriptor
went with the first bytes, so send the rest with `netWrite`; `recvFd(sock, buf, off, len, fd)` reads into the
range and sets `fd[0]` to the descriptor that came with it, or `-1`; the
descriptor arrives close-on-exec, its status flags (`O_NONBLOCK` among them)
the open file's, which the sender shares, any beyond the first are closed,
and `fd` shorter than 1 is `-22`. `peerCredentials(sock, out)` writes
`[pid, uid, gid]` of the process that made the connection, as it was at
connect time, into an `out` of length 3 or more (`-22` shorter, `-107` for a
listener or a socket never connected); on Darwin the
pid can be `-1`. All three answer `-88` or `-95` for a socket that is not
Unix-domain. The Unix calls are refused on a wasm target, and under Node each
throws.

**Arena.** `Arena.mark()`, `Arena.used()` and `using a = arena()` — see below.
`Arena.release(m)` and `Arena.reset()` were removed before 1.0: write
`using a = arena()`.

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
- `for (const e of m)` over a `Map` itself is refused, because its
  `[key, value]` pairs are two-type tuples: walk `m.keys()` and call `m.get(k)`.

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

`jsonDecode(d, out)` reads one JSON object into a class and `jsonEncode(w,
value)` writes one; the compiler writes the code at each call from the class's
fields. A field is `i32`, `u32`, `i64`, `u64`, `f64`, `boolean`, `string`, an
enum, a class, an array of one of those, a `Map<string, V>` of any of
those, or a `string`, class, array or map `| null`; anything else is refused at
the call (NL2485), a `Map` with non-`string` keys and a `Set` included, and so
is a value that is not a class (NL2486). Decoding is strict: every field
required, each key once, an unknown key an error unless `d.ignoreUnknown`, and
every outcome a sticky negative code in `d.failed`, never a panic. A class
that says `static readonly json = { coerce: true }` is decoded leniently
instead, with `jsonDecodeCoerce(c, out)` and a `JsonCoerceDecoder` `c`
(`jsonDecode` refuses it, NL2903): the decode answers OK, a lossless conversion is made and logged, and
a value that cannot convert, a missing key or a broken body leaves its fields
their defaults, with `c.reason`, `c.errorAt`, `c.stopped` and the repair log
saying what was repaired. An enum is
read and written as a numeric one's number or a string one's string, and a
value that is no member's is `JSON_DECODE_TYPE` (the field keeps its member) —
so a string enum field is how a program checks a closed set of strings from
input (`role: Role`, `{"role":"admin"}`); a `Role | null` field is NL2010 and a
`Map` keyed by an enum NL2485; a
`u64` is exact to 2^64 - 1, and negative is `JSON_DECODE_RANGE`; a map is
emptied and filled in the input's key order, a repeated key an error, and
more keys over all the maps of one decode than `d.maxMapKeys` (4,096 unless
set) `JSON_DECODE_MAP_LIMIT`. A class
the decoder makes (an array's element, a `| null` field's object, a map's
value) has a constructor with no parameters (NL2488). A class's options are
one `static readonly json = { rename: { field: "key" }, optional: ["field"], unknown: "ignore" }`
literal, the only `static` a class may have: `rename` gives a field its key on
the wire, and a missing `optional` key resets its field to its default — the
initializer, or for a field with none the `[]`, `new Map()` or `new C()` its
constructor assigns once, unconditionally, and nothing more (NL2883); a
`new C()` default's class takes no constructor arguments and its constructor
only assigns defaults (NL2884), since the reset empties the field's object in
place. `unknown: "ignore"` or `"error"` decides the class's own unknown keys
whatever `d.ignoreUnknown` says (a nested class without it follows the
decoder); any other value, or `unknown` with `rest`, is NL2885. Each misuse is its own code where the class
is declared: not `static readonly` or on a generic class (NL2492), not a
literal (NL2493), an unknown option (NL2494), a name that is no field (NL2495),
a rename to a non-string (NL2496) or to a key that is not valid UTF-8
(NL2499), two fields with one key (NL2497). A
`JsonNumber` field keeps a number's text byte for byte (`text`, `i64`, `u64`,
`f64`, `setText`). A tagged union of classes is a field, an array element or
`jsonEncode`'s value too: the object with its tag key first, the tag the
member's name (a string enum's member's string) or the variant's `tag`
option. Decode one with
`const u = jsonDecodeUnion(d, prev)` (never `jsonDecode`, NL2719, and no type
argument): it answers `prev` refilled when the tag matches, else a new variant,
and `prev` on failure (only at the top: a nested union slot may hold the new
variant, half read, so check `d.failed`); a bad tag is `JSON_DECODE_TAG`.
`tag: ""` is the same as no `tag`. Every variant writes its
tag under one key (NL2721) as a different string (NL2720). A `tag` on a class
no union holds does nothing, and a JSON call on that class refuses its
enum-member field.

<!-- nish:ok -->
```ts
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode, jsonEncode } from "nish/json-typed";

class Point {
  x: i32 = 0;
  y: i32 = 0;
}

export const main = (): i32 => {
  const text = `{"x":3,"y":4}`;
  const body = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(body.length) && i < toI32(text.length); i += 1) {
    body[i] = toU8(text.charCodeAt(i));
  }
  const p = new Point();
  const code = jsonDecode(new JsonDecoder(body, 0, toI32(body.length), new JsonLimits()), p);
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, p);                     // {"x":3,"y":4}
  return code;                          // 0, or a JSON_DECODE_* / JSON_TOK_ERR_* code
};
```

<!-- nish:err NL2485 -->
```ts
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Reading {
  value: f32 = 0;                       // no JSON reading: use f64
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(16), 0);
  jsonEncode(w, new Reading());
  return w.failed;
};
```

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

<!-- nish:err NL2495 -->
```ts
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Order {
  static readonly json = { optional: ["notes"] };   // no field `notes`
  note: string = "";
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(16), 0);
  jsonEncode(w, new Order());
  return w.failed;
};
```

<!-- nish:err NL2485 -->
```ts
import { JsonWriter } from "nish/json";
import { jsonEncode } from "nish/json-typed";

class Index {
  byId: Map<i32, string>;               // a JSON object's keys are strings
  constructor() {
    this.byId = new Map<i32, string>();
  }
}

export const main = (): i32 => {
  const w = new JsonWriter(new Array<u8>(16), 0);
  jsonEncode(w, new Index());
  return w.failed;
};
```

## Memory

There is **no garbage collector and no `free`**, and nothing about this changes
what a program computes — only where memory lives. You do not have to manage
it, and mostly you should not try:

1. **Stack allocation** for a `new`, object literal, array literal or
   `new Array<T>(literal)` whose value provably does not outlive its function.
2. **Automatic arena scopes** for a function whose temporaries all die with it:
   a mark on entry, a release before every `ret`.
3. **A reclaim at the call site** for a function that returns a string.
4. **Explicit control** with `using a = arena()`, for code that manages
   batches itself.

**To free a batch, wrap it in a block with `using a = arena()`**: everything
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

**Do not hand an outer local a new allocation on every pass.**
`let last = ""` above a loop whose body runs ``last = `item ${i}` `` keeps
every pass's string, because nothing frees a value a later pass replaced:
10,000,000 passes peaked at 392 MB. The compiler warns (NL9016). Declare the
value with `const` inside the loop when only the pass reads it, or keep
numbers across passes and build the value once after the loop. A server, or
anything that runs for a long time, should compile with `--deny-retention`,
which makes this warning and the four like it errors.

**Build a request's temporaries in an arena block.** A pass of a loop with
no bound on its passes (`while (true)`, a server's poll loop) that calls
`accept`, `respond` or anything else that stores is refused its own scope,
so a reply string it builds stays until the loop ends: NL9018. Build it in
`{ using a = arena(); ... }` inside the loop body, copy what must outlive the
block into a buffer made before the loop, and call what stores after it.

Everything else is bumped from the arena, which is released when `main`
returns. To give memory back sooner, scope it with `using a = arena()`;
`Arena.release` and `Arena.reset` are gone, and a call to either is an unknown
builtin (NL2244).

### Regions: `nish:region`

**For memory a long-running program frees itself — per connection, per cache
entry — use a region.** `region(f)` / `regionWith(arg, f)` make one and run
`f` in it, and what `f` answers is the root; `enter(r, f)` /
`enterWith(r, arg, f)` run `f(root)` / `f(root, arg)` in it again; `free(r)`
gives all of it back. `f` is a named function or an arrow that captures
nothing. `Region<T>` is a number, not a pointer.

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

The checker refuses every way region memory could outlive `free`, and every way
outer memory could be pointed at from inside: only numbers, booleans, enums and
`Region` handles cross. `enter` answers a scalar or a handle (NL2611), `f` may
not store region memory into `arg` or other outer memory (NL2609) nor outer
memory into the region (NL2610), nor `push`/`set`/`add` to an outer collection
(NL2615). A handle stays on its thread (NL2612, NL2613, NL2351), is never a
`using` (NL2387) and is never `new Region` (NL2618). A bad handle, a double
`free` or a nested `enter` of one region stops the program. `--emit-ts` refuses
the module (NL4015).

## Recipes for what is missing

**Iterate and accumulate** — there is no `reduce` (`map`, `filter`, `forEach`, `some`, `every`, `findIndex` and `slice` work, but a callback may not assign a local of its caller); fold in a loop:

<!-- nish:ok-body -->
```ts
const xs: f64[] = [1, 2, 3];
const doubled = xs.map((x) => x * 2);
let sum: f64 = 0;      // an `f64` sum cannot overflow
for (const x of doubled) {
  sum += x;
}
console.log(`${sum}`);
```

**Convert a number to a string** — a number has no `toString`, and
`String()` converts only a [string enum](#type-aliases-and-enums)'s value;
write a template literal:

<!-- nish:ok-body -->
```ts
const n = 42;
const s = `${n}`;
console.log(s);
```

**Return two values** — there are no tuples: declare an interface.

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

When the two values need no names of their own, `import { Pair } from "nish/pair"`
and return `Pair<A, B>`: an object literal `{ first, second }` at the return,
exactly as above. It is for returning two values, not storing them — a struct
kept in an array or a field wants named fields.

**A map or a set** — the global `Map` and `Set` ([Map and Set](#map-and-set)).
Read a value with `m.get(k) ?? d`, and walk it with
`for (const k of m.keys())`, `m.values()` or `forEach`.

**Find the next byte of a few** — `indexOfAny(text, bytes, from)` from
`nish/text` answers the first index at or after `from` whose byte is one of
`bytes`, or -1: the scan for the next `"` or `\\` in a JSON string, the next
delimiter in a line. `bytes` is any set, and an ASCII one answers the same
natively and under Node; `from` is clamped to `[0, text.length]`. Natively it reads 16 or 32
bytes at a time, so prefer it to a `charCodeAt` loop over a long text — and
never call it on secret data, because its time says where the match is.

**Format a number with fixed digits, or split with a limit** — there are no
methods on a number and no optional parameters, so `x.toFixed(n)` is
`toFixed(x, n)` and `text.split(sep, limit)` is `splitLimit(text, sep, limit)`,
both from `nish/text` and both answering what JavaScript does. `toFixed`
rounds the exact binary value (`toFixed(1.005, 2)` is `"1.00"`) and panics
outside 0 to 100 digits; `splitLimit` keeps the first `limit` pieces, a
negative limit keeps all of them, and an empty separator splits into code
points.

**Match a pattern** — there is no `RegExp` and no `/re/` literal:
`regexCompile(pattern, flags)` from `nish/regex` answers a
`Result<Regex, string>`, the error text naming the byte. The syntax is
JavaScript's with the `u` flag's strictness (a stray `{` or `]` is an
error), the flags are `i`, `m` and `s`, and backreferences and lookaround are
refused, because matching never backtracks: time is linear in the input for
every pattern. `test`, `exec(text, from, m)` into a reused `RegexMatch`,
`find`, `findAll`, `count`, `replace`, `replaceAll` (`$&`, `$1`,
`$<name>`) and `split`; offsets are UTF-8 bytes and `\w`, `\d`, `\b` and `i`
are ASCII. A `Regex` keeps its scratch memory, so compile once outside the
loop and use it from one thread.
The user guide's [standard-library
page](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/standard-library.md#nishregex) walks through it.

**Decode a URL or read a query** — there is no `decodeURIComponent` and no
`URLSearchParams`: `nish/net/url` has both readings. `urlDecode(s, flags)` and
`urlQueryGet(target, name)` answer a `string | null`; the byte API
(`percentDecode`, `UrlPathSegments`, `UrlQuery`, `urlQueryFind`) reads a
window of a `u8[]` and allocates nothing. Decoding is strict by default — a
malformed escape or `%00` is refused, `+` is kept — and `URL_DECODE_FORM`,
`URL_DECODE_LENIENT` and `URL_DECODE_ALLOW_NUL` add `URLSearchParams`'s
repairs, short of its U+FFFD for invalid UTF-8. `percentDecode` answers the
length or a negative `URL_DECODE_ERR_*` code — test it before reading `out`,
since a peer's `%zz` makes it negative and `urlQueryStart` answers -1 for no
`?` — and `percentDecodeErrorAt` the offset an error is at; a query yields at
most 100 pairs. The user guide's [standard-library
page](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/standard-library.md#nishneturl) walks through it.

**Gzip a response, or read a gzipped body** — there is no `node:zlib` and no
`CompressionStream`: `nish/compress/gzip` (and `zlib`, `deflate`) compress
and decompress into buffers you own. Build a `GzipCompressor(DEFLATE_FAST)`
once and call `compress(src, off, len, out, at)`, which answers the end or -1
when `out` is shorter than `compressBound(len)`; `GzipDecompressor`'s
`decompress(..., limit)` never writes more than `limit` bytes and answers a
negative `DEFLATE_ERR_*` / `GZIP_ERR_*` code for any malformed stream, so test
it before reading `out`. `GzipWriter` and `GzipReader` stream. On HTTP/1.1,
`conn.respondEncoded(status, names, values, body, off, len, enc,
conn.acceptEncoding())` with an `HttpCompressor` from `nish/net/http-compress`
negotiates, compresses when it pays (`minLength`, `minSavingPercent`,
`segmentMode`; `enc.decision` says why not) and sets the fields. Do not compress a secret beside
text the client chose (BREACH). The user guide's
[compression page](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/compression.md) walks through it.

**Pass a list to a PostgreSQL statement** — there is no driver that expands
`IN (...)` and no `pg`'s array serialiser: in `nish/net/postgres`, write
`= any($1::int8[])` or `unnest($1::text[])` and bind the list as one
parameter. `paramIntArray(values, start, count)` binds an `i64[]` window;
`arrayStart()`, `arrayElement(bytes, start, length)` or `arrayNull()` per
element, then `arrayEnd()`, builds a `text[]` straight into the Bind from
windows of a buffer. An element refused for room answers `false` and leaves
the array open: end it and send the rest in the next statement. Every other
`param...` call and `bindEnd()` panic until `arrayEnd()`. For a long
`int4[]` or `int8[]`, `paramInt4Array` / `paramInt8Array` (same window) or
`binaryArrayStart(23 or 20)`, `binaryArrayInt` / `binaryArrayNull`,
`arrayEnd()` send it in binary, at a tenth of the client CPU; the element type
must be the statement's (`int4[]` to an `int8[]` parameter is SQLSTATE
`42804`), and an `int4` element out of range panics. The user
guide's [PostgreSQL page](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/postgres.md#array-parameters)
walks through it.

**Read PostgreSQL ids, counts and times without parsing them** — there is no
driver option for binary results: in `nish/net/postgres`, open the bind with
`bindStartBinary(name)` instead of `bindStart(name)`, and every result column
of that execution comes in binary. Read an `int2`/`int4`/`int8` with
`binaryInt(c)`, a `bool` with `binaryBool(c)`, a `float8` with
`binaryFloat(c)`, a `timestamptz` with `conn.binary.timestamp(conn.inputBuffer(),
conn.colStart(c), conn.colLength(c), out, at)` (or its microseconds since 2000
with `binaryInt(c)`, written out by `conn.binary.iso(micros, out, at)`), and a
`text` column with `columnText(c)` as before. Cast anything else (`numeric`,
`text[]`) to `text` in the SQL. The
user guide's [PostgreSQL page](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/postgres.md#binary-results)
walks through it.

**Batch a server's keyed reads into one PostgreSQL query** — there is no
DataLoader and no `setTimeout` to collect a tick's keys: in `nish/net/postgres`,
a `PgBatcher` built from a `PgBatchConfig` (`name`, `select` reading the key as
`q.key`, `keyType` `PG_BATCH_INT` or `PG_BATCH_TEXT`, caps) queues requests with
`addInt(key, tag)` or `addText(bytes, start, length, tag)` — `false` when its
queue is full, or for a text key too long for `maxBytes`, with no room left in
`queueBytes`, with a NUL or not UTF-8 — and `take(conn)`
binds the waiting ones, each key once, as one execution of its `sql` over
`unnest($1) with ordinality`, answering a run handle or -1. Set `binary` in the `PgBatchConfig` and each batch comes in binary: `take` opens its bind with `bindStartBinary`, and `row` reads the routing ordinal with `binaryInt` (`binary.failed` is saved and restored, so the caller's own decoding is untouched). Hand that
execution's `PG_ROW` to `row(run, conn)`, `PG_COMPLETE` to `end(run)`, an error
or `PG_LOST` to `fail(run)` (on a spent handle these do nothing and count in
`stray`), and after each call `next(run)` until
`PG_BATCH_NONE`: `PG_BATCH_ROW` (the connection's row answers request `tag`),
then one of `PG_BATCH_DONE`, `PG_BATCH_MISSING` or `PG_BATCH_FAILED` per
request. `sorted = false` drops `q.ord` from the statement's `order by` (and
its Sort node, with `orderBy` empty): rows route as they come, and every last
event waits for `end`. The batcher reads no clock: when to take is the loop's choice, or a `PgBatchClock`'s (`PgBatchClockConfig`: `minCount`, `factor` × the moving average of batch sizes, `maxWaitUs`, the idle bypass `lightCount`; defaults are a fixed window), which `takeDue(conn, clock, nowUs, pool.inFlight())` consults after `clock.arrived(nowUs)` per add; `PgBatchTurns` wakes one collecting connection only when its batch is due. The user
guide's [PostgreSQL page](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/postgres.md#batching-keyed-reads)
walks through it.

**Serve HTTP from an `async` program** — there is no `app.get(path, cb)`:
`serve(port, router, limits, handle)` from `nish/net/serve` runs the loop and
calls your one `async function handle(req: Request): Promise<Response>` in a
task of its own per request, so `handle` may `await sleep(ms)` or a socket
while others are answered. Add routes with `router.add(method, pattern)` and
`switch (req.route)` on the numbers it answered (0, 1, 2 ...); read
`req.param(k)` by index, `req.paramNumber(k)`, `req.query(name)`,
`req.header(lowercaseName)`, `req.text()`; answer with
`new Response(status).text(s)`, `.json(s)` or `.bytes(type, buf, off, len)`,
and `refuse(req)` for 404 and 405. `ServeLimits` caps connections, `inFlight`
(503 past it), `headerBytes` (431), `bodyBytes` (413) and `responseBytes`
(500), and `headTimeout` and `idleTimeout` close a slow or idle connection; pipelined answers keep request order. `--emit-ts` refuses it (NL4017).
The user guide's [async server page](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/async-server.md) walks
through it.

**Call another service from a route handler** — `await fetch(url)` from
`nish/net/fetch` works in any `async` function of a program with no server in
it ([HTTP client](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/http-client.md)). It cannot share a program
with `nish/net/serve` or `nish/net/handler` yet: both sides declare a class
`HttpRequest`, which is NL3028. In a server, `nish/net/upstream`'s `Upstream(h,
origin, limits)` is a pool of keep-alive connections to one `http:` origin on
the `HttpHandler`'s own loop. `users.get(req, path)` returns at once — test it
for `UPSTREAM_E_FULL`, which holds nothing — and keeps `req` held; after each
`h.wait(ms)`, `while (users.ready())` `take()`s every finished call, answers
`r.req` (`r.ok`, `r.status` and `r.body[0 .. r.length)`, or `r.error`: the
codec's `HTTP1_E_` refusal or an `UPSTREAM_E_` code such as `TIMEOUT`) and
`release`s it once. The origin is looked up once at start-up; set
`UpstreamLimits.outbound` when it comes from input. Each connection takes a
handler watch id from `firstId` (8) up, so keep your own `h.watch` ids below
it. The user guide's
[calling-services page](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/calling-services.md) walks through it.

**Draw to the whole terminal** (a game, a dashboard) — there is no curses and
no `process.stdout.on("resize")`: `runTerminal(options, state, update, render)`
from `nish/term-io` opens the terminal, probes what it can draw, steps
`update(state, input)` at `options.stepsPerSecond` and calls
`render(state, frame)` only when the link to the terminal has room, then
leaves the terminal as it was, even on a panic. Draw cells on `frame.screen`
or pixels on `frame.framebuffer` (sized by `options.framebufferWidth` and
`framebufferHeight`) and never pick a backend: kitty graphics, Sixel, half
blocks or ASCII is chosen from the probe and the measured link. It answers
`Err` with one sentence on a pipe, so test the `Result`; it reaches `tty`.
`NISH_TERM_GRAPHICS` and `NISH_TERM_FPS` override what it picked. The
user guide's [terminal page](https://github.com/amritk/nish/blob/main/docs/guide/using-nish/terminal.md) walks through it.

**Shared behaviour over several shapes** — there is no inheritance and no
dispatch. Give each class the interface's fields **first**, `implements` it,
and write a free function over the interface:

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

**Optional parameters** — write a default instead: `(n: i32 = 1)`. A default
is a literal, an enum member or an earlier parameter, and the call site fills
it in. An options argument is `(opts: Options | null = null)`: `null` is the
one default of a `T | null` parameter. `x?: T` is refused. A variable count
of one type is a rest parameter, `(...ns: i32[])`, last in the list; a call
never spreads (`f(...xs)`), it passes `xs` to an array parameter.

**A calendar, a regular expression, JSON, threads** — not builtins, but
standard-library modules: `nish/temporal` (`plainDateFrom(text)`,
`nowInstant()`, `ZonedDateTime`), `nish/regex` (`regexCompile`),
`nish/json-typed` (`jsonDecode` into a class, `jsonEncode` out of one) and
[`nish/threads`](#data-parallelism-nishthreads).

### Proving it cannot panic

Every module of the program's own package is held to no panic by default:
every place it could stop with a panic is an error (NL2457) until a proof
removes it. Four kinds are allowed, because no guard removes them or the
module opted in: `oom` (out of memory), `unchecked` (a `nish:unsafe` read),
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
  `wrappingAdd`, `wrappingSub` or `wrappingMul` from `nish:unsafe`.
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
them (as `"allowed": true` sites) and a call into them is never refused:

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
but never allowed: importing `nish:unsafe` is the opt-in.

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
   in an object-literal property expecting a width?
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
