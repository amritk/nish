// WP110 S2: an assignment, `++` or `--` read as a value is refused. The parser
// still accepts the form, and three of its programs keep it; the fourth is a
// link case that pins the refusal itself.
const changelog = "an assignment is a statement, not a value"
const why =
  "the program reads an assignment, `++` or `--` as a value, which the seed compiles and the candidate refuses"

export const declared = [
  "tests/link/compat_optional_skipped_enum/main.ts",
  "tests/parser/names-bindings.ts",
  "tests/parser/names-declarations.ts",
  "tests/parser/names-operators.ts",
].map((program) => ({ program, file: "exit", changelog, why }))
