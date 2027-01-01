# Coming from TypeScript

A Nish program is a TypeScript file: every line of it is TypeScript syntax.
JavaScript decides some things while the program runs: what type a value has,
whether an exception unwinds, which method a call reaches. Nish decides all of
them when it compiles, so it refuses the constructs that need a run-time
decision. This page lists what carries over, what is refused, and what to
write instead.

## What carries over

Most everyday TypeScript compiles as it is:

<!-- nish:ok -->
```ts
interface Point {
  x: i32;
  y: i32;
}

enum Direction {
  Up,
  Down,
}

class Counter {
  count: i32 = 0;

  add(n: i32): void {
    const count = this.count;
    if (n < 0 || n > 1000000 || count > 1000000000) {
      return;
    }
    this.count = count + n;
  }
}

const manhattan = (p: Point): i32 => {
  const ax = Math.abs(p.x);
  const ay = Math.abs(p.y);
  if (ax < 0 || ax > 1000000 || ay < 0 || ay > 1000000) {
    return -1;
  }
  return ax + ay;
};

const step = (d: Direction): i32 => {
  switch (d) {
    case Direction.Up:
      return 1;
    case Direction.Down:
      return -1;
  }
  return 0;
};

export const main = (): i32 => {
  const points: Point[] = [
    { x: 3, y: -4 },
    { x: -1, y: 2 },
  ];
  const c = new Counter();
  for (const p of points) {
    c.add(manhattan(p));
  }
  c.add(step(Direction.Up));
  console.log(`total: ${c.count}`);
  return 0;
};
```

