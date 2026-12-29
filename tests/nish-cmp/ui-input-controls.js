// The nish/ui input routing, focus and controls (WP92 S9). Every tree of
// nodes now carries what routes an event to it, so a program that imports
// nish/ui/node or nish/ui/app has the two new modules and larger nodes, and a
// program that imports a new module is refused by a release without it.

const changelog = "input routing, focus and the basic controls"

const routed = ["events.ll", "focus.ll"]
const painted = ["paint-cpu.ll", "paint.ll", "signals.ll"]
const whole = ["dirty.ll", ...routed, "layout.ll", "node.ll", ...painted]
const measured = ["app.ll", ...routed, "main.ll", ...painted]

const changed = {
  "bench/std-ui-app.ts": routed,
  "bench/std-ui-layout.ts": [
    "dirty.ll",
    "display-list.ll",
    ...routed,
    "layout.ll",
    "node.ll",
    "signals.ll",
    "std-ui-layout.ll",
  ],
  "bench/std-ui-node.ts": ["display-list.ll", ...routed],
  "bench/std-ui-paint.ts": [...whole, "std-ui-paint.ll"],
  "bench/std-ui-text.ts": [...whole, "std-ui-text.ll"],
  "bench/ui-layout/main.ts": [
    "dirty.ll",
    "display-list.ll",
    ...routed,
    "layout.ll",
    "main.ll",
    "node.ll",
    "signals.ll",
  ],
  "tests/cases/ui_app_events/main.ts": routed,
  "tests/cases/ui_app_frame/main.ts": routed,
  "tests/cases/ui_app_measure/main.ts": measured,
  "tests/cases/ui_app_present/main.ts": measured,
  "tests/cases/ui_paint_damage/main.ts": [...whole, "main.ll"],
  "tests/cases/ui_paint_list/main.ts": [...routed, "main.ll", "paint-cpu.ll", "paint.ll"],
  "tests/cases/ui_paint_tree/main.ts": [...whole, "main.ll"],
  "tests/cases/ui_text_tree/main.ts": [...whole, "main.ll"],
}

const importers = Object.entries(changed).flatMap(([program, files]) =>
  files.map((file) => ({
    program,
    file,
    changelog,
    why: "a node holds its handlers and its part in the routing, and the two new modules come with it",
  }))
)

const refused = [
  "bench/std-ui-controls.ts",
  "tests/cases/ui_input_app/main.ts",
  "tests/cases/ui_input_controls/main.ts",
  "tests/cases/ui_input_focus/main.ts",
  "tests/cases/ui_input_owners/main.ts",
  "tests/cases/ui_input_pointer/main.ts",
  "tests/cases/ui_paint_image/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "the program imports a module that the release does not have",
}))

export const declared = [...importers, ...refused]
