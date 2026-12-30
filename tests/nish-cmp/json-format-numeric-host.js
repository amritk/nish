// `nish/json-format` refuses a host name whose last label is all digits. The
// compiler imports the module too, so its own files are programs that move;
// `json-format-reserved-label.js` holds the others that reach it.
const programs = [
  "bench/std-json-schema.ts",
  "src/codegen/by-value.ts",
  "src/codegen/c-abi.ts",
  "src/interop/cargo.ts",
  "src/interop/rust.ts",
]

export const declared = programs.map((program) => ({
  program,
  file: "json-format.ll",
  changelog: "refuse a host name whose last label is all digits in std/json-format",
  why: "isHostname in nish/json-format reads back over the digits at the end of the name and refuses a last label that is only digits; the other functions are unchanged",
}))
