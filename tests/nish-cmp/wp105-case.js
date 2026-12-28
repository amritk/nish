// `toUpperCase` and `toLowerCase` on strings.
const changelog = "Unicode `toUpperCase` and `toLowerCase`"

/** Programs the reference refuses, since a string has neither method there. */
const NEW_PROGRAMS = ["tests/link/str_case/main.ts", "bench/std-case.ts"]

export const declared = NEW_PROGRAMS.map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "a program new in this change: it calls `toUpperCase` or `toLowerCase` on a string, which the reference refuses",
}))
