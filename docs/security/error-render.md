# Rendering an error chain: `errorChain`, `errorText`, `toLogJson`, `toPublic`

The record for WP67 S3, the code that writes an error's chain of causes out
for a person, a log or a client. It says what was checked, how, what was
found, and which test pins each answer. The `file:line` anchors are at the
S3 branch's own `std/failure.ts`, on top of `main` `ae3e7873`.

## Scope

| File | What |
| --- | --- |
| `std/failure.ts` | The rendering section: `escapeControls`, `jsonQuote`, `renderLink`, `renderChain`, `failureErrorChain`, `failureErrorText` and their `Text` and `Enum` twins, `contextJson`, `isoTime`, `failureMembers`, `failureToLogJson`, `failureToPublic`, `failureToPublicJson` and `PublicFailure` |
| `src/checker.ts` | `importFailure` and `importFailureCall`, which rewrite each spelling into a call of those bodies, and their arity and argument checks (NL2847, NL2831) |
| `src/emit-ts-failure.ts` | `renderCall` and `unrewritten`, the same calls under `--emit-ts` |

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

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| ERRR-1 | Low | `std/failure.ts:593` (`escapeControls`) | A backslash is kept as it is, so a message that already holds the four characters `\x0a` renders the same as one that held a newline. A reader cannot tell the two apart, though neither starts a line | **Open, recorded.** Escaping the backslash too would change every Windows path a message quotes; the line stays one line either way |
| ERRR-2 | Low | `std/failure.ts:593` (`escapeControls`) | Only C0 and DEL are escaped. The C1 controls written as UTF-8 (`U+0080` to `U+009F`, two bytes each) and the bidirectional overrides (`U+202A` to `U+202E`, `U+2066` to `U+2069`) pass through. A terminal that reads 8-bit C1 in UTF-8 can take `U+009B` as CSI, and an override can reorder what a reader sees | **Open, recorded.** No test reaches either; `toLogJson` and `toPublicJson` keep them too, as `JSON.stringify` does |

## Properties verified

| Property | Holds by | Test that fails without it |
| --- | --- | --- |
| A C0 control byte or DEL in a rendered code, name, message or location is written `\xHH`, so a link is one line | `escapeControls` | `err_chain_text: native output matches .out` (the guard replaced by `true`: the output changed) |
| `errorChain` and `errorText` stop at a link already read and print `(cause chain truncated)` | `visited` in `renderChain` | `err_chain_truncated: native output matches .out` (the `visited` test removed: 64 `Loop` lines) |
| `errorChain` and `errorText` read at most 64 links | `CHAIN_LIMIT` in `renderChain` | `err_chain_truncated: native output matches .out` (the cap removed: 70 lines, no truncation line) |
| `toLogJson` stops at a link already read | `visited` in `failureToLogJson` | `err_chain_truncated: native output matches .out` (the `visited` test removed: 63 `Loop` objects where 2 are expected) |
| `toLogJson` reads at most 64 links and says `"truncated":true` | `CHAIN_LIMIT` in `failureToLogJson` | `err_chain_truncated: native output matches .out` (the cap removed: `false` where `true` is expected) |
| `toPublic` shows a code and message only for a head made public; any other answers `INTERNAL` and a fixed message, and no context, location or cause | `failureToPublic` | `failure_render_public: native output matches .out` (the `e.public` test replaced by `true`: the internal message showed) |
| Every string `toLogJson` and `toPublicJson` write is quoted as `JSON.stringify` quotes it | `jsonQuote` | `link/failure_render_json_quote: exits with 0 and stdout matches expected.out` (one escape removed from `jsonQuote`: the count of bytes that differ rose from 0) |
| Each spelling takes exactly its own arguments | `importFailureCall` | `link/failure_render_arity: rejected with "main.ts:6:13: error: ..."` and `link/failure_render_arity: --json reports every diagnostic in expected.json, and no other` (NL2847, NL2831) |

Every guard removed above also moved the case's IR, so its
`IR matches golden` check fails too.

## Tests

- `tests/cases/err_chain_object.ts`, `err_chain_text.ts`,
  `err_chain_truncated.ts`, `err_chain_generic.ts`,
  `failure_render_log_json.ts`, `failure_render_public.ts`: each with
  `<name>: native output matches .out` and `<name>: IR matches golden`.
- `tests/link/failure_render_json_quote/`: `link/failure_render_json_quote:
  exits with 0 and stdout matches expected.out`.
- `tests/link/failure_render_arity/`: `link/failure_render_arity: rejected with "main.ts:6:13: error: `errorChain` is a query of an error, called as `errorChain(e)`"` and `link/failure_render_arity: --json reports every diagnostic in expected.json, and no other`.
