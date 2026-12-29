// C's packed, aligned, bitfield and union layouts for a `declare class`, and
// the tagged union a `declare class` holds (WP99 S6). The last release has none
// of the markers and refuses every program that writes one. The programs that
// read a tagged union are not here: such a read may panic, so without
// `--allow-panics` both compilers refuse them.

const changelog = "unions, bitfields, packed and aligned structs"

const why =
  "it lays a `declare class` out with `CPacked`, `CAt`, `CBits` or a tagged union: the reference has none of them and refuses it, and the candidate compiles it"

export const declared = [
  "tests/cases/ffi_c_layout.ts",
  "tests/cases/ffi_c_layout_mixed.ts",
  "docs/cookbook/decl-ffi-layout.ts",
].map((program) => ({ program, file: "exit", changelog, why }))
