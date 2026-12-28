// `nish/ui/editor/*` holds a program's text, undoes it and moves a cursor in it (WP116 S2).
const changelog = "WP116 S2 — the text, its undo and its cursors"
const why =
  "the program imports nish/ui/editor, new in this release, so the seed's standard library lacks it and refuses the program"

export const declared = [
  "tests/cases/ui_editor_text/main.ts",
  "tests/cases/ui_editor_text_undo/main.ts",
  "tests/cases/ui_editor_text_moves/main.ts",
  "tests/cases/ui_editor_text_commands/main.ts",
  "bench/std-ui-editor-text.ts",
].map((program) => ({ program, file: "exit", changelog, why }))
