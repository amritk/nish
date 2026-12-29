# Testing a program

A test in Nish is a program. It makes a `Suite`, runs its checks, and returns
the number `done()` answers as its exit code: 0 when every check passed and 1
when one failed. There is no separate test framework to install, and CI needs
nothing but the exit code.

[`nish/testing`](standard-library.md#nishtesting) has the checks for one known
answer: `eqI32`, `eqStr`, `contains` and the rest. This page is about
`nish/property`, for a rule that has to hold for every input.

## Checking a rule over many inputs

`checkProperty` takes the suite, a name, how many inputs to try, and a function
that builds one input and answers whether the rule holds for it. The input
comes from the `Tape` it is handed:

| Call | Draws |
| --- | --- |
| `tape.int(lo, hi)` | an `i32` from `lo` to `hi`, both included; `lo` when `hi` is not above it |
| `tape.bool()` | `true` or `false` |
| `tape.bytes(max)` | a `u8[]` of 0 to `max` bytes |

Anything else is built from those. Here `largestOf` finds the largest number
of an array, and the rule is that its answer is in the array, unless
the array is empty:

<!-- nish:ok -->
```ts
import { Tape, checkProperty } from "nish/property";
import { Suite } from "nish/testing";

const largestOf = (xs: i32[]): i32 => {
  let largest = 0;
  for (const x of xs) {
    if (x > largest) {
      largest = x;
    }
  }
  return largest;
};

export const main = (): i32 => {
  const t = new Suite("arrays");
  t.eqI32("three numbers", largestOf([3, 9, 4]), 9);
  checkProperty(t, "the largest is in the array", 100, (tape: Tape): boolean => {
    const xs: i32[] = [];
    const n = tape.int(0, 20);
    for (let i = 0; i < n; i++) {
      xs.push(tape.int(-1000, 1000));
    }
    return n === 0 || xs.indexOf(largestOf(xs)) >= 0;
  });
  return t.done();
};
```

```console
$ nish arrays.ts --link arrays
$ ./arrays
PASS  three numbers
FAIL  the largest is in the array
      seed 42, 5 draws shrunk to 1
      values 1, -1000
      replay the largest is in the array=1
failed: the largest is in the array
arrays: 1 passed, 1 failed, 0 skipped
```

The one example passes, and the rule finds the bug: `largestOf` starts at 0, so
an array of negative numbers gets an answer it does not hold. `checkProperty`
removed and lowered draws while the rule still failed, and reports what was
left. `values` lists the answer of each `tape` call in order, so this case is
an array of one number, -1000.

The reduced case is a small one, not always the smallest there is.

The inputs are the same on every run, because each comes from a numbered seed
that starts at 0. A test that passed yesterday does not fail today on code
nobody changed.

## Running one case again

The `replay` line is the whole case. Put it in `NISH_PROPERTY_REPLAY` to run
that case alone, after a fix or under a debugger. Quote it, since a name
usually has spaces:

```console
$ NISH_PROPERTY_REPLAY='the largest is in the array=1' ./arrays
PASS  three numbers
nish-property: replayed the largest is in the array
FAIL  the largest is in the array
      1 draw replayed
      values 1, -1000
      replay the largest is in the array=1
failed: the largest is in the array
arrays: 1 passed, 1 failed, 0 skipped
```

A draw is written as a number that counts up from the lowest answer, and one
left off the end is 0. That is why one draw replays two values here.

Every other property in the program is skipped. The other checks still run.

A value of the form `name=seed.7` generates the input from seed 7 instead, and
reduces it when it fails.

A replay repeats what the tape drew and nothing else. A property that reads the
clock, a file or a random number of its own can answer differently the second
time.

## Trying more inputs

`NISH_PROPERTY_SEEDS` replaces the number of inputs of every property, from 1
to 100,000. A nightly job can try far more than each push does:

```console
$ NISH_PROPERTY_SEEDS=50000 ./arrays
```

A value that is not a number in that range fails each property and says so, so
a typo cannot pass as a clean run.

## When a property panics

A panic ends the program, so there is no report and nothing is reduced. Set
`NISH_PROPERTY_TRACE=1` to print each seed on stderr before it runs. The last
of those lines names the one that died, and the panic's own message follows it:

```log
nish-property: decodes any bytes
nish-property: case 0
nish-property: case 1
nish-property: case 2
index out of range: 5 >= 1
```

Then `NISH_PROPERTY_REPLAY='decodes any bytes=seed.2'` runs that input alone.

## What a property has to avoid

- **A loop that waits for a draw.** `while (tape.int(0, 9) === 0) {}` never
  ends while a failure is being reduced, because a draw past the end of a
  shortened case answers `lo`. Count the tries and stop.
- **State from one input to the next.** Reducing runs the function many more
  times, in an order of its own. Build what the check needs inside it.
- **Holding everything.** What each input allocates stays until the program
  ends ([how memory is released](../../reference/language/memory-model.md)).
  Keep inputs small when you ask for many.

A program that imports `nish/property` reads the environment, so it needs the
`env` [capability](cli.md#asking-what-a-program-can-do). The module does not
build for `wasm32`, which has no environment to read.

[`nish/property`](../../reference/property.md) in the reference has the
signature of each declaration.
