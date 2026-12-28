// WP110 S2: an assignment, `++` or `--` read as a value is refused. The parser
// still accepts the form, and three of its programs keep it; the fourth is a
// link case that pins the refusal itself.
const changelog = "an assignment is a statement, not a value"
const why =
  "the program reads an assignment, `++` or `--` as a value, which the seed compiles and the candidate refuses"

// `src/checker/expressions.ts` gains the module's first two `some` callbacks. In
// these programs it also inlines nish/math, and the compiler since the last
// release writes the `some` instances before those helpers, not after them.
const reordered =
  "src/checker/expressions.ts calls `some` twice; the reference writes the two instances after the nish/math helpers inlined beside them and the candidate before, and the functions are otherwise the same line for line"

const refused = [
  "tests/link/compat_optional_skipped_enum/main.ts",
  "tests/parser/names-bindings.ts",
  "tests/parser/names-declarations.ts",
  "tests/parser/names-operators.ts",
]

const reorders = [
  "src/codegen/checked-strings.ts",
  "src/features/builder/check.ts",
  "src/features/builder/emit.ts",
  "src/features/builder/report.ts",
  "src/features/dyn/dispatch.ts",
  "src/features/dyn/places.ts",
  "src/features/dyn/refuse.ts",
  "src/features/module-storage/c-global-rules.ts",
  "src/tools/c-import/c-import.ts",
  "src/tools/c-import/cpp-import.ts",
]

export const declared = [
  ...refused.map((program) => ({ program, file: "exit", changelog, why })),
  ...reorders.map((program) => ({ program, file: "expressions.ll", changelog, why: reordered })),
]
