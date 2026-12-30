---
name: WP24 — async/await, the deferred N-API Async surface
overview: WP24 is superseded by WP49, which built async/await. Its last box, strings, arrays and a by-value Result through the N-API shim's name-Async exports, moved to WP97 S3.
spec: docs/wp24-async.md
priority: 80
labels: [deferred]
issue: 1918
stages:
  - id: napi-async-values
    title: WP24 S4 — strings, arrays and a by-value Result through the N-API Async exports (moved to WP97 S3)
    goal: A --emit-napi-async export taking or returning a string, an array or a by-value Result works through name-Async by a malloc-ed copy, with its security record.
    verification: node tests/run.js napi && node scripts/security-scope.mjs && npm run lint
    status: cancelled
    labels: [deferred]
    issue: 1959
    todos:
      - id: napi-async-copy
        content: Pass strings and arrays across the name-Async shim through a malloc-ed copy in the --emit-napi-async emitter — see WP24 S4 strings arrays Result
        status: cancelled
      - id: napi-async-result
        content: Answer a by-value Result through name-Async in the shape the owner picks — see WP24 S4, Decision needed — the Result's error arm
        status: cancelled
---

# WP24 — async/await, the deferred N-API Async surface

## Context
`--emit-napi-async`, `async`/`await` (by WP49) and `await sleep(ms)` have landed; see [the design note](../../docs/wp24-async.md). The package is superseded, and its last box, S4 below, moved to WP97 S3 ([#2719](https://github.com/amritk/nish/issues/2719)), which builds it.

## WP24 S4 — strings, arrays and a by-value Result through the N-API Async exports
Spec: [design note §5.1](../../docs/wp24-async.md#51-a1--an-asynchronous-n-api-export-the-one-item-recommended--built) and [§10](../../docs/wp24-async.md#10-open), which listed strings and arrays across `<name>Async` through a `malloc`ed copy, and a by-value `Result`, as open. **Moved to WP97 S3** ([#2719](https://github.com/amritk/nish/issues/2719)), whose web-framework addon is the program that needed it. S3 takes the requirements below as they stand, and #1959 closes when it lands. Nothing is left to pick up here.

Before WP97 S3 (seed 0.73.0, `nish n.ts --threads --emit-napi-async shim.c`): an export taking a `string` or an `i32[]`, or returning `Result<i32, i32>`, got its synchronous wrapper and no `<name>Async`; `src/interop/napi.ts` named why in a comment, and the compile did not say so.

What the stage must hold to:
- **The copy is the cost, and it is named.** Each string or array argument is one `malloc` and one `memcpy` per call on the JS thread, freed in `complete` on every path, rejected ones included; a string or array result is copied out of the worker's arena before `execute` releases it, and freed after `complete` boxes it. A scalar-only export's `<name>Async` must not change: its IR stays byte-identical, and the wrapper, struct and callbacks its shim has for it are the same text apart from the names, which a `tests/run.js` check pins.
- **Strings cross as UTF-8 bytes** (`napi_get_value_string_utf8` and `napi_create_string_utf8`), as the synchronous wrapper reads them; the copy's length is the UTF-8 byte count, never a UTF-16 unit count.
- **A typed array is copied too**, never borrowed across the worker: §5.1's rule that a borrow lives only for one callback stands.
- The N-API array argument is already in [bytes.md](../../docs/security/bytes.md)'s scope; the copy, its free on each path, and a detached buffer during the call go in that record or a new one, with the check that fails without each guard.

### Decision needed — the Result's error arm

The synchronous wrapper answers a by-value `Result` as an object `{ ok, value }` or `{ ok, error }` (the shim sets `"ok"`, then `"value"` or `"error"`). The todo as first written rejected the promise on the error arm instead. Options:
1. **`<name>Async` resolves with the same `{ ok, value | error }` object the synchronous wrapper returns, and rejects only for a bad argument, as today (Recommended).** One export has one error convention in JavaScript, whichever twin is called; a caller switching `f` to `await fAsync` changes no error handling, and no `Error` object is made for an expected failure.
2. Reject on the error arm, with the error value as the rejection. A JavaScript caller then reads the same `Result` two ways, `.ok` on one twin and `catch` on the other, and every expected failure builds an `Error`.

If this is skipped, the stage takes option 1. WP97 S3 took option 1.

Files: `src/interop/napi.ts` (`napiAsyncWrapper`), `docs/security/napi.md`.
