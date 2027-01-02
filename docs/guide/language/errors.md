# Errors and Result

Nish has no exceptions. There is no `throw`, no `try` and no `catch`: a
function that can fail says so in its return type by returning a
`Result<T, E>`, and the compiler makes every caller decide what happens to the
failure before it can touch the success value. The rules here are defined in
the reference under
[Result and error handling](../../reference/language/result-and-error-handling.md).

## A function that can fail

A `Result<T, E>` is either a success carrying a `T` or a failure carrying an
`E`. You build one with `Ok(value)` or `Err(error)`, and both take their type
from the function's return type:

<!-- nish:ok -->
```ts
const parseDigit = (c: string): Result<i32, string> => {
  if (c.length !== 1) {
    return Err(`'${c}' is not one character`);
  }
  const code = c.charCodeAt(0);
  if (code < 48 || code > 57) {
    return Err(`'${c}' is not a digit`);
  }
  return Ok(code - 48);
};

export const main = (): i32 => {
  const good = parseDigit("7");
  if (good.isOk()) {
    console.log(`parsed ${good.value}`);
  }
  const bad = parseDigit("x");
  if (bad.isErr()) {
    console.log(`failed: ${bad.error}`);
  }
  return 0;
};
```

This prints `parsed 7` and then `failed: 'x' is not a digit`.

The error type is yours to choose: a `string` is the simplest, an `enum` or a
class lets a caller tell failures apart. An operation that can fail but has
nothing to hand back on success returns `Result<void, E>` and succeeds with
`Ok()`.

## Reading a Result

| You write | You get |
| --- | --- |
| `r.isOk()`, `r.isErr()`, `r.ok` | whether it succeeded; each one is also a test the compiler understands |
| `r.value` | the `T`, only where a test proved `r` is a success |
| `r.error` | the `E`, only where a test proved `r` is a failure |
| `r.orReturn()` | the `T`, or else return the failure from the current function |
| `r.unwrapOr(d)` | the `T`, or `d` if `r` is a failure |
| `r.expect(message)` | the `T`, or else print `message`, the error and each of its causes, and exit with status 1; refused by default, built under `--allow-panics` |

