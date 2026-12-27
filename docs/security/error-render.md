# Rendering an error chain: `errorChain`, `errorText`, `toLogJson`, `toPublic`, `expect`

The record for WP67 S3 and S4, the code that writes an error's chain of
causes out for a person, a log or a client, and the panic `expect` prints
on an `Err`. It says what was checked, how, what was found, and which test
pins each answer. The S3 `file:line` anchors are at the S3 branch's own
`std/failure.ts`, on top of `main` `ae3e7873`; the S4 ones are at the S4
branch's `runtime/runtime.c` and `runtime/runtime-wasm.c`.

## Scope

| File | What |
| --- | --- |
| `std/failure.ts` | The rendering section: `escapeControls`, `jsonQuote`, `renderLink`, `renderChain`, `failureErrorChain`, `failureErrorText` and their `Text` and `Enum` twins, `contextJson`, `isoTime`, `failureMembers`, `failureToLogJson`, `failureToPublic`, `failureToPublicJson` and `PublicFailure` |
| `src/checker/checker.ts` | `importFailure` and `importFailureCall`, which rewrite each spelling into a call of those bodies, and their arity and argument checks (NL2847, NL2831) |
| `src/emit-ts/failure.ts` | `renderCall` and `unrewritten`, the same calls under `--emit-ts` |
| `runtime/runtime.c` | `nish_say`, `nish_say_escaped` and `nish_panic_chain` (S4), which print `expect`'s message, the error and its causes to stderr natively |
| `runtime/runtime-wasm.c` | `nish_chain_put`, `nish_chain_escaped` and `nish_panic_chain_at` (S4), the same lines gathered for the `wasm32` host |
| `src/codegen/result.ts` | `emitExpectPanic` (S4), which passes `expect`'s error to `nish_panic_chain` |

## Threat model

A cause carries text the program did not write: an HTTP reason phrase, a TLS
alert, a SQLite message, a peer's JSON error. `errorText` goes to a terminal
or a plain-text log, `toLogJson` to a log a machine parses, and `toPublic` to
the client that may have caused the failure. The attacker controls a message
or a code text somewhere in the chain, and wants to:

- forge a log line or move a terminal's cursor with a control byte;
- break out of a JSON string in `toLogJson` or `toPublicJson`;
- hang or exhaust the program with a chain that never ends;
- learn what an internal failure says through `toPublic`.

`expect`'s panic (S4) writes the same links to stderr, where a terminal or a
log collector reads them, at a point where the program may be out of memory.
The attacker wants the same first three there, and also to make the panic
allocate, so a panic under memory pressure says nothing.

## Method

- Read each walk (`renderChain`, `failureToLogJson`) and listed what ends it.
- Wrote cases for each property, then removed each guard from
  `std/failure.ts` in turn and ran the case against it: the escape test in
  `escapeControls`, each half of each walk's stop test, and the `e.public`
  test in `failureToPublic`. Each case's output changed; the runs are listed
  under Properties.
- Compared `jsonQuote` with `nish/json`'s `jsonStringifyString` over every
  byte below 128 and over mixed strings, and removed an escape from
  `jsonQuote` to see the comparison fail.
- For S4, read `nish_panic_chain` and `nish_panic_chain_at` for every call
  they make, listed what ends the walk, then removed the escape test in
  `nish_say_escaped`, the `visited` test and the `count` cap in
  `nish_panic_chain` in turn, rebuilt, and ran `node tests/run.js
  res_expect_chain` against each. Then dropped DEL from the escape test,
  and made each escaped write of a code, a message and a text error a
  plain `nish_say` in turn; each run failed its arm. The runs are listed
  under Properties; the escapes no run reaches are ERRR-6.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| ERRR-1 | Low | `std/failure.ts:599` (`escapeControls`) | A backslash is kept as it is, so a message that already holds the four characters `\x0a` renders the same as one that held a newline. A reader cannot tell the two apart, though neither starts a line | **Open, recorded.** Escaping the backslash too would change every Windows path a message quotes; the line stays one line either way |
