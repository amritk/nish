/**
 * WP97 S11: `ListSignal` is a new export of `nish/signals`, so the reference
 * refuses every program that imports it.
 */
export const declared = ["tests/cases/signals_list/main.ts", "bench/std-signals-list.ts"].map((program) => ({
  program,
  file: "exit",
  changelog: "ListSignal, a list in nish/signals that knows which items changed",
  why: "a program new in this change that imports `ListSignal` from nish/signals, which the reference has without that export, so only the candidate compiles it",
}))
