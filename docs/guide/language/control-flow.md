# Control flow

`if`, the loops, `switch` and the conditional operator work as they do in
TypeScript, with two differences that matter: a condition must be a
`boolean`, and integer arithmetic is checked. The normative rules are in the
reference's [Statements](../../reference/language/statements.md) and
[Operators](../../reference/language/expressions.md#operators) sections.

## Conditions

Every condition — in `if`, `while`, `for`, the conditional operator, `&&`,
`||` and `!` — must be a `boolean`. There is no truthiness:

<!-- nish:err-body NL2188 -->
```ts
const xs = [1, 2, 3];
if (xs.length) {
  console.log("non-empty");
}
```

Say what you are testing:

<!-- nish:ok-body -->
```ts
const xs = [1, 2, 3];
if (xs.length !== 0) {
  console.log("non-empty");
}
```

Equality is `===` and `!==`; `==` and `!=` are refused. Numbers and
booleans compare by value, strings by content, and arrays and objects by
identity. `<`, `<=`, `>` and `>=` take two numbers of the same type and
nothing else.

### A store is not a condition

An assignment, a compound assignment, `++` and `--` are statements, never
values, so `=` typed for `===` does not compile, and neither does a store
tucked into a test:

<!-- nish:err NL2953 -->
```ts
export const main = (): i32 => {
  let left = 3;
  while (left-- > 0) {
    console.log("tick");
  }
  return 0;
};
```

Write the store on a line of its own. The message names the rewrite for the
place it found one:

<!-- nish:ok -->
```ts
export const main = (): i32 => {
  let left = 3;
  while (left > 0) {
    left--;
    console.log("tick");
  }
  return 0;
};
```

`left` ends at 0 here, where the refused loop would have left it at -1. A loop
that reads until there is nothing left puts the read in a `for` header, which
is the one other place a store may stand:
`for (let line = read(); line !== null; line = read())`. A chained `a = b = 1`
becomes two statements, and an arrow whose body only stores takes a block,
`(x) => { x.done = true }`.

## `if` and the conditional operator

<!-- nish:ok -->
```ts
const sign = (n: i32): string => {
  if (n > 0) {
    return "positive";
  } else if (n < 0) {
    return "negative";
  }
  return "zero";
};

export const main = (): i32 => {
  const n = -4;
  const size = n > -10 && n < 10 ? "small" : "large";
  console.log(`${sign(n)} ${size}`);   // negative small
  return 0;
};
```

Both arms of `c ? a : b` must have the same type.

## Loops

`while`, `do … while`, `for (init; cond; update)` and `for (const x of xs)`
are all there, with `break` and `continue`. The arithmetic in them is
[checked](#checked-arithmetic), so each loop below keeps its numbers in a
range the compiler can see: a cap in the loop's condition, or a test on each
value before it is added:

<!-- nish:ok -->
```ts
export const main = (): i32 => {
  let steps = 0;
  let n = 27;
  while (n !== 1 && steps < 1000) {
    if (n < 1 || n > 700000000) {
      return 1;   // `3 * n + 1` would not fit an i32
    }
    n = n % 2 === 0 ? n / 2 : 3 * n + 1;
    steps++;
  }

  let odd = 0;
  for (let i = 0; i < 10 && odd < 1000; i++) {
    if (i % 2 === 0) {
      continue;
    }
    odd = odd + i;
  }

  let total = 0;
  for (const x of [5, 10, 15]) {
    if (x < 0 || x > 1000 || total > 1000000) {
      return 1;
    }
    total = total + x;
  }

  console.log(`${steps} ${odd} ${total}`);   // 111 25 30
  return 0;
};
```

`for...of` walks an array (and a `Map`'s or `Set`'s keys or values — see
[Maps and sets](maps-and-sets.md)); it does not walk a string. `for...in`
is refused.

### Leaving an inner loop

`break` and `continue` act on the loop they are directly in. To leave two loops
at once, put them in a function and `return` from it:

<!-- nish:ok -->
```ts
const firstPair = (limit: i32, target: i32): i32 => {
  for (let i: i32 = 0; i < limit; i++) {
    for (let j: i32 = 0; j < limit; j++) {
      if (i * j === target) {
        return i * 100 + j;
      }
    }
  }
  return -1;
};

// Whether `n` has no divisor from 2 up to itself.
const isPrime = (n: i32): boolean => {
  for (let d: i32 = 2; d < n; d++) {
    if (n % d === 0) {
      return false;
    }
  }
  return true;
};

export const main = (): i32 => {
  let primes: i32 = 0;
  for (let n: i32 = 2; n < 12; n++) {
    if (!isPrime(n)) {
      continue;
    }
    primes++;
  }
  console.log(`${firstPair(10, 12)} ${primes}`);   // 206 5
  return 0;
};
```

`isPrime` is the other half of the rewrite: where TypeScript would write
`continue outer` in the inner loop, the inner loop becomes a function that
returns whether to go on.

A label (`outer: for (…)`) is refused, and so is a `break` or `continue` that
names one. Code that already uses them compiles in
[the compatibility dialect](../using-nish/compat.md#labels), with the `labels`
feature.

## `switch`

A `switch` takes an integer or an [enum](../../reference/language/declarations.md#enums), and every
`case` label is a constant: a literal, a module constant or an enum member.
An empty clause shares the body of the next one, which is how several labels
get one body:

<!-- nish:ok -->
```ts
const kind = (day: i32): string => {
  switch (day) {
    case 0:
    case 6:
      return "weekend";
    default:
      return "weekday";
  }
};

export const main = (): i32 => {
  console.log(`${kind(6)} ${kind(2)}`);   // weekend weekday
  return 0;
};
```

A clause that has statements must not run into the next one. JavaScript would
run the next clause as well, which is nearly always a forgotten `break`, so the
compiler refuses it:

<!-- nish:err NL2944 -->
```ts
const medal = (place: i32): string => {
  let won = "none";
  switch (place) {
    case 1:
      won = "gold";
    case 2:
      won = "silver";
      break;
    default:
      won = "bronze";
  }
  return won;
};

export const main = (): i32 => {
  console.log(medal(1));
  return 0;
};
```

End the clause with `break` or `return`. A `continue`, a `process.exit` or a
`panic` ends it too, and so does an `if` / `else` that leaves by both branches.
The last clause has nothing after it, so it needs no `break`.

When two labels should do the same work, write them together, as `case 0:` and
`case 6:` are above. When one does something extra first, put the shared part
in a function both clauses call:

<!-- nish:ok -->
```ts
const greet = (name: string): void => {
  console.log(`hello ${name}`);
};

const visit = (count: i32, name: string): void => {
  switch (count) {
    case 0:
      console.log("first visit");
      greet(name);
      break;
    case 1:
      greet(name);
      break;
    default:
      console.log("back again");
  }
};

export const main = (): i32 => {
  visit(0, "Ada");   // first visit, then hello Ada
  visit(1, "Ada");   // hello Ada
  visit(2, "Ada");   // back again
  return 0;
};
```

A body that several labels share can be reached with any of their values, so on
a union's tag it does not know which variant it holds: give a variant whose
fields you read a clause of its own.

To declare a variable inside a clause, wrap its body in a block. A `switch`
on a string is refused; write an `if` / `else if` chain.

A `switch` without a `default` lets a value no label names fall past it, so
a function that returns a value needs a `return` after it, even when the
labels name every member of an enum. The exception is a `switch` on a
[union's tag](unions.md#a-switch-that-covers-every-variant) whose labels name
every variant: nothing else can reach its end.

A `switch` on an enum, or on a union's tag, with no `default` must name
every member. One left out is refused, with the missing members named, since
a member added later would fall through it unnoticed. Add the `case`, or a
`default` that says what the rest do:

<!-- nish:err NL2872 -->
```ts
enum Light {
  Red,
  Amber,
  Green,
}
const wait = (l: Light): i32 => {
  switch (l) {
    case Light.Red:
      return 30;
    case Light.Amber:
      return 3;
  }
  return 0;
};
export const main = (): i32 => {
  console.log(wait(Light.Green));
  return 0;
};
```

## Unreachable code is an error

Code after a `return`, `break`, `continue`, `panic(…)` or `process.exit(…)`
— or after an `if` whose branches all return, or a `switch` that cannot fall
through — is refused rather than
warned about. The same analysis is what checks that a non-`void` function
returns on every path.

<!-- nish:err NL2251 -->
```ts
const f = (): i32 => {
  return 1;
  console.log("never");
};
export const main = (): i32 => f();
```

## Mistakes that type-check are refused too

Some lines have nothing wrong with their types and still cannot be what you
meant. Nish refuses them, where other compilers warn or say nothing:

- a local that nothing reads, or that is only stored into, such as a counter
  bumped with `n++` and never reported;
- a statement that does nothing, such as `a === b;` written for `a = b;`;
- a value assigned to itself, `p.x = p.x`;
- the same operand on both sides of an operator, `a.w === a.w` or
  `xs[i] - xs[i]`;
- an `else if` that repeats an earlier condition of the same `if`, so its
  branch can never run;
- an unsigned value tested for its sign, `u < 0`, which is always false;
- an `if` / `else` whose two branches are the same code, or a conditional
  operator whose two arms are the same expression, so the condition decides
  nothing;
- an empty `if` or `else` block: an empty `else` is deleted, and an empty
  `if` with an `else` becomes the `else` under the negated condition;
- `x % 2 === 1` on a signed integer, which is false for every negative odd
  `x` because the remainder takes the sign of `x`: write `x % 2 !== 0`.

<!-- nish:err NL2716 -->
```ts
const size = (n: i32): string => {
  if (n > 10) {
    return "big";
  } else if (n > 10) {
    return "huge";
  }
  return "small";
};
export const main = (): i32 => {
  console.log(size(500));
  return 0;
};
```

Each rule has a way to say you meant it. Start a name with `_` and it is
never reported unread, which is how a loop that only counts its turns is
written. Copy a value to a second `const` to compare it with itself. On
`f32` and `f64`, `x !== x` stays the test for NaN:

<!-- nish:ok -->
```ts
export const main = (): i32 => {
  let turns = 0;
  for (const _item of [1, 2, 3]) {
    if (turns < 1000000) {
      turns++;
    }
  }
  const zero: f64 = toF64(0);
  const nan: f64 = zero / zero;
  console.log(`${turns} ${nan !== nan}`);   // 3 true
  return 0;
};
```

These errors are reported only once a program has no other error, so a
mistake that stops it compiling is always listed first.
[LANGUAGE.md](../../reference/language/statements.md#mistakes-every-type-accepts)
has the exact rules.

## Checked arithmetic

On `i32` and `i64`, `+`, `-`, `*`, unary `-`, `++`, `--` and the compound
assignments are **checked**: the compiler must prove a result fits, and by
default it refuses the program where it cannot, naming the guard that would
prove it. Under `--allow-panics` the check is built in instead, and a result
that does not fit stops the program with a message on stderr and exit
status 1. It never wraps silently, and it is never undefined behaviour:

<!-- allow-panics: shows the overflow panic that `square(46341)` stops with -->
<!-- nish:ok --allow-panics -->
```ts
const square = (n: i32): i32 => n * n;

export const main = (): i32 => {
  console.log(`${square(46340)}`);   // 2147395600
  console.log(`${square(46341)}`);   // stops: attempt to multiply with overflow
  return 0;
};
```

Nothing bounds `n`, so by default this is a compile error. Run it with
`--allow-panics` and the second line never prints: the program writes
`attempt to multiply with overflow` to stderr and exits with status 1.
Integer `/` and `%` are checked the same way: refused by default unless the
divisor is proved safe, and under `--allow-panics` a zero divisor prints
`attempt to divide by zero`. The check costs a compare and a branch, and the
compiler removes it wherever it can prove the result fits, such as a loop
counter under `i < n`.

To build `square` under the default, give the answer a type every result
fits: an `i32` squared always fits an `i64`, so widening both sides first
leaves nothing to check:

<!-- nish:ok -->
```ts
const square = (n: i32): i64 => toI64(n) * toI64(n);

export const main = (): i32 => {
  console.log(`${square(46341)}`);   // 2147488281
  return 0;
};
```

When wrapping is what you want — a hash, a checksum, a random-number
generator — use an unsigned type, whose arithmetic always wraps, or the
`wrappingAdd`, `wrappingSub` and `wrappingMul` functions from `nish:unsafe`.
Importing a function of `nish:unsafe` that can break memory warns in your own
package; these three cannot, so importing them does not:

<!-- nish:ok -->
```ts
import { wrappingMul } from "nish:unsafe";

export const main = (): i32 => {
  const h: u32 = 4000000000;
  console.log(`${h + 500000000}`);            // 205032704
  console.log(`${wrappingMul(46341, 46341)}`); // -2147479015
  return 0;
};
```

Floating-point arithmetic is never checked: dividing an `f64` by zero gives
`Infinity`, as in JavaScript. The reference's
[Checked integer division](../../reference/language/expressions.md#checked-integer-division) and
[Semantics decisions](../../reference/language/semantics-decisions.md) sections have
the exact rules.
