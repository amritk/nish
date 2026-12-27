// The enumOrdinal and enumCount builtins, which the last release does not have.
const changelog = "enum ordinals, an enum value's dense index and an enum's member count"
const why =
  "the program calls `enumOrdinal` or `enumCount`, which the seed refuses as an unknown function, so only the candidate compiles it"

export const declared = [
  "docs/cookbook/enum-ordinal.ts",
  "tests/cases/enum_count_effect.ts",
  "tests/cases/enum_count_keeps_length.ts",
  "tests/cases/enum_count_loop.ts",
  "tests/cases/enum_count_ternary.ts",
  "tests/cases/enum_ordinal_dense.ts",
  "tests/cases/enum_ordinal_duplicate_value.ts",
  "tests/cases/enum_ordinal_edge_values.ts",
  "tests/cases/enum_ordinal_generic.ts",
  "tests/cases/enum_ordinal_indexed.ts",
  "tests/cases/enum_ordinal_sparse.ts",
  "tests/cases/enum_ordinal_string.ts",
  "tests/cases/enum_ordinal_wasm_host.ts",
  "tests/cases/enum_ordinal_zero_fill.ts",
  // Compared only under --no-sidecars: a default run reports it as refused by
  // both for its sidecars.
  "tests/link/enum_ordinal_generic_imported/main.ts",
].map((program) => ({ program, file: "exit", changelog, why }))
