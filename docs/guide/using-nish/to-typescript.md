# Back to TypeScript

A Nish program is TypeScript with fixed-width numbers, so a team can take a
module back out of the compiler and run it in JavaScript. What it then needs is
the meaning of Nish's builtins: `toI64`, a string's length in UTF-8 bytes,
`Result`, `console.log`, `panic`. The `nish` package gives them as an ordinary ES
module, in three entry points:

| Import | What it is | Loads in |
| --- | --- | --- |
| `nish/runtime` | The builtins: integer and float helpers, UTF-8 string helpers, arrays, `Result`, `Ok`, `Err`, `Secret`, `log`, `panic`, `exit`, and the file, process and clock calls | any engine with ES modules |
| `nish/runtime/node` | Installs the Node answers to every call that reaches outside the program | Node |
| `nish/runtime/browser` | Installs the answers a web page can give | a page, a worker, any engine with `console`, `performance` and `queueMicrotask` |

`nish/runtime` names no Node module, so it bundles for a browser; it reads
the web `crypto`, `TextEncoder` and `TextDecoder` globals as it loads, which
every Node the package supports (22.18 and later) and every browser have. On its own it
computes — `toI64`, `strLen`, `Ok(7).unwrapOr(0)` — but anything that needs the
outside world (`log`, a file, the clock) throws `NishNoHost` until one of the
other two has been imported. Import a host once, first, from the program's
entry point:

```js
import "nish/runtime/node"; // or "nish/runtime/browser"
import { log, strLen, toI64 } from "nish/runtime";

log(strLen("héllo")); // 6: the length is in UTF-8 bytes, as in Nish
log(toI64(2.9)); // 2
```

Take this Nish module:

<!-- nish:ok -->
```ts
export const describe = (name: string): Result<i64, string> => {
  if (name.length === 0) {
    return Err("empty");
  }
  return Ok(toI64(name.length));
};

export const main = (): void => {
  const r = describe("héllo");
  if (r.ok) {
    console.log(r.value);
  }
};
```

Written as TypeScript, by hand or by `nish --emit-ts` (below), it imports the builtins it uses from `nish/runtime`, spells a
string's length with `strLen`, which counts UTF-8 bytes as Nish does, and
prints with `log`, which is Nish's `console.log`:

```ts
import "nish/runtime/node";
import { Err, log, Ok, strLen, toI64, type i64, type Result } from "nish/runtime";

export const describe = (name: string): Result<i64, string> => {
  if (strLen(name) === 0) {
    return Err("empty");
  }
  return Ok(toI64(strLen(name)));
};

export const main = (): void => {
  const r = describe("héllo");
  if (r.ok) {
    log(r.value); // 6
  }
};
```

## Writing it with the compiler

`nish --emit-ts` writes the translation for you, one file per module, beside
an `entry.ts` that installs the Node host, calls `main` and exits with what it
answers:

```sh
nish app.ts --emit-ts out/
node out/entry.ts
```

Node 22.18 or newer runs it, the floor the `nish` package supports, and Node has to find the `nish` package from
`out/`. Your modules keep their paths, each standard-library module the
program imports is written under `out/nish/`, and every `nish:` import,
`nish:secret` and `nish:string` included, becomes `nish/runtime` (`nish:async` becomes
`nish/runtime/async.mjs`). The `wipe` of `nish:secret` zero-fills the array under
Node but cannot erase a copy the engine made, so a key that must be erased
stays in the native build ([the record](../../security/secret.md), SECRET-6).

A host module's import (`--host`, see [interop](interop.md#functions-the-page-supplies-host-modules))
is kept as written and points at the page's own file, so the TypeScript calls
the same functions the wasm build imports. A module that names `HostHandle`
itself gets its own declaration of it in the output, the same shape the
page's has, `(number & { readonly __nishHostKind: K }) | 0`. `tsc` then takes
the `0` a handle starts as and a handle of the same kind, and refuses any
other number and a handle of another kind, as `nish` does; a handle imported
from the host module keeps the page's definition, which is the same type.

