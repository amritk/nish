# WP67: Error as the base, Failure for applications, and every error keeps its cause

**Status: landed** (the `Error` base, the error-type rule, the
`Failure` core and `r.context`; the class tag, context, time and the chain
queries; rendering a chain; `expect` printing the chain; std keeping its
causes; the guard; the user guide); S8, the compiler adopting causes for its
own errors, closed with nothing to change: `src/` converts no `Result` error.
The stages are in §10 and on
[the tracking issue](https://github.com/amritk/nish/issues/2576).
[LANGUAGE.md](LANGUAGE.md#the-error-base-and-failure) is normative for what S1
built.

Every claim about today's code is anchored at commit `39662e98`, on `main`,
and was checked against the released 0.53.0 compiler (`build/seed`) on x86-64
Linux. The probe programs this note ran are described where they answer a
question (§5) and were not committed. Each was run as
`build/seed/bin/nish run [--allow-panics] p.ts`, or compiled to IR with
`build/seed/bin/nish p.ts -o p.ll`; the TypeScript side was checked with the
repository's own `tsc` (6.0.3, `strict`, `lib: ["ES2022"]` as in
`tsconfig.json:10-11`).

## 1. The problem

Nish has no `throw` and no `try`. A failure is the `E` of a `Result<T, E>`: a
`string`, an enum or a class. `orReturn()` passes an error through unchanged,
so a propagated failure stays whole. Causes are lost at a *conversion*, from
one error type to another, in three places:

| Where | What happens today | Evidence |
| --- | --- | --- |
| A conversion in user code | The original is dropped. Before S7 the guide taught it: `if (r.isErr()) { return Err(ConfigError.BadPort); }`. It now shows that form as the NL2851 refusal and teaches `.context(ConfigError.BadPort, "bad port").orReturn()` | [`docs/guide/language/errors.md`](guide/language/errors.md#reporting-it-as-your-own-error-with-its-cause) |
| std wrapping | A lower failure's text is folded into a message string, or the lower failure is replaced | §4.1: 5 sites flatten and 4 drop, for example `std/net/fetch.ts:3587`, `std/crypto/bcrypt.ts:2090`, `std/regex.ts:6041` |
| `r.expect(message)` | Prints only `message`: the error never reaches stderr | §5, P9: `r.expect("boom")` prints `boom`, and `nish_panic` (`runtime/runtime.c:835`) writes one string |

There is also no shared error type. TypeScript's `Error` is refused by the
seed — `Result<i32, Error>` is "Unsupported type reference `Error`" and
`implements Error` is "`Error` is not a declared interface" — although
`npm run check` already knows `Error` with `cause` from `lib: ["ES2022"]`.

The owner asked for one built-in error type every program can use (a typed
code, a message, the cause, structured context, public or internal
visibility, a timestamp and a location, with factories, enrichment, chain
queries, a log serializer and a masked client form), built on TypeScript's own
`Error`. WP67 is that, and a rule that makes keeping the cause the only way
to convert.

## 2. The design in one page

1. **`Error` is the base, reached by `implements` (D14).** `Error` becomes a
   built-in interface with the prefix `name`, `message`, `cause: Error | null`.
   A class that `implements Error` declares those three as its first fields,
   then its own — WP25's prefix check, so it widens to `Error` with no copy.
   `new Error(message)` and `new Error(message, { cause })` are built in.
2. **The error-type rule.** An *error type* is a class that implements
   `Error`, `Error` itself, or `Failure<C>`. The new builtins (`r.context`,
   `Failure.from`, `findCause`, `errorChain`, `errorText`) accept a string or
   an enum error too: it becomes a `new Error` link whose message is its text
   (P2). Two new codes refuse the rest (S1).
3. **Applications use `Failure<C>`,** a built-in class that implements
   `Error` with a typed code `C` (a string enum), `public`, `location`,
   `context` and an opt-in time.
4. **Libraries keep typed errors.** std's `FetchError`, `SqliteError`,
   `PgError` and `ShmError` implement `Error` and keep their own fields (D12).
5. **`r.context(code, message)` and `e.wrap(code, message)` convert and keep
   the original** as the new `Failure`'s cause.
6. **A class tag** (§6) recovers a link's class once it is widened to
   `Error`, for `findCause`, `hasCode` and the renderers. It is an identity
   check, not dispatch, so nothing waits on WP60 (D5).
7. **`expect` prints the chain** (§8); the printing allocates nothing (a computed
   message is built before the call, ERRR-5).
8. **The guard** (§9): a `return Err(x)` in a branch narrowed to an error arm
   that does not keep the original is a compile error (D2).

## 3. What exists today

- **`implements` is a prefix.** WP25 removed `extends` and `super`
  ([wp25](wp25-inheritance.md), commit `bd0440a8`, not reachable in a shallow
  clone; the note records it). A class that implements an interface lays out
  the interface's fields first. A plain class carries no header: probe P1
  below compiles `class Other { x: i32 }` to `%struct.Other = type { i32 }`.
- **No `static` members** (LANGUAGE.md lines 3416-3422), except a class's
  typed JSON options, `static readonly json = { ... }`: a user class with
  `static make()` is refused with "Method `make` of class `F`: `static`
  members are not supported (use a top-level function)".
- **No string literal types** outside `HostHandle<"kind">`: NL2674
  (`src/checker/annotations.ts:380-384`). The plan cited NL1053, which is
  "cannot be optional"; the right code is NL2674.
- **No default type arguments**: NL2292 (`src/checker/annotations.ts:418`).
- **No type arguments at a call site**: "Type arguments are not written at a
  call site in Nish" (LANGUAGE.md lines 3478-3486, pinned by
  `tests/cases/reject_generic_call_type_args`). The plan's P11 row assumed the
  opposite; §5 P11 has what that changes.
- **No `instanceof`**: a probe using it stops at that expression.
- **No nullable numbers**: "`f64 | null` is not supported: only class,
  interface, array, and string types can be nullable".
- **A discriminated union's tag is its first field, an enum member** (NL2523,
  `src/checker/annotations.ts:960`, `src/base/codes.ts:364-365`, LANGUAGE.md lines
  803-810).
- **The clock is a capability.** `Date.now` is the only route to `CAP_CLOCK`
  (`src/analysis/capabilities.ts:34`, `388-394`); it lowers to
  `call double nish_date_now()` (`src/emit/emit-builtins.ts:744-745`, declared at
  `src/emit/runtime.ts:863`, defined in `runtime/runtime-host.c:53`). Every other
  `Date` member is refused (`src/checker/builtins.ts:93`), and wasm32 refuses
  `Date.now` itself: "`Date.now` reaches the operating system, and a wasm32
  build has none to reach", on both `wasm32-unknown-unknown` and
  `wasm32-wasi`.
