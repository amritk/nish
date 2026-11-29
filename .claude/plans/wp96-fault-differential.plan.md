---
name: WP96 follow-up — every compile-time fault answer is checked against the compiled F
overview: WP96's acceptance found criterion 5 only partly met (#2514). The fault-eval differential check in tests/run.js compares the evaluator's answer text with the natively run F only for its own four guards. Fault guards that only tests/link cases or std callers reach, such as the router and handler limits faults, are never compared. This follow-up makes the compiler record every answer evaluateFault gives, and adds a check that runs each recorded F natively on the same argument and compares the text.
priority: 0
labels: []
issue: 2514
stages:
  - id: s1-fault-differential
    title: WP96 follow-up — the differential check covers every fault answer the compiler gives
    goal: Every answer src/fault-eval.ts gives while compiling the tests/link cases and the std/ modules is compared, as text, with what the compiled F prints on the same argument. Records come from evaluateFault's one entry point, so a new caller is covered without editing the check.
    verification: node tests/run.js fault-eval passes and its new check fails with a planted wrong answer; node tests/run.js fault_contract, contract_violation and caller_contract pass; npm run check, npm run lint, npm run lint:dead and node docs/check-links.mjs pass; WASI_SYSROOT=/usr node tests/run.js wasi and node tests/run.js performance pass with no new NL9007; nish-cmp shows no IR move.
    todos:
      - id: s1-record
        content: Make evaluateFault (src/fault-eval.ts) append {module, function, argument, answer} to a record list when the hidden flag --emit-fault-evals <file> is set, and write the list before any exit, refusals (NL2829) included. The argument is the literal's source text, the answer is the string or "unknown"
        status: pending
      - id: s1-check
        content: Add a tests/run.js check in the fault-eval section that compiles every tests/link case with a fault guard and the std module set with --emit-fault-evals, copies each record's module into a scratch tree with an exported probe that prints F(argument), runs it natively and asserts the text equals the record's answer for every record that is not unknown
        status: pending
      - id: s1-floor
        content: Make the check fail when the sweep reaches nothing. It names the distinct F it compared, requires routerLimitsFault and handlerLimitsFault among them, and includes one planted record with a wrong answer that must be flagged
        status: pending
      - id: s1-docs
        content: Note the flag in the src/fault-eval.ts header and the tests/run.js section comment (it is internal, so not in nish --help or the guide), and tick criterion 5 in the WP96 design note
        status: pending
---

# WP96 follow-up — fault answers against the compiled F

Parent: #2514 (WP96 #2499, tracking #2505). Criterion 7 was met when #2512
merged (f9928b0). This plan covers criterion 5 only.

## s1-fault-differential

Owns: `src/fault-eval.ts`, `src/cli*.ts` (the hidden flag's parse only),
`tests/run.js` (the `fault-eval` section), `tests/self/goldens/checked/`
(regenerated), `docs/wp96*.md`.

Model: (lead's)

Today the check at `tests/run.js` ("fault-eval: each of N guard calls on a
literal is refused exactly when its check, run natively, faults") compares
the text only over `slotsFault`, `arityFault`, `flagFault` and `wideFault`.
Most std fault functions are not exported (`const routerLimitsFault`), so the
probe cannot import them. The check copies the module into a scratch tree
instead, appends an exported probe, and compiles that copy.

The flag's output is a test seam: it is not on `nish --help`, so
`examples/break-web` and the guide do not move.

## Acceptance criteria

1. For every answer the compiler's fault evaluator gives while compiling the
   `tests/link` fault cases and the std module set, a `tests/run.js` check
   runs the same `F` natively on the same argument and fails unless the
   printed text equals the answer, empty answers included.
2. That check fails when one answer is wrong. A planted record with a wrong
   answer is flagged on every run.
3. The answers come from the compiler at `evaluateFault`'s single entry, not
   from a scan of the sources. A new caller of a fault guard is compared
   without editing the check, and the check fails if it compared no std-only
   guard (`routerLimitsFault`, `handlerLimitsFault`).
4. No corpus program's IR moves, `nish --help` is unchanged, and no new
   NL9007 warning appears in `src/`.
