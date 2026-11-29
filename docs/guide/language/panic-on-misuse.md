# Panicking on misuse

Every module of your package is held to no panic by default: a `panic(...)`
the compiler cannot prove away is an error. Sometimes a function has a
contract its type cannot state, such as "`mode` is 0 or 1", and a caller that
breaks it has a bug no `Result` would help it handle. `misuse(message)` from
the built-in module `nish:panic` is the panic for that case. The rules are in
the reference under
[`nish:panic`](../../reference/language/builtins.md#nishpanic-a-panic-for-misuse).

## Calling `misuse`

Import it, and call it where the contract is broken:

<!-- nish:ok -->
```ts
import { misuse } from "nish:panic";

const pick = (mode: i32): i32 => {
  if (mode === 0) return 10;
  if (mode === 1) return 20;
  misuse("pick: mode is 0 or 1");
};

export const main = (): i32 => {
  console.log(pick(1));
  return 0;
};
```

That prints `20`. Had `main` called `pick(2)`, the program would write
`pick: mode is 0 or 1` to stderr and exit with status 1, exactly as `panic`
does. Like `panic`, `misuse` never returns, so `pick` needs no `return` after
it.

## What the no-panic rule says

A `panic` in `pick` would be refused under the default rule. `misuse` is
allowed, as running out of memory is: `--emit-panics` lists the call as a
`misuse` site with `allowed: true`, and a caller in your package or in another
one may call `pick` without a proof. That is the allowance: a caller of
`pick`, even one that passes `2` and certainly ends in the `misuse`, lists no
panic of its own. The import is the opt-in: `misuse` is not a global, and a
call without the import is an error. A function of your own named `misuse` is
an ordinary function: a call to it is checked like any call, and a `panic` in
its body counts against its callers.

The IR's table of panic sites records a `misuse` call as a `panic` site, since
it lowers exactly as `panic` does; only `--emit-panics` tells the two apart.

Use it only for a broken contract, never for bad input. A length read from a
file, a field from the network or a line a user typed can be wrong in a
correct program, and a function that reads it returns a `Result` instead
([Errors and `Result`](errors.md)).

## A guard spelled with `misuse`

A function that opens with a check on its own parameters, such as
`if (start < 0 || end > toI32(xs.length)) { panic(...) }`, hands that check
to its callers: each call is a site its caller proves, or the build refuses it
(the reference's
[panic sites](../../reference/language/semantics-decisions.md#panic-sites) list the
shapes, window and fault guards among them). Spell the check with `misuse`
and a call nothing proves is a `misuse` site of the caller instead, allowed
like any other:

<!-- nish:ok -->
```ts
import { misuse } from "nish:panic";

const sum = (xs: i32[], start: i32, end: i32): i32 => {
  if (start < 0 || end < start || end > toI32(xs.length)) {
    misuse("sum: the range is outside the array");
  }
  return end - start;
};

const tail = (xs: i32[], end: i32): i32 => sum(xs, 1, end);

export const main = (): i32 => {
  console.log(tail([1, 2, 3, 4], 3));
  return 0;
};
```

That prints `2`. `--emit-panics` lists the call in `tail` as `misuse`, and a
call that proves its range, such as `sum(xs, 0, toI32(xs.length))`, is still
listed as proven. Under `--deny-misuse` the call in `tail` is refused, and the
error quotes the test `tail` did not prove false.

## Refusing it with `--deny-misuse`

A build that must not stop on any panic, `misuse` included, passes
`--deny-misuse`. Every `misuse` call the scope reaches is then refused, as a
`panic` would be:

<!-- nish:err NL2457 --deny-misuse -->
```ts
import { misuse } from "nish:panic";

const pick = (mode: i32): i32 => {
  if (mode === 0) return 10;
  misuse("pick: mode is 0");
};

export const main = (): i32 => pick(0);
```

A call from your package to a function in a dependency that may reach a
`misuse` is refused the same way (`NL2458`).
