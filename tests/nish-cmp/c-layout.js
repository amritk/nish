// C's packed, aligned, bitfield and union layouts for a `declare class`, and
// the tagged union a `declare class` holds (WP99 S6). The last release has none
// of the markers and refuses every program that writes one or reads a tagged
// union.

const changelog = "unions, bitfields, packed and aligned structs"

const why =
  "it lays a `declare class` out with `CPacked`, `CAt`, `CBits` or a tagged union: the reference has none of them and refuses it, and the candidate compiles it"

const layouts = [
  "tests/cases/ffi_c_layout.ts",
  "tests/cases/ffi_c_layout_mixed.ts",
  "tests/cases/ffi_c_layout_registers.ts",
  "tests/cases/ffi_c_layout_debug.ts",
  "tests/cases/ffi_c_layout_windows.ts",
  "tests/cases/ffi_c_union.ts",
  "tests/cases/ffi_c_union_escape.ts",
  "tests/cases/panics_ffi_union_tag.ts",
  "docs/cookbook/decl-ffi-layout.ts",
  "docs/cookbook/decl-ffi-union.ts",
]

// The modules new in this change import `src/analysis/parallel.ts` and
// `std/json-format.ts`, and export functions that take a string, so they move
// where their siblings do.
const newModules = [
  "src/checker/c-layout",
  "src/codegen/c-fields",
  "src/codegen/c-union",
  "src/tools/c-import/annotations",
  "src/tools/c-import/layout",
]

export const declared = [
  ...layouts.map((program) => ({ program, file: "exit", changelog, why })),
  ...newModules.flatMap((module) => [
    {
      program: `${module}.ts`,
      file: "parallel.ll",
      changelog: "Keep an array grown through a helper's answer",
      why: "`isFreshValue` pushes to an array it may have been handed, so it opens no arena scope, and the numbering after its mark moves",
    },
    {
      program: `${module}.ts`,
      file: "json-format.ll",
      changelog: "refuse a host name whose last label is all digits in std/json-format",
      why: "`isHostname` in `nish/json-format` reads back over the digits at the end of the name and refuses a last label that is only digits",
    },
    ...["d.ts", "mjs"].map((sidecar) => ({
      program: `${module}.ts`,
      file: `${module.slice(module.lastIndexOf("/") + 1)}.${sidecar}`,
      changelog: "page passes a string to a wasm export",
      why: "an export that takes a string is declared in the `.d.ts` and wrapped in the `.mjs`, where the reference lists it as a comment",
    })),
  ]),
]
