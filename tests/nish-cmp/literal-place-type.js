const changelog = "Give a literal the type its place already has"
const why =
  "The programs are new, and the compiler before this change refuses each one: it gave the literal the mode's default type, or an object literal no type, where the field, the array element or the other operand names one."

export const declared = [
  "array_literal_nullable",
  "array_literal_nullable_f64_mode",
  "array_method_literal_field",
  "array_method_literal_field_f64_mode",
  "math_minmax_literal_first",
  "math_minmax_literal_first_f64_mode",
  "object_field_literal",
  "object_field_literal_f64_mode",
].map((name) => ({ program: `tests/cases/${name}.ts`, file: "exit", changelog, why }))
