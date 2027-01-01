// `nish/gfx` records 512 draws and 2,048 commands a frame (WP114 S2).
const changelog = "record up to 512 draws and 2,048 commands a frame"

/** The programs that link `nish/gfx/pass`, by the stem their sidecars take. */
const PROGRAMS = [
  ["bench/std-gfx-math.ts", "std-gfx-math"],
  ["tests/link/gfx_image/main.ts", "main"],
  ["tests/link/gfx_picture/main.ts", "main"],
  ["tests/link/gfx_shapes/main.ts", "main"],
  ["tests/link/gfx_shapes_wasm/main.ts", "main"],
]

/** The ones both compilers refuse with sidecars on, so only the `--no-sidecars` pass compares them. */
const IR_ONLY = ["bench/gfx-arena/main.ts", "bench/gfx-idle/main.ts", "bench/gfx-sprites/main.ts"]

const PASS_IR =
  "GFX_PASS_COMMANDS and GFX_PASS_UNIFORMS grow with the raised limits, and the compares against those limits follow"

export const declared = [
  ...PROGRAMS.flatMap(([program, stem]) => [
    {
      program,
      file: "pass.ll",
      changelog,
      why: PASS_IR,
    },
    ...[`${stem}.d.ts`, `${stem}.mjs`].map((file) => ({
      program,
      file,
      changelog,
      why: "the storage lengths a page reads for GFX_PASS_COMMANDS and GFX_PASS_UNIFORMS are the raised ones",
    })),
  ]),
  ...IR_ONLY.flatMap((program) => [
    { program, file: "pass.ll", changelog, why: PASS_IR },
    {
      program,
      file: "gfx.ll",
      changelog,
      why: "the limits and the pass uniform buffer's length are the raised ones, and writePassUniforms queues only the slots the frame took, through nishgfx_queue_write_f32_first, which renumbers what follows",
    },
  ]),
]