That program prints `total: 11`. It uses `const`, arrow functions,
interfaces, classes with fields and methods, enums, object and array
literals, `for...of`, `switch` and template literals. The `if` tests in `add`
and `manhattan` are what let the compiler prove each sum fits an `i32`
([below](#number-is-an-integer)).

Some come with limits. `for...of` walks an array (or a `Map` or `Set`). A
`switch` is on an integer or an enum, and a clause that would run into the next
one is refused, so a forgotten `break` is a compile error (see
[`switch`](../language/control-flow.md#switch)). An enum value can only be
compared with `===` and `!==`. An enum may be numeric or string; a string
enum's value is not a `string`, so `String(r)` gives its text
([Enums](../language/types.md#enums)). The [language
pages](../language/control-flow.md) give the details.

`let`, `if`, `while`, `do...while`, `break`, `continue`, `===` and named
`import` and `export` work too. The package ships type declarations for `i32`, `Result` and
the other built-in names (`runtime/nish.d.ts`), so `tsc` and your editor
understand a Nish file. The reverse does not hold: `nish` is the authority, as
the reference's [It is still
TypeScript](../../reference/language/result-and-error-handling.md#it-is-still-typescript)
says.

`Math` carries over too, with JavaScript's answers down to the corner cases —
`Math.round(-0.3)` is `-0`, `Math.max(1, NaN)` is `NaN`, `Math.imul` wraps —
but `Math.min`, `max` and `hypot` take exactly two arguments, and the float
functions want an `f64`, as [Types](../language/types.md#math) shows.

Functions carry over with more of TypeScript than the program above shows.
A parameter may have a default (`by: i32 = 2`) and the last one may be a
rest parameter (`...xs: i32[]`); an arrow written as a call's argument may
read the `const` locals and parameters around it; `async` functions and
`await` compile, as long as each call is awaited where it is made; and an
entry file may skip `main` and write its statements at the top level. See
[Functions](../language/functions.md),
[Async functions](../language/async.md) and
[Your first program](first-program.md#without-main).

Each refusal below gives the error code the compiler reports.

## `number` is an integer

In Nish, `number` means `i32`, a 32-bit integer, so `7 / 2` is `3`. A
fractional value needs `f64`, the 64-bit floating-point type that a JavaScript
`number` is:

<!-- nish:err NL2068 -->
```ts
const ratio: number = 0.5;
```

<!-- nish:ok -->
```ts
const ratio: f64 = 0.5;
```

Because the two readings differ, a file of yours that writes `number` compiles
with one warning ([`NL7003`](../../reference/diagnostics/nl7xxx.md#nl7003)),
and [`nish --fix`](../using-nish/cli.md#--fix) writes `i32` in its place in the
files you name. Check for the values that need `f64` first.

The widths are written in the type, and there is one for each machine type:
`i32` and `i64` for signed integers, `u8`, `u16`, `u32` and `u64` for unsigned
ones, and `f32` and `f64` for floating point. Two different types never mix in
arithmetic, and nothing converts on its own:

<!-- nish:err NL2102 -->
```ts
const area = (r: f64): f64 => 3.14159 * r * r;

const total = (n: i32, r: f64): f64 => {
  return n * area(r);
};
```

Convert explicitly with `toF64`, `toI32`, `toI64`, `toU8` and the others:

<!-- nish:ok -->
```ts
const area = (r: f64): f64 => 3.14159 * r * r;

const total = (n: i32, r: f64): f64 => {
  return toF64(n) * area(r);
};
```

Integer arithmetic is also checked. By default the compiler must prove that
an `i32` or `i64` result fits, and it refuses the program where it cannot;
with `--allow-panics` it builds a check instead, and an overflow stops the
program rather than wrap round, as
[Your first program](first-program.md#exit-codes) shows. The first example on
this page bounds its counter and sums with `if` tests for that reason, and
widening is a proof too: `toI64(a) * toI64(b)` always fits an `i64`. `--number-mode f64`
makes `number` mean `f64` for a whole program, as in JavaScript; an explicit
`i32` or `f64` means the same in either mode. See
[Types](../language/types.md), and the reference's
[Types](../../reference/language/types.md) and
[Numeric literals](../../reference/language/types.md#numeric-literals).

## No `any`, `unknown` or union types

Every value has exactly one type, known when the program compiles.

<!-- nish:err NL1013 -->
```ts
const show = (x: any): void => {
  console.log(`${x}`);
};
```

The same goes for `unknown`, and for unions such as `i32 | string`:

<!-- nish:err NL1053 -->
```ts
const show = (x: i32 | string): void => {
  console.log(`${x}`);
};
```

Name the real type. When a function has to take more than one, write one
function per type. Nish allows two kinds of union. One is `T | null`, where
`T` is a class, an interface, an array, a string or a
[function reference](../language/function-references.md); the next section covers
it. The other is a union of classes and interfaces that each start with a tag
field, a [discriminated union](../language/unions.md).
`undefined` is refused in the same way: use `null`. The one place `undefined`
appears is in checking the result of `Map.get`, as in
`m.get(key) === undefined`.

## `?.` needs a `??`

Optional chaining works as long as the chain ends in a default:

<!-- nish:ok -->
```ts
class Node {
  value: i32 = 0;
  next: Node | null = null;
}

const nextValue = (n: Node): i32 => {
  return n.next?.value ?? 0;
};
```

On its own, `n.next?.value` answers `undefined` when `n.next` is `null`, and
Nish has no `undefined` value, so a chain without `??` is refused:

<!-- nish:err NL1062 -->
```ts
class Node {
  value: i32 = 0;
  next: Node | null = null;
}

const nextValue = (n: Node): i32 => {
  const v = n.next?.value;
  return 0;
};
```

When you need more than a default, copy the nullable value into a local and
compare it with `null`; the compiler narrows it to the non-null type inside
the branch:

<!-- nish:ok -->
```ts
class Node {
  value: i32 = 0;
  next: Node | null = null;
}

const nextValue = (n: Node): i32 => {
  const next = n.next;
  if (next === null) {
    return 0;
  }
  return next.value;
};
```

Narrowing works only on a local or a parameter, never on a property path such
as `n.next`; hence the copy.

`??` works on a `T | null`, on a `?.` chain, and on the result of `Map.get`,
as in `counts.get(key) ?? 0`. `n.next ?? fallback` is a `Node`, with no
narrowing needed. Anywhere else, such as on a number, it is refused
(`NL1048`), and so is a default for an array element, `xs[i] ?? d`
(`NL2489`): past the end of the array, Node answers `d` where Nish refuses
an index it cannot prove in range, or, under `--allow-panics`, stops the
program. `?.[i]` and `f?.()` are not supported. See the reference's
[Nullable types](../../reference/language/types.md#nullable-types).

## No exceptions

There is no `throw`, no `try` and no `catch`:

<!-- nish:err NL1001 -->
```ts
const half = (n: i32): i32 => {
  if (n % 2 !== 0) {
    throw new Error("odd");
  }
  return n / 2;
};
```

A function that can fail says so in its return type, with `Result<T, E>`, and
returns `Ok(value)` or `Err(error)`:

<!-- nish:ok -->
```ts
const half = (n: i32): Result<i32, string> => {
  if (n % 2 !== 0) {
    return Err("odd");
  }
  return Ok(n / 2);
};

export const main = (): i32 => {
  const r = half(7);
  if (r.isErr()) {
    console.error(r.error);
    return 1;
  }
  console.log(`${r.value}`);
  return 0;
};
```

Seven is odd, so this program prints `odd` on stderr and exits with 1.

A `Result` cannot be ignored: a call that returns one cannot stand on its own
as a statement, and reading `r.value` before checking `r.isErr()` or
`r.isOk()` is an error. For a state the program cannot recover from, call
`panic("message")`, which ends the program the way a failed overflow check does;
like any panic, the call is refused by default and builds under `--allow-panics`. [Errors and `Result`](../language/errors.md) covers the rest,
including `orReturn()`, which passes an error up to the caller like Rust's
`?`. The reference is
[Result and error handling](../../reference/language/result-and-error-handling.md).

## Classes without inheritance

Classes have fields, one constructor and methods, but no `extends`:

<!-- nish:err NL2278 -->
```ts
class Animal {
  name: string = "";
}

class Dog extends Animal {
  barks: boolean = true;
}
```

To share a shape, declare it as an interface, and have each class
`implements` it. The class lists the interface's fields first, in the same
order. Then a function that takes the interface accepts any of those classes:

<!-- nish:ok -->
```ts
interface Animal {
  name: string;
}

class Dog implements Animal {
  name: string;
  barks: boolean = true;

  constructor(name: string) {
    this.name = name;
  }
}

class Cat implements Animal {
  name: string;
  lives: i32 = 9;

  constructor(name: string) {
    this.name = name;
  }
}

const greet = (a: Animal): void => {
  console.log(`hello, ${a.name}`);
};

export const main = (): i32 => {
  greet(new Dog("Rex"));
  greet(new Cat("Tom"));
  return 0;
};
```

An interface holds fields, and may list method signatures that each class
defines. Behaviour that several classes share is a top-level function that
takes the interface, like `greet` above; to call a signature, the function is
generic, `<T extends Animal>(a: T)`, and is compiled once per class, so there
is no vtable. A signature cannot be called on a plain `Animal`.
There is also no `abstract`, no `static`, and no getters or setters. See
[Classes and interfaces](../language/classes-and-interfaces.md) and the
reference's [Classes](../../reference/language/declarations.md#classes).

## Smaller reflexes

These come up often enough to know before you meet them:

| TypeScript | Nish refuses it with | Write instead |
| --- | --- | --- |
| `if (xs.length)` | `NL2188`: a condition must be a `boolean` | `if (xs.length !== 0)` |
| `a == b` | `NL1047`: loose equality | `a === b` |
| `xs.concat(ys)`, `rows.flat()` | `NL2956`, `NL2954`: it would build a new array | a `for...of` loop that pushes |
| `xs.shift()` | `NL2249`: unknown method | a loop from the index you want; the methods there are, are in [Arrays and strings](../language/arrays-and-strings.md) |
| `xs.reduce(f)` | `NL2950`: no first value | `xs.reduce(f, 0)` |
| `xs.reduce(f, [])`, `xs.reduce(f, "")` | `NL2945`: the accumulator is a number or a `boolean` | a `for...of` loop that pushes, or `join` |
| `xs.reduceRight(f, 0)`, `xs.findLast(f)` | `NL2946`: it walks from the last element | a `for` loop that counts down |
| `let x = xs.find(f)` | `NL2361`: a `T \| undefined` in a `let` | `const x = xs.find(f)`, tested against `undefined`, or `xs.find(f) ?? d` |
| `String(n)`, `n.toString()` | `NL2247`: unknown function, `NL2249`: unknown method | `` `${n}` `` |
| `promise.then(f)`, `Promise.all`, `Promise.race`, a promise in a variable | `NL2650`, `NL2649` (`NL2643` under an `await`), `NL2654`: a promise is never a value | `await` each call where it is made, or `awaitAll` or `raceAll` ([Async functions](../language/async.md)) |

`nish --fix` rewrites `if (xs.length)`, `==` and `String(n)` / `n.toString()`
for you, as
[Your first program](first-program.md#fixes-the-compiler-can-make-for-you)
shows.

<!-- nish:err-body NL2188 -->
```ts
const xs = [1, 2, 3];
if (xs.length) {
  console.log("non-empty");
}
```

The full list of refused constructs, each with its message and what to write
instead, is the reference's
[Forbidden constructs](../../reference/language/forbidden-constructs-phase-0-validator.md)
and [Rejected by the checker](../../reference/language/rejected-by-the-checker.md).