- **The panic path does not allocate.** `nish_panic(const nish_str *s)` writes
  `s` to descriptor 2 and exits 1 (`runtime/runtime.c:835`); out of memory goes
  through `nish_oom` → `nish_die` (line 189). On wasm32, `NISH_DIE` hands the
  host a pointer and a length (`runtime/runtime-wasm.c:61-67`, `590`).
- **An implicit std import has a precedent.** WP32's
  `importCollections` (`src/checker/checker.ts:367-379`) synthesises
  `import { Map, Set } from "nish/collections"` only in a module that names
  them, "so every program that compiled before this compiles to the same
  bytes".
- **Positions are reproducible.** `modulePath` (`src/analysis/capability-report.ts:54-61`)
  names a std module package-relative (`std/threads.ts`) and any other module
  relative to the entry's root; `src/analysis/panics.ts:1156`, `1265` report
  `path:line:col` with it, and `tests/link/*/expected.panics` pins them.
- **No `Error` or `ErrorOptions` is declared** in `std/`, `src/`,
  `runtime/` or `examples/`. The `new Error` hits in `src/emit-ts/emit-ts-edits.ts:991`,
  `998` and `src/interop/interop-wasm.ts` sit inside strings of generated JavaScript.
  The live `throw new Error(...)` calls are all in JavaScript or TypeScript
  hosts, which construct the host's own `Error` and declare none:
  `examples/wasm-arena/page.ts:251`, `258`, `263`, `283`,
  `runtime/nish.mjs:128` and `374-433`, `runtime/core/host.mjs`,
  `runtime/page-frame.mjs` and `runtime/vite.mjs`.

## 4. Inventories

### 4.1 std `Err(` sites

`git grep -nE "(^|[^A-Za-z_.])Err\(" -- 'std/**.ts'` on `39662e98` finds
**159 lines in 22 files**. The plan's "54 lines in 8 files" (bcrypt 26,
bcrypt-batch 7, regex 4, sqlite 5, ring 4, term-io 4, shm 3, fetch 1) does not
match any grep of `main`: its per-file figures counted `isErr` lines. S5 and
S6 are measured against this list, not the plan's.

Each line is sorted into one of five kinds. The plan had four; **origin** is
added because most sites convert nothing:

- **origin**: makes a fresh error, with no lower failure in scope.
- **pass-through**: returns the narrowed error unchanged (`Err(v.error)`).
- **keeps**: converts, and the new error carries the original's structured
  fields (a code, an errno).
- **flattens**: converts, and folds the original into a message string.
- **drops**: converts, and the original is gone.

| File | Lines | origin | pass-through | keeps | flattens | drops |
| --- | --: | --: | --: | --: | --: | --: |
| `bytes.ts` | 4 | 2 | 2 | | | |
| `cli-args.ts` | 45 | 33 | 12 | | | |
| `crypto/bcrypt-batch.ts` | 6 | 6 | | | | |
| `crypto/bcrypt.ts` | 20 | 13 | 5 | | 1 | 1 |
| `net/fetch.ts` | 1 | | | | 1 | |
| `net/handler.ts` | 9 | 6 | 2 | | 1 | |
| `net/http-server.ts` | 1 | 1 | | | | |
| `net/http1-server.ts` | 3 | 3 | | | | |
| `net/http3-server.ts` | 2 | 2 | | | | |
| `net/prefork.ts` | 4 | 4 | | | | |
| `net/router.ts` | 1 | 1 | | | | |
| `net/serve.ts` | 5 | 1 | 4 | | | |
| `net/static.ts` | 3 | | 3 | | | |
| `net/webtransport.ts` | 2 | 2 | | | | |
| `regex.ts` | 3 | 1 | | | 2 | |
| `sqlite.ts` | 21 | 4 | 5 | 12 | | |
| `sync/ring.ts` | 10 | 10 | | | | |
| `sync/shm.ts` | 6 | 3 | | 3 | | |
| `temporal.ts` | 4 | 3 | | | | 1 |
| `term-io.ts` | 4 | 2 | 1 | | | 1 |
| `term-pixels.ts` | 3 | 2 | | | | 1 |
| `threads.ts` | 2 | 2 | | | | |
| **Total** | **159** | **101** | **34** | **15** | **5** | **4** |

The sites S5 changes:

| Kind | Site | Today |
| --- | --- | --- |
| flattens | `std/net/fetch.ts:3587` | `Err(new FetchError(fault.code, \`${httpErrorName(fault.code)}: ${fault.text}\`))` |
| flattens | `std/crypto/bcrypt.ts:2090` | `` Err(`bcrypt: lane ${k}: ${why}`) `` |
| flattens | `std/net/handler.ts:2727` | `` Err(`HttpHandler: pollCreate failed: ${loop}`) `` |
| flattens | `std/regex.ts:6041`, `6046` | `` Err(`regex: ${p.error} at byte ${p.errorAt}`) ``, `` Err(`regex: ${error}`) `` |
| drops | `std/crypto/bcrypt.ts:374` | `Err("bcrypt: the salt is not bcrypt base64")` after a failed decode |
| drops | `std/temporal.ts:1961` | `Err(temporalDateParseError(text))` after a failed lower parse |
| drops | `std/term-io.ts:928` | `Err("the terminal refused raw mode")` |
| drops | `std/term-pixels.ts:371` | `Err(pixelsSizeProblem("tryFramebuffer", width, height))` |

Calls a reader may make differently, recorded so S5 does not re-litigate them:
`sqlite.ts:252` and `654` were counted pass-through (they could be origin);
`sqlite.ts:428` keeps (it carries the lower code, and builds its message from
the call's own arguments, not from the lower failure's text); `bcrypt.ts:374` and `temporal.ts:1944` drop a lower result whose
error is `null` or carries no detail, so "drops" may fall to 2; the
validators in `cli-args.ts` that build a message from the bad input string
were counted origin, since the input is not a failure.

Of the 159, 35 sit in a branch narrowed to an error arm: 32 of the 34
pass-throughs (the other two return an error held in a variable outside such
a branch) and the 3 guard hits of §4.2.

**Null-fault sites.** Sites where a lower call answers `null` (or a fault
object) for failure and the caller builds an error from it, which S5 must
also give a cause where one exists: `fetch.ts:3587`; `handler.ts:558`, `728`,
`2554`, `2727`; `regex.ts:6041`, `6046`;
`sqlite.ts:252`, `290`, `312`, `428`, `432`, `456`, `479`, `654`, `766`,
`981`, `1017`, `1045`, `1077`, `1152`; `shm.ts:176`, `229`, `253`;
`term-io.ts:928`; `bcrypt.ts:374`; `temporal.ts:1944`.

