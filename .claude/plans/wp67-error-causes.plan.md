---
name: WP67 — Failure, the built-in error type, and every error keeps its cause chain
overview: Nish errors are Result values, and today a conversion drops the original, std flattens causes into text, and expect prints only its own message. WP67 adds Failure, one built-in error type every program can use — a typed code, a message, a public or internal visibility, the call site's location, key-value context and a read-only cause chain — with wrap, r.context, chain queries, a log serializer and a masked client form; expect prints every link; and a conversion that drops the failure it converts is a compile error.
stages:
  - id: s0-proposal
    title: S0 — the WP67 proposal (docs only)
    goal: docs/wp67-error-causes.md and docs/roadmap/wp67-error-causes.md exist, every claim checked against main, the std and guard-hit inventories recorded, preconditions P1 to P11 answered, decisions D1 to D12 recorded.
    verification: npm run lint && node docs/check-links.mjs
    todos:
      - id: inventory-sites
        content: Inventory all 54 std Err( lines (8 files) plus the null-fault sites, each as pass-through, conversion that keeps, flattens or drops — see S0 — the proposal
        status: pending
      - id: inventory-guard-hits
        content: Count where the S6 guard would fire in std/, examples/, tests/cases, tests/link and the docs/guide snippets — see S0 — the proposal
        status: pending
      - id: check-preconditions
        content: Answer preconditions P1 to P11 and name the stage that lifts any that fail — see S0 — the proposal
        status: pending
      - id: design-note
        content: Write docs/wp67-error-causes.md with the error-type rule, the Failure surface, the TypeScript-sketch mapping table, the chain rendering, the expect format, the guard, std adoption, the compiler stage and D1 to D12 — see S0 — the proposal
        status: pending
      - id: roadmap-page
        content: Write docs/roadmap/wp67-error-causes.md (stages S1 to S8 unticked) plus its docs/roadmap/index.md rows, scalar.config.json route and docs/MASTER_PLAN.md and docs/README.md rows — see S0 — the proposal
        status: pending
  - id: s1-failure-core
    title: S1 — the error-type rule and the Failure core
    goal: The error-type rule is enforced with two new codes; Failure with code, message, visibility, location and a read-only cause exists; Failure.internal, Failure.public, Failure.from, wrap, wrapPublic and r.context build one and keep the original as the cause.
    verification: node tests/run.js failure_ && node tests/run.js res_context && node tests/run.js link && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint, each summary read for a nonzero case count
    todos:
      - id: lang-rule
        content: Add the error-type and cause-field rule and the Failure core surface to docs/LANGUAGE.md under Result and error handling — see S1 — the rule and the Failure core
        status: pending
      - id: rule-codes
        content: Add the two new codes to src/codes.ts (cause field of a non-error type, a Failure conversion or chain builtin on a non-error type), each with a tests/link negative and expected.err — see S1 — the rule and the Failure core
        status: pending
      - id: failure-type
        content: Declare Failure, FailureCode and FailureField in runtime/nish.d.ts with a doc comment per member and place them where P6 decides, with any layout in src/runtime.ts and its runtime/nish.h twin — see S1 — the rule and the Failure core
        status: pending
      - id: failure-readonly
        content: Refuse every assignment to a Failure field in the checker, as a Result is refused, and refuse new Failure(...) in favour of the factories — see S1 — the rule and the Failure core
        status: pending
      - id: failure-location
        content: Record the call site of each factory, wrap and context call as a constant module-relative file colon line colon column string — see S1 — the rule and the Failure core
        status: pending
      - id: failure-factories
        content: Add Failure.internal, Failure.public and Failure.from(e, code, message) as members of the built-in Failure, converting any error type link by link — see S1 — the rule and the Failure core
        status: pending
      - id: failure-wrap
        content: Add e.wrap(code, message) and e.wrapPublic(code, message), each a new Failure whose cause is e with its code erased to text — see S1 — the rule and the Failure core
        status: pending
      - id: context-method
        content: Add r.context(message) and r.context(code, message) to the Result surface beside expect in src/result.ts and src/emit-result.ts, allocating only on the error arm — see S1 — the rule and the Failure core
        status: pending
      - id: s1-emit-ts
        content: Give Failure and r.context an --emit-ts lowering through walk.typeAt, with runtime/nish.mjs defining Failure as a subclass of Error whose cause is the native one — see S1 — the rule and the Failure core
        status: pending
      - id: s1-cases
        content: Add tests/cases/failure_core_* and res_context_* with .ll goldens, llvm-as and .out, and register them with node tests/differential/goldens.js --update — see Tests
        status: pending
      - id: s1-docs
        content: Add the IR cookbook entries and a docs/guide section, and regenerate docs/reference with node scripts/gen-reference.mjs — see S1 — the rule and the Failure core
        status: pending
  - id: s2-context-queries
    title: S2 — context, timestamp and chain queries
    goal: A Failure carries key-value context added with withContext, an opt-in creation time stamped by withTime (D9), and answers hasCode and findCode across its whole chain.
    verification: node tests/run.js failure_context && node tests/run.js failure_query && node tests/run.js link && node tests/run.js wasi && node tests/run.js performance && npm run check
    todos:
      - id: with-context
        content: Add e.withContext(key, value), returning a new Failure whose context is the old pairs plus the new one in order, a repeated key kept beside the first — see S2 — context, timestamp and queries
        status: pending
      - id: failure-time
        content: Add e.withTime(), returning a new Failure stamped with Date.now(), so only a program that calls it holds CAP_CLOCK, recorded in src/capabilities.ts and the tests/link caps goldens — see S2 — context, timestamp and queries
        status: pending
      - id: has-find-code
        content: Add e.hasCode(code) and e.findCode(code), walking the head and every cause link by code text, stopping after 64 links — see S2 — context, timestamp and queries
        status: pending
      - id: s2-cases
        content: Add tests/cases/failure_context_* and failure_query_* with goldens, plus the emit-ts lowering of each method — see Tests
        status: pending
  - id: s3-render
    title: S3 — rendering a failure for people, logs and clients
    goal: errorChain and errorText render any error type's chain, e.toLogJson writes the whole failure as one JSON object, and e.toPublic hands a client only what visibility allows.
    verification: node tests/run.js err_chain && node tests/run.js failure_render && node tests/run.js link && node scripts/security-scope.mjs && npm run check && npm run lint
    todos:
      - id: builtin-check
        content: Declare errorChain and errorText in runtime/nish.d.ts, check them in src/builtins.ts, list them in src/capabilities.ts and lower them per E in src/emit-builtins.ts — see S3 — rendering
        status: pending
      - id: log-json
        content: Add e.toLogJson() writing code, message, visibility, location, time when stamped, context and the cause array as one JSON object, every string JSON-escaped — see S3 — rendering
        status: pending
      - id: to-public
        content: Add e.toPublic() and e.toPublicJson(), giving the code and message of a public head and INTERNAL with a fixed message otherwise, never context, location or a cause — see S3 — rendering
        status: pending
      - id: chain-cap
        content: Stop every walk after 64 links and end it with a truncation line (D4) — see S3 — rendering
        status: pending
      - id: chain-escape
        content: Escape C0 controls and DEL in each errorText link and add the docs/security record and its docs/security/README.md row, citing the check that fails without each bound — see S3 — rendering
        status: pending
      - id: s3-cases
        content: Add tests/cases/err_chain_* and failure_render_* with goldens and llvm-as, plus the emit-ts lowering of each — see Tests
        status: pending
  - id: s4-expect
    title: S4 — expect prints the error and every cause
    goal: r.expect(msg) on an Err prints msg, the error and one caused-by line per link on stderr without allocating, with exit status 1 unchanged.
    verification: node tests/run.js res_expect_chain && node tests/run.js panics && node tests/run.js c-symbols && node tests/run.js wasi && node tests/nish-cmp.js
    todos:
      - id: expect-runtime
        content: Add a panic that writes its message in pieces (claim, one write per link, exit) to runtime/runtime.c and runtime/runtime-wasm.c, reserved in src/c-symbols.ts — see S4 — expect prints every cause
        status: pending
      - id: expect-lowering
        content: Lower expect's error arm in src/emit-result.ts through that panic, one piece per link — see S4 — expect prints every cause
        status: pending
      - id: expect-case
        content: Add tests/cases/res_expect_chain with a stderr and exit-status check, and keep panics_expect and panics_oom passing — see S4 — expect prints every cause
        status: pending
      - id: expect-goldens
        content: Regenerate the .ll and --emit-panics goldens that move and add DECLARED entries in tests/nish-cmp.js — see S4 — expect prints every cause
        status: pending
  - id: s5-std
    title: S5 — std keeps every cause
    goal: Every std conversion site in the S0 inventory keeps the original, as D12 settles it, instead of folding it into text.
    verification: node tests/run.js std && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/nish-cmp.js
    todos:
      - id: std-fetch
        content: Export HttpClientFault with doc comments and keep it as the cause at std/net/fetch.ts:3288, deciding the text field and FetchSyncClient.errorText — see S5 — std keeps every cause
        status: pending
      - id: std-string-errors
        content: Replace the flattened strings at std/crypto/bcrypt.ts:2005 and std/regex.ts:4968 with errors that carry the original — see S5 — std keeps every cause
        status: pending
      - id: std-other-classes
        content: Give SqliteError and ShmError a cause only where S0 found an underlying failure, and leave PgError alone unless S0 found a site — see S5 — std keeps every cause
        status: pending
      - id: std-records
        content: Update the docs/security records whose scope names fetch, bcrypt, regex, sqlite and shm, and their README rows — see S5 — std keeps every cause
        status: pending
      - id: std-regen
        content: Regenerate docs/reference and the checked goldens, add DECLARED entries for moved IR, and add one case per module that shows the chain reaching the original — see S5 — std keeps every cause
        status: pending
  - id: s6-guard
    title: S6 — the guard against a dropped cause
    goal: A return Err(x) in a branch narrowed to an error arm is a compile error unless x keeps the original, and the whole repo builds clean under it.
    verification: node tests/run.js link && node scripts/gen-diagnostic-codes.mjs --check && node tests/run.js std && node tests/run.js guide, plus each examples/ program S0 counted rebuilt with build/nish
    todos:
      - id: guard-check
        content: Add the dropped-cause check beside narrowResultTest in src/result.ts with the next free code in src/codes.ts and a fix that rewrites to .context — see S6 — the guard
        status: pending
      - id: guard-negative
        content: Add tests/link negatives with expected.err for each narrowing spelling and for an interpolated r.error, plus positives for each kept form — see S6 — the guard
        status: pending
      - id: guard-repo-clean
        content: Fix every hit S0 counted in examples/, tests/cases, tests/link and the guide snippets in the same PR — see S6 — the guard
        status: pending
  - id: s7-guide
    title: S7 — the user guide and the agents' idiom
    goal: docs/guide/language/errors.md teaches Failure for applications, typed causes for libraries, the chain, logging and the client form, and the guard, and its ConfigError.BadPort example keeps its cause.
    verification: node tests/run.js guide && node docs/check-links.mjs && npm run lint
    todos:
      - id: guide-page
        content: Rewrite Passing a failure up in docs/guide/language/errors.md, add a Failure section and the docs/AI.md idiom — see S7 — the guide
        status: pending
      - id: roadmap-tick
        content: Tick each stage on docs/roadmap/wp67-error-causes.md in the PR that lands it — see S7 — the guide
        status: pending
  - id: s8-self
    title: S8 — the compiler keeps its own causes
    goal: Once a release ships S1 to S6, src/ is built under the guard with zero hits and each of its error conversions keeps its cause.
    verification: bash scripts/fetch-seed.sh --force && node tests/run.js wasi && node tests/run.js performance && node tests/self/goldens.js --update && npm run check
    todos:
      - id: self-wait-release
        content: Start only after the release carrying S1 to S6 is the seed in build/seed — see S8 — the compiler
        status: pending
      - id: self-inventory
        content: List every src/ site that converts one Result error into another — see S8 — the compiler
        status: pending
      - id: self-adopt
        content: Keep the cause at every listed site (context, wrap or a cause field), then turn the guard on for src/ — see S8 — the compiler
        status: pending
---

# WP67 — Failure, the built-in error type, and every error keeps its cause chain

## Context

Nish has no `Error`, no `throw` and no `try` ([`docs/LANGUAGE.md`](../../docs/LANGUAGE.md), "Result and error handling"). A failure is the `E` of a `Result<T, E>`: a `string`, an enum or a class. The language also has:
- no inheritance (`reject_cls_extends`);
- no `unknown`;
- no string literal types (NL1053; a string enum is the closed set);
- no `static` members (LANGUAGE.md, Classes);
- no `readonly` class fields;
- no dynamic dispatch yet (WP60, issue 1872, open).

Reading the clock is a capability (`CAP_CLOCK`, [`src/capabilities.ts`](../../src/capabilities.ts)). So there is no shared error type for every program to use, ES2022's `Error.cause` has nothing to attach to, and causes are lost in three places:

| Where | What happens today | Evidence |
| --- | --- | --- |
| A conversion between error types | The original is dropped. The guide teaches it: `if (r.isErr()) { return Err(ConfigError.BadPort); }` | [`docs/guide/language/errors.md`](../../docs/guide/language/errors.md), "Passing a failure up" |
| std wrapping | A lower failure's text is folded into a message string | [`std/net/fetch.ts:3288`](../../std/net/fetch.ts), [`std/crypto/bcrypt.ts:2005`](../../std/crypto/bcrypt.ts), [`std/regex.ts:4968`](../../std/regex.ts) |
| `r.expect(message)` | Prints only `message`; the error itself never reaches stderr | `nish_panic`, [`runtime/runtime.c:835`](../../runtime/runtime.c) |

`orReturn()` already passes an error through unchanged, so a propagated chain stays intact. Causes are lost only at a conversion, because conversion is awkward. `orReturn()` needs the caller's error type to match, so every mismatch is a hand-written `isErr()` branch, and in that branch dropping the original is the easiest thing to type.

The owner asked for one built-in error type that every program uses. It must be extensible and customisable, and it must carry everything a failure needs: a typed code, a message, the cause, structured context, a public or internal visibility, a timestamp and a location. It also needs factories, fluent enrichment, chain queries, a log serializer and a masked client form. This revision of WP67 takes that request in. Before it, WP67 planned a minimal `Failure`: a message, a cause and an `i32` code.

## Approach

Make keeping the cause the easy path, then make dropping it an error. This is the split Rust settled on: libraries keep typed errors, and applications use one general error with context.

1. **Applications use `Failure`.** It is built in: no import and no declaration. Every application can return `Result<T, Failure<MyCode>>` and get code, message, location, context and chain for free.
2. **Libraries may keep typed errors.** A library can keep an error class with structured fields and a statically typed `cause`. Any such class meets the structural error-type rule, so `Failure.from`, `r.context` and the chain builtins accept it without loss.
3. **`r.context(...)` and `e.wrap(...)` convert and keep the original.** Converting and propagating become one line, with nothing to drop:
   ```ts
   const port = parsePort(text).context(ConfigCode.BadPort, "parsing the port").orReturn();
   ```
4. **Any other conversion must keep the cause, or it does not compile** (S6, D2). The diagnostic's fix is `.context(...)`.

### From the TypeScript sketch to Nish

The request was sketched as a TypeScript class that extends `Error`. Each part maps onto Nish as follows. Where a part changes form, the reason is a language rule above.

| Sketch | In Nish | Why |
| --- | --- | --- |
| A generic class `<TCode extends string>` that extends `Error` | `Failure<C>`, built in. `C` is a string enum. `Failure` with no argument is `Failure<FailureCode>`, and `FailureCode` has one member, `Internal = "INTERNAL"` | There are no literal types (NL1053), so a string enum is the closed, switchable code set, and a `switch` on `e.code` is exhaustive. No default type argument exists, so the checker special-cases the bare name (P8) |
| Extends `Error`, for tooling | Under `--emit-ts`, `runtime/nish.mjs` defines `Failure` as a subclass of `Error` whose `cause` is the native one, so Node, `util.inspect` and Sentry see a real `Error` | Native Nish has no inheritance, and its tooling is `toLogJson` (S3) |
| Readonly fields; builders return a new instance | The checker refuses every assignment to a `Failure` field, as it does for a `Result`. `withContext`, `wrap` and `context` return a new `Failure`, and allocate only on the error path | Nish has no `readonly` fields, but a built-in type can enforce it. A cause chain that can never be reassigned can never loop (D4) |
| `code: TCode` | `code: C` | — |
| `message: string` | `message: string` | — |
| `cause: unknown` | `cause: Failure<string> \| null`. A link keeps its code as text, so a `Failure<DbCode>` under a `Failure<CheckoutCode>` keeps everything except its enum type | There is no `unknown` and no existential type. Erasing a link's code to text is what lets one chain hold failures from many modules (P1, P8) |
| `context: Record<string, unknown>` | `context: readonly FailureField[]`, where `FailureField` is `{ key: string; value: string }`, kept in insertion order | There is no `unknown`. A template literal turns any value into a string. Order is kept, and a repeated key is kept beside the first, which answers "preserve both" (D10) |
| `visibility: 'public' \| 'internal'` | `public: boolean`. It is `false` unless the failure was made by `Failure.public` or `wrapPublic` | The only fail-closed default is internal |
| `timestamp: string`, captured at creation | Opt-in (D9). `e.withTime()` returns a new `Failure` stamped with `Date.now()`, and `toLogJson` writes it as ISO-8601 UTC. An unstamped failure has no time | Reading the clock is `CAP_CLOCK`. Stamping every failure would give that capability to every program that builds one |
| `location`, parsed from `stack` | `location: string`: the call site of the factory, `wrap` or `context` call, as `src/users.ts:42:15` relative to the package root. It is a constant, so there is no stack walk and no runtime cost, as with Rust's `#[track_caller]` | There is no stack. The compiler knows the site (P9) |
| `captureStackTrace`, `setPrototypeOf` | Not needed | There is no prototype chain to fix, and the location is exact at compile time |
| The static factories `internal` / `public(code, message, cause?)` | `Failure.internal(code, message)` and `Failure.public(code, message)` | Built-in members, the way `Date.now()` is. A user class still has no `static` |
| The static `fromUnknown(e, code, message)` | `Failure.from(e, code, message)`, for `e` of any error type. It is monomorphised per type, and each link is converted on the way in | There is no `unknown` or `catch`. The error types are known statically |
| `withContext(data)` | `e.withContext(key, value)`, one pair a call, chainable | There are no object maps of `unknown` |
| `wrap(code, message, visibility?)` | `e.wrap(code, message)` and `e.wrapPublic(code, message)` | A bare boolean argument is unreadable at the call |
| `hasCode(code)` | `e.hasCode(code: string)`, true when the head or any link has the code text | — |
| `findCause(ctor)` | `e.findCode(code): Failure<string> \| null`, which returns the link and its context. Finding a link by class is out of scope | There are no runtime types (Out of scope) |
| `toLogObject()` | `e.toLogJson(): string`, one JSON object with the cause chain as an array | No circular-reference guard is needed: fields are strings and the chain cannot loop. The 64-link cap still applies (D4) |
| `toClientResponse()` | `e.toPublic(): PublicFailure { code; message }` and `e.toPublicJson()`. An internal head gives `INTERNAL` / `An unexpected error occurred` | Only the head's visibility counts, so wrapping a public failure in an internal one masks it |

### The surface, sketched

```ts
// Built in, no import. Shapes only: P6 decides where the bodies live.
enum FailureCode { Internal = "INTERNAL" }

class FailureField { key: string; value: string; }

class Failure<C> {                 // C: a string enum, or string for a cause link
  code: C;                         // every field: assignment refused (S1)
  message: string;
  public: boolean;
  location: string;                // "src/users.ts:42:15"
  context: readonly FailureField[];
  cause: Failure<string> | null;
  time: f64 | null;                // unix ms, set only by withTime (D9; representation per P10)

  // Failure.internal(code, message), Failure.public(code, message), Failure.from(e, code, message)
  withContext(key: string, value: string): Failure<C>;
  withTime(): Failure<C>;          // reads the clock: CAP_CLOCK
  wrap<D>(code: D, message: string): Failure<D>;
  wrapPublic<D>(code: D, message: string): Failure<D>;
  hasCode(code: string): boolean;
  findCode(code: string): Failure<string> | null;
  toLogJson(): string;
  toPublic(): PublicFailure;
  toPublicJson(): string;
}
```

The request's example, in Nish:

```ts
enum UserCode { DbTimeout = "DB_TIMEOUT", NotFound = "USER_NOT_FOUND" }
enum CheckoutCode { Failed = "CHECKOUT_FAILED" }

const findUser = (id: string): Result<User, Failure<UserCode>> => {
  const row = db.queryUser(id)                       // Result<User | null, SqliteError>
    .context(UserCode.DbTimeout, "database query failed")
    .orReturn();
  if (row === null) {
    return Err(Failure.public(UserCode.NotFound, "User does not exist").withContext("userId", id));
  }
  return Ok(row);
};

const checkout = (userId: string, cartId: string): Result<Order, Failure<CheckoutCode>> => {
  const r = findUser(userId);
  if (r.isErr()) {
    return Err(r.error.wrap(CheckoutCode.Failed, "Unable to verify customer account").withContext("cartId", cartId));
  }
  // …
};
```

`r.expect("checkout")` on that error prints, one link per line:

```
checkout: CHECKOUT_FAILED: Unable to verify customer account (src/checkout.ts:14:29)
caused by: USER_NOT_FOUND: User does not exist (src/users.ts:9:16)
```

Causes are typed statically below the head and erased to `Failure<string>` links in the chain. So the walk is direct code, the design needs no vtable, and it does not wait on WP60 (D5).

## S0 — the proposal

This stage is one PR and changes docs only, the way WP62 and WP66 began. It writes [`docs/wp67-error-causes.md`](../../docs/wp67-error-causes.md) and [`docs/roadmap/wp67-error-causes.md`](../../docs/roadmap/wp67-error-causes.md), and registers them in `docs/roadmap/index.md`, `scalar.config.json`, `docs/MASTER_PLAN.md` and `docs/README.md`. The design note carries the Approach's mapping table, with every row checked against main.

**Inventories.**
- **std sites.** A grep finds 54 `Err(` lines in 8 std files: bcrypt 26, bcrypt-batch 7, regex 4, sqlite 5, ring 4, term-io 4, shm 3, fetch 1. Postgres has none. The inventory sorts each one, and each null-fault site such as fetch's, into one of four kinds: pass-through, conversion that keeps the cause, conversion that flattens it, or conversion that drops it. S5 and S6 are measured against this list.
- **Guard hits.** Count where the S6 guard would fire in `std/`, `examples/`, `tests/cases`, `tests/link` and the guide's `nish:ok` snippets. That count sizes S6.

**Preconditions.** Each is answered with a test or a citation:

| | Question | Why it matters |
| --- | --- | --- |
| P1 | May a class field be `Self \| null`, and may a generic class `Failure<C>` hold a field of its own other instantiation `Failure<string> \| null`? | The erased cause chain |
| P2 | May a discriminated union of classes be nullable? | A library error whose cause can be one of several classes |
| P3 | A union variant's tag must be its first field (NL2523). Can a variant also carry `message` and `cause`, and can the walk narrow per variant? | Converting a union error |
| P4 | How do `src/emit-ts-*.ts` lower a builtin and a Result method, and must an untyped walk refuse them (`walk.missType()`)? | `--emit-ts` |
| P5 | Can expect's panic print a chain without allocating? `panics_oom` panics with no memory left. | S4's runtime design |
| P6 | Where do `Failure`'s bodies live: emitted by the compiler (`src/runtime.ts` and `runtime/nish.h`), or written in Nish as a prelude module linked only when a program names `Failure`? What does `Failure` cost a program that never uses it? | Pay only for what you use. The serializers are easier to write in Nish |
| P7 | Can the checker give a built-in class members called as `Failure.internal(...)` while user classes still refuse `static`, and how does `--emit-ts` spell them? | The factories |
| P8 | Can the checker treat a bare `Failure` as `Failure<FailureCode>` with no general default type arguments, and accept `C` as a string enum or `string` only (constraint refusal otherwise)? Does `String(code)` lower for a generic `C`? | The typed code and erasing it in links |
| P9 | Does the checker know each call's module-relative path, line and column at the point it lowers a built-in call, and is that path the same in every build (no absolute path, so builds stay reproducible)? | `location` |
| P10 | How is an optional time stored (`f64 \| null`, or a sentinel if a nullable number is refused)? Does `withTime` give `CAP_CLOCK` only to programs that call it, which `tests/link/*/expected.caps.json` goldens move, and does wasm32 without a host clock have one? | `withTime` (D9) |
| P11 | Can the checker refuse assignment to a built-in class's fields the way it refuses `r.ok = false` (`reject_result_immutable`)? | Read-only fields |

**Decisions:**
- **D1, decided.** The field is named `cause`, matching ES2022 and `--emit-ts`.
- **D2, decided.** The guard is an error, not a warning. It has no opt-out: the only way past it is to keep the cause.
- **D3, decided.** Changing `expect`'s stderr is not treated as a breaking change for now.
- **D4, decided.** `Failure`'s fields are read-only, so a `Failure` chain cannot loop. A user error class's `cause` is still mutable, so every walk (`errorChain`, `errorText`, `hasCode`, `toLogJson`, `expect`) also stops at a link it has already visited or after 64 links, and prints `(cause chain truncated)`.
- **D5, decided.** Do not wait for WP60. Concrete typed causes plus `Failure` cover every case. A `Dyn<I>` cause becomes one more allowed cause type when WP60 stage 3 lands.
- **D6, decided.** `src/` adopts causes for its own errors once the rolling freeze allows it (S8).
- **D7, decided.** `Failure` and `r.context` are built in, so keeping the cause is the easy path.
- **D8, decided.** The code is generic over a string enum, `Failure<C>`, and is erased to text in cause links. The bare name means `Failure<FailureCode>`. This is the request's generic `TCode` in the form Nish allows.
- **D9, decided.** The timestamp is opt-in. `e.withTime()` stamps a new `Failure` with `Date.now()`, so only a program that calls it holds `CAP_CLOCK`. `toLogJson` writes `time` only when it is set. A failure built without it has no time, and its log line can add one.
- **D10, decided.** Context values are strings, added one pair at a time and kept in order. A repeated key is kept, not overwritten. A typed value union is out of scope. Context never reaches `toPublic`.
- **D13, decided.** The type is named `Failure`, after Swift's `Result<Success, Failure>` and Scala's `Try` / `Failure`. The names weighed against it were `Report` (Rust's eyre and miette), `Problem` (RFC 9457), `NishError` (reads as an error from the compiler or runtime) and `BaseError` (implies subclassing, which Nish has none of). `Error` would collide with TypeScript's global `Error`, both when `npm run check` type-checks against `runtime/nish.d.ts` and in `--emit-ts` output.
- **D11, decided.** `toPublic` fails closed. Only a head made by `Failure.public` or `wrapPublic` shows its code and message. Everything else is `INTERNAL`, and no context, location or cause ever reaches it.

### Decision needed

- **D12, std's errors.** std's error classes (`FetchError`, `SqliteError`, `PgError`, `ShmError`) can keep their typed classes, which meet the error-type rule and convert into `Failure` without loss (WP67 until now). Or they can become `Failure<FetchCode>` and the like, so that "the error class everyone uses" includes std. This changes S5.

## S1 — the rule and the Failure core

**The error-type rule.**
- An *error type* is one of:
  - a `string`;
  - an enum;
  - `Failure<C>`;
  - an *error class*: a class with a `message: string` field;
  - a discriminated union of error classes (P3).
- An error class may also have a `cause` field. Its type is one of:
  - `string | null`;
  - `C | null`, for an error class `C` (itself included, P1);
  - `Failure<string> | null`;
  - a nullable union of error classes (P2).
- The rule is structural: no annotation and no base class. This is how a library error is extensible: its own fields, with `Failure` as its cause when it wraps an application failure.
- There are two new codes:
  - one for a `cause` field of a non-error type;
  - one for `Failure.from`, `context`, `errorChain` or `errorText` on a non-error type.

  Each lands with a `tests/link` negative that has an `expected.err`.

**`Failure`.**
- Its shape is the Approach's sketch. It is declared in [`runtime/nish.d.ts`](../../runtime/nish.d.ts) with a doc comment per member and `@param` / `@returns` (`node scripts/gen-reference.mjs --check`).
- It is placed where P6 decides. If the compiler lays it out, `src/runtime.ts` and `runtime/nish.h` change together.
- `new Failure(...)` is refused in favour of the factories. Every field assignment is refused (P11).

**Building one.**
- `Failure.internal(code, message)` and `Failure.public(code, message)` (P7).
- `Failure.from(e, code, message)`, where `e` is any error type converted into a `Failure<string>` cause:
  - a `string`, or an enum member, becomes a link with code `INTERNAL` and that text as its message;
  - an error class becomes a link with its `message`, and its own `cause` is converted the same way;
  - a `Failure<D>` is linked with its code erased to text.
- `e.wrap(code, message)` and `e.wrapPublic(code, message)` build a new head whose cause is `e`.
- `r.context(message)` and `r.context(code, message)` return `Result<T, Failure<…>>`:
  - on Ok, the same value, with no allocation (`res_context_ok` shows it);
  - on Err, `Failure.from(r.error, …)`.

  They are checked and lowered beside `expect` in [`src/result.ts`](../../src/result.ts) and [`src/emit-result.ts`](../../src/emit-result.ts), and they join the surface table in LANGUAGE.md.

**`location`.**
- It is the call site of the factory, `wrap`, `wrapPublic`, `withContext` or `context` call that built this head (P9).
- It is a constant string relative to the package root, so it costs a pointer and no work.
- A binary's `.rodata` holds module paths. The design note and the guide say so.

**`--emit-ts`.**
- Every member is lowered through `walk.typeAt`, and `walk.missType()` is called when the walk is untyped (P4).
- `runtime/nish.mjs` defines `Failure` as a subclass of `Error` with the native `cause`. Node then prints a real `Error`, and Sentry or `util.inspect` read it.

**Done also means:** IR cookbook entries, a guide section, `docs/reference` regenerated, and the new cases registered as differential goldens. `src/` may not use any of this until a release ships it (S8).

## S2 — context, timestamp and queries

- **`withContext`.** `e.withContext(key, value)` returns a new `Failure` with the same head and cause, and the context array copied with the pair appended. `location` stays the original creation site.
- **`withTime`.** `e.withTime()` returns a new `Failure` with `time` set from `Date.now()` (D9). It is the only `Failure` member that reads the clock, so `CAP_CLOCK` is recorded for the programs that call it in `src/capabilities.ts`, the `tests/link/*/expected.caps.json` goldens that move, and the guide's capability page.
- **`hasCode` and `findCode`.**
  - `e.hasCode(code)` compares `String(e.code)`, then each link's code, with `code`. It is what crosses module boundaries, since codes are text below the head.
  - `e.findCode(code)` returns the first matching link (the head converted to `Failure<string>` if it matches), or `null`.
  - Both stop at 64 links (D4).

## S3 — rendering

**`errorChain` and `errorText`.**
- `errorChain<E>(e: E): string[]` and `errorText<E>(e: E): string` are free-function builtins:
  - declared in `runtime/nish.d.ts`;
  - checked in [`src/builtins.ts`](../../src/builtins.ts) beside `parseInt`;
  - listed in [`src/capabilities.ts`](../../src/capabilities.ts);
  - lowered per `E` in [`src/emit-builtins.ts`](../../src/emit-builtins.ts).
- Each link renders as follows:
  - a string is itself;
  - an enum member is its name;
  - an error class is its `message`, followed by its `cause`;
  - a `Failure` is `CODE: message (location)`;
  - a union narrows to each variant in turn.

**`toLogJson`.** One object, with keys in this order:
- `code`, `message`, `public` and `location`;
- `time`, as ISO-8601 UTC, only when `withTime` stamped it;
- `context`, as an object (a repeated key becomes an array of its values in order);
- `cause`, as an array of link objects of the same shape, head first.

Every string goes through the same escaping `std/json` uses. The output is one line, for Pino, Datadog and the like.

**`toPublic` and `toPublicJson`.** Per D11.

**Escaping and bounds.** Causes carry peer text (an HTTP reason phrase, a TLS alert, a SQLite message), so each `errorText` and `expect` link escapes C0 controls and DEL. This is attacker-facing output, so it lands with a `docs/security/` record and its `docs/security/README.md` row. The record states:
- the escape;
- the 64-link cap;
- `toPublic`'s masking.

Each bound cites the check that fails without it. `node scripts/security-scope.mjs` must pass.

## S4 — expect prints every cause

`r.expect(m)` on an Err writes `m: <link 0>`, then one `caused by: <link n>` line per further link, rendered as S3 does. The first-panic claim, `NISH_FUZZ_ABORT` and exit 1 are all unchanged.

A joined string would need a heap allocation, and `panics_oom` must still be able to panic. So the runtime gains a panic that writes in pieces (P5):
1. Claim the first panic.
2. Write each piece straight to fd 2.
3. Exit.

It is added to [`runtime/runtime.c`](../../runtime/runtime.c) and reserved in `src/c-symbols.ts` (`node tests/run.js c-symbols`). If `.text` grows, the budget in `tests/runtime-budgets.js` and its `docs/wp7-runtime.md` row move too. [`runtime/runtime-wasm.c`](../../runtime/runtime-wasm.c) gets the same entry: under wasm-host it emits each piece through `NISH_PANIC_MESSAGE` (runtime-wasm.c:590), and without wasm-host it stays a trap.

`panic(message)` does not change. `tests/cases/res_expect_chain` asserts the stderr text and exit status, and `panics_expect` and `panics_oom` keep passing. Every `expect` site's IR moves, so the goldens, the `--emit-panics` goldens and the `DECLARED` entries in `tests/nish-cmp.js` move with it.

## S5 — std keeps every cause

D12 settles the shape: either typed classes with a `cause`, or `Failure<ModuleCode>`.

| Site | Today | After |
| --- | --- | --- |
| [`std/net/fetch.ts:3288`](../../std/net/fetch.ts) | `FetchError(fault.code, "${name}: ${fault.text}")`. The code is kept and the fault's text is flattened. | `HttpClientFault` (fetch.ts:1698, not exported today) is exported with doc comments and becomes the cause. S5 decides whether the flattened text stays, and checks the `FetchSyncClient.errorText` path (fetch.ts:2201). |
| [`std/crypto/bcrypt.ts:2005`](../../std/crypto/bcrypt.ts) | ``Err(`bcrypt: lane ${k}: ${why}`)`` | An error carrying the lane and the original |
| [`std/regex.ts:4968`](../../std/regex.ts) | ``Err(`regex: ${p.error} at byte ${p.errorAt}`)`` | An error carrying the message and the byte offset |
| `SqliteError`, `ShmError` | No cause | A `cause` only where S0 found an underlying failure |
| `PgError` | `lastError` and `lastNotice` fields; no `Err(` site | Unchanged unless S0 finds a conversion |
| Pass-through: bcrypt.ts:875, 896, 1861, 1923, 2076, bcrypt-batch.ts (per S0) and term-io.ts:1035 | `Err(x.error)` | Unchanged; they already keep the chain |

Turning a string error into a class or a `Failure` is a breaking API change on 0.x (`feat(...)!`). Its release-note words go into `DECLARED`, and the squash subject carries them. Each touched file's `docs/security/` record and its README row are updated, and any `std/*.ts:LINE:COL` pins that move are regenerated.

## S6 — the guard

**What it checks.** Inside a branch where `r` is narrowed to its error arm (`isErr()`, `!r.ok`, or the else of `isOk()`), a `return Err(x)` is a compile error (D2) unless the original is *kept*. Kept means exactly one of:
- `x` is `r.error` itself;
- `x` is `r.error.wrap(...)` or `r.error.wrapPublic(...)`, with any number of `.withContext(...)` calls after it;
- `x` is `Failure.from(r.error, …)`;
- `x` is a `new C(...)` whose argument, for the parameter `C`'s constructor assigns to `this.cause`, is `r.error`.

Reading `r.error` anywhere else, such as in a template literal, `.length` or `startsWith`, does not count. So the flattening at bcrypt.ts:2005 is caught.

**The message and its fix.**
- The message is `` the failure in `r` is dropped: keep `r.error` as the new error's `cause`, or write `r.context(…)` ``.
- When the function returns `Result<T, Failure<…>>`, the `--json` fix rewrites the branch to `.context(...)`.

**Placement.** The check sits beside `narrowResultTest` in [`src/result.ts`](../../src/result.ts), with the next free code in `src/codes.ts`.

**Out of its reach.** A null-fault site (fetch's `res === null` with an out-parameter fault) is not a narrowed Result, so S5 fixes those by hand.

**Landing clean.** S5 lands first. S6 fixes every hit S0 counted in the same PR. A change that makes a compiling program refuse adds `file: "exit"` `DECLARED` entries for each corpus program it flips.

## S7 — the guide

[`docs/guide/language/errors.md`](../../docs/guide/language/errors.md) gains a `Failure` section and a rewritten "Passing a failure up". The `Failure` section covers:
- codes as a string enum;
- the factories, `wrap` and `context`;
- `withContext`;
- `location`;
- `hasCode`;
- `toLogJson` for logs, and `toPublic` at an HTTP boundary.

"Passing a failure up" teaches `Failure` for applications and a typed error class with a `cause` for libraries.

The page also covers the rest:
- The `ConfigError.BadPort` example keeps its cause.
- It shows `errorText`, the new `expect` output and a `nish:err` block for the guard.
- Every page that shows `expect` output or an old std error message is grepped and updated, along with the `docs/AI.md` idiom.

## S8 — the compiler

Per D6, the compiler adopts causes for its own errors once the rolling freeze allows it. `src/` may not use `Failure`, `context`, the chain builtins or a guarded `cause` until a release ships them and that release is the seed. S8:
1. waits for that release;
2. lists every place `src/` converts one Result error into another;
3. keeps the cause at each one;
4. turns the guard on for `src/`.

## Out of scope

- `throw`, `try`, `catch`, inheritance, `instanceof` and `AggregateError`. `Failure` subclasses `Error` only in `--emit-ts` output.
- Stack traces. `location` per link is the replacement.
- Finding a link by class (`findCause(ctor)`, Go's `errors.As`), which needs runtime types. It can come later as `causeOf<C>(e)`.
- Typed context values (numbers, booleans, nested objects). A value is a string.
- `map`, `andThen` and `orElse`.
- Implicit conversion (`From<E>`). `context` and `wrap` are explicit calls.
- Compiler diagnostics' own related-notes field.
- N-API bridging of class errors, which today carries only number and boolean payloads.

## Tests

- **S1.**
  - `tests/cases/failure_core_{internal,public,from_string,from_enum,from_class,from_failure,wrap,location,readonly}` and `res_context_{ok,string,enum,class,failure,code}`, each with a `.ll` golden, an `llvm-as` pass and a `.out`. Mirror `res_basic`, `res_propagate` and `res_unwrap`.
  - `res_context_ok` shows the Ok arm allocates nothing.
  - `failure_core_readonly` is a negative for field assignment.
  - The two new codes, each provoked by a `tests/link` negative with an `expected.err`.
- **S2.** `failure_context_{order,repeat,copy}` (the old failure is unchanged after `withContext`), `failure_query_{has,find,cap}`, plus `failure_time_{stamped,unstamped}` and the `tests/link` caps golden showing `CAP_CLOCK` only where `withTime` is called.
- **S3.**
  - `err_chain_{string,enum,class,self,union,cycle,cap,escape}` and `failure_render_{log_json,public,internal_masked,wrapped_public_masked}`.
  - The security record's checks: escape, cap and masking, each failing with its guard removed.
- **S4.** `tests/cases/res_expect_chain` (stderr and exit 1), mirroring `panics_expect`. `panics_oom` must still pass.
- **S5.** For each changed std module, a case that provokes the failure and asserts that `errorChain` reaches the original link.
- **S6.**
  - `tests/link` negatives, each with an `expected.err`: one per narrowing spelling, plus one for an interpolated `r.error`.
  - Positives for each kept form.

A `tests/run.js` filter is a substring match and passes with zero matching cases. Each stage's run is read for its case count, not only its exit status.

## Verification

Each stage's `verification` line, plus the definition of done in `CLAUDE.md`:

- `npm run check`, `npm run lint`, `npm run lint:dead` and `node docs/check-links.mjs`, each run bare.
- For `src/` changes: `node tests/run.js wasi` (with `WASI_SYSROOT=/usr`) and `node tests/run.js performance`.
- For `runtime/` changes: `node tests/run.js c-symbols` and `node tests/run.js budget`.
- For new positive cases: `node tests/self/goldens.js --update` and `node tests/differential/goldens.js --update`.
- For `std/` and `nish.d.ts` changes: `node scripts/gen-reference.mjs`.
- For codegen changes: `NISH=build/nish bash docs/cookbook/regen.sh --check`.
- `node tests/nish-cmp.js` wherever IR moves.
- All nine CI shards green.
