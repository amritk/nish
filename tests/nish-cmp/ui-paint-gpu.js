// The GPU renderer and the 240 Hz budget (WP92 S14). A program that opens a
// window now hands the runner the draw calls of its UI, and a `UiApp` holds a
// painter for the GPU beside the one for the CPU, so the modules of every
// program that does either move. A program that only builds a tree moves by the
// types it can see: a `Picture` keeps the texture it was given.

const changelog = "the GPU renderer and the 240 Hz budget"

const types =
  "only types, declarations and names move: a Picture keeps the texture it was given and a GlyphAtlas gives its height"
const height = "one more declaration: a GlyphAtlas gives its height"
const texture =
  "only types, declarations and names move: a Texture keeps its format, and two more modules load before it"
const numbered =
  "only names move: two more modules load before it, so the number in its storage names is two higher"
const added = "a new module, which the program now reaches"

// What a changed module holds that it did not hold before, by its file.
const moved = {
  "app.ll":
    "the app draws with the GPU where it can, and hands a frame the GPU cannot draw to the CPU painter",
  "atlas.ll": "the atlas gives its height, which the GPU painter uploads rows by",
  "audio.ll": numbered,
  "arena-draw.ll": numbered,
  "arena-game.ll": numbered,
  "arena-run.ll": numbered,
  "clock.ll": numbered,
  "display-list.ll": "a Picture keeps the texture it was given",
  "frame.ll": texture,
  "framebuffer.ll": numbered,
  "gfx.ll": "the runner draws the UI of a frame in a pass of its own, over the program's picture",
  "harness.ll": numbered,
  "hud.ll": numbered,
  "mesh.ll":
    "only names move: std/gpu now has a function called writePart as well, and two more modules load before it",
  "paint-cpu.ll":
    "only types and names move: the GPU painter has functions of the same names, and a Picture keeps its texture",
  "paint-gpu.ll": added,
  "paint.ll": "the place of an edge on the screen is a method the two painters share",
  "pass.ll": numbered,
  "scale.ll": numbered,
  "skin.ll": numbered,
  "sprite.ll": numbered,
  "std_gfx_input.ll": numbered,
  "std_gfx_text.ll": numbered,
  "std_gfx_texture.ll": numbered,
  "std_gpu_texture.ll": "a texture can hold one byte a pixel, and a part of it can be written",
  "sys.ll": "it declares the shim's functions for a part of a texture and for the UI's pass",
  "ui-pass.ll": added,
  "ui-shader.ll": added,
}

