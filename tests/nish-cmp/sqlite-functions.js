// A function parameter passed on to a C callback parameter. The reference refuses each of these programs with NL2334; the candidate compiles it.
const changelog = "SQL functions written in Nish, for nish/sqlite"
const why =
  "a program new in this change that passes a function parameter on to C: the reference refuses it, and the candidate compiles it for the function its caller named"

export const declared = ["tests/cases/c_callback_forward.ts", "tests/link/c_callback_forward/main.ts"].map(
  (program) => ({ program, file: "exit", changelog, why })
)
