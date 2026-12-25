// `nish/ui/app` draws its tree with the new `Paint` and `CpuPainter` (WP92 S7).
// Only a `--no-sidecars` run compares these programs.
const changelog = "the nish/ui display list and CPU reference painter"

const importers = [
  "tests/cases/ui_app_events/main.ts",
  "tests/cases/ui_app_frame/main.ts",
  "bench/std-ui-app.ts",
].flatMap((program) =>
  [
    "base64.ll",
    "display-list.ll",
    "framebuffer.ll",
    "paint-cpu.ll",
    "paint.ll",
    "sprite.ll",
    "term-pixels.ll",
  ].map((file) => ({
    program,
    file,
    changelog,
    why: "nish/ui/app now imports the painter and, through it, nish/term-pixels, so this is a module the reference does not write",
  }))
)

const refused = [
  "tests/cases/ui_app_present/main.ts",
  "tests/cases/ui_paint_damage/main.ts",
  "tests/cases/ui_paint_list/main.ts",
  "tests/cases/ui_paint_tree/main.ts",
  "bench/std-ui-paint.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "the program draws a tree or a display list, which is new in this release, so the seed's standard library lacks the modules or the methods it uses and refuses it",
}))

export const declared = [
  ...importers,
  ...refused,
  {
    program: "tests/cases/ui_app_frame/main.ts",
    file: "std_gfx_input.ll",
    changelog,
    why: "the painter's modules are linked before nish/gfx/input, so the number in its two storage symbols' names moves from 5 to 8 and nothing else does",
  },
]