An `expect` can end the program and no proof removes it, so by default the
compiler refuses it, as it does a [`panic`](#when-failure-is-not-an-option-panic).
Testing `r.isOk()` before `r.value`, or `unwrapOr`, builds under the default:

<!-- nish:ok -->
```ts
const checkAge = (age: i32): Result<i32, string> => {
  if (age < 0) {
    return Err(`${age} is not an age`);
  }
  return Ok(age);
};

export const main = (): i32 => {
  const r = checkAge(30);
  if (r.isOk()) {
    console.log(`${r.value}`); // 30
  }
  console.log(`${checkAge(-1).unwrapOr(0)}`); // 0
  return 0;
};
```

### A union on either side

Either side of a `Result` can be a [discriminated union](unions.md). The
success of a parse that answers one of several shapes is the union, and
`Ok(new Circle(r))` converts the variant into it, as passing it to a
`Shape` parameter would. Read the value into a local, then switch on its tag:

<!-- nish:ok -->
```ts
enum Kind {
  Circle,
  Square,
}

class Circle {
  readonly kind: Kind.Circle = Kind.Circle;
  r: i32;
  constructor(r: i32) {
    this.r = r;
  }
}

class Square {
  readonly kind: Kind.Square = Kind.Square;
  side: i32;
  constructor(side: i32) {
    this.side = side;
  }
}

type Shape = Circle | Square;

const parseShape = (text: string, size: i32): Result<Shape, string> => {
  if (text === "circle") {
    return Ok(new Circle(size));
  }
  if (text === "square") {
    return Ok(new Square(size));
  }
  return Err(`${text} is not a shape`);
};

export const main = (): void => {
  const r = parseShape("square", 4);
  if (r.ok) {
    const shape = r.value;
    switch (shape.kind) {
      case Kind.Circle:
        console.log(`circle of radius ${shape.r}`);
        break;
      case Kind.Square:
        console.log(`square of side ${shape.side}`); // square of side 4
        break;
    }
  }
  const bad = parseShape("star", 1);
  if (!bad.ok) {
    console.log(bad.error); // star is not a shape
  }
};
```

## The rules that stop a failure being ignored

TypeScript lets you forget about an exception. Nish turns each way of
forgetting about a failure into a compile error.

**You cannot reach the value without checking first.** `r.value` compiles only
inside code that a test of `r` has proved is the success case, so the error
path is always written before the success path:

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

The test can be `if (r.isOk())`, `if (r.ok)`, `r.isOk() && …`, a ternary, or
an early exit: after `if (r.isErr()) { return 1; }` the rest of the function
knows `r` succeeded. As with [nullable types](types.md), the test applies to a
local variable, not to a field: copy `obj.result` into a `const` and test that.

**You cannot drop one.** Calling a function that returns a `Result` and
ignoring the answer is an error, and so is storing it in a local that is never
read:

<!-- nish:err NL2025 -->
```ts
const save = (name: string): Result<void, string> => {
  if (name.length === 0) {
    return Err("no name");
  }
  return Ok();
};

export const main = (): i32 => {
  save("notes.txt");
  return 0;
};
```

Passing a `Result` to another function or returning it counts as using it: the
responsibility moves with the value.

## Passing a failure up

Most of the time the right thing to do with a failure is to hand it to your
own caller. `orReturn()` does that in one call, as `?` does in Rust: it gives
you the success value, or returns the failure from the enclosing function.

<!-- nish:ok -->
```ts
const half = (n: i32): Result<i32, string> => {
  if (n % 2 !== 0) {
    return Err(`${n} is odd`);
  }
  return Ok(n / 2);
};

const quarter = (n: i32): Result<i32, string> => {
  const h = half(n).orReturn();
  return half(h);
};

export const main = (): i32 => {
  const r = quarter(6);
  if (r.isErr()) {
    console.error(r.error);
    return 1;
  }
  console.log(`${r.value}`);
  return 0;
};
```

`quarter(6)` halves 6 to 3, then fails on the odd 3, so this prints `3 is odd`
on stderr and exits with status 1.

Because `orReturn()` returns early, it is allowed only in a function that
itself returns a `Result` whose error type matches. A function that passes a
failure on has to admit it in its own signature:

<!-- nish:err NL2037 -->
```ts
const half = (n: i32): Result<i32, string> => {
  return Ok(n / 2);
};

export const main = (): i32 => {
  const h = half(8).orReturn();
  return h;
};
```

It is refused in one more place, the arguments of a later call of an
`awaitAll` or a `raceAll`, where returning would leave the earlier calls running
([When one call fails](async.md#when-one-call-fails)).

### Reporting it as your own error, with its cause

There is no automatic conversion between error types. When a callee fails
with one type and your function reports another, you build your own error,
and the callee's error goes inside it as its *cause*, so the caller learns
both that the port was bad and why. Throwing the callee's error away is
refused: once a branch has narrowed `r` to its error, a `return Err(...)`
there must keep `r.error`, and this one does not:

<!-- nish:err NL2851 -->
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

const loadPort = (text: string): Result<i32, ConfigError> => {
  const r = parsePort(text);
  if (r.isErr()) {
    return Err(ConfigError.BadPort);
  }
  return Ok(r.value);
};

export const main = (): i32 => {
  return loadPort("8080").unwrapOr(80) === 8080 ? 0 : 1;
};
```

The compiler says `` the failure in `r` is dropped: keep `r.error` as the new
error's `cause`, or write `r.context(…)` ``. The same function, keeping it,
fails with a [`Failure`](#an-applications-error-failure) whose code is
`ConfigError.BadPort` and whose cause is the parse error.
`r.context(code, message)` builds it, and `orReturn()` hands it up:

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
    console.error(errorText(r.error));
    return 1;
  }
  return 0;
};
```

This prints, on stderr, the failure and then its cause:

```log
BAD_PORT: bad port (main.ts:13:16)
caused by: Error: cannot parse '80x'
```

A `string` or string-enum error becomes an `Error` link whose message is its
text, so nothing is lost. In a narrowed error branch, `return r.context(code,
message)`, with no `Err` around it, keeps the failure: `context` already gives
a `Result`. A `return Err(x)` keeps it when `x` is one of:

- `r.error` itself;
- `f.wrap(code, message)` or `f.wrapPublic(code, message)`, where `f` is
  `r.error`;
- `Failure.from(r.error, code, message)`;
- any of those three with `withContext` or `withTime` after it;
- `new Error(message, { cause: r.error })`, or `new Error(r.error)` for a
  `string` error;
- a `new` of your own error class with `r.error` as the argument its
  constructor stores in `cause`.

The guard reads only the expression in the `return`, so two forms that look
like they keep it are refused:

- a helper given `r.error`, as in `return Err(toAppError(r.error))`, whatever
  the helper does with it;
- an error held in a local first, as in `const e = r.error; return Err(e)`.
  Build the new error in the `return` itself.

Writing `r.error` into the message, as `` `bad port: ${r.error}` ``, does not
count either: the text survives, but the error is no longer a link a caller can
walk, ask with `hasCode` or print. The rule holds only where `r`'s error is an
error type: an `Error`, a class that implements it, a `string` or a string
enum. A `Result<T, i32>` carries a code, not a chain.

<!-- nish:err NL2851 -->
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
  const r = parsePort(text);
  if (r.isErr()) {
    return Err(Failure.internal(ConfigError.BadPort, `bad port: ${r.error}`));
  }
  return Ok(r.value);
};

export const main = (): i32 => {
  return loadPort("8080").unwrapOr(80) === 8080 ? 0 : 1;
};
```

## Keeping the cause: `Error` and `Failure`

Every error with a cause starts with the three fields of TypeScript's own
`Error`: `name`, `message` and `cause`, where `cause` is the error it wraps,
or `null`. That shared start is what lets any code walk a chain of causes
without knowing what class each link is. Which error to write depends on who
reads it:

- **A library** defines its own error class that implements `Error`, with
  fields its callers can act on, such as the byte a parse stopped at.
- **An application** uses the built-in `Failure`: a code from an enum you
  declare, a message, the cause, and the place it was built, ready to log or
  to show a client.

### A library's error: a class that implements `Error`

The simplest error is `Error` itself. `new Error(message)` builds one named
`"Error"`, and `new Error(message, { cause })` builds one wrapping `cause`.
`Error` is an interface: build one with `new`, never with an object literal.

A library's own class implements `Error` with `name`, `message` and `cause`
as its first three fields, in that order, and then its own. It sets `name` to
its own constant:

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

const digit = (text: string, at: i32): Result<i32, string> => {
  if (at < 0 || at >= text.length) {
    return Err(`byte ${at} is past the end`);
  }
  const c = text.charCodeAt(at);
  if (c < 48 || c > 57) {
    return Err(`byte ${at} is not a digit`);
  }
  return Ok(c - 48);
};

export const parseDigit = (text: string, at: i32): Result<i32, ParseError> => {
  const d = digit(text, at);
  if (d.isErr()) {
    return Err(new ParseError("not a number", new Error(d.error), at));
  }
  return Ok(d.value);
};

export const main = (): i32 => {
  const r = parseDigit("x", 0);
  if (r.isErr()) {
    console.error(errorText(r.error));
    console.error(`at byte ${r.error.offset}`);
    return 1;
  }
  return 0;
};
```

prints:

```log
ParseError: not a number
caused by: Error: byte 0 is not a digit
at byte 0
```

It is `implements Error`, not `extends Error`: Nish has
[no inheritance](classes-and-interfaces.md#why-there-is-no-inheritance), and
an `implements` class lays its fields out
[in the interface's order](classes-and-interfaces.md#implements), so a
`ParseError` is used as an `Error` with no copy. A class whose fields start
in another order is refused. Every field is `readonly` through `Error`,
whatever the class declares.

A caller that wants the library's own fields back finds the link by its
class. `findCause(e)` is the first link in `e`'s chain, `e` included, whose
class is the declared type, or `null`; write the type where the result goes
(`const p: ParseError | null = findCause(e)`), because a bare `findCause(e)`
gives the compiler nothing to look for.

A `Result` can't fail with a union of two error classes. Use one class with a
`kind` enum field after the three, or one `Failure` whose code enum lists the
kinds:

<!-- nish:err NL2523 -->
```ts
class NotFound implements Error {
  readonly name: string = "NotFound";
  readonly message: string = "not found";
  readonly cause: Error | null = null;
}

class Denied implements Error {
  readonly name: string = "Denied";
  readonly message: string = "denied";
  readonly cause: Error | null = null;
}

const find = (): Result<i32, NotFound | Denied> => Err(new NotFound());

export const main = (): i32 => find().unwrapOr(0);
```

### An application's error: `Failure`

`Failure<C>` is a built-in class that implements `Error`. Its code `C` is a
string enum you declare (or `string`), so a caller tests a code rather than
matching on message text. You build one with a factory:

- `Failure.internal(code, message)`: a failure whose message stays inside
  the program.
- `Failure.public(code, message)`: one whose code and message may be shown to
  a caller outside it, such as the client of a server.
- `Failure.from(e, code, message)`, `f.wrap(code, message)` and
  `f.wrapPublic(code, message)`: a new `Failure` whose cause is `e` or `f`.
  `e` may be any error: a `Failure`, a library's class, `Error`, a `string`
  or a string enum.
- `r.context(code, message)` on a failing `Result`: the same as
  `Failure.from(r.error, code, message)`, and a passing `Result` passes
  through.

Every field is `readonly`, so a change is a new `Failure` wrapping the old.
`f.location` is where it was built, as `file:line:col`. `new Failure(...)`
is refused: use the factories, which record that call site.

A library's error goes into a `Failure` like any other:

<!-- nish:ok -->
```ts
class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null;
  readonly sqlState: string;

  constructor(message: string, cause: Error | null, sqlState: string) {
    this.message = message;
    this.cause = cause;
    this.sqlState = sqlState;
  }
}

export const main = (): i32 => {
  const root = new Error("connection reset");
  const e = new DbError("query failed", root, "08006");
  const top = Failure.from(e, "LOAD", "cannot load the user");
  console.log(`${top.message} <- ${e.message} <- ${root.message}`);
  return 0;
};
```

### Adding detail and asking the chain

A `Failure` carries more than its message, and a caller can ask a chain of
causes what it holds:

- `f.withContext(key, value)` is a new `Failure` with the pair added to
  `f.context`. A key already there is kept, and `location` stays where `f` was
  built.
- `f.withTime()` is a new `Failure` with `timed` true and `time` the current
  Unix time in milliseconds. Reading the clock is a capability, `clock`, so a
  sandboxed program has to grant it. It is refused on `--target wasm32`.
- `e.hasCode(code)` is whether `e`, or any `Failure` in its chain of causes,
  has the code whose text is `code`. It compiles on any error, and answers
  `false` when no `Failure` is in the chain, so a bare `string` or string-enum
  error always answers `false`.
- `findCause(e)`, as above, is the first link whose class is the declared
  type, or `null`.

<!-- nish:ok -->
```ts
enum AppCode { Load = "LOAD" }

class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null;

  constructor(message: string, cause: Error | null) {
    this.message = message;
    this.cause = cause;
  }
}

export const main = (): i32 => {
  const db = new DbError("query failed", null);
  const top = Failure.from(db, AppCode.Load, "cannot load the user")
    .withContext("user", "42");
  console.log(`${top.hasCode("LOAD")}`);
  for (const field of top.context) {
    console.log(`${field.key}=${field.value}`);
  }
  const found: DbError | null = findCause(top);
  if (found !== null) {
    console.log(found.message);
  }
  return 0;
};
```

`findCause` matches a link by its class, through the `name` every error
class sets to its own constant, and a `Failure<C>` target matches only a
`Failure` whose code type is `C`. The walk stops after 64 links, or when a
link comes round again.

### Printing a chain

When the failure reaches someone, write the whole chain out:

- `errorChain(e)` is one line per link, `e` first. A `Failure` reads
  `CODE: message (location)`, any other error `name: message`, and a string
  or enum error its own text.
- `errorText(e)` is those lines as one string, each cause after
  `caused by: `.
- `f.toLogJson()` is one line of JSON for a log: the code, message,
  location, context and, once stamped, the time, with a `cause` array of the
  links below it.

<!-- nish:ok -->
```ts
enum AppCode { Load = "LOAD" }
enum IoCode { Missing = "ENOENT" }

export const main = (): i32 => {
  const io = Failure.internal(IoCode.Missing, "no such file");
  const top = io.wrap(AppCode.Load, "cannot load the config");
  console.log(errorText(top));
  console.log(top.withContext("path", "app.toml").toLogJson());
  return 0;
};
```

prints:

```log
LOAD: cannot load the config (main.ts:6:15)
caused by: ENOENT: no such file (main.ts:5:14)
{"name":"Failure","code":"LOAD","message":"cannot load the config","public":false,"location":"main.ts:6:15","context":{"path":"app.toml"},"cause":[{"name":"Failure","code":"ENOENT","message":"no such file","public":false,"location":"main.ts:5:14","context":{}}]}
```

A control character in a message is written `\x0a` and the like, so a
message can't fake a line of its own. A walk that meets the same link twice,
or runs past 64 links, stops and says `(cause chain truncated)`.

### What a client sees

A log is for you; a client of a server, or the user of a tool, should see
only what you chose to show. `f.toPublic()` is that: the code and message of
a failure made with `Failure.public` or `wrapPublic`, and the code
`INTERNAL` with a fixed message for any other, so an internal message, a
query or a path, never reaches it. `f.toPublicJson()` is the same as JSON.
Wrap the internal failure with `wrapPublic` at the point you decide what the
client may know, and log the whole chain:

<!-- nish:ok -->
```ts
enum ApiCode { NotFound = "NOT_FOUND" }
enum DbCode { Timeout = "TIMEOUT" }

export const main = (): i32 => {
  const db = Failure.internal(DbCode.Timeout, "query took 30s on replica 3");
  const shown = db.wrapPublic(ApiCode.NotFound, "no such user");
  console.log(shown.toPublicJson());
  console.log(db.toPublicJson());
  console.error(errorText(shown));
  return 0;
};
```

prints, the client's two lines on stdout and the log on stderr:

```log
{"code":"NOT_FOUND","message":"no such user"}
{"code":"INTERNAL","message":"An unexpected error occurred"}
NOT_FOUND: no such user (main.ts:6:17)
caused by: TIMEOUT: query took 30s on replica 3 (main.ts:5:14)
```

## When failure is not an option: `panic`

`throw` is refused, with a message that names the two replacements:

<!-- nish:err NL1001 -->
```ts
export const main = (): i32 => {
  throw new Error("unreachable");
};
```

A failure a caller could handle is a `Result`. A situation that means the
program itself is wrong, an invariant that cannot hold, is `panic(message)`:
it prints the message on stderr and ends the process with status 1. `panic`
never returns, so a function may end with it where it would otherwise need a
`return`. `r.expect(message)` is the same ending for a `Result` you are
certain succeeded, and it insists on a reason, which is why there is no
`unwrap()`. By default the compiler refuses a `panic` or an `expect` it
cannot prove the program never reaches, and such a program builds only with
`--allow-panics`; return a `Result` instead where the program should build
under the default. No proof removes an `expect`, or a `panic` in the middle
of a function like `daysIn` below.

When an `expect` fails it prints its message, `: `, the error, and then one
`caused by:` line for each cause the error keeps, so the reason the program
stopped is on screen without a debugger:

```text
load config: CONFIG_INVALID: Unable to read settings (src/config.ts:12:10)
caused by: IoError: No such file or directory
```

A `Failure` prints as `CODE: message (location)`, any other error class as
`name: message`, and a `string` or string-enum error as its text. Control
bytes in the error and its causes print as `\xHH`, and a chain that loops or runs past 64 links ends with
`(cause chain truncated)`. The printing allocates nothing, so a literal
message still reaches stderr when memory has run out; a message built with a
template or `+` is built first, and that does allocate. An error that is
neither text nor an error object, such as the `i32` of a `Result<T, i32>`,
prints the message alone, and so does `expect` in a program built with
`--emit-ts`.

A descriptor wait from `nish:async` never ends the process, so it needs no
`--allow-panics`. When the system's poller cannot be made or its wait fails,
`readable` and `writable` answer `false`, and `readableWithin` and
`writableWithin` answer `WaitOutcome.Failed`
([Async functions](async.md)). A `Map` or `Set` keyed by a string, an integer, a `boolean` or an enum draws a
secret from the system's entropy before `main` and stops the program at
startup when it cannot; that ending is allowed, like running out of memory.

<!-- allow-panics: shows a function that ends the program with `panic` -->
<!-- nish:ok --allow-panics -->
```ts
const daysIn = (month: i32): i32 => {
  if (month === 2) {
    return 28;
  }
  if (month >= 1 && month <= 12) {
    return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
  }
  panic(`month ${month} does not exist`);
};

export const main = (): i32 => {
  console.log(`${daysIn(9)}`);
  return 0;
};
```

One `panic` can be proved away: a guard at the very start of a function,
`if (…) { panic(message) }`, whose test compares only the function's own
integer parameters with a constant (a number, `toI32` of one, or a module
`const`, by `<`, `>`, `<=`, `>=`, `===` or `!==`), with each other or with an
array's length. Each
call then carries the guard's test to the caller, and when the arguments of
every call in the program make the test false, the `panic` is never reached
and the program builds under the default:

<!-- nish:ok -->
```ts
const span = (buf: u8[], start: i32, end: i32): i32 => {
  if (start < 0 || end < start || end > toI32(buf.length)) {
    panic("span: the range is outside the buffer");
  }
  return end - start;
};

export const main = (): i32 => {
  const b: u8[] = [104, 105, 10];
  console.log(`${span(b, 0, 3)}`);   // 3
  if (b.length >= 2) {
    console.log(`${span(b, 1, 2)}`); // 1
  }
  return 0;
};
```

The guard stays the function's own, and the default refuses it, when:

- **one call proves nothing**: a single call whose arguments might make the
  test true keeps the `panic` for every call;
- **the function is a value**: a function kept in a field or a variable, or
  handed to another function (`map(xs, f)`, `s.spawn(f, …)`), is called where
  no caller's test can be seen;
- **a host calls it**: a function exported from a file you name on the command
  may have callers the compiler never sees, and is judged that way in every
  build, `--link` too. One exported from a file you only import does not, unless
  you pass `--no-strict-exports`, so its callers' tests can prove it.

A guard with a window shape, `(buf, off, len)`, is proved by its own rule
([Panic sites](../../reference/language/semantics-decisions/panic-sites.md),
`window`); the full rules for this one are under `contract` there.

A *fault guard*, `const fault: string = F(p)` then
`if (fault.length > 0) { panic(fault) }`, has its call proved when the
caller runs the same `F` on the same value first and leaves on a fault, or
when the value is a literal: a number, a string, a boolean or an object
literal of those, written at the call or bound to a `const` (an object one
whose fields are all `readonly`). The compiler then runs `F` on it while it
compiles, and an empty answer proves the call: `checkSlots(4)`, whose `F`
accepts `4`, needs no test before it. An answer that is not empty is an
error, as the next section shows. A run that overflows, divides by zero
or takes more than 100 000 steps proves nothing. The rules are under `fault`
in [Panic sites](../../reference/language/semantics-decisions/panic-sites.md).

There are no `map`, `andThen` or `orElse` methods on a `Result`, because they
would take a callback, often one that captures a variable, which a
[function reference](function-references.md) cannot hold; a test and
`orReturn()` cover what they are for.

## Contracts a call must meet

A call whose constant arguments break its callee's contract is an error,
under every rule: with `--allow-panics` or `--deny-panics`, and inside the
no-panic scope or outside it. Such a call panics whenever it runs, so no
flag lets it compile. When every operand of a guard's test is a constant at
the call (a literal argument, a folded `const`, the length of an array
literal) and the test holds, the error, NL2828, quotes the test and the
values that make it hold:

<!-- nish:err NL2828 -->
```ts
const level = (n: i32): i32 => {
  if (n > 9) {
    panic("level: n is above 9");
  }
  return n;
};

export const main = (): i32 => {
  // error: this call breaks `level`'s contract: `n > 9` holds for `n = 12`
  console.log(`${level(12)}`);
  return 0;
};
```

A window outside its buffer is refused the same way: `[1, 2, 3, 4]` at
offset 3 for 2 bytes breaks `len > buf.length - off`. A fault guard whose `F`,
run on a literal argument, answers a message is NL2829, which quotes that
message:

<!-- nish:err NL2829 -->
```ts
const slotsFault = (n: i32): string => (n <= 0 ? "the slot count is not positive" : "");

const checkSlots = (n: i32): void => {
  const fault: string = slotsFault(n);
  if (fault.length > 0) {
    panic(fault);
  }
};

export const main = (): i32 => {
  // error: `checkSlots` refuses this argument: the slot count is not positive
  checkSlots(0);
  return 0;
};
```

A call the caller has already settled is not refused: where `main` runs
`slotsFault(0)` itself and returns before `checkSlots(0)` on a message, the
guard is proved as the previous section says, and the program compiles.

**The rule looks at the call, not at whether it runs.** A call under a
condition that is always false never runs, and is refused all the same:

<!-- nish:err NL2828 -->
```ts
const take = (count: i32): i32 => {
  if (count > 9) {
    panic("take: the count is above 9");
  }
  return count;
};

const DEBUG: boolean = false;

export const main = (): i32 => {
  if (DEBUG) {
    return take(12); // error, though `DEBUG` is false
  }
  return 0;
};
```

`if (false) { ... }` is refused the same way. Delete the call, or pass it a
value the compiler does not fold to a constant, such as one read from an
array (`const counts: i32[] = [12]`, then `take(counts[0])`): that call is a
panic site that may fire, left to the rules above.

What the compiler cannot work out at compile time, an argument read from
input, from an array or computed in a loop, is never this error.

## It still type-checks as TypeScript

Every program on this page is valid TypeScript. With the declarations in
[`runtime/nish.d.ts`](https://github.com/amritk/nish/blob/main/runtime/nish.d.ts) on the include path, `tsc`
and your editor model `Result` as a tagged union and refuse `r.value` before a
test, just as `nish` does. `nish` stays the authority: `tsc` cannot see that a
`Result` was dropped, or that `orReturn()` returns early.
