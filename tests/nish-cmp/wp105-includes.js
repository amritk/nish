// `includes` on arrays and on strings.
const changelog = "Array and string `includes`"

/** Programs the reference refuses, since neither type has the method there. */
const NEW_PROGRAMS = [
  "tests/cases/arr_includes.ts",
  "tests/cases/arr_includes_callback.ts",
  "tests/cases/arr_includes_fnref.ts",
  "tests/cases/arr_includes_lend.ts",
  "tests/cases/arr_includes_nan.ts",
  "tests/cases/arr_includes_nullable.ts",
  "tests/cases/arr_includes_scope.ts",
  "tests/cases/perf_includes_loop.ts",
  "tests/cases/port_rec_includes_quiet.ts",
  "tests/cases/str_includes.ts",
  "tests/link/ffi_nul_includes/main.ts",
]

export const declared = NEW_PROGRAMS.map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "a case new in this change: it calls `includes` on an array or a string, which the reference refuses",
}))
