# WP96: compile-time fault answers, against the compiled guard

WP96 has the compiler run a fault guard's check, `F`, on a literal argument
itself (`src/contracts/fault-eval.ts`), and prove or refuse the call by the answer. This
note records the acceptance criteria the follow-up issue #2514 reopened.

## Acceptance criteria

- [x] **5. The evaluator's answer equals the compiled `F`'s on every
  differential case.** The hidden flag `--emit-fault-evals <file>` (internal,
  not in `--help`) has `evaluateFault`, the evaluator's only entry, append one
  JSON record per answer: module, function, argument source, answer, whether
  it is known, number mode. The `fault-eval` section of `tests/run.js`
  compiles with it every `tests/link` case that can reach a fault guard (its
  own `...Fault` or a `nish/` import that reaches a std module declaring
  one), every std module, and a seeded copy of `std/net/router.ts`. It
  copies each known record's module into a scratch tree with an exported probe
  returning `F(argument)`, runs the probes natively and checks that the text
  is the answer:
  "fault-eval: each of N known compile-time fault answers from M compiles
  equals the compiled F run natively on the same argument". A planted record
  with a wrong answer must be the only one flagged. On the run that landed
  it, 26 known answers from 526 compiles agreed.
- [x] **5, floor.** "fault-eval: the answer sweep compares N distinct F (...),
  among them routerLimitsFault, atomicArrayLengthFault, httpBodyDecoderFault,
  http3ServerSizeFault" names the distinct `F` compared (12 on that run) and
  fails when a sweep reaches none of the std-only `F` it requires. The floor
  was amended on #2522: `handlerLimitsFault` has no compile-time answer to
  compare, so it is not required; see below.

## What the sweep cannot reach

- `routerLimitsFault` (`std/net/router.ts`) is reached only by a copy of its
  module with two `routerCheckLimits({...})` calls appended. No corpus
  program passes it a literal, and the evaluator answers unknown for a call
  from another module, because `F`'s helper `routerLimitFault` is not
  reachable without `F`'s own program.
- `handlerLimitsFault` (`std/net/handler.ts`) is a guard with no
  compile-time answer: it is only ever called on a `new HandlerLimits()`
  value, never on a literal the evaluator answers.
  `HandlerLimits` has methods, so it is made only by `new` (an object literal
  of it is refused), and `faultLiteralValue` does not evaluate a `new`, so no
  call of `handlerCheckLimits` reaches `evaluateFault`. Teaching the evaluator
  `new C()` with a constructor's field defaults is a change to
  `src/contracts/fault-eval.ts`'s literal reading, outside this stage.
