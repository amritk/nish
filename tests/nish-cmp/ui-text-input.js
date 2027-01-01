// textInput, the clipboard and input methods (WP92 S13). A tree of nodes now
// takes what is typed as text, a `Text` counts its edits, and the lines of a
// text can say where a byte of it is drawn, so the modules of every program
// that builds a tree or keeps a signal move, and so do those of a program that
// opens a window. A program that imports nish/ui/text-input or nish/gfx/text is
// refused by a compiler without them.

const changelog = "textInput, the clipboard and input methods"

const signals =
  "a Text counts its edits and can take bytes from another buffer, so its type and what builds one change"
const tree =
  "only types and declarations move: a node can hold the handlers of a text field, and a Text counts its edits"
const lines =
  "the lines of a text give the place of a byte and the byte at a place, which a field puts its cursor by"
const drawn =
  "only types and declarations move: the lines of a text have the new fields a field reads its cursor's place from"
const window =
  "a window hands on what is typed, what an input method makes and the clipboard, and reads one more kind of record"

const numbered =
  "only names move: two more modules load before it, so the number in its storage names is two higher"

// What a changed module holds that it did not hold before, by its file.
const moved = {
  "app.ll":
    "the app hands typed text to the field that has the focus, in its place among the keys, tells it when a frame ends, and keeps the time of the frame and the window's scale for it",
  "arena-draw.ll": numbered,
  "arena-game.ll": numbered,
  "arena-run.ll": numbered,
  "atlas.ll": "one name is longer, because nish/ui/text now has a function called sum as well",
  "controls.ll": tree,
  "dirty.ll": tree,
  "display-list.ll": drawn,
  "events.ll":
    "a key goes to the field's own handler first and to nothing else while an input method composes, and a text field is told of a press, a finger, the time and the focus",
  "focus.ll": tree,
  "gfx.ll": window,
  "harness.ll": numbered,
  "hud.ll": numbered,
  "layout.ll": tree,
  "main.h": "the lines of a text have the new fields a field reads its cursor's place from",
  "node.ll": "a node can hold the handlers of a text field",
  "paint-cpu.ll": drawn,
  "paint.ll": drawn,
  "scroll.ll": tree,
  "signals.ll": signals,
  "spell.ll": drawn,
  "std-signals-list.ll": signals,
  "std-signals.ll": signals,
  "std_gfx_input.ll": "it reads one more kind of record, the place of typed text among the keys",
  "std_gfx_text.ll": "a new module: the rings that typed text and the clipboard go through",
  "std_host_text.ll": "nish/gfx reads the shim's text with it now",
  "text.ll": lines,
  "virtual-list.ll": tree,
}

const nodes = [
  "atlas.ll",
  "dirty.ll",
  "display-list.ll",
  "events.ll",
  "focus.ll",
  "layout.ll",
  "node.ll",
  "signals.ll",
  "text.ll",
]
const painted = [...nodes, "paint-cpu.ll", "paint.ll"]
const app = [...painted, "app.ll", "std_gfx_input.ll"]
const opened = ["gfx.ll", "std_gfx_input.ll", "std_gfx_text.ll", "std_host_text.ll"]
const shown = ["atlas.ll", "main.h", "spell.ll", "text.ll"]

