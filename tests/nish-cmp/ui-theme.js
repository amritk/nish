// The nish/ui themes and design tokens (WP92 S11). A tree of nodes now holds
// its theme in a signal, a node has rounded corners, and the focus ring and
// the controls read their colours from the theme, so the modules of every
// program that builds a tree move. A program that imports nish/ui/theme,
// nish/ui/tokens or nish/ui/import-tokens is refused by a release without
// them.

const changelog = "design tokens and the token importer"

const node = "a node has a corner radius and its tree holds the theme in a signal"
const numbered = "only the numbers of its constants and functions move, as the theme module comes before it"

// What a changed module holds that it did not hold before, by its file.
const moved = {
  "app.ll": node,
  "controls.ll": "a control reads its style from the theme",
  "dirty.ll": node,
  "events.ll": node,
  "focus.ll": "the ring takes its colour from the theme and follows the corners of its node",
  "hex.ll": numbered,
  "layout.ll": node,
  "main.ll": node,
  "node.ll": node,
  "paint-cpu.ll": node,
  "paint.ll": "the painter rounds a box and its clip by the node's corner radius",
  "signals.ll": "it holds the instance of Signal for a Theme",
  "spell.ll": numbered,
  "std-ui-app.ll": node,
  "std-ui-controls.ll": node,
  "std-ui-layout.ll": node,
  "std-ui-node.ll":
    "its own Theme class has the module's name in its symbol, as nish/ui/theme has a Theme too",
  "std-ui-paint.ll": node,
  "std-ui-text.ll": node,
  "theme.ll": "nish/ui/node imports the new module",
}

const tree = ["dirty.ll", "events.ll", "focus.ll", "layout.ll", "node.ll", "signals.ll", "theme.ll"]
const listed = [...tree, "paint-cpu.ll", "paint.ll"]
const painted = [...listed, "hex.ll"]

const changed = {
  "bench/std-ui-app.ts": [...painted, "app.ll", "std-ui-app.ll"],
  "bench/std-ui-controls.ts": [...tree, "controls.ll", "std-ui-controls.ll"],
  "bench/std-ui-layout.ts": [...tree, "std-ui-layout.ll"],
  "bench/std-ui-node.ts": [...tree, "std-ui-node.ll"],
  "bench/std-ui-paint.ts": [...painted, "std-ui-paint.ll"],
  "bench/std-ui-text.ts": [...painted, "std-ui-text.ll"],
  "bench/ui-layout/main.ts": [...tree, "main.ll"],
  "tests/cases/ui_app_events/main.ts": [...painted, "app.ll", "main.ll"],
  "tests/cases/ui_app_frame/main.ts": [...painted, "app.ll", "main.ll"],
  "tests/cases/ui_app_measure/main.ts": [...painted, "app.ll", "main.ll"],
  "tests/cases/ui_app_present/main.ts": [...painted, "app.ll", "main.ll"],
  "tests/cases/ui_input_app/main.ts": [...painted, "app.ll", "main.ll"],
  "tests/cases/ui_input_focus/main.ts": [...tree, "main.ll"],
  "tests/cases/ui_input_owners/main.ts": [...tree, "controls.ll", "main.ll"],
  "tests/cases/ui_input_pointer/main.ts": [...tree, "main.ll"],
  "tests/cases/ui_paint_damage/main.ts": [...painted, "main.ll"],
  "tests/cases/ui_paint_image/main.ts": [...painted, "controls.ll", "main.ll"],
  "tests/cases/ui_paint_list/main.ts": [...listed, "main.ll"],
  "tests/cases/ui_paint_tree/main.ts": [...painted, "main.ll"],
  "tests/cases/ui_text_tree/main.ts": [...painted, "main.ll", "spell.ll"],
}

const trees = Object.entries(changed).flatMap(([program, files]) =>
  files.map((file) => ({ program, file, changelog, why: moved[file] }))
)

const refused = [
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

export const declared = [...trees, ...refused]
