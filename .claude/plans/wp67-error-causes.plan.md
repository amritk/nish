---
name: WP67 — TypeScript's Error as the base, Failure as the error everyone uses, and every error keeps its cause chain
overview: Nish errors are Result values, and today a conversion drops the original, std flattens causes into text, expect prints only its own message, and TypeScript's Error is refused. WP67 makes Error the built-in base every error class implements (name, message, cause), adds Failure, a built-in class that implements Error with a typed code, visibility, location, context and a read-only cause chain, plus wrap, r.context, findCause, a log serializer and a masked client form; expect prints every link; and a conversion that drops the failure it converts is a compile error.
priority: -20
labels: [ready]
issue: 2576
stages:
  - id: s0-proposal
    title: WP67 S0 — the proposal (docs only)
    goal: docs/wp67-error-causes.md exists and is listed in docs/MASTER_PLAN.md and docs/README.md, every claim checked against main, the std and guard-hit inventories recorded, preconditions P1 to P12 answered, decisions D1 to D14 recorded.
    verification: npm run lint && node docs/check-links.mjs
    issue: 2577
    todos:
      - id: inventory-sites
        content: Inventory all std Err( lines (159 in 22 files at S0) plus the null-fault sites, each as pass-through, conversion that keeps, flattens or drops — see WP67 S0 — the proposal (docs only)
        status: done
      - id: inventory-guard-hits
        content: Count where the S6 guard would fire in std/, examples/, tests/cases, tests/link and the docs/guide snippets — see WP67 S0 — the proposal (docs only)
        status: done
      - id: check-preconditions
        content: Answer preconditions P1 to P12, choose the class tag's form for P3, and name the stage that lifts any that fail — see WP67 S0 — the proposal (docs only)
        status: done
      - id: design-note
        content: Write docs/wp67-error-causes.md with the Error base, the error-type rule, the Failure surface, the TypeScript-sketch mapping table, the class tag, the chain rendering, the expect format, the guard, std adoption, the compiler stage and D1 to D14 — see WP67 S0 — the proposal (docs only)
        status: done
      - id: roadmap-page
        content: Add the design note's docs/MASTER_PLAN.md row (WP67) and docs/README.md row. No docs/roadmap/ page — main retired those in #1998, and the sub-issues of #2576 track the stages — see WP67 S0 — the proposal (docs only)
        status: done
  - id: s1-failure-core
    title: WP67 S1 — the Error base, the error-type rule and the Failure core
    goal: Error is a built-in interface (name, message, cause) that classes implement and new Error builds; the error-type rule is enforced with a new code; Failure implements Error with readonly code, visibility and location; Failure.internal, Failure.public, Failure.from, wrap, wrapPublic and r.context build one and keep the original as the cause.
    verification: node tests/run.js error_base && node tests/run.js failure_ && node tests/run.js res_context && node tests/run.js link && node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint, each summary read for a nonzero case count
    issue: 2578
    todos:
      - id: error-interface
        content: Make Error a built-in interface in the checker with the prefix name, message, cause (Error or null), so a class that implements Error is checked as WP25's prefix and widens to Error with no copy — see WP67 S1 — the Error base, the error-type rule and the Failure core
        status: completed
      - id: new-error
        content: Lower new Error(message) and new Error(message, { cause }) as a builtin constructor, the options literal typed from context and the cause any error type widened to Error — see WP67 S1 — the Error base, the error-type rule and the Failure core
        status: completed
      - id: lang-rule
        content: Add the Error base, the error-type rule and the Failure core surface to docs/LANGUAGE.md under Result and error handling, and drop Error from its refused names — see WP67 S1 — the Error base, the error-type rule and the Failure core
        status: completed
      - id: rule-codes
        content: Add the new code to src/diagnostics/codes.ts for an error builtin or Failure conversion on a non-error type, with a tests/link negative and expected.err (the findCause code moved to S2, where Q2 put the declared-type form) — see WP67 S1 — the Error base, the error-type rule and the Failure core
        status: completed
      - id: name-readonly
        content: Make Error's name readonly and refuse an object literal or spread typed as Error or an implementer, each with a tests/link negative (design note §10, added by the tag) — see WP67 S1 — the Error base, the error-type rule and the Failure core
        status: completed
      - id: failure-type
        content: Declare Failure, FailureCode and FailureField in runtime/nish.d.ts with a doc comment per member and place them where P6 decides, with any layout in src/codegen/runtime.ts and its runtime/nish.h twin — see WP67 S1 — the Error base, the error-type rule and the Failure core
        status: completed
      - id: failure-readonly
        content: Declare every Failure field readonly and refuse new Failure(...) in favour of the factories — see WP67 S1 — the Error base, the error-type rule and the Failure core
        status: completed
      - id: failure-location
        content: Record the call site of each factory, wrap and context call as a constant module-relative file colon line colon column string — see WP67 S1 — the Error base, the error-type rule and the Failure core
        status: completed
      - id: failure-factories
        content: Add Failure.internal, Failure.public and Failure.from(e, code, message) as members of the built-in Failure, keeping e as the cause — see WP67 S1 — the Error base, the error-type rule and the Failure core
        status: completed
      - id: failure-wrap
        content: Add e.wrap(code, message) and e.wrapPublic(code, message), each a new Failure whose cause is e widened to Error — see WP67 S1 — the Error base, the error-type rule and the Failure core
        status: completed
      - id: context-method
        content: Add r.context(message) and r.context(code, message) to the Result surface beside expect in src/checker/result.ts and src/codegen/result.ts, allocating only on the error arm — see WP67 S1 — the Error base, the error-type rule and the Failure core
        status: completed
      - id: s1-emit-ts
        content: Give Error, Failure and r.context an --emit-ts lowering through walk.typeAt, new Error as the native Error and runtime/nish.mjs defining Failure as a subclass of Error with the native cause — see WP67 S1 — the Error base, the error-type rule and the Failure core
        status: completed
      - id: s1-cases
        content: Add tests/cases/error_base_*, failure_core_* and res_context_* with .ll goldens, llvm-as and .out, and register them with node tests/differential/goldens.js --update — see Tests
        status: completed
      - id: s1-docs
        content: Add the IR cookbook entries and a docs/guide section, and regenerate docs/reference with node scripts/gen-reference.mjs — see WP67 S1 — the Error base, the error-type rule and the Failure core
        status: completed
  - id: s2-context-queries
    title: WP67 S2 — the class tag, context, timestamp and chain queries
    goal: An error object carries the class tag P3 chose; a Failure carries key-value context added with withContext and an opt-in creation time stamped by withTime (D9); hasCode and findCause answer across the whole chain.
    verification: node tests/run.js error_tag && node tests/run.js failure_context && node tests/run.js failure_query && node tests/run.js failure_time && node tests/run.js link && node tests/run.js wasi && node tests/run.js performance && npm run check
    issue: 2579
    todos:
      - id: error-tag
        content: Give every object of a class that implements Error the class tag P3 chose, in src/codegen/classes.ts and the layout docs, and prove a class that implements other interfaces keeps every prefix — see WP67 S2 — the class tag, context, timestamp and chain queries
        status: completed
      - id: with-context
        content: Add e.withContext(key, value), returning a new Failure whose context is the old pairs plus the new one in order, a repeated key kept beside the first — see WP67 S2 — the class tag, context, timestamp and chain queries
        status: completed
      - id: failure-time
        content: Add e.withTime(), returning a new Failure stamped with Date.now() as timed true plus time f64 (P10, not f64 | null), refused on wasm32 with a negative, so only a program that calls it holds CAP_CLOCK, recorded in src/capabilities/capabilities.ts and the tests/link caps goldens — see WP67 S2 — the class tag, context, timestamp and chain queries
        status: completed
      - id: has-find-code
        content: Add e.hasCode(code) over every Failure link and findCause(e) taking its class from the declared type at the use (const db: DbError | null = findCause(err), per Q2), returning the first link of that class or null, a bare findCause(e) with no declared type refused, both walking with the D4 cycle check and 64-link cap — see WP67 S2 — the class tag, context, timestamp and chain queries
        status: completed
      - id: find-cause-code
        content: Add the code for a findCause whose declared type does not implement Error or is missing, with a tests/link negative and expected.err (moved from S1) — see WP67 S2 — the class tag, context, timestamp and chain queries
        status: completed
      - id: tag-rules
        content: Refuse an implementer's name assigned anywhere but its own initialiser, a generic Error implementer other than Failure<C> (new code), and another listed interface that does not declare name readonly (new code; negatives for a plain, a wider and a generic interface) — design note §10 — see WP67 S2 — the class tag, context, timestamp and chain queries
        status: completed
      - id: s2-plan-file
        content: Bring this plan file from feature/wp67-error-causes/plan into the PR, so main gets the fourth run's Owns, and mark this stage's todos completed — see WP67 S2 — the class tag, context, timestamp and chain queries
        status: completed
      - id: s2-cases
        content: Add tests/cases/error_tag_*, failure_context_* and failure_query_* with goldens, plus the emit-ts lowering of each — see Tests
        status: completed
  - id: s3-render
    title: WP67 S3 — rendering a failure for people, logs and clients
    goal: errorChain and errorText render any error type's chain, e.toLogJson writes the whole failure as one JSON object, and e.toPublic hands a client only what visibility allows.
    verification: node tests/run.js err_chain && node tests/run.js failure_render && node tests/run.js link && node scripts/security-scope.mjs && npm run check && npm run lint
    issue: 2580
    todos:
      - id: builtin-check
        content: Declare errorChain and errorText in runtime/nish.d.ts, check them in src/checker/builtins.ts, list them in src/capabilities/capabilities.ts and lower them per E in src/codegen/builtins.ts — see WP67 S3 — rendering a failure for people, logs and clients
        status: completed
      - id: log-json
        content: Add e.toLogJson() writing name, code, message, visibility, location, time when stamped, context and the cause array as one JSON object, every string JSON-escaped — see WP67 S3 — rendering a failure for people, logs and clients
        status: completed
      - id: to-public
        content: Add e.toPublic() and e.toPublicJson(), giving the code and message of a public head and INTERNAL with a fixed message otherwise, never context, location or a cause — see WP67 S3 — rendering a failure for people, logs and clients
        status: completed
      - id: chain-cap
        content: Stop every walk at a link already visited or after 64 links and end it with a truncation line (D4) — see WP67 S3 — rendering a failure for people, logs and clients
        status: completed
      - id: chain-escape
        content: Escape C0 controls and DEL in each errorText link and add the docs/security record and its docs/security/README.md row, citing the check that fails without each bound — see WP67 S3 — rendering a failure for people, logs and clients
        status: completed
      - id: s3-plan-file
        content: Mark this stage's todos completed in this plan file — see WP67 S3 — rendering a failure for people, logs and clients
        status: completed
      - id: s3-cases
        content: Add tests/cases/err_chain_* and failure_render_* with goldens and llvm-as, plus the emit-ts lowering of each — see Tests
        status: completed
  - id: s4-expect
    title: WP67 S4 — expect prints the error and every cause
    goal: r.expect(msg) on an Err prints msg, the error and one caused-by line per link on stderr without allocating, with exit status 1 unchanged.
    verification: node tests/run.js res_expect_chain && node tests/run.js panics && node tests/run.js c-symbols && node tests/run.js wasi && node tests/nish-cmp.js
    issue: 2581
    todos:
      - id: expect-runtime
        content: Add a panic that writes its message in pieces (claim, one write per link, exit) to runtime/runtime.c and runtime/runtime-wasm.c, reserved in src/capabilities/c-symbols.ts — see WP67 S4 — expect prints the error and every cause
        status: completed
      - id: expect-lowering
        content: Lower expect's error arm in src/codegen/result.ts through that panic, one piece per link — see WP67 S4 — expect prints the error and every cause
        status: completed
      - id: expect-case
        content: Add tests/cases/res_expect_chain with a stderr and exit-status check, and keep panics_expect and panics_oom passing — see WP67 S4 — expect prints the error and every cause
        status: completed
      - id: expect-goldens
        content: Regenerate the .ll and --emit-panics goldens that move and add DECLARED entries in tests/nish-cmp.js — see WP67 S4 — expect prints the error and every cause
        status: completed
  - id: s5-std
    title: WP67 S5 — std keeps every cause
    goal: Every std conversion site in the S0 inventory keeps the original instead of folding it into text, and std's error classes implement Error (D12).
    verification: node tests/run.js std && node scripts/gen-reference.mjs --check && node scripts/security-scope.mjs && node tests/nish-cmp.js
    issue: 2582
    todos:
      - id: std-fetch
        content: Export HttpClientFault with doc comments and keep it as the cause at std/net/fetch.ts:3587 (was 3288), deciding the text field and FetchSyncClient.errorText — see WP67 S5 — std keeps every cause
        status: completed
      - id: std-string-errors
        content: Re-measure the std Err( inventory on main first (209 lines in 27 files against S0's 159), then replace the flattened strings at std/crypto/bcrypt.ts:2090, std/regex.ts:6041 and 6046 and std/net/handler.ts:2727, and fix the four drops, with errors that carry the original (sqlite.ts:428 needs no change) — see WP67 S5 — std keeps every cause
        status: completed
      - id: std-other-classes
        content: Make FetchError, SqliteError, PgError and ShmError implement Error with name, message and cause as their first fields (D12), with a cause only where S0 found an underlying failure — see WP67 S5 — std keeps every cause
        status: completed
      - id: std-records
        content: Update the docs/security records whose scope names fetch, bcrypt, regex, sqlite, postgres and shm, and their README rows — see WP67 S5 — std keeps every cause
        status: completed
      - id: std-regen
        content: Regenerate docs/reference, the checked goldens and the moved std line pins, add DECLARED entries for moved IR, and add one case per module that shows the chain reaching the original — see WP67 S5 — std keeps every cause
        status: completed
  - id: s6-guard
    title: WP67 S6 — the guard against a dropped cause
    goal: A return Err(x) in a branch narrowed to an error arm is a compile error unless x keeps the original, and the whole repo builds clean under it.
    verification: node tests/run.js link && node scripts/gen-diagnostic-codes.mjs --check && node tests/run.js std && node tests/run.js guide && node tests/run.js res_context && node tests/run.js res_expect_chain && node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js && npm run check, plus each examples/ program S0 counted rebuilt with build/nish
    issue: 2583
    todos:
      - id: guard-check
        content: Add the dropped-cause check beside narrowResultTest in src/checker/result.ts with the next free code in src/diagnostics/codes.ts and a fix that rewrites to .context — see WP67 S6 — the guard against a dropped cause
        status: completed
      - id: guard-negative
        content: Add tests/link negatives with expected.err for each narrowing spelling and for an interpolated r.error, plus positives for each kept form — see WP67 S6 — the guard against a dropped cause
        status: completed
      - id: guard-repo-clean
        content: Fix every hit S0 counted in examples/, tests/cases, tests/link and the guide snippets in the same PR — see WP67 S6 — the guard against a dropped cause
        status: completed
      - id: context-ok-no-alloc
        content: Make r.context on an Ok return r itself instead of building Ok(r.value) (std/failure.ts, each context body), pinned by a .ll check that the Ok arm calls no nish_alloc_struct, with the nish-cmp DECLARED entries the IR move needs (owner's decision on #2702) — see WP67 S6 — the guard against a dropped cause
        status: completed
      - id: oom-expect-test
        content: Add a Linux-only tests/run.js check that exhausts the heap with the ulimit -v / RLIMIT_AS pattern of runtime-region's oom-unlocks, fails an expect on a chain, and asserts the exact stderr and exit 1; ERRR-5 becomes Fixed in docs/security/error-render.md and its README row (owner's decision on #2741) — see WP67 S6 — the guard against a dropped cause
        status: completed
      - id: s6-plan-file
        content: Bring the sixth run's refinement of this plan file from feature/wp67-error-causes/plan into the PR, on top of what S5 landed, and mark this stage's todos completed — see WP67 S6 — the guard against a dropped cause
        status: completed
  - id: s7-guide
    title: WP67 S7 — the user guide and the agents' idiom
    goal: docs/guide/language/errors.md teaches Error and implements for library errors, Failure for applications, the chain, logging and the client form, and the guard, and its ConfigError.BadPort example keeps its cause; docs/wp67-error-causes.md and its docs/README.md row say what landed.
    verification: node tests/run.js guide && node docs/check-links.mjs && npm run lint && npm run lint:dead, plus every tests/run.js section that compiles a snippet of a page the stage edits (grep tests/run.js for the page's path)
    issue: 2584
    todos:
      - id: guide-page
        content: Rewrite Passing a failure up in docs/guide/language/errors.md, add Error and Failure sections and the docs/AI.md idiom — see WP67 S7 — the user guide and the agents' idiom
        status: completed
      - id: roadmap-tick
        content: Mark in docs/wp67-error-causes.md and its docs/README.md row which stages landed (no docs/roadmap/ page, #1998) — see WP67 S7 — the user guide and the agents' idiom
        status: completed
      - id: design-departure
        content: Record in section 10 of docs/wp67-error-causes.md that std/net/handler.ts kept its string error, with #2726's reason, and that the regex sites move to a RegexError per #2826 (owner's decision on #2827) — see WP67 S7 — the user guide and the agents' idiom
        status: completed
  - id: s8-self
    title: WP67 S8 — the compiler keeps its own causes
    goal: Once a release ships S1 to S6, src/ is built under the guard with zero hits and each of its error conversions keeps its cause.
    verification: bash scripts/fetch-seed.sh --force && node tests/run.js wasi && node tests/run.js performance && node tests/self/goldens.js --update && npm run check
    issue: 2585
    todos:
      - id: self-wait-release
        content: Start only after the release carrying S1 to S6 is the seed in build/seed — see WP67 S8 — the compiler keeps its own causes
        status: completed
      - id: self-inventory
        content: List every src/ site that converts one Result error into another — see WP67 S8 — the compiler keeps its own causes
        status: completed
      - id: self-adopt
        content: Keep the cause at every listed site (context, wrap or a class that implements Error), then turn the guard on for src/ — see WP67 S8 — the compiler keeps its own causes
        status: completed
---

# WP67 — TypeScript's Error as the base, Failure as the error everyone uses, and every error keeps its cause chain

## Context

Nish has no `throw` and no `try` ([`docs/LANGUAGE.md`](../../docs/LANGUAGE.md), "Result and error handling"). A failure is the `E` of a `Result<T, E>`: a `string`, an enum or a class. The language also has:
- no `Error`: the seed refuses it with "Unsupported type reference `Error`", although [`tsconfig.json`](../../tsconfig.json) targets `"lib": ["ES2022"]`, so `npm run check` already knows `Error` with `cause`;
- no inheritance: `extends` and `super` were removed in WP25 ([`docs/wp25-inheritance.md`](../../docs/wp25-inheritance.md), commit `bd0440a8`), and `implements` became a **prefix** check, so a class's first fields are the interface's and widening reuses the pointer;
- `readonly` class fields, assignable only in the constructor (LANGUAGE.md, Classes);
- no `unknown`;
- no string literal types (NL1053; a string enum is the closed set);
- no `static` members (LANGUAGE.md, Classes);
- no dynamic dispatch yet (WP60, issue 1872, open).

Reading the clock is a capability (`CAP_CLOCK`, [`src/capabilities/capabilities.ts`](../../src/capabilities/capabilities.ts)). So there is no shared error type for every program to use, ES2022's `Error.cause` has nothing to attach to, and causes are lost in three places:

| Where | What happens today | Evidence |
| --- | --- | --- |
| A conversion between error types | The original is dropped. The guide teaches it: `if (r.isErr()) { return Err(ConfigError.BadPort); }` | [`docs/guide/language/errors.md`](../../docs/guide/language/errors.md), "Passing a failure up" |
| std wrapping | A lower failure's text is folded into a message string | [`std/net/fetch.ts:3288`](../../std/net/fetch.ts), [`std/crypto/bcrypt.ts:2005`](../../std/crypto/bcrypt.ts), [`std/regex.ts:4968`](../../std/regex.ts) |
| `r.expect(message)` | Prints only `message`; the error itself never reaches stderr | `nish_panic`, [`runtime/runtime.c:835`](../../runtime/runtime.c) |

`orReturn()` already passes an error through unchanged, so a propagated chain stays intact. Causes are lost only at a conversion, because conversion is awkward. `orReturn()` needs the caller's error type to match, so every mismatch is a hand-written `isErr()` branch, and in that branch dropping the original is the easiest thing to type.

The owner asked for one built-in error type that every program uses. It must be extensible and customisable, and it must carry everything a failure needs: a typed code, a message, the cause, structured context, a public or internal visibility, a timestamp and a location. It also needs factories, fluent enrichment, chain queries, a log serializer and a masked client form. The owner also asked that it build on TypeScript's own `Error`, so a Nish error reads as TypeScript to anyone who knows TypeScript. This revision of WP67 takes both in.

## Approach

Make TypeScript's `Error` the base every error shares, make keeping the cause the easy path, then make dropping it an error. This is the split Rust settled on: libraries keep typed errors, and applications use one general error with context.

1. **`Error` is the base, reached by `implements` (D14).** `Error` becomes a built-in interface with the prefix `name`, `message`, `cause`. Any class that `implements Error` declares those three as its first fields, then its own. That is how an error is extensible and customisable: its own fields, its own constructor, and the shared prefix every tool reads. `new Error(message, { cause })` works as in TypeScript.
2. **Applications use `Failure`.** It is a built-in class that `implements Error`: no import and no declaration. Every application can return `Result<T, Failure<MyCode>>` and get code, message, location, context and chain for free.
3. **Libraries keep typed errors.** A library error is a class that `implements Error`, with structured fields and a `cause`. `Failure.from`, `r.context`, `findCause` and the chain builtins accept it without loss.
4. **`r.context(...)` and `e.wrap(...)` convert and keep the original.** Converting and propagating become one line, with nothing to drop:
   ```ts
   const port = parsePort(text).context(ConfigCode.BadPort, "parsing the port").orReturn();
   ```
5. **Any other conversion must keep the cause, or it does not compile** (S6, D2). The diagnostic's fix is `.context(...)`.

### Why `implements`, not `extends`

`extends` was removed in WP25 because it bought a field prefix and member reuse but never polymorphism: dispatch is static, so a method called through the base ran the base's body. `implements` kept the prefix. For an error that is all a base is for: `name`, `message` and `cause` at the same offsets in every error, so one walk reads any chain. The two things `implements` cannot give are recovered without inheritance:
- **Which class a link is.** Once a `Failure` is widened to an `Error` link, its code, context and location are behind the prefix. A *class tag* on each error object (P3, S2) lets `findCause<C>`, `hasCode` and the renderers recover the class. It is a closed-world identity check, not a vtable: no method is dispatched through it.
- **Member reuse.** `Failure`'s builders are built in, and a library class writes its own constructor.

Under tsc, a class that `implements Error` is a valid `Error`: `cause: Error | null` is assignable to lib's `cause?: unknown`, and `stack?` is optional. So `npm run check`, `--emit-ts` output and native Nish agree on every program. `extends Error` comes back only if WP60 brings dynamic dispatch and a later WP revisits inheritance.

### From the TypeScript sketch to Nish

The request was sketched as a TypeScript class that extends `Error`. Each part maps onto Nish as follows. Where a part changes form, the reason is a language rule above.

| Sketch | In Nish | Why |
| --- | --- | --- |
| A generic class `<TCode extends string>` that extends `Error` | `class Failure<C> implements Error`, built in. `C` is a string enum. `Failure` with no argument is `Failure<FailureCode>`, and `FailureCode` has one member, `Internal = "INTERNAL"` | `extends` is refused (WP25); `implements` gives the same prefix and the same widening (D14). There are no literal types (NL1053), so a string enum is the closed, switchable code set, and a `switch` on `e.code` is exhaustive. No default type argument exists, so the checker special-cases the bare name (P8) |
| Extends `Error`, for tooling | Under `--emit-ts`, `new Error` is the native `Error` and `runtime/nish.mjs` defines `Failure` as a subclass of `Error` with the native `cause`, so Node, `util.inspect` and Sentry see a real `Error` | Native Nish tooling is `toLogJson` (S3) and `expect`'s chain (S4) |
| Readonly fields; builders return a new instance | Every `Failure` field is `readonly`, and `new Failure(...)` is refused in favour of the factories. `withContext`, `wrap` and `context` return a new `Failure`, and allocate only on the error path | Nish has `readonly` fields. A chain of `Failure` links can never be reassigned, so it can never loop. A user class's `cause` may still be mutable (D4) |
| `name` | `readonly name: string`, `"Failure"` on every `Failure` | The first field of the `Error` prefix |
| `code: TCode` | `readonly code: C` | — |
| `message: string` | `readonly message: string` | — |
| `cause: unknown` | `readonly cause: Error \| null`. A link is any class that implements `Error`, a `new Error`, or a `Failure` of any code, widened with no copy | There is no `unknown`. `Error` is the one type every link shares; the class tag recovers the rest (P3) |
| `context: Record<string, unknown>` | `readonly context: readonly FailureField[]`, where `FailureField` is `{ key: string; value: string }`, kept in insertion order | There is no `unknown`. A template literal turns any value into a string. Order is kept, and a repeated key is kept beside the first, which answers "preserve both" (D10) |
| `visibility: 'public' \| 'internal'` | `readonly public: boolean`. It is `false` unless the failure was made by `Failure.public` or `wrapPublic` | The only fail-closed default is internal (D11) |
| `timestamp: string`, captured at creation | Opt-in (D9). `e.withTime()` returns a new `Failure` stamped with `Date.now()`, and `toLogJson` writes it as ISO-8601 UTC. An unstamped failure has no time | Reading the clock is `CAP_CLOCK`. Stamping every failure would give that capability to every program that builds one |
| `location`, parsed from `stack` | `readonly location: string`: the call site of the factory, `wrap` or `context` call, as `src/users.ts:42:15` relative to the package root. It is a constant, so there is no stack walk and no runtime cost, as with Rust's `#[track_caller]` | There is no stack. The compiler knows the site (P9) |
| `captureStackTrace`, `setPrototypeOf` | Not needed | There is no prototype chain to fix, and the location is exact at compile time |
| The static factories `internal` / `public(code, message, cause?)` | `Failure.internal(code, message)` and `Failure.public(code, message)` | Built-in members, the way `Date.now()` is. A user class still has no `static` (P7) |
| The static `fromUnknown(e, code, message)` | `Failure.from(e, code, message)`, for `e` of any error type, kept as the cause | There is no `unknown` or `catch`. The error types are known statically |
| `withContext(data)` | `e.withContext(key, value)`, one pair a call, chainable | There are no object maps of `unknown` |
| `wrap(code, message, visibility?)` | `e.wrap(code, message)` and `e.wrapPublic(code, message)` | A bare boolean argument is unreadable at the call |
| `hasCode(code)` | `e.hasCode(code: string)`, true when the head or any `Failure` link has the code text | Codes are text below the head; the class tag finds the `Failure` links |
| `findCause(ctor)` | `findCause<C>(e): C \| null`, a builtin with an explicit type argument, for `C` any class that implements `Error` | There is no class value to pass, so the class is the type argument, which the checker supports (LANGUAGE.md, explicit type arguments) and the class tag answers (P11) |
| `toLogObject()` | `e.toLogJson(): string`, one JSON object with the cause chain as an array | Fields are strings and the walk stops at a visited link or after 64 (D4) |
| `toClientResponse()` | `e.toPublic(): PublicFailure { code; message }` and `e.toPublicJson()`. An internal head gives `INTERNAL` / `An unexpected error occurred` | Only the head's visibility counts, so wrapping a public failure in an internal one masks it |

### The surface, sketched

```ts
// Built in, no import. Shapes only: P6 decides where the bodies live.
interface Error {                    // TypeScript's own, as Nish sees it (P1)
  name: string;
  message: string;
  cause: Error | null;
}
// new Error(message) and new Error(message, { cause }) are built in (P2).

enum FailureCode { Internal = "INTERNAL" }

class FailureField { readonly key: string; readonly value: string; }

class Failure<C> implements Error {  // C: a string enum, or string
  readonly name: string;             // "Failure"
  readonly message: string;
  readonly cause: Error | null;      // the Error prefix ends here
  readonly code: C;
  readonly public: boolean;
  readonly location: string;         // "src/users.ts:42:15"
  readonly context: readonly FailureField[];
  readonly time: f64 | null;         // unix ms, set only by withTime (D9; representation per P10)

  // Failure.internal(code, message), Failure.public(code, message), Failure.from(e, code, message)
  withContext(key: string, value: string): Failure<C>;
  withTime(): Failure<C>;            // reads the clock: CAP_CLOCK
  wrap<D>(code: D, message: string): Failure<D>;
  wrapPublic<D>(code: D, message: string): Failure<D>;
  hasCode(code: string): boolean;
  toLogJson(): string;
  toPublic(): PublicFailure;
  toPublicJson(): string;
}

// Free builtins over any error type E.
findCause<C>(e: E): C | null;        // C implements Error
errorChain(e: E): string[];
errorText(e: E): string;
```

A library error, extended its own way:

```ts
class DbError implements Error {
  readonly name: string = "DbError";
  message: string;
  cause: Error | null;
  sqlState: string;                  // its own fields follow the prefix
  constructor(message: string, sqlState: string, cause: Error | null) { … }
}
```

The request's example, in Nish:

```ts
enum UserCode { DbTimeout = "DB_TIMEOUT", NotFound = "USER_NOT_FOUND" }
enum CheckoutCode { Failed = "CHECKOUT_FAILED" }

const findUser = (id: string): Result<User, Failure<UserCode>> => {
  const row = db.queryUser(id)                       // Result<User | null, DbError>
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

// Later, at a retry boundary:
const db = findCause<DbError>(err);                  // DbError | null
```

`r.expect("checkout")` on that error prints, one link per line. A `Failure` link renders as `CODE: message (location)`, any other link as `name: message`:

```
checkout: CHECKOUT_FAILED: Unable to verify customer account (src/checkout.ts:14:29)
caused by: USER_NOT_FOUND: User does not exist (src/users.ts:9:16)
```

The walk reads only the `Error` prefix and the class tag, so it is direct code, it needs no vtable, and it does not wait on WP60 (D5).

## WP67 S0 — the proposal (docs only)

**Owns:** `docs/wp67-error-causes.md` (new), `docs/MASTER_PLAN.md`, `docs/README.md`, the plan file (S0's todos and the P1 to P12 answers it records). Probe programs that answer a precondition are run locally and cited, never committed.

This stage is one PR and changes docs only, the way WP62 and WP66 began. It writes [`docs/wp67-error-causes.md`](../../docs/wp67-error-causes.md) and registers it in `docs/MASTER_PLAN.md` and `docs/README.md`, as `docs/wp66-c-headers.md` is. There is no `docs/roadmap/` page: `main` retired those in #1998, and the sub-issues of #2576 track the stages. The design note carries the Approach's mapping table, with every row checked against main.

**Inventories.**
- **std sites.** The plan's first grep found 54 `Err(` lines in 8 std files; S0's inventory (`docs/wp67-error-causes.md` §4.1) counts 159 lines in 22 files. The inventory sorts each one, and each null-fault site such as fetch's, into one of four kinds: pass-through, conversion that keeps the cause, conversion that flattens it, or conversion that drops it. S5 and S6 are measured against this list.
- **Guard hits.** Count where the S6 guard would fire in `std/`, `examples/`, `tests/cases`, `tests/link` and the guide's `nish:ok` snippets. That count sizes S6.

**Preconditions.** Each is answered with a test or a citation:

| | Question | Why it matters |
| --- | --- | --- |
| P1 | Can the checker hold `Error` as a built-in interface with the prefix `name`, `message`, `cause: Error \| null`, where an interface field is a nullable reference to its own interface? `runtime/nish.d.ts` must not redeclare `Error` (lib's `cause?: unknown` would clash), so does `npm run check` accept every implementer against lib's `Error`? On a value typed `Error`, tsc sees `cause` as `unknown`, so code that walks `e.cause` through `Error` does not type-check: is every walk in std and the guide a builtin (`errorChain`, `findCause`) or a class's own `cause` field? No `Error` or `ErrorOptions` is declared in std, src, examples, tests or runtime today (checked) | The base |
| P2 | How is `new Error(message, { cause })` lowered, given `new` on an interface is refused? Is the options literal typed from context, and may `cause` be any error type, widened to `Error` (a string or enum error becomes a `new Error` link)? What layout does a bare `new Error` object have, and does it carry the class tag? | Building an `Error` |
| P3 | **The class tag.** How does a walk learn a link's class once it is widened to `Error`? (a) A hidden header word before field 0 on every object of a class that implements `Error`, holding a per-class id. (b) No header: the compiler owns each implementer's `name` initialiser (`readonly name = "<Class>"`) and compares the constant's address. Choose one, and show it keeps the prefix for a class that also implements other interfaces, costs nothing for a class that does not implement `Error`, and survives `--emit-ts` (there, `instanceof`) | `findCause`, `hasCode`, rendering |
| P4 | How do `src/emit-ts/*.ts` lower a builtin, a built-in constructor and a Result method, and must an untyped walk refuse them (`walk.missType()`)? | `--emit-ts` |
| P5 | Can expect's panic print a chain without allocating? `panics_oom` panics with no memory left. | S4's runtime design |
| P6 | Where do `Failure`'s bodies live: emitted by the compiler (`src/codegen/runtime.ts` and `runtime/nish.h`), or written in Nish as a prelude module linked only when a program names `Failure`? What does `Error` or `Failure` cost a program that never uses it? | Pay only for what you use. The serializers are easier to write in Nish |
| P7 | Can the checker give a built-in class members called as `Failure.internal(...)` while user classes still refuse `static`, and how does `--emit-ts` spell them? | The factories |
| P8 | Can the checker treat a bare `Failure` as `Failure<FailureCode>` with no general default type arguments, and accept `C` as a string enum or `string` only (constraint refusal otherwise)? Does `String(code)` lower for a generic `C`? Is the layout of `Failure<C>` the same for every string enum `C`, so a link's code reads as text? | The typed code |
| P9 | Does the checker know each call's module-relative path, line and column at the point it lowers a built-in call, and is that path the same in every build (no absolute path, so builds stay reproducible)? | `location` |
| P10 | How is an optional time stored (`f64 \| null`, or a sentinel if a nullable number is refused)? Does `withTime` give `CAP_CLOCK` only to programs that call it, which `tests/link/*/expected.caps.json` goldens move, and does wasm32 without a host clock have one? | `withTime` (D9) |
| P11 | Does `findCause<C>(e)` take its explicit type argument as a builtin (LANGUAGE.md, explicit type arguments, `f<i32>(x)`), refuse a `C` that does not implement `Error`, and under `--emit-ts` pass the class so the lowering is `instanceof C`? How does `findCause<Failure<DbCode>>` match: any `Failure` link, or one whose code is a member of `DbCode`? | `findCause` |
| P12 | A discriminated union's tag must be its first field (NL2523), but an implementer's first field is `name`. Can a union of classes that implement `Error` be an error type, with `name` as the discriminant, or by another route? If not, a library uses one class with a kind enum field, and the rule says so | Union errors |

**Decisions:**
- **D1, decided.** The field is named `cause`, matching ES2022 and `--emit-ts`.
- **D2, decided.** The guard is an error, not a warning. It has no opt-out: the only way past it is to keep the cause.
- **D3, decided.** Changing `expect`'s stderr is not treated as a breaking change for now.
- **D4, decided.** `Failure`'s fields are `readonly`, so a chain of `Failure` links cannot loop. A user class's `cause` may be mutable, so every walk (`errorChain`, `errorText`, `hasCode`, `findCause`, `toLogJson`, `expect`) also stops at a link it has already visited or after 64 links, and prints `(cause chain truncated)`.
- **D5, decided.** Do not wait for WP60. The `Error` prefix and the class tag cover every walk. The tag is an identity check, not dispatch.
- **D6, decided.** `src/` adopts causes for its own errors once the rolling freeze allows it (S8).
- **D7, decided.** `Error`, `Failure` and `r.context` are built in, so keeping the cause is the easy path.
- **D8, decided.** The code is generic over a string enum, `Failure<C>`. The bare name means `Failure<FailureCode>`. This is the request's generic `TCode` in the form Nish allows.
- **D9, decided.** The timestamp is opt-in. `e.withTime()` stamps a new `Failure` with `Date.now()`, so only a program that calls it holds `CAP_CLOCK`. `toLogJson` writes `time` only when it is set. A failure built without it has no time, and its log line can add one.
- **D10, decided.** Context values are strings, added one pair at a time and kept in order. A repeated key is kept, not overwritten. A typed value union is out of scope. Context never reaches `toPublic`.
- **D11, decided.** `toPublic` fails closed. Only a head made by `Failure.public` or `wrapPublic` shows its code and message. Everything else is `INTERNAL`, and no context, location or cause ever reaches it.
- **D12, decided.** std's error classes (`FetchError`, `SqliteError`, `PgError`, `ShmError`) keep their typed classes and `implements Error`, gaining `name`, `message` and `cause` as their first fields. They keep their structured fields (a status, a SQL state) rather than folding them into string context. Libraries stay typed; applications use `Failure`. Moving std to `Failure<FetchCode>` and the like was weighed and rejected: it loses those fields and is a larger break.
- **D13, decided.** The concrete type is named `Failure`, after Swift's `Result<Success, Failure>` and Scala's `Try` / `Failure`. `Error` is the base interface, not the concrete type (D14). The names weighed against it were `Report` (Rust's eyre and miette), `Problem` (RFC 9457), `NishError` (reads as an error from the compiler or runtime) and `BaseError` (implies subclassing; TypeScript's `Error` is already the base).
- **D14, decided.** The base is TypeScript's own `Error`, reached by `implements`, not `extends`. `implements` is WP25's prefix check, so every error shares `name`, `message` and `cause` at the same offsets and widens to `Error` with no copy. The class tag (P3) recovers the class behind a link. `extends`, `super` and overriding stay removed; inheritance is revisited only after WP60 lands dynamic dispatch, in its own WP.

## Owner decisions and S0's stage changes

These bind S1 to S7 and override the sketch above where they differ.

- **Q1 (#2578), decided: keep lib's `Error`.** No `tsconfig.json` change; `runtime/nish.d.ts` does not redeclare `Error`, and lib's `Error.cause` stays `unknown`. Errors are mostly classes that implement `Error` and declare their own typed `cause: Error | null`, as `Failure` does; a value typed only as `Error` is walked with `errorChain` and `findCause`.
- **Q2 (#2579, #2580), decided: the class comes from the declared type.** `findCause` takes its class from the declared type at the use, `const db: DbError | null = findCause(err)`. There is no call-site type-argument exception in the language; the `.d.ts` stays tsc-compatible through a generic. A bare `findCause(err)` with no declared type is refused. Every `findCause<C>(e)` spelling above reads as this form.
- **S1 (design note §10).** `new Error` is a checker-special constructor (P2); `Failure.internal` and friends are a built-in name special case (P7); the bare `Failure` and the string-enum constraint are special cases, not general default type arguments (P8); the bodies live in an implicitly imported std module (P6); LANGUAGE.md states that a union of `Error` implementers is refused and a kind enum field is the route (P12). Added: `Error`'s `name` is `readonly`, and an object literal or spread typed as `Error` or an implementer is refused, each with a negative. The `findCause` code moves to S2.
- **S2 (§10).** The tag is option (b), the address of the compiler-owned `name` constant, emitted without `unnamed_addr`. Added: an implementer's `name` is assigned nowhere but its own initialiser; a generic implementer of `Error` other than `Failure<C>` is refused with a new code; every other interface an implementer lists must declare `name` `readonly` (a new code; negatives for a plain, a wider and a generic interface). Changed: `time` is `timed: boolean` plus `time: f64` (P10), and `withTime` is refused on wasm32, with a negative.
- **S3 (§10).** `findCause`'s form per Q2; under `--emit-ts` it lowers to `instanceof`.
- **S5 (§10).** Measured against S0's 159 lines; main now has 209 `Err(` lines in 27 files, so S5 re-measures first. The sites moved: fetch 3587, bcrypt 2090, regex 6041 and 6046; add `handler.ts:2727` (flattens) and the four drops; `sqlite.ts:428` needs no change.
- **S6 (§10).** Reword NL2023's suggestion to offer `.context(...)`.
- **Fifth run (#2699 takeover).** S3 merged outside the run as #2707 (`88b1096c`). S4 and S5 both depend only on S3 and own disjoint hand-edited files, so they are built in parallel; S6 waits for both (it owns `src/**`, as S4 does), and S7 for S6. S4 also owns `std/failure.ts` for a non-allocating per-link render, and the `error-render` row of `docs/security/README.md`; its verification adds `budget` and `performance` (CLAUDE.md: a `src/` change runs `performance`, a runtime `.text` change moves its budget). #2702 (acceptance criterion 3, an Ok's allocation) is still open and binds no stage.
- **Sixth run (#2699 takeover, 2026-12-04).** S4 merged as #2727 (`00793430`). The owner decided on #2582 (comment 7406870566) to merge S5's #2726 once it takes in main and regenerates; the run does that through S5's worker and merges it at the gate with the decision's subject. S6 is built while S5 updates, against main, and takes in main once S5 lands, before it merges. The owner decided two follow-ups into this plan: #2741 (the heap-exhausted `expect` check, "built as one small stage or as part of S6") and #2702 (`r.context` on an `Ok` allocates; "fix it in S3", but S3 had merged, so S6 takes it as the next stage that owns the compiler, with `std/failure.ts`'s `context` bodies and the moved `res_context_*` goldens added to its Owns). S7 follows S6. S8 waits on a release carrying S1 to S6 and is not in this run.

- **Eighth run (#2699, 2026-12-05).** Run 7 closed out at its deadline; S6 merged afterwards through `/pr-land` as #2815 (`d11fc9c2`), closing #2583, #2702 and #2741. This run builds S7 alone. The owner decided on #2827 (comment 7430662116) that S7, which owns `docs/wp67-error-causes.md`, records in section 10 that `std/net/handler.ts` kept its string error (#2726's reason: "their message is the whole failure") and that the regex sites move to a `RegexError` per the #2826 decision; S7's PR carries `Fixes #2827`. #2826 (the `RegexError` itself) is a follow-up outside this plan. S8 waits on a release after v0.58.0, which shipped before S6 merged.

## WP67 S1 — the Error base, the error-type rule and the Failure core

**Owns:** `src/**`, new `std/failure.ts` (the implicitly imported module P6 places the bodies in), `runtime/nish.d.ts`, `runtime/nish.mjs`, `runtime/nish.h`, new `tests/cases/error_base_*`, `tests/cases/failure_core_*` and `tests/cases/res_context_*`, new `tests/link/error_*/**` and `tests/link/failure_*/**`, `docs/LANGUAGE.md`, `docs/guide/language/errors.md`, `docs/cookbook/**`, `docs/wp67-error-causes.md`, `tests/differential/emit-ts-known.txt`, the plan file (its own stage's todos), and its own entries in the shared files `tests/run.js`, `tests/nish-cmp.js` and `tests/differential/known-failures.txt`. Generated (regenerate, never hand-edit): `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` and its `scalar.config.json` routes, `docs/IR_COOKBOOK.md`, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `docs/reference/diagnostics/**`, `examples/break-web/help.ts`, `docs/site/break/**`.

**Depends on:** S0 merged (it answers P1, P2, P4, P6 to P9 and P12, which this stage builds on).

**The `Error` base.**
- `Error` is a built-in interface in the checker with the prefix `name: string`, `message: string`, `cause: Error | null` (P1). It is TypeScript's lib `Error` as Nish sees it: `stack` is not modelled, and `runtime/nish.d.ts` does not redeclare it.
- A class that `implements Error` declares those three as its first fields, in that order, checked as WP25's prefix. It widens to `Error` with no copy.
- `new Error(message)` and `new Error(message, { cause })` are a builtin constructor (P2). The options literal is typed from context. `cause` accepts any error type: an implementer or `Error` is widened, and a string or enum error becomes a `new Error` link with that text as its message. `name` is `"Error"`.
- LANGUAGE.md drops `Error` from what the checker refuses, and adds the base, the rule and the `Failure` surface under "Result and error handling".

**The error-type rule.**
- An *error type* is one of:
  - a `string`;
  - an enum;
  - `Error`;
  - a class that `implements Error`, `Failure<C>` among them;
  - a union of such classes, if P12 allows it.
- The rule is nominal through `implements`: a class with a `message` field that does not implement `Error` is not an error class. That is what makes `findCause` and the guard's kept forms checkable.
- There is one new code, for `Failure.from`, `context`, `errorChain`, `errorText` or `findCause` on a non-error type. It lands with a `tests/link` negative that has an `expected.err`. The `findCause` declared-type code is S2's (Q2).
- `Error`'s `name` is `readonly`, and an object literal or spread typed as `Error` or an implementer is refused, each with a negative (§10).

**`Failure`.**
- Its shape is the Approach's sketch: `class Failure<C> implements Error`, every field `readonly`. It is declared in [`runtime/nish.d.ts`](../../runtime/nish.d.ts) with a doc comment per member and `@param` / `@returns` (`node scripts/gen-reference.mjs --check`).
- It is placed where P6 decides. If the compiler lays it out, `src/codegen/runtime.ts` and `runtime/nish.h` change together.
- `new Failure(...)` is refused in favour of the factories. Assignment to a field is refused by `readonly`.

**Building one.**
- `Failure.internal(code, message)` and `Failure.public(code, message)` (P7).
- `Failure.from(e, code, message)`, where `e` is any error type, kept as the new head's `cause`: an implementer or `Error` is widened with no copy, and a string or enum error becomes a `new Error` link.
- `e.wrap(code, message)` and `e.wrapPublic(code, message)` build a new head whose cause is `e`.
- `r.context(message)` and `r.context(code, message)` return `Result<T, Failure<…>>`:
  - on Ok, the same value, with no allocation (`res_context_ok` shows it);
  - on Err, `Failure.from(r.error, …)`.

  They are checked and lowered beside `expect` in [`src/checker/result.ts`](../../src/checker/result.ts) and [`src/codegen/result.ts`](../../src/codegen/result.ts), and they join the surface table in LANGUAGE.md.

**`location`.**
- It is the call site of the factory, `wrap`, `wrapPublic`, `withContext` or `context` call that built this head (P9).
- It is a constant string relative to the package root, so it costs a pointer and no work.
- A binary's `.rodata` holds module paths. The design note and the guide say so.

**`--emit-ts`.**
- Every member is lowered through `walk.typeAt`, and `walk.missType()` is called when the walk is untyped (P4).
- `new Error` is the native `Error`. `runtime/nish.mjs` defines `Failure` as a subclass of `Error` with the native `cause`. A user class that implements `Error` stays a plain class, which tsc accepts as an `Error`.

**Done also means:** IR cookbook entries, a guide section, `docs/reference` regenerated, and the new cases registered as differential goldens. `src/` may not use any of this until a release ships it (S8).

## WP67 S2 — the class tag, context, timestamp and chain queries

**Owns:** `src/**`, `runtime/nish.d.ts`, `runtime/nish.mjs`, `runtime/nish.h`, new `tests/cases/error_tag_*`, `tests/cases/failure_context_*`, `tests/cases/failure_query_*` and `tests/cases/failure_time_*`, new `tests/link/error_*/**` and `tests/link/failure_*/**`, `std/failure.ts` (S1 placed `Failure`'s bodies there, P6), `bench/std-failure.*` and its `std-failure` row in `bench/instructions.json` (a fall, or a raise recorded with `--raise … --why`), `tests/emit-ts/records/failure-*` (new or existing), the `.ll`, `.out` and `--emit-panics` goldens of existing `tests/cases/*` whose IR the class tag or this stage's `Failure` changes move (S1's `error_base_*`, `failure_core_*` and `res_context_*` among them; regenerated with `UPDATE_GOLDENS=1 node tests/run.js <case>`, never edited by hand), the expected files of existing `tests/link/error_*/**` and `tests/link/failure_*/**` that this stage's change moves, `docs/LANGUAGE.md`, `docs/guide/language/errors.md`, the guide's capability page `docs/guide/using-nish/sandbox.md`, `docs/cookbook/**` and its hand-placed markers in `docs/IR_COOKBOOK.md`, `docs/wp67-error-causes.md`, `tests/differential/emit-ts-known.txt`, the plan file (its own stage's todos, and the fourth run's refinement it carries to main), and its own entries in the shared files `tests/run.js`, `tests/nish-cmp.js` and `tests/differential/known-failures.txt`. Generated (regenerate, never hand-edit): `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` and its `scalar.config.json` routes, `docs/IR_COOKBOOK.md`, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `docs/reference/diagnostics/**`, `examples/break-web/help.ts`, `docs/site/break/**`, `tests/emit-ts/**/*.expected.ts`.

**Depends on:** S1 merged.

**Refined for the fourth run.** S1 landed `Failure` in `std/failure.ts` with its `context`, `timed` and `time` fields already laid out (`timed` false, `time` 0, `context` empty), so this stage adds the members and the tag, not the fields. S1's round 1 needed the bench and emit-ts records above outside its list, so they are owned here from the start. Amended during the run: the tag moves the `.ll` goldens of S1's 19 cases, so their regeneration is owned too. `tests/differential/emit-ts-known.txt` is Node-version-specific: add this stage's own lines by hand, and regenerate the file only under the Node `.github/workflows/ci.yml` pins (26.13.1), never the container's Node 22.

- **The class tag.** Every object of a class that implements `Error`, `new Error` and `Failure` included, carries the tag P3 chose. A class that does not implement `Error` is unchanged, byte for byte. A class that implements `Error` and other interfaces keeps every prefix, shown by a case that widens it both ways. Under `--emit-ts` the tag is the JS class itself.
- **`withContext`.** `e.withContext(key, value)` returns a new `Failure` with the same head and cause, and the context array copied with the pair appended. `location` stays the original creation site.
- **`withTime`.** `e.withTime()` returns a new `Failure` with `timed` set and `time` from `Date.now()` (D9, P10). It is refused on wasm32, with a negative. It is the only `Failure` member that reads the clock, so `CAP_CLOCK` is recorded for the programs that call it in `src/capabilities/capabilities.ts`, the `tests/link/*/expected.caps.json` goldens that move, and the guide's capability page.
- **`hasCode`.** `e.hasCode(code)` compares `String(e.code)`, then the code of each link whose tag is `Failure`, with `code`. Other links have no code and are skipped.
- **`findCause`.** `const c: C | null = findCause(e)` takes `C` from the declared type (Q2), walks the head, then each `cause`, and returns the first link whose tag is `C`, narrowed to `C`, or `null` (P11). A bare `findCause(e)` with no declared type, or a `C` that does not implement `Error`, is refused with a new code and a `tests/link` negative. It accepts any error type for `e`; a string or enum head has no links and answers `null`.
- Both walks use D4's cycle check and 64-link cap.

## WP67 S3 — rendering a failure for people, logs and clients

**Owns:** `src/**`, `runtime/nish.d.ts`, `runtime/nish.mjs`, `runtime/nish.h`, new `tests/cases/err_chain_*` and `tests/cases/failure_render_*`, new `tests/link/err_*/**` and `tests/link/failure_*/**`, `std/failure.ts`, `bench/std-failure.*` and its `std-failure` row in `bench/instructions.json` (a fall, or a raise recorded with `--raise … --why`), new `tests/emit-ts/records/failure-*` and `tests/emit-ts/records/err-*`, `docs/LANGUAGE.md`, `docs/guide/language/errors.md`, `docs/cookbook/**` and its hand-placed markers in `docs/IR_COOKBOOK.md`, `docs/wp67-error-causes.md`, a new `docs/security/` record for the chain rendering and its `docs/security/README.md` row, `tests/differential/emit-ts-known.txt`, the plan file (its own stage's todos), and its own entries in the shared files `tests/run.js`, `tests/nish-cmp.js` and `tests/differential/known-failures.txt`. Generated (regenerate, never hand-edit): `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` and its `scalar.config.json` routes, `docs/IR_COOKBOOK.md`, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `docs/reference/diagnostics/**`, `examples/break-web/help.ts`, `docs/site/break/**`, `tests/emit-ts/**/*.expected.ts`.

**Depends on:** S2 merged (a `Failure` link is found by its tag).

**`errorChain` and `errorText`.**
- `errorChain<E>(e: E): string[]` and `errorText<E>(e: E): string` are free-function builtins:
  - declared in `runtime/nish.d.ts`;
  - checked in [`src/checker/builtins.ts`](../../src/checker/builtins.ts) beside `parseInt`;
  - listed in [`src/capabilities/capabilities.ts`](../../src/capabilities/capabilities.ts);
  - lowered per `E` in [`src/codegen/builtins.ts`](../../src/codegen/builtins.ts).
- Each link renders as follows:
  - a string is itself;
  - an enum member is its name;
  - a `Failure` link, found by its tag, is `CODE: message (location)`;
  - any other `Error` link is `name: message`;
  - after the head, the walk follows `cause` through the `Error` prefix.

**`toLogJson`.** One object, with keys in this order:
- `name`, `code`, `message`, `public` and `location`;
- `time`, as ISO-8601 UTC, only when `withTime` stamped it;
- `context`, as an object (a repeated key becomes an array of its values in order);
- `cause`, as an array of link objects, head first: a `Failure` link has the same shape, and any other link has `name` and `message`.

Every string goes through the same escaping `std/json` uses. The output is one line, for Pino, Datadog and the like.

**`toPublic` and `toPublicJson`.** Per D11.

**Escaping and bounds.** Causes carry peer text (an HTTP reason phrase, a TLS alert, a SQLite message), so each `errorText` and `expect` link escapes C0 controls and DEL. This is attacker-facing output, so it lands with a `docs/security/` record and its `docs/security/README.md` row. The record states:
- the escape;
- the cycle check and the 64-link cap;
- `toPublic`'s masking.

Each bound cites the check that fails without it. `node scripts/security-scope.mjs` must pass.

## WP67 S4 — expect prints the error and every cause

**Owns:** `src/**`, `runtime/runtime.c`, `runtime/runtime-wasm.c`, `runtime/nish.h`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md` (its runtime rows), new `tests/cases/res_expect_chain*`, the `.ll` and `--emit-panics` goldens of existing `tests/cases/*` whose `expect` IR moves, `docs/guide/language/errors.md`, `docs/LANGUAGE.md`, `docs/cookbook/**`, `docs/wp67-error-causes.md`, the S3 security record, the plan file (its own stage's todos), and its own entries in the shared files `tests/run.js`, `tests/nish-cmp.js` and `tests/differential/known-failures.txt`. Generated (regenerate, never hand-edit): `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` and its `scalar.config.json` routes, `docs/IR_COOKBOOK.md`, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `docs/reference/diagnostics/**`, `examples/break-web/help.ts`, `docs/site/break/**`.

**Depends on:** S3 merged (each link renders as S3 does).

`r.expect(m)` on an Err writes `m: <link 0>`, then one `caused by: <link n>` line per further link, rendered as S3 does. The first-panic claim, `NISH_FUZZ_ABORT` and exit 1 are all unchanged.

A joined string would need a heap allocation, and `panics_oom` must still be able to panic. So the runtime gains a panic that writes in pieces (P5):
1. Claim the first panic.
2. Write each piece straight to fd 2.
3. Exit.

It is added to [`runtime/runtime.c`](../../runtime/runtime.c) and reserved in `src/capabilities/c-symbols.ts` (`node tests/run.js c-symbols`). If `.text` grows, the budget in `tests/runtime-budgets.js` and its `docs/wp7-runtime.md` row move too. [`runtime/runtime-wasm.c`](../../runtime/runtime-wasm.c) gets the same entry: under wasm-host it emits each piece through `NISH_PANIC_MESSAGE` (runtime-wasm.c:590), and without wasm-host it stays a trap.

`panic(message)` does not change. `tests/cases/res_expect_chain` asserts the stderr text and exit status, and `panics_expect` and `panics_oom` keep passing. Every `expect` site's IR moves, so the goldens, the `--emit-panics` goldens and the `DECLARED` entries in `tests/nish-cmp.js` move with it.

## WP67 S5 — std keeps every cause

**Owns:** `std/net/fetch.ts`, `std/net/handler.ts`, `std/temporal.ts`, `std/term-pixels.ts`, `std/crypto/bcrypt.ts`, `std/crypto/bcrypt-batch.ts`, `std/regex.ts`, `std/sqlite.ts`, `std/net/postgres*.ts`, `std/sync/shm.ts`, `std/sync/ring.ts`, `std/term-io.ts`, the `docs/security/*.md` records whose scope names those files and their `docs/security/README.md` rows, the `docs/guide/` pages that quote those modules' error text, new `tests/cases/` and `tests/link/` cases for each module's chain, the `std/<file>.ts:LINE:COL` pins in `tests/` and `docs/` that its line moves shift, the plan file (its own stage's todos), and its own entries in the shared files `tests/run.js`, `tests/nish-cmp.js` and `tests/differential/known-failures.txt`, `bench/instructions.json` (its own rows, and only a fall). Generated (regenerate, never hand-edit): `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` and its `scalar.config.json` routes, `docs/IR_COOKBOOK.md`, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `docs/reference/diagnostics/**`, `examples/break-web/help.ts`, `docs/site/break/**`.

**Depends on:** S3 merged (its cases reach the original through `findCause` or `errorChain`).

Per D12, std keeps its typed classes and each one `implements Error`.

| Site | Today | After |
| --- | --- | --- |
| [`std/net/fetch.ts:3288`](../../std/net/fetch.ts) | `FetchError(fault.code, "${name}: ${fault.text}")`. The code is kept and the fault's text is flattened. | `HttpClientFault` (fetch.ts:1698, not exported today) implements `Error`, is exported with doc comments and becomes the cause. S5 decides whether the flattened text stays, and checks the `FetchSyncClient.errorText` path (fetch.ts:2201). |
| [`std/crypto/bcrypt.ts:2005`](../../std/crypto/bcrypt.ts) | ``Err(`bcrypt: lane ${k}: ${why}`)`` | An error carrying the lane and the original |
| [`std/regex.ts:4968`](../../std/regex.ts) | ``Err(`regex: ${p.error} at byte ${p.errorAt}`)`` | An error carrying the message and the byte offset |
| `FetchError`, `SqliteError`, `PgError`, `ShmError` | Plain classes with no `name` or `cause` | `implements Error`: `name`, `message`, `cause` first, then the existing fields (D12). A `cause` is set only where S0 found an underlying failure |
| Pass-through: bcrypt.ts:875, 896, 1861, 1923, 2076, bcrypt-batch.ts (per S0) and term-io.ts:1035 | `Err(x.error)` | Unchanged; they already keep the chain |

Moving fields to make room for the `Error` prefix, or turning a string error into a class or a `Failure`, is a breaking API change on 0.x (`feat(...)!`). Its release-note words go into `DECLARED`, and the squash subject carries them. Each touched file's `docs/security/` record and its README row are updated, and any `std/*.ts:LINE:COL` pins that move are regenerated.

**Landed (S5).** Re-measured on main at 713d71961: 338 `Err(` lines in 34 std files. Decisions:

- `HttpClientFault` is exported, implements `Error` (its `text` is now `message`), and is `FetchError`'s cause. `FetchError` keeps `text` as an alias of `message` so existing readers still compile; `FetchSyncClient.errorText` stays, since it is the sync client's own out-parameter, not a `Result`.
- `SqliteError`, `PgError` and `ShmError` implement `Error` with a null `cause`: the SQLite code, the server's response and the errno are where each failure starts. Every existing field keeps its type and mutability.
- bcrypt's parse errors are built once, where they are found: `bcryptParse` and `bcryptParseHash` take the lane and answer `bcryptWhy(lane, reason)`, and every caller passes the `Err` up whole, so neither the old 915 nor the old 2090 reads a narrowed error into a template. The text is unchanged and there is no cause. The 374 parse error and temporal 1961 have no underlying failure, so they get no cause.
- `sqlite.ts` `reopenCursor` reads the close's code out before building its `SqliteError`, so all three std hits in S0's guard inventory (bcrypt 2090, sqlite 456, term-pixels 371) are guard-clean; term-pixels' was already a pass-through.
- regex compile errors and `handler.ts` stay strings: the message and byte offset are the whole failure.
- term-io's raw-mode refusal now carries the runtime's errno; no test reaches it (recorded in `docs/security/term.md`).
- One `tests/link/std_*_cause` case per changed module: fetch, sqlite, shm and postgres show `findCause` or `errorChain` reaching the std error; bcrypt and term-pixels have no cause, so theirs pin the message text, and their records say "Untested until S6" for the shape.

## WP67 S6 — the guard against a dropped cause

**Owns:** `src/**`, new `tests/link/` negatives and positives for the guard, every file under `examples/`, `tests/cases/`, `tests/link/` and `docs/guide/` that S0's guard-hit inventory names (re-counted on main with S5 in), `docs/LANGUAGE.md`, `docs/wp67-error-causes.md`, `std/failure.ts` (only the Ok arm of each `context` body, #2702), the `.ll`, `.out` and `--emit-panics` goldens of existing `tests/cases/res_context_*` that the Ok-arm change moves, `bench/std-failure.*` and its `std-failure` row in `bench/instructions.json` (only a fall), `docs/security/error-render.md` and its row in `docs/security/README.md` (ERRR-5, #2741), the plan file (its own stage's todos, and the sixth run's refinement it carries to main), and its own entries in the shared files `tests/run.js`, `tests/nish-cmp.js` and `tests/differential/known-failures.txt`. Generated (regenerate, never hand-edit): `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` and its `scalar.config.json` routes, `docs/IR_COOKBOOK.md`, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `docs/reference/diagnostics/**`, `examples/break-web/help.ts`, `docs/site/break/**`.

**Depends on:** S5 merged (std lands clean first).

**Two owner decisions folded in (sixth run).**
- **#2702, an `Ok` that allocates.** `r.context(...)` on an `Ok` returns `r` itself instead of building `Ok(r.value)` (`std/failure.ts`, each `context` body; three on main at lines 330, 355 and 379). A `.ll` check pins that the `Ok` arm calls no `nish_alloc_struct`, and the IR move gets its nish-cmp `DECLARED` entries. Acceptance criterion 3 keeps "an Ok allocates nothing".
- **#2741, `expect` with the heap exhausted.** A Linux-only `tests/run.js` check, built on the `ulimit -v` / `RLIMIT_AS` pattern of runtime-region's oom-unlocks, exhausts the heap, fails an `expect` on a chain, and asserts the exact stderr and exit 1. ERRR-5 in `docs/security/error-render.md` becomes Fixed, citing the check.

The PR's body carries `Fixes #2702` and `Fixes #2741` beside `Fixes #2583`.

**What it checks.** Inside a branch where `r` is narrowed to its error arm (`isErr()`, `!r.ok`, or the else of `isOk()`), a `return Err(x)` is a compile error (D2) unless the original is *kept*. Kept means exactly one of:
- `x` is `r.error` itself;
- `x` is `r.error.wrap(...)` or `r.error.wrapPublic(...)`, with any number of `.withContext(...)` or `.withTime()` calls after it;
- `x` is `Failure.from(r.error, …)`;
- `x` is `new Error(message, { cause: r.error })`, or `new Error(r.error)` for a string error (a message must be a string, so an enum error is kept through `{ cause: r.error }`);
- `x` is a `new C(...)` for a class `C` that implements `Error`, whose argument for the parameter the constructor assigns to `this.cause` is `r.error`.

Writing `return r.context(...)` in place of the branch is the shortest kept form. Reading `r.error` anywhere else, such as in a template literal, `.length` or `startsWith`, does not count. So the flattening at bcrypt.ts:2005 is caught.

**The message and its fix.**
- The message is `` the failure in `r` is dropped: keep `r.error` as the new error's `cause`, or write `r.context(…)` ``.
- When the function returns `Result<T, Failure<…>>`, the `--json` fix rewrites the branch to `.context(...)`.

**Placement.** The check sits beside `narrowResultTest` in [`src/checker/result.ts`](../../src/checker/result.ts), with the next free code in `src/diagnostics/codes.ts`.

**NL2023 (design note §10).** Its suggestion (`src/checker/result.ts:266`, `src/diagnostics/codes.ts:1114`) teaches the drop; reword it to offer `.context(...)`, and grep its old wording across `tests/` and `docs/`. S0 counted nine guard hits, five of them guide snippets; `src/` has none.

**Out of its reach.** A null-fault site (fetch's `res === null` with an out-parameter fault) is not a narrowed Result, so S5 fixes those by hand.

**Landing clean.** S5 lands first. S6 fixes every hit S0 counted in the same PR. A change that makes a compiling program refuse adds `file: "exit"` `DECLARED` entries for each corpus program it flips.

## WP67 S7 — the user guide and the agents' idiom

**Owns:** `docs/guide/**`, `docs/AI.md`, `docs/wp67-error-causes.md`, `docs/README.md`, the plan file (its own stage's todos), and its own entries in the shared files `tests/run.js`, `tests/nish-cmp.js` and `tests/differential/known-failures.txt`. Generated (regenerate, never hand-edit): `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` and its `scalar.config.json` routes, `docs/IR_COOKBOOK.md`, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `docs/reference/diagnostics/**`, `examples/break-web/help.ts`, `docs/site/break/**`.

**Depends on:** S6 merged.

[`docs/guide/language/errors.md`](../../docs/guide/language/errors.md) gains an `Error` section, a `Failure` section and a rewritten "Passing a failure up".

The `Error` section covers `new Error(message, { cause })`, writing a class that `implements Error` with its own fields, why it is `implements` and not `extends` (a short pointer to WP25), and `findCause<C>`.

The `Failure` section covers:
- codes as a string enum;
- the factories, `wrap` and `context`;
- `withContext` and `withTime`;
- `location`;
- `hasCode`;
- `toLogJson` for logs, and `toPublic` at an HTTP boundary.

"Passing a failure up" teaches `Failure` for applications and a class that implements `Error` for libraries.

The page also covers the rest:
- The `ConfigError.BadPort` example keeps its cause.
- It shows `errorText`, the new `expect` output and a `nish:err` block for the guard.
- Every page that shows `expect` output, an old std error message or the old "Unsupported type reference `Error`" refusal is grepped and updated, along with the `docs/AI.md` idiom.

**Section 10 of the design note (owner's decision on #2827).** `docs/wp67-error-causes.md` lists `std/net/handler.ts:2727` and `std/regex.ts:6041`/`6046` among the sites S5 changes; S5 left all three as strings. S7 records the departure in section 10: the handler site stays a string because its message is the whole failure (#2726), and the regex sites move to a `RegexError` that implements `Error` with the message and byte offset, per the decision on #2826, in a follow-up outside this plan. The PR carries `Fixes #2827`.

## WP67 S8 — the compiler keeps its own causes

**Owns:** `src/**`, the plan file (its own stage's todos), and its own entries in the shared files `tests/run.js`, `tests/nish-cmp.js` and `tests/differential/known-failures.txt`. Generated (regenerate, never hand-edit): `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `docs/reference/**` and its `scalar.config.json` routes, `docs/IR_COOKBOOK.md`, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `docs/reference/diagnostics/**`, `examples/break-web/help.ts`, `docs/site/break/**`.

**Depends on:** S1 to S6 merged and shipped in a release that is the seed in `build/seed/` (the rolling freeze). Not buildable before that release.

**As built (owner's decision on #2576): closed as met, nothing to change.** 0.59.0 shipped S1 to S6 and is the seed. Its NL2851 refuses a dropped cause in every module but `std/failure.ts`, and the seed builds `src/`, so `src/` already compiles under the guard with zero hits. The inventory is empty. `src/` builds no `Err(...)`, and its three `Result` locals convert none:
- `src/break/director.ts` and `src/break/break.ts` (`fb.tryResize`) return on `Err`.
- `src/break/break.ts` (`runTerminal`) prints a fixed sentence.

Section 10 of the design note records this.

Per D6, the compiler adopts causes for its own errors once the rolling freeze allows it. `src/` may not use `Error`, `Failure`, `context`, `findCause`, the chain builtins or a guarded `cause` until a release ships them and that release is the seed. S8:
1. waits for that release;
2. lists every place `src/` converts one Result error into another;
3. keeps the cause at each one;
4. turns the guard on for `src/`.

## Out of scope

- `extends`, `super` and overriding, `Error` included. Inheritance stays removed (WP25); a later WP may revisit it once WP60 lands dynamic dispatch.
- `throw`, `try`, `catch`, `instanceof` as an expression and `AggregateError`. `findCause<C>` is the one class test.
- Stack traces and `stack`. `location` per link is the replacement.
- Making a user class a real JS `Error` under `--emit-ts`. Only `new Error` and `Failure` are native there; a user implementer is a plain class that tsc accepts as an `Error`.
- Typed context values (numbers, booleans, nested objects). A value is a string.
- `map`, `andThen` and `orElse`.
- Implicit conversion (`From<E>`). `context` and `wrap` are explicit calls.
- Compiler diagnostics' own related-notes field.
- N-API bridging of class errors, which today carries only number and boolean payloads.

## Tests

- **S1.**
  - `tests/cases/error_base_{new,new_cause,implements,widen,cause_string,emit_ts}`, `failure_core_{internal,public,from_string,from_enum,from_class,from_failure,wrap,location,readonly}` and `res_context_{ok,string,enum,class,failure,code}`, each with a `.ll` golden, an `llvm-as` pass and a `.out`. Mirror `res_basic`, `res_propagate` and `res_unwrap`.
  - `res_context_ok` shows the Ok arm allocates nothing.
  - `error_base_implements` shows an implementer under `npm run check` and widened to `Error` with no copy in its `.ll`.
  - `failure_core_readonly` is a negative for field assignment and for `new Failure`.
  - The two new codes, each provoked by a `tests/link` negative with an `expected.err`, plus a negative for a class that implements `Error` with its fields out of prefix order.
- **S2.** `error_tag_{class,multi_interface,plain_unchanged}`, `failure_context_{order,repeat,copy}` (the old failure is unchanged after `withContext`), `failure_query_{has,has_skips_plain,find,find_none,find_failure,cap,cycle}`, plus `failure_time_{stamped,unstamped}` and the `tests/link` caps golden showing `CAP_CLOCK` only where `withTime` is called.
- **S3.**
  - `err_chain_{string,enum,error,class,failure,mixed,cycle,cap,escape}` and `failure_render_{log_json,log_json_mixed,public,internal_masked,wrapped_public_masked}`.
  - The security record's checks: escape, cycle check, cap and masking, each failing with its guard removed.
- **S4.** `tests/cases/res_expect_chain` (stderr and exit 1), mirroring `panics_expect`. `panics_oom` must still pass.
- **S5.** For each changed std module, a case that provokes the failure and asserts that `findCause` or `errorChain` reaches the original link.
- **S6.**
  - `tests/link` negatives, each with an `expected.err`: one per narrowing spelling, plus one for an interpolated `r.error`.
  - Positives for each kept form, `new Error(…, { cause: r.error })` among them.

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