What `tsc` cannot refuse is arithmetic on a handle or an `as` cast.
[The CLI page](cli.md#writing-typescript---emit-ts) lists every rewrite and
the kinds of module that are refused (C functions, NL4010; signals and
`nish:net`, NL4011; a compound assignment whose index would run twice,
NL4012; a generic whose instances need different code, NL4013, or that no
instance reaches and whose body copies or zero-fills an element, NL4014,
though `new Array<T>(0)` and a pushed literal such as `"seen"` are no such
choice; a
module that imports `nish:region`, whose regions the TypeScript runtime does
not answer yet, NL4015).

Two more are about `nish:async`: an `await` of `readable` or `writable`
(NL4017), and anything that cancels a task (NL4018). The second is a call of
`readableWithin`, `writableWithin`, `taskId`, `cancel`, `cancelled`,
`cancelAfter` or `raceAll`, an import of `WaitOutcome`, or an `awaitAll` whose every call
answers a `Result`, which cancels the others when one fails.

An `async` program is written as the async/await it already is and runs on
Node's own, so its tasks resume in Node's order: see
[Async](../language/async.md#where-it-differs-from-node).
A generic of your own that nothing calls, and whose body needs types to
translate, is written as a stub that throws, with a `portability:` warning
(NL8012) that names it and its line.

The output is faithful: it means what the native build means, helpers
included. `i32` arithmetic that can overflow is `checkedAdd` and its
siblings, an index the compiler could not prove is `idx` or `setIdx`, and
each panics where a native build made with `--allow-panics` does. A team
leaving for good then removes the helpers one at a time, each a place where it
picks JavaScript's meaning over Nish's; the runtime imports left are the
measure of how far it has gone.
There is no flag that drops them all, since that would change what the
program means without saying where.

The rest of the time the two readings agree. Where they do not, the
difference is one of these:

| Row | What differs under Node |
| --- | --- |
| host | A call Node has no synchronous reading of: `spawn`, `waitPid`, `readStdin`, `waitStdin` and `setRawMode` throw, naming themselves, and so does `setTerminalRestore`. The arena counters (`arenaUsed`, `arenaMark`) count nothing, since Node has a collector and no arena. A lone surrogate in a string is three bytes natively and U+FFFD's three under Node. |
| range | A ranged integer (`integer<0, 255>`) is a `number`, and its range is not checked, so a value that would panic natively leaving its range runs on. |
| libm | `Math.atan2`, `Math.hypot` and their siblings are the engine's, which can differ from the native libm in the last bit. |
| refused | The program is refused with NL4010 to NL4015, NL4017 or NL4018 and nothing is written. |
| order | Spawned tasks print the same lines in another order: Node runs `spawn(f(x))`'s `f` only to its first `await`, where the native build runs it until it first waits. |

The divisions that truncate here and divide exactly there are not in the
table: they are your program's, and `nish --warn-portability` reports each
one. With `--json`, a division the compiler can rewrite carries a `review`
edit, `n / 2` to `toI32(n / 2)`, that reads the same both ways and costs no
instruction; see [`--fix`](cli.md#--fix) for how to apply it.

Anything else is a bug in the translation. The repository's test suite runs
every test program both ways and holds the list of the ones that differ, each
filed under its row; that list only shrinks.

## The types

Each entry point ships its declarations, so TypeScript with
`"moduleResolution": "nodenext"` finds them with no
configuration. They follow what the helpers return at run time:

- `i64` and `u64` are `bigint`: a 64-bit integer does not fit a JavaScript
  `number`, so `toI64` answers a `bigint` and 64-bit arithmetic stays exact.
- Every other width (`i32`, `u8`, `u16`, `u32`, `f32`, `f64`) is `number`.
- `Result<T, E>` is `{ ok: true, value: T } | { ok: false, error: E }` with
  the methods a Nish `Result` has (`isOk`, `isErr`, `unwrapOr`, `expect`,
  `orReturn`).

## What each host answers

| Call | Node | Browser |
| --- | --- | --- |
| `log`, `write` | standard output | `console.log`, a line at a time |
| `error`, `writeError`, `panic`'s message | standard error | `console.error`, a line at a time |
| `exit(code)` | ends the process with `code` | throws a `NishExit` whose `code` is the 8-bit status |
| `panic(message)` | prints and exits 1 | prints and throws a `NishExit` with code 1 |
| `monotonicNanos()` | `process.hrtime.bigint()` | `performance.now()`, in nanoseconds |
| `wallClockNanos()` | `Date.now()`, in nanoseconds | the same |
| `getenv(name)` | the environment | `null` |
| `argv()` | the process's arguments | `["main"]` |
| a file, process or machine call (`readFileSync`, `spawnSync`, …) | Node's `fs`, `child_process` and `os` | panics, naming the call: `readFileSync is not available in a browser` |

`spawn`, `waitPid`, `signalFd` and `readSignal` have no synchronous reading in
JavaScript, so under either host they throw an `Error` that names the call.

In a browser, output that `write` leaves without a newline waits for the next
newline, for `exit`, or for the program to yield, and is then printed as its
own line. A page cannot end itself, so the code that starts the program
catches the `NishExit`:

```js
import "nish/runtime/browser";
import { NishExit } from "nish/runtime"; // also exported by nish/runtime/browser
import { main } from "./program.js";

try {
  main();
} catch (e) {
  if (!(e instanceof NishExit)) throw e;
  console.info(`exited with ${e.code}`);
}
```

Tell the exit apart with `instanceof`: any thrown object can carry the name
`NishExit`.

A native exit ends the process, so nothing sees the state the program stopped
in. In a page the module's state outlives the `NishExit`: a panic between two
writes leaves the first done and the second not. Do not call into the module
again after it has exited. To run a program more than once, run it in a
`Worker` and `terminate` the worker when it exits.

A native string is a length and bytes, and the bytes are not checked as UTF-8:
`String.fromBytes` can build one from any bytes, and under `--emit-ts` the bytes
decode as UTF-8, so an invalid byte becomes U+FFFD. A JavaScript string the page
hands the program may hold a lone surrogate, which the core reads as U+FFFD while
`===` still tells the two apart: `indexOf("x\uD800", "\uFFFD")` is 1. Pass
`s.toWellFormed()` where a string from outside reaches the program, so both
readings agree.

## Bun and other hosts

Bun is untested. It runs ES modules and has `performance` and `console`, so
`nish/runtime` with `nish/runtime/browser` is the combination to try first;
`nish/runtime/node` relies on Node's `node:fs` and `node:child_process`
behaving as Node's do.

To run an unmodified Nish source file under Node, with the builtins as
globals rather than imports, see
[Running a Nish program under Node](../../RUN_UNDER_NODE.md). The builtins
themselves are specified in [Builtins](../../reference/language/builtins.md).
