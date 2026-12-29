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

// The default run compiles with `--emit-dts` beside native sidecars. Without them neither program moves.
const narrowTargets = ["aarch64", "windows"].map((os) => ({
  program: `tests/cases/ffi_narrow_${os}.ts`,
  file: `ffi_narrow_${os}.ll`,
  changelog,
  why: "an `--emit-dts` compile beside `--emit-header` or `--emit-napi` calls the C of the target it names, which leaves a narrow result unextended, so its `declare` claims no `signext` or `zeroext`; the reference took wasm32's convention for it",
}))

export const declared = [
  ...byValue.map((program) => ({ program, file: "exit", changelog, why })),
  ...narrowTargets,
  // The modules new in this change import `src/analysis/parallel.ts`, so they move where their siblings do.
  ...["src/codegen/by-value.ts", "src/codegen/c-abi.ts"].map((program) => ({
    program,
    file: "parallel.ll",
    changelog: "Keep an array grown through a helper's answer",
    why: "`isFreshValue` pushes to an array it may have been handed, so it opens no arena scope, and the numbering after its mark moves",
  })),
]
