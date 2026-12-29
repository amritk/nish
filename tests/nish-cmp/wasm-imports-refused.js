// An import of what a page has nothing under is refused where it is written.
const changelog = "ink `indexOfAny` and `nish/regex` into freestanding wasm modules"
const why =
  "the released compiler accepted the import and left the program to fail at the link on a symbol it never wrote; this one refuses it (NL2959)"

export const declared = ["wasm_modules_refused", "wasm_waits_refused"].map((name) => ({
  program: `tests/link/${name}/main.ts`,
  file: "exit",
  changelog,
  why,
}))