const tree = ["atlas.ll", "dirty.ll", "display-list.ll", "events.ll", "focus.ll", "layout.ll", "node.ll"]
const drawn = [...tree, "paint-cpu.ll", "paint.ll"]
const app = [...drawn, "app.ll", "paint-gpu.ll", "text.ll", "ui-shader.ll"]
const shown = ["atlas.ll", "main.ll", "spell.ll", "text.ll"]
const opened = [
  "audio.ll",
  "clock.ll",
  "frame.ll",
  "framebuffer.ll",
  "gfx.ll",
  "mesh.ll",
  "pass.ll",
  "scale.ll",
  "skin.ll",
  "sprite.ll",
  "std_gfx_input.ll",
  "std_gfx_text.ll",
  "std_gfx_texture.ll",
  "std_gpu_texture.ll",
  "sys.ll",
  "ui-pass.ll",
  "ui-shader.ll",
]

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
  "bench/std-gfx-drawing.ts": ["atlas.ll", "lettering.ll", "std-gfx-drawing.ll", "text.ll"],
  "bench/std-ui-app.ts": [...app, "signals.ll", "std-ui-app.ll"],
  "bench/std-ui-controls.ts": [...tree, "text.ll", "controls.ll", "signals.ll", "std-ui-controls.ll"],
  "bench/std-ui-layout.ts": [...tree, "text.ll", "signals.ll", "std-ui-layout.ll"],
  "bench/std-ui-node.ts": [...tree, "text.ll", "signals.ll", "std-ui-node.ll"],
  "bench/std-ui-paint.ts": [...drawn, "text.ll", "signals.ll", "std-ui-paint.ll"],
  "bench/std-ui-scroll.ts": [...tree, "text.ll", "scroll.ll", "std-ui-scroll.ll", "virtual-list.ll"],
  "bench/std-ui-text-input.ts": [
    ...tree,
    "signals.ll",
    "std-ui-text-input.ll",
    "std_ui_text.ll",
    "text-input.ll",
  ],
  "bench/std-ui-text.ts": [...drawn, "text.ll", "signals.ll", "std-ui-text.ll"],
  "bench/ui-layout/main.ts": [...tree, "text.ll", "main.ll", "signals.ll"],
  "bench/ui-scroll/main.ts": [...drawn, "text.ll", "main.ll", "scroll.ll", "virtual-list.ll"],
  "tests/cases/ui_app_events/main.ts": [...app, "main.ll", "signals.ll"],
  "tests/cases/ui_app_frame/main.ts": [...app, "main.ll", "signals.ll"],
  "tests/cases/ui_app_measure/main.ts": [...app, "main.ll", "signals.ll"],
  "tests/cases/ui_app_present/main.ts": [...app, "main.ll", "signals.ll"],
  "tests/cases/ui_atlas_shelves/main.ts": shown,
  "tests/cases/ui_input_app/main.ts": [...app, "main.ll"],
  "tests/cases/ui_input_focus/main.ts": [...tree, "text.ll", "main.ll"],
  "tests/cases/ui_input_owners/main.ts": [...tree, "text.ll", "controls.ll", "main.ll"],
  "tests/cases/ui_input_pointer/main.ts": [...tree, "text.ll", "main.ll"],
  "tests/cases/ui_paint_damage/main.ts": [...drawn, "text.ll", "main.ll", "signals.ll"],
  "tests/cases/ui_paint_image/main.ts": [...drawn, "text.ll", "controls.ll", "main.ll", "signals.ll"],
  "tests/cases/ui_paint_list/main.ts": [...drawn, "text.ll", "main.ll", "signals.ll"],
  "tests/cases/ui_paint_tree/main.ts": [...drawn, "text.ll", "main.ll", "signals.ll"],
  "tests/cases/ui_scroll_clip/main.ts": [...drawn, "text.ll", "controls.ll", "main.ll"],
  "tests/cases/ui_scroll_list/main.ts": [...tree, "text.ll", "main.ll", "scroll.ll", "virtual-list.ll"],
  "tests/cases/ui_scroll_measured/main.ts": [...tree, "text.ll", "main.ll", "scroll.ll", "virtual-list.ll"],
  "tests/cases/ui_scroll_touch/main.ts": [...app, "main.ll", "scroll.ll", "signals.ll", "virtual-list.ll"],
  "tests/cases/ui_scroll_view/main.ts": [
    ...tree,
    "text.ll",
    "controls.ll",
    "main.ll",
    "scroll.ll",
    "signals.ll",
  ],
  "tests/cases/ui_text_input_app/main.ts": [
    ...drawn,
    "app.ll",
    "main.ll",
    "paint-gpu.ll",
    "signals.ll",
    "std_ui_text.ll",
    "text-input.ll",
    "ui-shader.ll",
  ],
  "tests/cases/ui_text_lines/main.ts": shown,
  "tests/cases/ui_text_tree/main.ts": [...drawn, "text.ll", "main.ll", "signals.ll", "spell.ll"],
  "tests/link/gfx_lettering/main.ts": ["atlas.ll", "checks.ll", "lettering.ll", "text.ll"],
  "tests/link/gfx_lettering_wasm/main.ts": ["atlas.ll", "checks.ll", "lettering.ll", "text.ll"],
}

// A program that reaches the atlas and no `Picture`, so only the height moves it.
const atlasOnly = (files) => !files.includes("display-list.ll")

const trees = Object.entries(changed).flatMap(([program, files]) =>
  files.map((file) => ({ program, file, changelog, why: moved[file] ?? (atlasOnly(files) ? height : types) }))
)

const refused = {
  program: "bench/std-ui-paint-gpu.ts",
  file: "exit",
  changelog,
  why: "the program imports a module that the compiler it is compared with does not have",
}

export const declared = [...trees, refused]
