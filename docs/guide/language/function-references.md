# Function references

A top-level function is a value: you can keep one in a variable, a field or
an array, return it from a function, pass it on, call it later and compare
two of them. Such a value is a **function reference**. It names a function
you declared at the top level of a module, or an arrow that reads nothing of
the function it is written in, and nothing more, so it carries no captured
variables. The normative rules are in the reference's
[Function references](../../reference/language/declarations.md#function-references)
section.

## Keeping a function in a field

Give the function type a name with `type`, and use it like any other type:

<!-- nish:ok -->
```ts
type Op = (x: i32) => i32;

const double = (x: i32): i32 => x * 2;
const negate = (x: i32): i32 => 0 - x;

class Stage {
  op: Op;
  constructor(op: Op) {
    this.op = op;
  }
  run(x: i32): i32 {
    return this.op(x);
  }
}

export const main = (): i32 => {
  const s = new Stage(double);
  console.log(`${s.run(5)}`);   // 10
  s.op = negate;
  console.log(`${s.run(5)}`);   // -5
  return 0;
};
```

`new Stage(double)` names `double` without calling it, and `this.op(x)` calls
whichever function the field holds at that moment.

## Arrays, returns and comparison

A reference goes anywhere a value of its type can: a local, a field of a
class or an interface, an array element, a return value, and a parameter
whose type is the alias, of a function, a method or a constructor. You call
it with the usual syntax, `h(3)` or `this.op(4)`, or call an element in place
as below, and `===` and `!==` tell you whether two references name the same
function:

<!-- nish:ok -->
```ts
type Step = (x: f64) => f64;

const inc = (x: f64): f64 => x + 1;
const square = (x: f64): f64 => x * x;
const half = (x: f64): f64 => x / 2;

const pick = (name: string): Step => {
  if (name === "inc") {
    return inc;
  }
  return square;
};

export const main = (): i32 => {
  const steps: Step[] = [inc, square];
  console.log(`${steps[1](7)}`);          // 49
  steps.push(half);
  let x: f64 = 3;
  for (const step of steps) {
    x = step(x);
  }
  console.log(`${x}`);                    // 8
  const s = pick("inc");
  console.log(`${s(1)}`);                 // 2
  console.log(`${s === inc}`);            // true
  console.log(`${s !== square}`);         // true
  return 0;
};
```

A reference has no empty value, so a variable of a function type is
initialised where it is declared, and an array of them is built from `[]` or
a literal and `push` (`fill`, `unshift` and `splice` are not available on
it). `new Array<Op>(n)`, which would fill the array with zeros, is refused:

<!-- nish:err NL2730 -->
```ts
type Op = (x: i32) => i32;

export const main = (): i32 => {
  const ops = new Array<Op>(4);
  return ops.length;
};
```

## What a reference can name

A reference names a function declared at the top level of a module, with
`const f = (...) => ...` or `function f(...)`. These cannot be referenced,
and naming one where a value is expected is an error:

- a **generic** function (`NL2725`), an **`async`** function (`NL2727`), a
  function declared in C (`NL2728`, or `NL2999` where a C variadic function is
  passed as a callback), a function with a **rest parameter**
  (`NL2729`), and a function that takes a function parameter (`NL2726`);
- a function that takes a **`MutexGuard`** (`NL2739`): a guard goes only to
  a helper named at the call;
- a **function type** with a rest, optional or defaulted parameter, such as
  `(x: i32, y?: i32) => i32` (`NL2729`): a call through a reference passes
  every parameter;
- a **method**, `c.step`, which needs its object (`NL2732`);
- an **arrow that reads a variable of the code around it** where it cannot
  carry that variable: in a **generic** function, in a **method of a generic
  class**, as an **`async`** arrow or at module level (`NL2731`). In the body of any other function the arrow
  carries what it reads
  ([An arrow that captures](functions.md#an-arrow-that-captures)).

<!-- nish:err NL2731 -->
```ts
const pick = <T>(k: T, v: T): T => {
  const f = (x: T): T => k;
  return f(v);
};
export const main = (): i32 => pick(3, 1);
```

Pass `k` as an argument instead, or, when the function is only handed to
another function, write the arrow at that call; there it may read `k`
([Passing a function to a function](functions.md#passing-a-function-to-a-function)).

## An arrow as a reference

An arrow written inside a function that reads none of its variables is a
reference too: the compiler turns it into a top-level function of its own
and the reference names that. Keep it in a variable, a field or an array,
return it, or pass it on, as you would a named function. Its parameter types
come from the arrow, or from the function type written where you store it:

<!-- nish:ok -->
```ts
type Op = (x: i32) => i32;

const double = (x: i32): i32 => x * 2;

const pick = (big: boolean): Op => big ? double : (x: i32): i32 => x | 1;

export const main = (): i32 => {
  let f: Op = (x) => x >> 1;
  console.log(`${f(10)}`);              // 5
  f = pick(false);
  console.log(`${f(10)}`);              // 11
  const ops: Op[] = [double, (x) => x & 7];
  console.log(`${ops[1](13)}`);         // 5
  return 0;
};
```

An arrow stored with no function type written needs its parameter types
annotated, and its return type too when its body is a block (`NL2874`). An
arrow in a generic function's body would be a different function for each type
it is called with, so it is refused there (`NL2876`); declare it as a top-level
function and name it.

In JavaScript each time an arrow is evaluated it makes a new function, so two
of them are never `===`. Here an arrow is one function however many times it
runs, so a comparison that might see the same arrow on both sides is refused
(`NL2875`); compare against a named function instead:

<!-- nish:err NL2875 -->
```ts
type Op = (x: i32) => i32;

const make = (): Op => (x: i32): i32 => x + 1;

export const main = (): i32 => {
  const a = make();
  const b = make();
  console.log(`${a === b}`);
  return 0;
};
```

## What a reference does

A reference is called, compared, stored and passed, and nothing else. In
particular it cannot be printed or put in a template string, because a
native program has no source text to show for it:

<!-- nish:err NL2737 -->
```ts
type Op = (x: i32) => i32;

const inc = (x: i32): i32 => x + 1;

export const main = (): i32 => {
  const f: Op = inc;
  console.log(`${f}`);
  return 0;
};
```

It cannot be ordered with `<`, joined or encoded as JSON; store an index or
an enum beside it when you need one of those.

## A reference that may be `null`

`Op | null` holds a function or nothing. A field of that type starts as
`null`, and `new Array<Op | null>(n)` holds `n` of them. Call it only after a
test proves it holds a function; a nullable field is read into a `const`
first, and the test is on the `const`:

<!-- nish:ok -->
```ts
type Op = (x: i32) => i32;

const inc = (x: i32): i32 => x + 1;

class Slot {
  op: Op | null = null;
}

export const main = (): i32 => {
  const s = new Slot();
  s.op = inc;
  const h = s.op;
  if (h !== null) {
    console.log(`${h(4)}`);              // 5
  }
  return 0;
};
```

`??` gives a function in place of `null`, as in `const f: Op = s.op ?? inc`.

A call with no test before it is refused (`NL2758`):

<!-- nish:err NL2758 -->
```ts
type Op = (x: i32) => i32;

export const run = (h: Op | null): i32 => h(1);

export const main = (): i32 => run(null);
```

## In a `Map`

A `Map` value can be a reference, an array of them, or a nullable of either.
A call through what `get` returns can reach every function of that type that
any `Map` or array in the program holds, so it is a choice among all of them:

<!-- nish:ok -->
```ts
type Op = (x: i32) => i32;

const inc = (x: i32): i32 => x + 1;
const dec = (x: i32): i32 => x - 1;

export const main = (): i32 => {
  const byName = new Map<string, Op>();
  byName.set("inc", inc);
  byName.set("dec", dec);
  const f = byName.get("dec");
  if (f !== undefined) {
    console.log(`${f(5)}`);              // 4
  }
  return 0;
};
```

If one of those functions keeps an argument and another does not, a call
through `get` that passes a fresh `new` or a local is refused (NL2736),
because every call would have to allocate that argument in the arena. An
argument read out of a field or an element (`h.p`, `ps[i]`) is already on the
heap, so the same call on it compiles. Otherwise call the one that keeps it by
name, or hold it in a variable or field of its own and do not also store it in
the `Map`, so the compiler follows it apart from the `Map`'s values.

A reference cannot be a `Map` key.

## Not in a `Result`

A reference cannot sit directly in a `Result`, in either arm, nullable or not:
`Result<Op, string>` is refused (`NL2762`). Return an array of references
(`Result<Op[], string>`), or a class with a reference field, instead:

<!-- nish:ok -->
```ts
type Op = (x: i32) => i32;

const plus1 = (x: i32): i32 => x + 1;

const pick = (): Result<Op[], string> => Ok([plus1]);

export const main = (): void => {
  const r = pick();
  if (r.ok) {
    for (const f of r.value) {
      console.log(`${f(10)}`);
    }
  }
};
```

## As a function argument

A parameter whose function type is written out in the parameter list, as in
`apply` below, takes a function's name, an arrow, or a variable holding a
reference. For a variable, `apply` is compiled once for each set of
functions the variable may hold, and calls through that set; two calls whose
variables may hold the same functions share one copy:

<!-- nish:ok -->
```ts
type F = (x: i32) => i32;

const apply = (f: (x: i32) => i32, x: i32): i32 => f(x);
const inc = (x: i32): i32 => {
  if (x > 1000000) {
    return x;
  }
  return x + 1;
};

export const main = (): i32 => {
  const h: F = inc;
  console.log(`${apply(h, 1)}`);         // 2
  return 0;
};
```

A field or array element that holds a reference is passed the same way, as
in `apply(b.op, 1)` or `apply(ops[next()], 1)`. As in JavaScript it is read
once, where it stands among the arguments: `next()` runs once however often
`apply` calls `f`, and a store into `b.op` while `apply` runs does not change
the function it was given:

<!-- nish:ok -->
```ts
type F = (x: i32) => i32;

class Box {
  op: F;
  constructor(op: F) {
    this.op = op;
  }
}

const apply = (f: (x: i32) => i32, x: i32): i32 => f(x);
const flip = (x: i32): i32 => x ^ 1;
const low = (x: i32): i32 => x & 7;

export const main = (): i32 => {
  const b = new Box(flip);
  const ops: F[] = [flip, low];
  console.log(`${apply(b.op, 4)}`);       // 5
  if (ops.length > 1) {
    console.log(`${apply(ops[1], 12)}`);  // 4
  }
  return 0;
};
```

A variable that may be `null` is passed once a test such as `h !== null` has
narrowed it (`NL2760`). A test narrows a variable, not a field or an element,
so read a nullable one into a `const` (`const f = ops[0]`), narrow the
`const`, and pass that. And a variable that an arrow later in the same call
assigns, as in `apply(h, () => { h = inc; })`, is refused (`NL2761`). An arrow
argument never assigns a variable of the function it is written in, so assign
`h` before or after the call.

The builtins that check the body they are handed, such as `parallelMap`, a
scope's `spawn`, `expose` and `region`, take only a function's name or an
arrow (`NL2734`), and so does a function-typed parameter that passes its
function on to one: `const go = (f: (x: i32) => i32, xs: i32[]) =>
parallelMap(xs, f)` compiles when `go` is given a function's name, and is
refused when it is given a variable holding a reference.

## A generic function type

A type alias of a function type may take type parameters. Each use fills
them in, so `Derive<Todo, string>` is `(ctx: Todo) => string`. A generic
function, method or constructor can take a parameter of such a type and keep
it, and a call works out the type arguments from the function you pass:

<!-- nish:ok -->
```ts
type Derive<C, T> = (ctx: C) => T;

class Todo {
  title: string;
  constructor(title: string) {
    this.title = title;
  }
}

class Computed<C, T> {
  ctx: C;
  fn: Derive<C, T>;
  constructor(ctx: C, fn: Derive<C, T>) {
    this.ctx = ctx;
    this.fn = fn;
  }
}

const computed = <C, T>(ctx: C, fn: Derive<C, T>): Computed<C, T> =>
  new Computed<C, T>(ctx, fn);

const label = (t: Todo): string => `- ${t.title}`;

export const main = (): i32 => {
  const c = computed(new Todo("write tests"), label); // C = Todo, T = string
  const f = c.fn;
  console.log(f(c.ctx));                              // - write tests
  return 0;
};
```

A type parameter the function type never uses, as `T` in
`type Tagged<C, T> = (ctx: C) => i32`, cannot be worked out from the
function you pass. Annotating the argument through the alias does not help,
because the alias only renames its function type. The call is refused, and
the message names the parameter:

```log
Cannot infer `T` for `tagged`: `T` appears nowhere in the function type of the alias `Tagged<C, T>`; give it a place there or drop the parameter
```

Give every type parameter a place in the function type, or drop the ones it
does not use. A generic alias of anything but a function type, such as
`type Pair<T> = [T, T]`, is still refused (`NL1054`): use a generic class.

## Calls through a reference

A call through a reference compiles to a choice among the functions that
variable, field or array can hold, followed by an ordinary direct call: there
is no function pointer. When only one function can reach it, there is no
choice to make. More than eight is a warning (`NL9017`), because that call then chooses at
run time where a direct call would not: it loads the function from a table
and calls it through a pointer, or branches over all of them.

Built with `--profile debug`, a call through a reference also checks that
the reference holds one of those functions, and panics if it does not.

Under a debugger, a program built with `-g` prints a reference as the
function it holds. Stepping into a call through one takes two steps: the
first stops in the generated chooser, named `$ref.` and the call's signature,
the second in the function. To step straight through, tell gdb to skip the
choosers:

```
(gdb) skip -rfu '^\$ref\.'
```

A reference stays inside your program. A library built with `-o`, `--emit-dts`
or `--emit-napi` cannot export a function whose parameter or return type
holds one, or whose classes have a field of one, because code outside the
program could hand back a value that names no function (`NL2733`). A class
no exported function reaches may still hold one: the host never sees it.

This counts the exports of the files you name on the command. Two files of
your own may share such a function as long as you do not name the one that
exports it: its exports stay inside the program. When you do name it, the error
says which `export` lets a host in. Drop that `export` if no other file uses
it, or leave the file out of the command. `--no-strict-exports` hands a host every
function of your package, so no function of it may then take or return a
reference.

`--emit-header` follows the same rule; its header lists every class, and
shows such a field as an `int32_t`, a number only your program can read. A program built from several modules
together with `--link` may pass references between them.
