/**
 * WP103 S5: `raceAll` is a new export of `nish:async`, so the reference refuses
 * every program that imports it.
 */
export const declared = [
  "tests/cases/async_race_all.ts",
  "docs/cookbook/async-race-all.ts",
  "tests/link/async_race_all/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog: "raceAll, the first lane to end cancels the rest",
  why: "a program new in this change that imports `raceAll` from nish:async, which the release does not export, so only the candidate compiles it",
}))
