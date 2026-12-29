/**
 * `nish:async` — the source behind the builtin module's one type.
 *
 * **What the module means is documented once, in `runtime/nish.d.ts`**: the
 * `declare module "nish:async"` block there is what an editor shows and what
 * `docs/reference/nish-async.md` is generated from, and `docs/LANGUAGE.md`
 * ("Bounding a wait and cancelling a task") holds the rules. The module's
 * functions are builtins the compiler lowers (`src/features/async/`); only
 * the enum is source, because an enum is a declaration and not a builtin.
 *
 * It is imported only by its builtin name: `nish/async` is refused, so there
 * is one spelling to read. `Checker.importWaitOutcome` sends an import of
 * `WaitOutcome` from `nish:async` here.
 */

/** Why a bounded wait is over (`runtime/nish.d.ts`). The values are `runtime/runtime-async.c`'s `NISH_OUTCOME_*`. */
export enum WaitOutcome {
  /** The wait could not be made. Zero, so an answer nothing recorded is never read as readiness. */
  Failed = 0,
  /** The descriptor is ready. */
  Ready = 1,
  /** The milliseconds passed first. */
  TimedOut = 2,
  /** The waiting task is cancelled. */
  Cancelled = 3,
}
