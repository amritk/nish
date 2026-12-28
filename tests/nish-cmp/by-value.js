// `ByValue<T>` passes a C struct itself (WP99 S5). The last release has no such type and refuses it.
const changelog = "passed and returned by value"
const why =
  "the program passes or returns a C struct with `ByValue<T>`: the reference has no such type and refuses it, and the candidate compiles it"

export const declared = [
  "docs/cookbook/decl-ffi-by-value-aarch64.ts",
  "docs/cookbook/decl-ffi-by-value.ts",
  "tests/cases/ffi_by_value.ts",
  "tests/cases/ffi_by_value_aarch64.ts",
  "tests/cases/ffi_by_value_wasm.ts",
  "tests/cases/ffi_by_value_windows.ts",
].map((program) => ({ program, file: "exit", changelog, why }))
