// `nish/ui/editor/tokens`, `expand` and `complete` read the text of an editor (WP116 S3).
const changelog = "WP116 S3 — colours, brackets and names from the text"
const why =
  "the program imports nish/ui/editor/tokens, new in this release, so the seed's standard library lacks it and refuses the program"

export const declared = [
  "tests/cases/ui_editor_tokens/main.ts",
  "tests/cases/ui_editor_tokens_update/main.ts",
  "tests/cases/ui_editor_tokens_expand/main.ts",
  "tests/cases/ui_editor_tokens_names/main.ts",
  "bench/std-ui-editor-tokens.ts",
].map((program) => ({ program, file: "exit", changelog, why }))