| ERRR-2 | Low | `std/failure.ts:599` (`escapeControls`) | Only C0 and DEL are escaped. The C1 controls written as UTF-8 (`U+0080` to `U+009F`, two bytes each) and the bidirectional overrides (`U+202A` to `U+202E`, `U+2066` to `U+2069`) pass through. A terminal that reads 8-bit C1 in UTF-8 can take `U+009B` as CSI, and an override can reorder what a reader sees | **Open, recorded.** No test reaches either; `toLogJson` and `toPublicJson` keep them too, as `JSON.stringify` does |
| ERRR-3 | Low | `runtime/runtime-wasm.c:604` (`nish_chain_buf`) | On `wasm32` the panic is gathered into a 4,096-byte static buffer, because the host throws on the first import call, and a longer chain is cut at the buffer's end with no `(cause chain truncated)` line. 64 links of long messages exceed it | **Open, recorded.** The text is cut, never overrun (`nish_chain_put` tests the length per byte); natively nothing is cut. No test reaches the cut |
| ERRR-4 | Low | `runtime/core/result.mjs` (`Result.expect`, outside this record's scope) | Under `--emit-ts`, `expect` still panics with its message alone; the error and its causes are not printed there. ERRR-1 and ERRR-2 hold for the native and `wasm32` panic too, which escape as `escapeControls` does | **Open, recorded.** The emitted program can print the chain with `errorText`; WP67's design note lists it as an S4 deviation |
| ERRR-5 | Low | `runtime/runtime.c` (`nish_panic_chain`) | The printing is meant to allocate nothing, so that a panic under memory pressure still says why: it writes from the stack and static data, and calls only `nish_panic_claim`, `nish_say` (which calls only `nish_write_all` and `memcpy`, into a 1,024-byte buffer on the stack), `nish_say_escaped` (which calls only `nish_say`), `nish_write_all`, `nish_panic_tell` (which calls only the host's hook, when `nish_set_panic_hook` set one), and `exit`, or `abort` under `NISH_FUZZ_ABORT`. The hook is the host's code and may allocate, but it runs after the whole text and its newline were written. `node tests/run.js c-symbols` fails on a new libc call, such as `malloc`, but not on a call into the arena, and no case ran `expect` with the heap exhausted. The message itself is evaluated before the call, so a template or concatenated message allocates (`tests/cases/arr_bounds_lazy_expect.ll` calls `nish_str_concat` twice first) | **Fixed (#2741), Linux only.** `res_expect_chain: \`chain\` prints the whole chain and exits 1 with malloc and the address space spent` runs the `chain` arm with a preloaded `write` that, at the first write to stderr, caps `RLIMIT_AS` 1 MiB above the resident size and mallocs blocks from 4096 bytes down to 1 until each size fails. Before: a `malloc(64)` added to the walk turns the run into `SIGABRT` once its null is checked, and a 4 MiB `nish_alloc_struct` into `nish: out of memory`; after, the whole chain prints and the exit is 1. Still open: an arena allocation that fits the chunk the arena already holds is not caught (a 64-byte `nish_alloc_struct` in the walk passes), nor is anything before the first stderr write (`nish_panic_claim`), nor a host's hook, because the check sets none, nor the wasm32 printer. macOS does not enforce `RLIMIT_AS`, so the check runs on Linux only |
| ERRR-6 | Low | `runtime/runtime-wasm.c` (`nish_chain_escaped`), `runtime/runtime.c` (`nish_panic_chain`) | Three escapes have no check that fails without them. These are the `wasm32` escape, because `res_expect_chain` runs natively only. The escape of a `Failure`'s location, because no case puts a control byte in a source path. And the escape of a non-`Failure` link's `name`, which the checker keeps to the class's own identifier, so no control byte reaches it | **Open, untested.** `nish_chain_escaped` is the same test as `nish_say_escaped`; the native code, `Failure`-message, cause-message, text and DEL escapes are checked under Properties |

## Properties verified

| Property | Holds by | Test that fails without it |
| --- | --- | --- |
| A C0 control byte or DEL in a rendered code, name, message or location is written `\xHH`, so a link is one line | `escapeControls` | `err_chain_text: native output matches .out` (the guard replaced by `true`: the output changed) |
| `errorChain` and `errorText` stop at a link already read and print `(cause chain truncated)` | `visited` in `renderChain` | `err_chain_truncated: native output matches .out` (the `visited` test removed: 64 `Loop` lines) |
| `errorChain` and `errorText` read at most 64 links | `CHAIN_LIMIT` in `renderChain` | `err_chain_truncated: native output matches .out` (the cap removed: 70 lines, no truncation line) |
| `toLogJson` stops at a link already read | `visited` in `failureToLogJson` | `err_chain_truncated: native output matches .out` (the `visited` test removed: 63 `Loop` objects where 2 are expected) |
| `toLogJson` reads at most 64 links and says `"truncated":true` | `CHAIN_LIMIT` in `failureToLogJson` | `err_chain_truncated: native output matches .out` (the cap removed: `false` where `true` is expected) |
| `toPublic` shows a code and message only for a head made public; any other answers `INTERNAL` and a fixed message, and no context, location or cause | `failureToPublic` | `failure_render_public: native output matches .out` (the `e.public` test replaced by `true`: the internal message showed) |
| `expect`'s chain prints with malloc spent and the address space capped: neither a malloc nor a new arena chunk is needed (ERRR-5) | `nish_panic_chain` writes from the stack and static data | `res_expect_chain: \`chain\` prints the whole chain and exits 1 with malloc and the address space spent` (a `malloc(64)` added to the walk: `SIGABRT`; a 4 MiB `nish_alloc_struct`: `nish: out of memory`) |
| Every string `toLogJson` and `toPublicJson` write is quoted as `JSON.stringify` quotes it | `jsonQuote` | `link/failure_render_json_quote: exits with 0 and stdout matches expected.out` (one escape removed from `jsonQuote`: the count of bytes that differ rose from 0) |
| Each spelling takes exactly its own arguments | `importFailureCall` | `link/failure_render_arity: rejected with "main.ts:6:13: error: ..."` and `link/failure_render_arity: --json reports every diagnostic in expected.json, and no other` (NL2847, NL2831) |
| Natively, `expect` writes a C0 control byte or DEL as `\xHH` in a `Failure`'s code and message, in a cause's message and in a text error (the location, the `name` and `wasm32` are ERRR-6) | `nish_say_escaped` | `res_expect_chain: \`chain\` exits 1 with the error and its causes on stderr` (DEL in the code, `\x02` in the `Failure`'s message, `\x01` in the cause's), and the `string` and `enum` arms. Fails with the escape test replaced by `continue` always; with DEL dropped from it; with the code's, the `Failure` message's, the cause message's or the text's `nish_say_escaped` made a plain `nish_say` of the same string |
| `expect` stops at a link already printed and prints `(cause chain truncated)` | `visited` in `nish_panic_chain` | `res_expect_chain: \`loop\` exits 1 with the error and its causes on stderr` (the `visited` test removed: 64 `Loop` lines) |
| `expect` prints at most 64 links | `NISH_CHAIN_LIMIT` in `nish_panic_chain` | `res_expect_chain: \`long\` exits 1 with the error and its causes on stderr` (the cap removed: 70 `STEP` lines, no truncation line) |

Every S3 guard removed above also moved the case's IR, so its
`IR matches golden` check fails too.

## Tests

- `tests/cases/err_chain_object.ts`, `err_chain_text.ts`,
  `err_chain_truncated.ts`, `err_chain_generic.ts`,
  `failure_render_log_json.ts`, `failure_render_public.ts`: each with
  `<name>: native output matches .out` and `<name>: IR matches golden`.
- `tests/cases/res_expect_chain.ts` (S4): `res_expect_chain: IR matches
  golden`, and one `res_expect_chain: \`<arm>\` exits 1 with the error and
  its causes on stderr` per arm (`chain`, `long`, `loop`, `string`, `enum`,
  `class`), each checking the exit status, stdout and the whole of stderr;
  and, on Linux, `res_expect_chain: \`chain\` prints the whole chain and
  exits 1 with malloc and the address space spent` (ERRR-5).
- `tests/link/failure_render_json_quote/`: `link/failure_render_json_quote:
  exits with 0 and stdout matches expected.out`.
- `tests/link/failure_render_arity/`: `link/failure_render_arity: rejected with "main.ts:6:13: error: `errorChain` is a query of an error, called as `errorChain(e)`"` and `link/failure_render_arity: --json reports every diagnostic in expected.json, and no other`.
