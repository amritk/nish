/**
 * WP22 D: a host module's exported arrow is read as its exported `function` is,
 * so the reference finds no function in a host module written in arrows.
 */
const changelog = "arrows in host modules"
const why =
  "the host module this program imports is written in arrows, which the reference does not read as host functions, so only the candidate compiles it"

export const declared = [
  "docs/cookbook/storage-window.ts",
  "tests/cases/enum_ordinal_wasm_host.ts",
  "tests/cases/ffi_handle_host.ts",
  "tests/cases/host_import_call.ts",
  "tests/cases/host_import_string.ts",
].map((program) => ({ program, file: "exit", changelog, why }))
