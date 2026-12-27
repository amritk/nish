const changelog = "Bind callback parameters and C array globals in c-import"
const nullable =
  "the last release refuses a callback parameter that may be null, and this one passes C a null pointer for `null`"
const address =
  "the last release has no `CAddress`, which this one reads as the address of a C array, with no load"

export const declared = [
  { program: "tests/cases/c_callback_null.ts", file: "exit", changelog, why: nullable },
  { program: "tests/link/c_callback_only_null/main.ts", file: "exit", changelog, why: nullable },
  { program: "tests/link/c_import_callbacks/main.ts", file: "exit", changelog, why: nullable },
  { program: "tests/cases/ffi_address.ts", file: "exit", changelog, why: address },
  { program: "docs/cookbook/decl-ffi-callback-null.ts", file: "exit", changelog, why: nullable },
  { program: "docs/cookbook/decl-ffi-address.ts", file: "exit", changelog, why: address },
]
