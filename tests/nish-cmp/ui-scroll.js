// Scroll containers and virtualList (WP92 S12). A tree of nodes now takes the
// wheel, a moving pointer and a node that shows a part of its child, and the
// frame can run handlers after a layout, so the modules of every program that
// builds a tree move. A program that imports nish/ui/scroll or
// nish/ui/virtual-list, or calls `clip` on a node, is refused by a compiler
// without them.

const changelog = "scroll containers and virtualList"

const node =
  "a node has handlers for the wheel and for a moving pointer, and its tree holds what a frame runs after a layout"

// What a changed module holds that it did not hold before, by its file.
const moved = {
  "app.ll": "the app sends the wheel and a finger's glide to the tree, and sleeps once nothing moves",
  "controls.ll": node,
  "dirty.ll": "a frame runs the handlers that wait for a layout, and moves a node by its shift without one",
  "events.ll":
    "it routes the wheel and a drag to the node that can use them, and times the glide of a finger",
  "focus.ll": "a node that takes the focus is brought into the views it is in",
  "layout.ll":
    "a node has a shift that moves it with what is in it, and one out of the flow is laid out by itself",
  "main.ll": node,
  "node.ll": node,
  "paint-cpu.ll": node,
  "paint.ll": "the painter cuts a node off at the clips it is in, and redraws one that moved with its shift",
  "signals.ll": "only the types of a node and its handlers move, which have the new fields",
  "std-ui-app.ll": node,
  "std-ui-controls.ll": node,
  "std-ui-layout.ll": node,
  "std-ui-node.ll": node,
  "std-ui-paint.ll": node,
  "std-ui-text.ll": node,
}

const tree = ["dirty.ll", "events.ll", "focus.ll", "layout.ll", "node.ll", "signals.ll"]
const painted = [...tree, "paint-cpu.ll", "paint.ll"]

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
  "tests/cases/ui_paint_list/main.ts": [...painted, "main.ll"],
  "tests/cases/ui_paint_tree/main.ts": [...painted, "main.ll"],
  "tests/cases/ui_text_tree/main.ts": [...painted, "main.ll"],
}

const trees = Object.entries(changed).flatMap(([program, files]) =>
  files.map((file) => ({ program, file, changelog, why: moved[file] }))
)

const refused = [
  "bench/std-ui-scroll.ts",
  "bench/ui-scroll/main.ts",
  "tests/cases/ui_scroll_list/main.ts",
  "tests/cases/ui_scroll_measured/main.ts",
  "tests/cases/ui_scroll_touch/main.ts",
  "tests/cases/ui_scroll_view/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "the program imports a module that the compiler it is compared with does not have",
}))

// It imports neither module, and calls the method that the scroll container is made of.
const clip = {
  program: "tests/cases/ui_scroll_clip/main.ts",
  file: "exit",
  changelog,
  why: "the program calls clip on a node, which the compiler it is compared with does not have",
}

export const declared = [...trees, ...refused, clip]
