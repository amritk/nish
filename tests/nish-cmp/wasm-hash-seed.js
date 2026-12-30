// #3693: a page's module with a keyed Map or Set fills its hash key from the import `nish.entropy`.
const changelog = "a wasm32 page that uses Map or Set, keyed from the host's random source"
const why =
  "the program looks up a string-keyed Map under `--target wasm32`, so its module defines the key and asks the host for it, and its loader answers"

export const declared = ["main.mjs", "ops.ll"].map((file) => ({
  program: "tests/link/closure_wasm32/main.ts",
  file,
  changelog,
  why,
}))
