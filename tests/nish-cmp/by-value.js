// `ByValue<T>` passes a C struct itself (WP99 S5). The last release has no such type and refuses it.
const changelog = "passed and returned by value"
const why =
  "the program passes or returns a C struct with `ByValue<T>`: the reference has no such type and refuses it, and the candidate compiles it"

const byValue = [
  "docs/cookbook/decl-ffi-by-value-aarch64.ts",
  "docs/cookbook/decl-ffi-by-value.ts",
  "tests/cases/ffi_by_value.ts",
  "tests/cases/ffi_by_value_aarch64.ts",
  "tests/cases/ffi_by_value_wasm.ts",
  "tests/cases/ffi_by_value_windows.ts",
]

export const declared = [
  ...byValue.map((program) => ({ program, file: "exit", changelog, why })),
  // The modules new in this change import `src/analysis/parallel.ts`, so they move where their siblings do.
  ...["src/codegen/by-value.ts", "src/codegen/c-abi.ts"].map((program) => ({
    program,
    file: "parallel.ll",
    changelog: "Keep an array grown through a helper's answer",
    why: "`isFreshValue` pushes to an array it may have been handed, so it opens no arena scope, and the numbering after its mark moves",
  })),
]
