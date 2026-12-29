# Functions

A Nish function is an arrow bound to a top-level `const`, with every
parameter and its return type written out. The normative rules are in the
reference's [Functions](../../reference/language/declarations.md#functions),
[`main`](../../reference/language/declarations.md#main) and
[Function parameters](../../reference/language/declarations.md#function-parameters) sections.

## Declaring a function

Integer arithmetic is [checked](control-flow.md#checked-arithmetic): by
default the compiler must prove each `+` and `*` fits its type. It reads the
arguments every call passes, so `add(2, 3)` proves `a + b`; `double` returns
an `i64`, which twice any `i32` fits.

<!-- nish:ok -->
```ts
const add = (a: i32, b: i32): i32 => {
  return a + b;
};

const double = (n: i32): i64 => toI64(n) * 2;   // a concise body is one `return`

const greet = (name: string): void => {
  console.log(`hello, ${name}`);
};

export const main = (): i32 => {
  greet("nish");                             // hello, nish
  console.log(`${double(add(2, 3))}`);       // 10
  return 0;
};
```

- **Annotate every parameter and the return type.** A function's signature
  is never inferred from its body.
- **Named functions live at the top level.** A `function` declared inside
  another one is refused. An arrow may be kept in a `const` or a `let`
  instead: one that captures nothing is a
  [function reference](function-references.md#an-arrow-as-a-reference), and
  one that reads `const` locals or parameters of the function around it is a
  closure that carries a copy of them ([An arrow that
  captures](#an-arrow-that-captures)).
- **Order does not matter.** A top-level function is in scope for the whole
  file, so two functions may call each other whichever is written first.
- **A call passes every argument it has no default for**, each of exactly
  the parameter's type. See [Default and rest
  parameters](#default-and-rest-parameters); optional (`n?: i32`) and
  destructured parameters are not supported: take the value, then
  [destructure](destructuring.md) it in the body.
- **A non-`void` function returns on every path**, or ends in
  `panic(message)` or `process.exit(code)`.

The `function` keyword is accepted too, and compiles to exactly the same
thing; the arrow is the house style.

## Default and rest parameters

A trailing parameter may have a **default**, which a call that leaves it out
passes. A default is a constant — a number, `true`/`false`, a string, an enum
member — or the name of an earlier parameter, and the parameter keeps its type
annotation:

<!-- nish:ok -->
```ts
const scale = (x: f64, by: f64 = 2): f64 => x * by;
const area = (w: f64, h: f64 = w): f64 => w * h;

export const main = (): i32 => {
  console.log(`${scale(3)} ${scale(3, 5)}`);   // 6 15
  console.log(`${area(4)} ${area(4, 2)}`);     // 16 8
  return 0;
};
```

The last parameter may instead be a **rest parameter**, an array that gathers
every remaining argument. A call with none passes an empty array:

<!-- nish:ok -->
```ts
// The sum of amounts from 0 to 1000000, or -1 on one outside that range.
const total = (...xs: i32[]): i32 => {
  let sum = 0;
  for (const x of xs) {
    if (x < 0 || x > 1000000 || sum > 1000000000) {
      return -1;
    }
    sum += x;
  }
  return sum;
};

export const main = (): i32 => {
  console.log(`${total()} ${total(1, 2, 3)}`);  // 0 6
  return 0;
};
```

A parameter that may be `null` (`T | null`) may default to `null`, and to
nothing else. That is how an options argument is written: the call that leaves
it out passes `null`, exactly as if it had written it:

<!-- nish:ok -->
```ts
class Options {
  loud: boolean = true;
}

const greet = (name: string, opts: Options | null = null): string => {
  if (opts !== null && opts.loud) {
    return `${name}!`;
  }
  return name;
};

export const main = (): i32 => {
  console.log(`${greet("a")} ${greet("b", new Options())}`);  // a b!
  return 0;
};
```

The call site fills in a default, a `null` default and a rest array alike, so
a function with any of them costs nothing when it is given every argument.
Methods and constructors take them too. A function
has a default or a rest parameter, not both.

A rest parameter of records copies each record into its array, as `[p, q]`
does, so it takes only fresh object literals: given a named record, the
callee's write would not reach it as it does in TypeScript. Pass `[p, q]` to a
parameter of array type instead, where the copy is written out. A class
instance is the caller's object, so a rest of class instances takes any:

<!-- nish:err NL2608 -->
```ts
interface Cell {
  v: i32;
}
const bumpAll = (...cs: Cell[]): void => {
  for (const c of cs) {
    c.v = c.v + 100;
  }
};
export const main = (): void => {
  const p: Cell = { v: 1 };
  bumpAll(p);
};
```

Optional parameters (`n?: i32`) are refused; write a default instead:

<!-- nish:err NL2605 -->
```ts
const greet = (name?: string): string => "hi";
```

A call never spreads an array into arguments; pass the array to a parameter
of array type:

<!-- nish:err-body NL2606 -->
```ts
const xs: i32[] = [1, 2];
console.log(`${Math.max(...xs)}`);
```

## Parameters are read-only

Assigning to a parameter is an error. Copy it into a `let` when you need a
value that changes:

<!-- nish:err NL2179 -->
```ts
const countdown = (n: i32): i32 => {
  n = n - 1;
  return n;
};
```

<!-- nish:ok -->
```ts
const countdown = (n: i32): i32 => {
  let left = n;
  while (left > 0) {
    left--;
  }
  return left;
};
```

## `main`

A program starts at `export const main` in the file you compile. It takes no
parameters and returns either `void` (exit status 0) or an `i32`, which is
the process's exit status:

<!-- nish:ok -->
```ts
export const main = (): i32 => {
  const args = process.argv;
  if (args.length < 2) {
    console.error("usage: greet <name>");
    return 2;
  }
  console.log(`hello, ${args[1]}`);
  return 0;
};
```

The command line is `process.argv`, a read-only `string[]`. Its first
element is the program's own path, so the first argument you pass is
`process.argv[1]` — one index earlier than under Node, where `argv[0]` is
`node` itself.

Two other shapes start a program. An entry file with no `main` may write its
statements at the top level, like a script, and they run as `main`
([Your first program](../getting-started/first-program.md#without-main)). And
`main` may be `async`, so it can `await` the functions it calls
([Async functions](async.md)).

## Passing a function to a function

A top-level function can be kept in a variable, a field or an array, and
returned, as a [function reference](function-references.md). When a function
only needs to call the one it is given, give it a **parameter of function
type** written out in its parameter list instead, and pass it a named
top-level function, an arrow written right at the call, or a variable that
holds a [function reference](function-references.md#as-a-function-argument),
in a variable, a field or an array element, such as `ops[0]`:

<!-- nish:ok -->
```ts
const countWhere = (xs: i32[], keep: (x: i32) => boolean): i32 => {
  let n = 0;
  for (const x of xs) {
    if (keep(x) && n < xs.length) {   // never more than xs.length, so `n++` fits
      n++;
    }
  }
  return n;
};

const isEven = (x: i32): boolean => x % 2 === 0;

export const main = (): i32 => {
  const xs = [1, 2, 3, 4, 5, 6];
  console.log(`${countWhere(xs, isEven)}`);               // 3
  console.log(`${countWhere(xs, (x) => x > 4)}`);          // 2
  return 0;
};
```

The compiler resolves each such argument when it compiles the call and makes
a copy of `countWhere` that calls it directly, so there is no function
pointer and nothing to allocate at run time. That decides the rules:

- **The parameter can only be called, or passed on** to another function
  parameter, a [C callback](../using-nish/interop.md) included. It is not a value, so storing, returning or comparing it is
  `NL2334`; type the parameter through an alias (`type F = (x: i32) => i32`,
  then `f: F`) when you need a [function reference](function-references.md).
- **An arrow may read the `const` locals and the parameters of the function
  it is written in.** The compiler hands each one to the copy as one more
  argument, so it is still a direct call with nothing allocated. A captured
  array or object may be written through (`hits.push(x)`), because the arrow
  runs during the call, on the same thread:

<!-- nish:ok -->
```ts
const each = (xs: i32[], f: (x: i32) => void): void => {
  for (const x of xs) {
    f(x);
  }
};

export const main = (): i32 => {
  const limit = 3;
  const hits: i32[] = [];
  each([1, 5, 2, 7], (x) => {
    if (x > limit) {
      hits.push(x);
    }
  });
  console.log(`${hits.length}`);   // 2
  return 0;
};
```

**What it captures is read, never reassigned**, and it may not read a
`let`, which could change before the arrow runs; bind it to a `const`
first (`nish --fix` does). It may not read `this` (bind `const self = this`),
or the function's own function parameters. An arrow inside another arrow
reads only its own parameters, and an arrow given to `expose`,
`exposeWith`, `region`, `regionWith`, `enter`, `enterWith`, `child` or
`childWith` captures nothing. The callback of an array method, `xs.sort(cmp)`, `xs.map(f)`,
`xs.filter(f)`, `xs.some(f)`, `xs.every(f)`, `xs.find(f)`,
`xs.findIndex(f)`, `xs.forEach(f)` or `xs.reduce(f, init)`, and of `forEach` on a `Map` or a `Set`, captures as an
arrow argument does ([Sorting](arrays-and-strings.md#sorting),
[`map`, `filter` and `slice`](arrays-and-strings.md#map-filter-and-slice)).
An arrow given to a method or a constructor of a class may capture too, as
[an arrow that is kept](#an-arrow-that-captures): the parameter's type there
is an alias, because `f: (x: i32) => i32` written out is `NL2338`. Two
library methods are the exceptions, and their arrows are not kept:
`ThreadScope.spawn` ([Threads](../using-nish/threads.md)) and
`Cursor.withRecord` (`nish/sqlite`).

Reading a `let` is refused, here in an arrow given to a function. In an
arrow that is kept the code is `NL2889`, in a spawned one `NL2506`, and in
the body of a data-parallel call such as `parallelMapInto` `NL2500`:

<!-- nish:err NL2585 -->
```ts
const apply = (f: (x: i32) => i32, x: i32): i32 => f(x);

export const main = (): i32 => {
  let k = 3;
  k = k + 1;
  return apply((x) => x + k, 1);
};
```

- **The argument's type must match exactly**, parameter for parameter and
  the return type too.

Arrays' own `map`, `filter`, `some`, `every`, `find`, `findIndex` and `forEach`
take a callback under this same rule, one or two parameters long (`(x)` or
`(x, i)`), and so does `reduce`, with the accumulator first; see
[Arrays and strings](arrays-and-strings.md). Combined with type
parameters, it is also how you write what they lack, such as a `zipWith` — see
[Generics](generics.md).

## An arrow that captures

An arrow written in the body of a function may also be **kept**: stored in a
`const`, a field, an array element or a `Map` value, or returned, under a
[function reference](function-references.md) type. When it reads `const`
locals or parameters of the function around it, the reference carries a copy
of each, taken when the arrow is made, inline beside the function it names.
No environment is allocated: making one, keeping it in a local, an array or a
field, returning it and calling it allocate nothing beyond what the array, the
object or a `Map` holding it allocates as usual ([pinned by a
check](../../LANGUAGE.md#closures) that the compiled module calls no
allocator):

<!-- nish:ok -->
```ts
type Pick = (x: i32) => i32;

const atLeast = (k: i32): Pick => (x: i32): i32 => (x > k ? x : k);

export const main = (): i32 => {
  const three = atLeast(3);
  const ten = atLeast(10);
  console.log(`${three(1)} ${three(7)} ${ten(7)}`);   // 3 7 10
  return 0;
};
```

The copy decides the rules:

- **It reads a `const` or a parameter, never a `let`** (`NL2889`), and it
  never assigns to what it reads (`NL2890`): the copy would not see the
  change. It may not read `this` (`NL2891`); bind `const self = this`, or the
  field it needs, first.
- **It carries at most four values** (`NL2886`), each a number, a `boolean`, a
  string, an array or an object (`NL2888`); capture one object that holds the
  rest. It may not carry another function reference, a
  [`Dyn`](dynamic-dispatch.md), or a scope, lock, guard
  or channel (`NL2892`).
- **Two such references cannot be compared** with `===` (`NL2887`): one arrow
  with different captures is a different function each time. Compare each
  with `null`, or compare the values the arrows read.
- In a **generic** function, in a **method of a generic class**, as an
  **`async`** arrow or at module level an arrow still may not read the code
  around it (`NL2731`). An arrow in the body of an `async` function is a
  closure, and a generic function may still be handed one and call it.
- It is still a reference: it cannot be printed, used as a `Map` key, sent
  on a `Channel`, or handed to C or to the host.
- It cannot be a task's argument (`NL2893`): `spawn` checks what a task may
  share by its argument's type, and a reference hides its captures. Hand the
  task the captured values, or an object that holds them.
- A **task or a parallel body does not call one**: the captures it carries
  may be memory the caller holds, so the call counts as a write the caller
  can see, and `spawn` and the `parallel*` functions refuse it as they refuse
  any shared write. Call the closure before the task, or hand the task what
  the closure reads.