const changed = {
  "bench/gfx-arena/main.ts": [
    ...opened,
    "arena-draw.ll",
    "arena-game.ll",
    "arena-run.ll",
    "harness.ll",
    "hud.ll",
  ],
  "bench/gfx-idle/main.ts": opened,
  "bench/gfx-sprites/main.ts": opened,
  "bench/std-signals-list.ts": ["signals.ll", "std-signals-list.ll"],
  "bench/std-signals.ts": ["signals.ll", "std-signals.ll"],
  "bench/std-ui-app.ts": [...app, "std-ui-app.ll"],
  "bench/std-ui-controls.ts": [...nodes, "controls.ll", "std-ui-controls.ll"],
  "bench/std-ui-layout.ts": [...nodes, "std-ui-layout.ll"],
  "bench/std-ui-node.ts": [...nodes, "std-ui-node.ll"],
  "bench/std-ui-paint.ts": [...painted, "std-ui-paint.ll"],
  "bench/std-ui-scroll.ts": [...nodes, "scroll.ll", "std-ui-scroll.ll", "virtual-list.ll"],
  "bench/std-ui-text.ts": [...painted, "std-ui-text.ll"],
  "bench/ui-layout/main.ts": [...nodes, "main.ll"],
  "bench/ui-scroll/main.ts": [...painted, "main.ll", "scroll.ll", "virtual-list.ll"],
  "tests/cases/signals_api/main.ts": ["main.ll", "signals.ll"],
  "tests/cases/signals_depth/main.ts": ["main.ll", "signals.ll"],
  "tests/cases/signals_effects/main.ts": ["main.ll", "signals.ll"],
  "tests/cases/signals_graph/main.ts": ["main.ll", "signals.ll"],
  "tests/cases/signals_guards/main.ts": ["main.ll", "signals.ll"],
  "tests/cases/signals_list/main.ts": ["main.ll", "signals.ll"],
  "tests/cases/signals_misuse/main.ts": ["main.ll", "signals.ll"],
  "tests/cases/signals_regress/main.ts": ["main.ll", "signals.ll"],
  "tests/cases/signals_scopes/main.ts": ["main.ll", "signals.ll"],
  "tests/cases/signals_strings/main.ts": ["main.ll", "signals.ll"],
  "tests/cases/signals_text/main.ts": ["main.ll", "signals.ll"],
  "tests/cases/signals_upstream/main.ts": ["main.ll", "signals.ll"],
  "tests/cases/ui_app_events/main.ts": [...app, "main.ll"],
  "tests/cases/ui_app_frame/main.ts": [...app, "main.ll"],
  "tests/cases/ui_app_measure/main.ts": [...app, "main.ll"],
  "tests/cases/ui_app_present/main.ts": [...app, "main.ll"],
  "tests/cases/ui_atlas_shelves/main.ts": shown,
  "tests/cases/ui_input_app/main.ts": [...app, "main.ll"],
  "tests/cases/ui_input_focus/main.ts": [...nodes, "main.ll"],
  "tests/cases/ui_input_owners/main.ts": [...nodes, "controls.ll", "main.ll"],
  "tests/cases/ui_input_pointer/main.ts": [...nodes, "main.ll"],
  "tests/cases/ui_paint_damage/main.ts": [...painted, "main.ll"],
  "tests/cases/ui_paint_image/main.ts": [...painted, "controls.ll", "main.ll"],
  "tests/cases/ui_paint_list/main.ts": [...painted, "main.ll"],
  "tests/cases/ui_paint_tree/main.ts": [...painted, "main.ll"],
  "tests/cases/ui_scroll_clip/main.ts": [...painted, "controls.ll", "main.ll"],
  "tests/cases/ui_scroll_list/main.ts": [...nodes, "main.ll", "scroll.ll", "virtual-list.ll"],
  "tests/cases/ui_scroll_measured/main.ts": [...nodes, "main.ll", "scroll.ll", "virtual-list.ll"],
  "tests/cases/ui_scroll_touch/main.ts": [...app, "main.ll", "scroll.ll", "virtual-list.ll"],
  "tests/cases/ui_scroll_view/main.ts": [...nodes, "controls.ll", "main.ll", "scroll.ll"],
  "tests/cases/ui_text_lines/main.ts": [...shown, "main.ll"],
  "tests/cases/ui_text_tree/main.ts": [...painted, "main.ll", "spell.ll"],
}

// The program's own module moves with the types of the modules it imports.
const own = (program) => {
  if (program.includes("/signals_")) {
    return signals
  }
  return program === "tests/cases/ui_text_lines/main.ts" ? drawn : tree
}

const trees = Object.entries(changed).flatMap(([program, files]) =>
  files.map((file) => ({ program, file, changelog, why: moved[file] ?? own(program) }))
)

const refused = ["bench/std-ui-text-input.ts", "tests/cases/ui_text_input_app/main.ts"].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "the program imports a module that the compiler it is compared with does not have",
}))

export const declared = [...trees, ...refused]
