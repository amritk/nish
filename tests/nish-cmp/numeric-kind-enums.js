import path from "node:path"

// The compiler's and std/'s closed families of `i32` constants became numeric
// enums, so a header that lays out a struct holding one names the enum's typedef.
const changelog = "numeric enums for closed families of kind constants"

/** Each program's own header, named after it. */
const headers = (programs, why) =>
  programs.map((program) => ({ program, file: `${path.basename(program, ".ts")}.h`, changelog, why }))

const modules = (file, programs, why) => programs.map((program) => ({ program, file, changelog, why }))

const enumFields = [
  "src/break/levels.ts",
  "src/checker/types.ts",
  "src/codegen/runtime.ts",
  "src/driver/link-inputs.ts",
  "src/driver/manifest.ts",
  "src/tools/c-import/ast-stream.ts",
  "src/tools/c-import/cjson.ts",
  "src/tools/c-import/cpp-import.ts",
  "src/tools/c-import/cpp.ts",
  "src/tools/c-import/handles.ts",
]

const temporalPrograms = [
  "tests/link/std_temporal_deny_panics/main.ts",
  "tests/link/temporal_global_own_class/main.ts",
]

export const declared = [
  ...headers(
    enumFields,
    "a struct field that became an enum is written as the enum's `int32_t` typedef, where the release wrote `void *` or skipped the struct"
  ),
  ...modules(
    "temporal.ll",
    temporalPrograms,
    "nish/temporal's modes are an enum, so a Result that holds one is a type of its own and the metadata behind it is renumbered"
  ),
  ...modules(
    "main.h",
    temporalPrograms,
    "the header writes nish/temporal's mode enums as `int32_t` typedefs, where the release had constants or skipped the struct"
  ),
  {
    program: "bench/std-net-static.ts",
    file: "exit",
    changelog,
    why: "the program sums an enum field through `enumOrdinal`, which the release refuses as an unknown function",
  },
]
