// `nish/font/ttf`, `nish/font/raster`, `nish/ui/atlas` and `nish/ui/text`, which
// the nodes, the display list and the CPU painter now import (WP92 S8).
const changelog = "TrueType fonts, the glyph atlas and text layout"

// The programs the released standard library compiles too. Only a `--no-sidecars`
// run compares them.
const importers = [
  "tests/cases/ui_app_events/main.ts",
  "tests/cases/ui_app_frame/main.ts",
  "bench/std-ui-app.ts",
].flatMap((program) =>
  ["atlas.ll", "raster.ll", "text.ll", "ttf.ll"].map((file) => ({
    program,
    file,
    changelog,
    why: "the nodes and the painter of nish/ui/app now import the font and text modules, so this is a module the reference does not write",
  }))
)

const refused = [
  "tests/cases/font_coverage/main.ts",
  "tests/cases/font_made/main.ts",
  "tests/cases/font_refused/main.ts",
  "tests/cases/font_roboto/main.ts",
  "tests/cases/font_tables/main.ts",
  "tests/cases/ui_atlas_shelves/main.ts",
  "tests/cases/ui_text_lines/main.ts",
  "tests/cases/ui_text_tree/main.ts",
  "bench/std-font.ts",
  "bench/std-ui-text.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "the program reads a font or lays out text in one, which is new in this release, so the seed's standard library lacks the modules and refuses it",
}))

export const declared = [...importers, ...refused]
