// C's packed, aligned, bitfield and union layouts for a `declare class`, and
// the tagged union a `declare class` holds (WP99 S6). The last release has none
// of the markers and refuses every program that writes one.

const changelog = "unions, bitfields, packed and aligned structs"

const why =
  "it lays a `declare class` out with `CPacked`, `CAt`, `CBits` or a tagged union: the reference has none of them and refuses it, and the candidate compiles it"

export const declared = [
  "tests/cases/ffi_c_layout.ts",
  "tests/cases/ffi_c_layout_debug.ts",
  "tests/cases/ffi_c_layout_mixed.ts",
  "tests/cases/ffi_c_layout_windows.ts",
  "tests/cases/ffi_c_union.ts",
  "tests/cases/ffi_c_union_escape.ts",
  "tests/cases/panics_ffi_union_tag.ts",
  "docs/cookbook/decl-ffi-layout.ts",
  "docs/cookbook/decl-ffi-union.ts",
].map((program) => ({ program, file: "exit", changelog, why }))
