// The nish/ui themes and design tokens (WP92 S11). A program that imports
// nish/ui/theme, nish/ui/tokens or nish/ui/import-tokens is refused by a
// release without them.

const changelog = "design tokens and the token importer"

export const declared = [
  "bench/std-ui-tokens.ts",
  "tests/cases/ui_tokens_module/main.ts",
  "tests/cases/ui_tokens_refused/main.ts",
  "tests/cases/ui_tokens_types/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "the program imports a module that the release does not have",
}))