### 4.2 Where the S6 guard would fire

The guard (§9) fires on a `return Err(x)` inside a branch narrowed to an error
arm when `x` does not keep that error. Counted by a scanner over each tree on
`39662e98`:

| Tree | Hits | Where |
| --- | --: | --- |
| `std/` | 3 | `crypto/bcrypt.ts:2090` (the narrowing `if (parsed.isErr())` is line 2088; `why` is the wrapped text), `sqlite.ts:456` (narrowed by `isErr() && …`, so the scanner's call is ambiguous), `term-pixels.ts:371` |
| `examples/` | 0 | |
| `tests/cases/` | 0 | |
| `src/` | 0 | no live `Err(` call: its 25 lines are in message strings and comments |
| `tests/link/` | 1 | `ffi_opaque_result/main.ts:12`, a ternary inside a negative case |
| `docs/guide/` `nish:ok` blocks | 5 | `language/errors.md:263` (the `ConfigError.BadPort` example), `sqlite.md:191`, `259`, `345`, `451` |
| **Total** | **9** | |

Each hit is cited at its `Err(` line. The guide has 343 `nish:ok` and 111
`nish:err` blocks. The 32 narrowed pass-throughs (`Err(x.error)`) keep the
error and do not fire. S6 sizes to nine fixes. `src/` has no hit today, so
S6's guard can apply to every module, `src/` included, without breaking the
self-host build; S8 is adoption (keeping causes in the compiler's own errors),
not a switch-on. One `src/` string teaches the drop: NL2023's suggestion,
"convert the error first: `if (r.isErr()) { return Err(...); }`"
(`src/checker/result.ts:266`, `src/base/codes.ts:1114`), which S6 rewords to offer
`.context(...)`.

## 5. Preconditions

| | Answer | Evidence | Stage it moves |
| --- | --- | --- | --- |
| P1 | **Holds**, with one open question for S1 | below | S1 |
| P2 | `new Error` must be a checker builtin | `new E0()` on an interface: "Cannot `new` interface `E0`; use an object literal" | S1 |
| P3 | **Option (b)**, the compiler-owned `name` constant | §6 | S2 |
| P4 | Lower through a named helper, read types with `walk.typeAt`, `walk.missType()` when untyped | `src/emit-ts/emit-ts-control.ts:110-142`, `src/emit-ts/emit-ts-edits.ts:429-447` | S1 to S3 |
| P5 | **Yes** | `runtime/runtime.c:835`; §8 | S4 |
| P6 | Bodies in Nish, a std module imported implicitly only when named | `src/checker/checker.ts:367-379` | S1 |
| P7 | **Yes, as a built-in name special case** | static refusal message above | S1 |
| P8 | **Yes**, with a bare-name special case | probe below; NL2292 | S1 |
| P9 | **Yes** | `src/analysis/capability-report.ts:54-61`; `expected.panics` | S1, S4 |
| P10 | **Fails as planned**: `f64 \| null` is refused; wasm32 has no clock | probes below | **S2 changes** |
| P11 | **Fails as planned**: no call-site type arguments | LANGUAGE.md 3478-3486 | **S2/S3 change** |
| P12 | **Fails**: a union of `Error` implementers is NL2523 | probe below | **S1 rule says so** |

**P1, the base.** A user-land analogue — `interface Err0 { name: string;
message: string; cause: Err0 | null }`, `class DbError implements Err0` with an
extra `sqlState`, and a walk over `cause` — runs with `nish run`, prints
`DbError: query failed`, `DbError: timeout`, `2`, `query failed`, and exits 0.
Its IR is `%struct.Err0 = type { i8*, i8*, %struct.Err0* }` and
`%struct.DbError = type { i8*, i8*, %struct.Err0*, i8* }`: an interface field
that is a nullable reference to its own interface lays out, and the prefix is
shared. Under `tsc`, `class DbError implements Error { readonly name: string;
message: string; cause: Error | null; sqlState: string }` is accepted
against lib's `Error`.

What `tsc` refuses is a walk through `Error`: on a value typed `Error`,
`x.cause.message` is TS18047 (possibly null) and then TS2339 on `{}`, since
lib's `cause` is `unknown`. Today no walk through `Error` exists (no `Error` is
declared anywhere, §3), so S5 must write every walk as a builtin
(`errorChain`, `findCause`) or through a class's own typed `cause` field.

`runtime/nish.d.ts` cannot simply narrow lib's `cause`: a
`declare global { interface Error { cause: Error | null } }` under
`lib: ["ES2022"]` fails with TS2687 ("All declarations of 'cause' must have
identical modifiers", `lib.es2022.error.d.ts:24`) and TS2717 ("must be of type
'unknown'"). It works if `tsconfig.json` lists ES2022's parts without
`es2022.error` (`["es2021", "es2022.array", "es2022.object",
"es2022.regexp", "es2022.string", "es2022.intl"]`): then the merge and a walk
over `c.cause` give `tsc` exit 0. **Open question Q1 (S1):** keep the plan's
position (no redeclaration; walks go through builtins), or drop
`es2022.error` and declare a typed `cause`. This note recommends the plan's
position: it changes no compiler option the guide's users copy.

**P2, `new Error`.** `new` on an interface is refused (above), so
`new Error(message[, { cause }])` is a checker-special constructor in S1, as
`Date.now` is a special call. The options literal is typed from the
constructor, and `cause` takes any error type widened to `Error` (a string
or enum error first becomes a `new Error` link). A bare `new Error` object is
the three-field prefix plus nothing; under option (b) its tag is its `name`
constant `"Error"`.

**P4, `--emit-ts`.** Builtin Result methods are lowered through helpers:
`r.expect(m)` with a computed `m` becomes `expectLazy(r, () => m)` through
`walk.helperName` (`lazyArgument` answers null for an identifier or a
literal, which needs no thunk), and
the lowering calls `walk.missType()` because "An untyped body binds no call"
(`src/emit-ts/emit-ts-control.ts:110-142`; other `missType()` calls at lines 82, 134,
255 and `src/emit-ts/emit-ts-edits.ts:602`). `walk.typeAt(node)` answers -1 and misses
when untyped (`src/emit-ts/emit-ts-edits.ts:440-447`). Every new member and builtin
follows the same pattern; under `--emit-ts`, `Failure` is a class in the
emitted `nish/failure` module that extends the native `Error` with the native
`cause` (§S1, "As built").

**P5, a chain print without allocating.** `nish_panic` writes a `nish_str`
directly (`runtime/runtime.c:835`). A chain print writes each link's `name`
(or code) and `message` with `nish_write` at their fixed prefix offsets, the
code is already text (P8), and the visited set for D4 is a 64-slot stack
array. No step allocates, so `panics_oom` keeps passing. On wasm32 each piece
goes to the host as a pointer and length (`runtime/runtime-wasm.c:590`).

**P6, where the bodies live.** In Nish, as a std module (for example
`std/failure.ts`, reached as `nish/failure`) that the checker imports
implicitly in a module that names `Error`, `Failure`, `FailureCode` or one of
the free builtins — the mechanism WP32 already uses for `Map` and `Set`
(`src/checker/checker.ts:367-379`). A program that names none loads nothing and
compiles to the same bytes. The layout, the class tag and the location
argument stay compiler-owned; the serializers (`toLogJson`, `toPublicJson`)
are ordinary Nish. S1 places it.

**P7, the factories.** User classes still refuse `static` (§3). The checker
resolves `Failure.internal`, `Failure.public` and `Failure.from` as members of
the built-in name, the way it resolves `Date.now`. As built, `--emit-ts`
spells each as a function of the emitted `nish/failure` module, whose `Failure`
and `PlainError` extend the platform's `Error` (S1's as-built note, §10);
`runtime/nish.mjs` gains nothing.

**P8, the typed code.** A probe class `Fl<C>` holding `code: C`, instantiated
with two string enums, printed `String(f.code)` as `TIMEOUT` and `BAD`: a
string enum is a string pointer, so `Failure<C>` has one layout for every
string-enum `C`, and a link's code reads as text without knowing `C`. Default
type arguments are refused (NL2292, `src/checker/annotations.ts:418`), so the bare
`Failure` meaning `Failure<FailureCode>` is a special case of the built-in
name in S1, as is the constraint "a string enum or `string`".

**P9, the location.** Positions are known per site at lowering
(`expected.panics` pins module, line and column for every panic site), and
`modulePath` gives a path with no absolute prefix. Today `r.expect("boom")`
prints only `boom` and exits 1; its IR is a `call void @nish_panic` on the
constant `"boom"`, with no location and no error. S1 passes the factory's
`module:line:col` as a constant string argument.

**P10, the time.** `readonly time: f64 | null` is refused (§3). The note's
answer is `readonly time: f64` with `0` meaning "not stamped" (a Unix
millisecond `0` is 1970-01-01T00:00:00Z, which no `withTime` call can read
from the clock), or a separate `readonly timed: boolean`; **S2 picks the
`timed` flag** unless it costs a field it cannot afford, because a sentinel is
a value a caller can mistake for a time. `withTime` reaches `Date.now`, so
only a program that calls it gains `CAP_CLOCK`, and only the
`tests/link/*/expected.caps.json` of programs that call it move (none do
today). **wasm32 has no clock**, so `withTime` is refused there with the same
reason `Date.now` gives. **S2 changes:** the surface sketch's
`time: f64 | null` is replaced, and S2 adds a wasm32 negative.

**P11, `findCause<C>`.** Type arguments are not written at a call site
(LANGUAGE.md 3478-3486): `identity<i32>(7)` is refused with "Type arguments
are not written at a call site in Nish". The plan's row assumed the
checker supports `f<i32>(x)`; it does not. Two routes, recorded as **open
question Q2 (S2/S3):** (a) an exception to that refusal for the one
builtin name `findCause`; or (b) a type-directed
form, `const db: DbError | null = findCause(err)`, where the class comes from
the declared type. This note recommends (b): it needs no exception to the
refusal, and reads as TypeScript under `tsc` if the `.d.ts` declares
`findCause<C>(e: Error): C | null`. Either way the native lowering compares
the class tag (P3), and `--emit-ts` emits `instanceof C`. A
`findCause` whose `C` is `Failure<DbCode>` matches a `Failure` link whose code
is a member of `DbCode` (one tag for every `Failure`; the code is checked
against the enum's member texts).

**P12, union errors.** `type AppErr = NotFound | Denied`, each class
implementing `Error` with `readonly name: string` first, is refused: "`NotFound`
cannot be a union variant: its first field must be its tag…" (NL2523). A
string literal type as the discriminant is refused too (NL2674). So a library
with several failure kinds uses one class that implements `Error` with a kind
enum field after the prefix, and S1's LANGUAGE.md rule says so. A later WP
could let `name` be the tag; this one does not.

## 6. The class tag (P3)

**Chosen: (b).** The compiler owns every implementer's `name` initialiser:
`readonly name: string = "DbError"`. It emits one private string constant per
class (`@.errname.DbError`), and a tag check compares the constant's
*address*, never its text. Today's string constants are
`private unnamed_addr constant` (`src/emit/emit-strings.ts:63`, `119`), which lets
LLVM merge two with equal contents; the tag constants are emitted **without**
`unnamed_addr`, so their addresses are significant. Two classes cannot share
a name (a class name is program-wide, LANGUAGE.md line 3736, NL3028), so the
merge this prevents is a tag with a user string literal of the same text: an
`"Failure"` literal merged into `Failure`'s tag would carry it into any
`name` slot a string can reach.

Why not (a), a hidden header word before field 0:

- **The prefix stays where it is.** `name` is already field 0 of every
  implementer; nothing is prepended, so a class that also implements other
  interfaces keeps every prefix WP25 laid out.
- **No cost elsewhere.** A class that does not implement `Error` is untouched
  byte for byte (P1's `%struct.Other = type { i32 }`).
- **`--emit-ts` survives.** There the check is `instanceof`, and `name` is
  the ordinary JavaScript property.
- Field initialisers like `readonly name: string = "NotFound"` are already
  accepted (the P12 probe reached the union check with them).

### What keeps a tag honest

An address compare is only sound if a tag constant's address can reach a
`name` slot in exactly one way: the initialiser of its own class. Probes on
the seed, with a user-land `interface E0 { name; message; cause }`, found
these other ways, and the design closes each (rows 5 to 9 compile and print
the other class's name; probes run with `readonly name` already in `E0`):

| Route | Today on the seed | Closed by | Stage |
| --- | --- | --- | --- |
| Assigning through the interface: `p.name = f.name` on an `E0`-typed value | Compiles and runs (the interface field is writable; a class widens by bitcast) | `Error` declares `readonly name` (§7). A probe with `readonly name` in the interface refuses `f.name = "z"`: "Cannot assign to readonly field `name` of `E0`" | S1 |
| An object literal typed as the interface: `const e: E0 = { name: f.name, … }` | Compiles and runs, and still does with `readonly name` | An object literal or spread whose type is `Error` or an implementer is refused: an `Error` value comes only from `new Error` or an implementer's constructor | S1 |
| A constructor that sets `name` from a parameter: `this.name = n` | Compiles and runs: `new F(f.name, "b")` copies the tag | In an implementer, `name` has the class's own name as its only initialiser and is assigned nowhere, constructors included | S2 |
| A generic implementer: `class W<T> implements E0` | `W<i32>` and `W<string>` lay out as `{ i8*, i8*, %struct.E0*, i32 }` and `{ …, i8* }`, with one initialiser | A generic class implementing `Error` is refused, with a new code; `Failure<C>` is the one built-in exception, safe because every `C` is a string pointer (P8) | S2 |
| A second interface with a writable `name`: `class F implements E0, Named`, `interface Named { name: string }`, then `const n: Named = f; n.name = g.name` | Compiles and runs: `f.name` prints `G` | Every interface a class implementing `Error` lists must declare `name` `readonly`; a writable `name` is refused at the `implements` clause, with a new code | S2 |
| The same, `Named` with more fields (`{ name; message }`, or a writable copy of all three) | Compiles and runs | The same rule | S2 |
| The same through a generic interface, `implements E0, Named<i32>` | Compiles and runs | The same rule: it checks each instantiation listed | S2 |
| The same through an `Named[]` element (`arr[0].name = g.name`) | Compiles and runs | The same rule | S2 |
| The same through a function parameter (`function set(n: Named, s: string) { n.name = s }`, `set(f, g.name)`) | Compiles and runs | The same rule | S2 |

Why the second-interface rule covers every alias of the slot: an `F` converts
to an interface only if `F` lists it in `implements` (LANGUAGE.md lines 6897-6899),
each listed interface's fields are `F`'s first fields in order (line 6885),
and Nish has no `extends` for classes or interfaces (lines 3405, 6769). So
every interface that can view an implementer has `name` as its field 0, every
write to that slot from outside the class goes through one such interface,
and the rule refuses every one whose `name` is writable. An interface naming
only `message` or `cause` cannot be listed at all (the probe is refused:
"field 1 is `message: string` in `Msg` but `name: string` in `F`"). `message`
and `cause` stay writable through any interface; neither is a tag.

Copying a `name` into an ordinary `string` variable stays legal: the tag only
matters in a `name` slot. The rows cover the writes into one: the class's own
initialiser and constructor (S2), and writes through an interface view, whether
`Error` (S1), another listed interface (S2) or an object literal built as one
(S1). A probe that finds a new way in reopens this table. The lib
`Error` that `tsc` reads keeps a writable `name`, so `tsc` accepts an
assignment Nish refuses, as it accepts other code Nish refuses; under
`--emit-ts` the check is `instanceof` and an assigned `name` is harmless.

Refusing generic implementers rather than giving each instantiation its own
constant keeps `findCause` simple: a query names one class, and a generic one
would need its instantiation spelled at the call, which P11 rules out. Every
`Failure<C>` shares the tag `"Failure"`; its code is checked separately.

## 7. The surface

Built in, reached with no import (P6):

```ts
interface Error {                    // TypeScript's own, as Nish sees it (P1)
  readonly name: string;             // readonly: closes a forged tag (§6)
  message: string;
  cause: Error | null;
}
// new Error(message) and new Error(message, { cause }) are built in (P2).

enum FailureCode { Internal = "INTERNAL" }

class FailureField { readonly key: string; readonly value: string; }

class Failure<C> implements Error {  // C: a string enum, or string (P8)
  readonly name: string;             // "Failure", the class tag (§6)
  readonly message: string;
  readonly cause: Error | null;      // the Error prefix ends here
  readonly code: C;
  readonly public: boolean;
  readonly location: string;         // "src/users.ts:42:15" (P9)
  readonly context: readonly FailureField[];
  readonly timed: boolean;           // P10: no f64 | null
  readonly time: f64;                // unix ms, meaningful only when timed

  // Failure.internal(code, message), Failure.public(code, message),
  // Failure.from(e, code, message)  (P7)
  withContext(key: string, value: string): Failure<C>;
  withTime(): Failure<C>;            // CAP_CLOCK; refused on wasm32 (P10)
  wrap<D>(code: D, message: string): Failure<D>;
  wrapPublic<D>(code: D, message: string): Failure<D>;
  hasCode(code: string): boolean;
  toLogJson(): string;
  toPublic(): PublicFailure;
  toPublicJson(): string;
}

// Free builtins over any error type E.
// findCause's form is Q2: the class from the declared type, or findCause<C>(e).
findCause(e: E): C | null;
errorChain(e: E): string[];
errorText(e: E): string;
```

A library error:

```ts
class DbError implements Error {
  readonly name: string = "DbError";
  message: string;
  cause: Error | null;
  sqlState: string;                  // its own fields follow the prefix
}
```

### The mapping from the TypeScript sketch

The request was sketched as a TypeScript class that extends `Error`. Each row
was checked against `main` (§3, §5):

| Sketch | In Nish | Why |
| --- | --- | --- |
| A generic class `<TCode extends string>` that extends `Error` | `class Failure<C> implements Error`, built in. `C` is a string enum. Bare `Failure` is `Failure<FailureCode>` | `extends` is refused (WP25); `implements` gives the same prefix (D14). No string literal types (NL2674), so a string enum is the closed set. No default type arguments (NL2292), so the bare name is a special case (P8) |
| Extends `Error`, for tooling | Under `--emit-ts`, the emitted `nish/failure` module's `Failure` extends the native `Error` | Native tooling is `toLogJson` and `expect`'s chain |
| Readonly fields; builders return a new instance | Every field `readonly`; `new Failure(...)` refused in favour of the factories | A chain of `Failure` links cannot loop (D4) |
| `name` | `readonly name: string`, `"Failure"` | Field 0 of the prefix, and the class tag (§6) |
| `code: TCode` | `readonly code: C` | — |
| `message: string` | `readonly message: string` | — |
| `cause: unknown` | `readonly cause: Error \| null` | No `unknown`; the tag recovers the class |
| `context: Record<string, unknown>` | `readonly context: readonly FailureField[]`, in insertion order | No `unknown`; a repeated key is kept (D10) |
| `visibility: 'public' \| 'internal'` | `readonly public: boolean`, `false` unless made public | Internal is the fail-closed default (D11) |
| `timestamp`, at creation | Opt-in `withTime()`; `timed` plus `time` | `CAP_CLOCK` (D9); no `f64 \| null` (P10) |
| `location`, parsed from `stack` | `readonly location: string`, the call site as a constant | The compiler knows the site (P9) |
| `captureStackTrace`, `setPrototypeOf` | Not needed | No prototype chain; the location is exact |
| static `internal` / `public` | `Failure.internal(code, message)`, `Failure.public(code, message)` | Built-in members; user classes keep no `static` (P7) |
| static `fromUnknown(e, code, message)` | `Failure.from(e, code, message)` | Error types are known statically |
| `withContext(data)` | `e.withContext(key, value)`, chainable | No maps of `unknown` |
| `wrap(code, message, visibility?)` | `e.wrap(code, message)`, `e.wrapPublic(code, message)` | A bare boolean is unreadable at the call |
| `hasCode(code)` | `e.hasCode(code: string)` over the head and every `Failure` link | The tag finds `Failure` links |
| `findCause(ctor)` | `findCause`, form per Q2 | No class values; no call-site type arguments (P11) |
| `toLogObject()` | `e.toLogJson(): string` | Strings only; D4's walk limit |
| `toClientResponse()` | `e.toPublic()`, `e.toPublicJson()`; an internal head gives `INTERNAL` / `An unexpected error occurred` | D11 |

## 8. Rendering the chain and `expect`

One walk serves `errorChain`, `errorText`, `hasCode`, `findCause`,
`toLogJson` and `expect`. It reads only the prefix and the tag, stops at a
link it has already visited or after 64 links, and then prints
`(cause chain truncated)` (D4). A `Failure` link renders as
`CODE: message (location)`, any other link as `name: message`:

```
checkout: CHECKOUT_FAILED: Unable to verify customer account (src/checkout.ts:14:29)
caused by: USER_NOT_FOUND: User does not exist (src/users.ts:9:16)
```

`expect`'s error arm writes its own message, `: `, then the head, then each
cause on its own `caused by:` line, each piece a `nish_write` with no
allocation (P5), then exits 1. A string or enum error renders as its text. A
default build still refuses `expect` as a may-panic site; only the text of an
allowed panic changes (D3).

## 9. The guard

S6 adds a check beside `narrowResultTest` (`src/checker/result.ts:367`): inside a
branch narrowed to `r`'s error arm, `return Err(x)` is a compile error unless
`x` keeps `r.error` — it is `r.error` itself, or a value whose `cause` is
`r.error` (`.context`, `.wrap`, `Failure.from`, `new Error(m, { cause })`, a
class constructor given `r.error` as its cause). Interpolating `r.error` into a
string does not count. The fix the diagnostic offers is `.context(...)`.
There is no opt-out (D2). §4.2 counts nine hits in the repository today.

## 10. Stages, and what S0 changes in them

- **S1 — the Error base, the error-type rule and the Failure core.** Built as
  planned, with these answers: `new Error` is a checker-special constructor
  (P2); `Failure.internal` and friends are a built-in name special case (P7);
  the bare `Failure` and the string-enum constraint are special cases, not
  general default type arguments (P8); the bodies live in an implicitly
  imported std module (P6); the LANGUAGE.md rule states that a union of
  `Error` implementers is refused and a kind enum field is the route (P12).
  Q1 (P1) is S1's to settle. **Added by the tag (§6):** `Error`'s `name` is
  `readonly`, and an object literal or spread typed as `Error` or an
  implementer is refused, each with a negative.
  **As built:** the bodies are `std/failure.ts`, an `@internal` module copied
  into each module that names `Error` or `Failure` (as `std/math.ts` is), so it
  writes no `.ll` of its own. `r.context` lowers through templates there, one
  per error kind (an error type, a string, an enum) and one set for a
  `Result<void, E>`, not through `src/emit/emit-result.ts`. Under `--emit-ts`,
  `new Error` is the platform's, an `r.context` inside a generic is written
  inline over `failureWrap` (`contextCall`, one copy right for every
  instance), and every other call is the template it became, imported from the
  emitted `nish/failure` module, so `runtime/nish.mjs` gains nothing. That module's `Failure` and the `PlainError` a `new Error` builds
  extend the platform's `Error` with the native `cause`
  (`failureClassRow`, checked by "emit-ts: nish/failure's Error and Failure
  extend the platform's Error with its native cause"), and `Failure`'s `C`
  defaults to `FailureCode` there, so a bare `Failure` an uninstantiated
  generic's signature keeps is `Failure<FailureCode>`. A `Failure`'s `location`
  is the compiled program's site path (`checker.ctx.sitePath`), the one a
  runtime panic message names (`--emit-panics` names modules from the working
  directory instead): a `std/` module by its name, any other by its path
  relative to `siteRoot`, the directory of the `package.json` nearest above the entry,
  or the entry's own directory where there is none, so a dependency that lives
  outside that root reads `../dep/src/x.ts:4:9`. That is decided, not
  missed: one root for every module keeps the machine's own directories out of
  a location and keeps the dependency's directory in it, where a path relative
  to the dependency's own root would read `src/x.ts` and drop which package it
  is. A
  union of implementers is refused with NL2523 (`tests/link/error_union`).
- **S2 — the class tag and enrichment.** Uses option (b) (§6), with tag
  constants emitted without `unnamed_addr`. **Added:** an implementer's
  `name` is assigned nowhere but its own initialiser; a generic implementer
  of `Error` other than `Failure<C>` is refused with a new code; and every
  other interface an implementer lists must declare `name` `readonly`
  (refused at the `implements` clause with a new code; negatives for a plain,
  a wider and a generic interface). **Changed:**
  `time` is not `f64 | null`; it is `timed: boolean` plus `time: f64` (P10).
  **Changed:** `withTime` is refused on wasm32, with a negative (P10).
  `findCause`'s spelling waits on Q2 (P11).
  **As built:** S2 decided Q2 and shipped `findCause` with the queries:
  `const c: C | null = findCause(e)`, the class taken from the declared type
  (NL2846 refuses a bare call or a non-error class), alongside
  `withContext`, `withTime` and `hasCode`. Each query is a method or call the
  checker rewrites to a body in `std/failure.ts`, which rests on four private
  seams (`failureCodeText`, `failureCodeType`, `failureLink`, `failureCast`)
  that the emitter lowers in place (`src/emit/failure-seams.ts`): a tag load and a
  pointer compare, and for a `Failure<X>` target a compare of `codeType`, an
  `@.errcode.<X>` constant, so a `Failure<A>` never answers for a
  `Failure<B>`. `withTime` needs the `clock` capability. Under `--emit-ts`
  the walk compares `name` texts (S3 keeps `instanceof` for its builtins);
  there two classes named alike match, and any `Failure` answers a
  `Failure<X>` target. Each query takes exactly its own arguments (NL2847).
- **S3 — the free builtins and serializers.** `findCause`'s form per Q2; under
  `--emit-ts` the lowering is `instanceof`.
  **As built:** `errorChain`, `errorText`, `toLogJson`, `toPublic` and
  `toPublicJson` are not builtins in `src/checker/builtins.ts`, as the plan had them,
  but calls the checker rewrites to bodies in `std/failure.ts`
  (`failureErrorChain` and the rest), as S2's queries are, with a `Text` and
  an `Enum` twin for a `string` or string-enum error; a generic instance
  retargets its call per `E`. So the walk is S2's, through `failureLink`, and
  `--emit-ts` runs the same bodies rather than `instanceof`. A string-enum
  error renders as its text, as §8 says, not its member name. To let
  `failureLink` read every field through a `Failure<string>` view, `Failure`'s
  fields were reordered (`code` last, after the two flags), which keeps an
  enum `Failure` at 72 bytes. `toLogJson` and `toPublicJson` quote through a
  local `jsonQuote` that `tests/link/failure_render_json_quote` holds equal to
  `nish/json`'s `jsonStringifyString` for every byte below 128, rather than
  importing `std/json`. A rendered line escapes C0 and DEL as `\xHH`. The
  record is [`docs/security/error-render.md`](security/error-render.md).
- **S4 — `expect` prints the chain.** Built as planned on P5's no-allocation
  design.
  **As built:** `expect`'s error arm calls one new runtime function,
  `nish_panic_chain(message, text, head, failureTag)` (`runtime/runtime.c`),
  instead of the `nish_write` and `nish_exit(1)` tail it shared with `panic`.
  It claims the first panic as `nish_panic` does, writes `message`, then for
  a `string` or string-enum error `: ` and its text, or for an error object
  walks the chain: `: ` before the head, `\ncaused by: ` before each cause.
  A link whose `name` field holds the address of `@.errname.std.Failure`
  (the tag S2 compares) prints as `codeText: message (location)`, any other
  as `name: message`, reading the fields by index (`name` 0, `message` 1,
  `cause` 2, and for a `Failure` `codeText` 3 and `location` 5), so the walk
  needs no call back into `std/failure.ts` and `std/failure.ts` is unchanged.
  Bytes below 32 and 127 print as `\xHH`, S3's escape. A link already seen
  (64 pointers on the C stack) or a 65th link ends the walk with
  `\n(cause chain truncated)`, as `errorText` ends it. Exit status 1, the
  first-panic claim and `NISH_FUZZ_ABORT` are `nish_panic`'s; `panic` itself
  is unchanged. `src/analysis/attributes.ts` counts the new callee as an `expect`
  tail's (`expectTailCallees`), so `--deny-panics`, the effect sets and the
  site report read it as before, and the wasm host's link step tags its
  call with the site as it tags `nish_panic`. The two functions add 493
  bytes to the core runtime's `.text` at `-Oz` (2,094 → 2,587), raised in
  `tests/runtime-budgets.js` with `docs/wp7-runtime.md`'s row;
  `tests/cases/res_expect_chain` pins stderr and exit status per arm, and
  `docs/security/error-render.md` records the panic (ERRR-3 to ERRR-6).
  **Deviations.** Under `--target wasm32` with a host, the plan's "each
  piece a `nish_write`" does not hold: `nish_host_panic` throws on its first
  call, so `runtime/runtime-wasm.c` gathers the pieces into one static
  4096-byte buffer, cut at its end, and sends one `NISH_PANIC_MESSAGE`; its
  printing still allocates nothing (a computed message is built before
  the call, ERRR-5). A wasm32 build without a host traps, as its
  `nish_panic` does. `--emit-ts` is unchanged: `Result.expect` in
  `runtime/core/result.mjs` still calls `panic(message)` and prints the
  message alone, outside this stage's files; a follow-up can render the
  chain there with S3's `errorText`. The IR oracle in
  `tests/panics-oracle.js` does not read `nish_panic_chain` as a panic path;
  `expect` is never proven, so no function it reaches is one the oracle
  holds clean.
- **S5 — std keeps every cause.** Measured against §4.1's 159 lines, not the
  plan's 54. The sites move: fetch 3288 → `3587`, bcrypt 2005 → `2090`, regex
  4968 → `6041` (and `6046`). Add `handler.ts:2727` (flattens) and the four
  drops to its list; `sqlite.ts:428` keeps its code and needs no change.
  Every walk is a builtin or a class's own `cause` field (P1).
  **As built (#2726):** `FetchError` keeps its client fault
  (`HttpClientFault`, now exported) as its `cause`, and `SqliteError`,
  `PgError`, `ShmError` and `HttpClientFault` implement `Error`; bcrypt builds
  each parse message once and returns its `Err` whole, `term-pixels` reuses
  the resize's `Err`, and `term-io`'s raw-mode refusal carries the errno.
  **Departure (owner's decision on #2827).** Three sites §4.1 lists as S5's
  stayed strings:
  - `std/net/handler.ts:2727`,
    `` Err(`HttpHandler: pollCreate failed: ${loop}`) ``, because its message
    is the whole failure (#2726): `pollCreate` answers a negative number, not
    an error, so there is no failure under it to keep as a cause.
  - `std/regex.ts:6041` and `6046`, the compile errors
    `` `regex: ${p.error} at byte ${p.errorAt}` `` and
    `` `regex: ${error}` ``, for the same reason: the parser's message and
    byte offset are the whole failure. The owner decided on #2826 that they
    move to a `RegexError` that implements `Error` and carries the message
    and the byte offset as fields, with its callers and the regex security
    record. That is a follow-up outside this WP's stages (#2826).

  `std/temporal.ts`'s sites have no failure under them, and bcrypt's
  salt refusal (`bcrypt.ts:375`, §4.1's `374`) follows a decoder that answers
  `null` with no detail, so those stay strings too, as §4.1 allowed.
- **S6 — the guard.** Nine hits (§4.2), five of them guide snippets. `src/`
  has none, so the guard covers `src/` from the start. **Added:** reword
  NL2023's suggestion (`src/checker/result.ts:266`, `src/base/codes.ts:1114`), which
  teaches the drop, to offer `.context(...)`.
  **As built:** NL2851, in `checkKeptCause` (`src/checker/result.ts`), called on every
  `return` value and concise arrow body. It fires only where the narrowed
  error arm carries a chain (`carriesChain`, `src/features/failure.ts`): an error type
  by `errorKind`, or a class whose `implements` reaches `std/failure.ts`'s
  `Error`, even in a module whose text never names `Error` and so is given no
  import of it, as a `sqlite.md` snippet reading a `SqliteError` off
  `prepare` is (`tests/link/reject_cause_dropped_unnamed_error`). A
  `Result<T, i32>` or a numeric enum carries a code, so `docs/guide/standard-library.md`'s errno
  pass-through is not a hit. `std/failure.ts`, which builds the chains, is not
  held to it. A ternary's arms are judged under what its test proves. The
  `--json` fix rewrites `Err(Failure.internal(code, message))` to
  `r.context(code, message)` where that answers the function's type and no
  inner local shadows `r` (`reject_cause_dropped_shadowed`). Kept is the
  plan's five forms and no more: a helper given `r.error` is refused whatever
  its body does (`reject_cause_dropped_helper`), and a class constructor keeps
  the cause only through its one top-level `this.cause = param`
  (`reject_cause_dropped_constructor`). `new Error(r.error)` takes a string
  error only, since an enum is no message; an enum error is kept as
  `new Error(m, { cause: r.error })`. Converting
  the error to a code (`Err(ConfigError.BadPort)` in a function answering the
  enum) is a drop by design, and the rule reads only the returned expression,
  so an error held in a local first is refused. Two returns it does not read:
  a concise arrow with no written return type, and an `Err` held in a local
  (`const out = Err(...); return out`). Of §4.2's
  hits, `ffi_opaque_result` and the `ConfigError.BadPort` example are fixed;
  with S5 in, `SqliteError` implements `Error`, so the guard fires on six
  `sqlite.md` snippets (§4.2's four and two added since), each of which now
  answers a `SqliteError`, handing on `prepare`'s or `openCursor`'s own and
  turning a bare code into one with `error(code)`; S5 removed the three
  `std/` hits, so no `std/` code is exempt but `std/failure.ts`. Two issues rode along: `r.context` on an
  Ok now hands `r` through retyped (`handsOkThrough` in `src/features/failure.ts`,
  `retypeOkResult` in `src/emit/emit-result.ts`) instead of allocating a fresh Ok
  when `r` is a boxed `Result`; a packed one (an enum error) still builds the
  boxed Ok its new error type needs, though `r` itself now stays a frame
  object (#2702; `std-failure` falls 5.67%, 286,132,213 instructions in
  `bench/instructions.json` on `main` at 479d97212 to 269,909,922). The checker's rewrite of
  `r.context(...)` moves `r` into a call's arguments, so it now asks for the
  parent links to be taken again after checking; with the stale link escape
  analysis read `r` as a field read, kept it on the stack, and the retyped
  Ok answered a pointer into a dead frame
  (`tests/link/context_ok_handed_through`), and ERRR-5's `expect` with the heap
  spent has its Linux test (#2741, `docs/security/error-render.md`).
- **S7 — the guide.** Built as planned:
  [the errors page](guide/language/errors.md) teaches a class that
  implements `Error` for a library and `Failure` for an application, the
  chain, logging and the client form, and the guard, and its
  `ConfigError.BadPort` example keeps its cause; [`AI.md`](AI.md) carries the
  same idiom.
- **S8 — the compiler.** Closed as met once 0.59.0, which ships S1 to S6,
  became the seed (owner's decision on #2576). The 0.59.0 seed refuses a
  dropped cause with NL2851, and the guard exempts only `std/failure.ts`
  (`checkKeptCause`, `src/checker/result.ts`). The seed builds `src/`, so `src/`
  compiles under the guard with zero hits, and S8 has nothing to turn on.
  Its inventory is empty: `src/` builds no `Err(...)`, and none of its
  three `Result` locals converts one error into another. Two
  (`src/break/break-director.ts` and `src/break/break.ts`, both `fb.tryResize`) return on
  `Err`. The third (`runTerminal` in `src/break/break.ts`) prints a fixed sentence.
  The compiler's other failures are null faults or diagnostics, not `Result`
  errors, so no site has a cause to keep.

## 11. Decisions

- **D1.** The field is named `cause`, matching ES2022 and `--emit-ts`.
- **D2.** The guard is an error, with no opt-out.
- **D3.** Changing `expect`'s stderr is not treated as a breaking change.
- **D4.** `Failure`'s fields are `readonly`, so a chain of `Failure` links
  cannot loop. A user class's `cause` may be mutable, so every walk stops at a
  visited link or after 64, printing `(cause chain truncated)`.
- **D5.** Do not wait for WP60: the prefix and the tag cover every walk.
- **D6.** `src/` adopts causes once the rolling freeze allows (S8).
- **D7.** `Error`, `Failure` and `r.context` are built in, so keeping the
  cause is the easy path.
- **D8.** The code is generic over a string enum; the bare name means
  `Failure<FailureCode>`.
- **D9.** The timestamp is opt-in: only a program that calls `withTime` holds
  `CAP_CLOCK`, and `toLogJson` writes `time` only when set.
- **D10.** Context values are strings, one pair per call, kept in order; a
  repeated key is kept. Context never reaches `toPublic`.
- **D11.** `toPublic` fails closed: only a head made by `Failure.public` or
  `wrapPublic` shows its code and message.
- **D12.** std's error classes keep their typed classes and implement
  `Error`, gaining `name`, `message` and `cause` as their first fields.
- **D13.** The concrete type is named `Failure` (Swift, Scala); `Report`,
  `Problem`, `NishError` and `BaseError` were weighed and rejected.
- **D14.** The base is TypeScript's own `Error`, reached by `implements`, not
  `extends`; inheritance is revisited only after WP60, in its own WP.

## 12. Open questions

- **Q1 (S1), decided.** lib's `Error` stays unredeclared: `runtime/nish.d.ts`
  declares `Failure`, `FailureCode` and `FailureField` and leaves `Error` to
  `lib: ["ES2022"]`, whose `cause?: unknown` accepts an implementer's own
  `cause: Error | null`. Every walk is a builtin or a class's own `cause`
  field (P1). `nish` takes `e.wrap` and `e.wrapPublic` on any error, where
  `tsc` knows them only on a `Failure`, because lib's `Error` cannot gain a
  method; `Failure.from(e, code, message)` is the spelling both accept.
- **Q2 (S2, S3), decided.** `findCause`'s spelling is the class from the
  declared type, `const c: C | null = findCause(e)` (S2, "As built").
