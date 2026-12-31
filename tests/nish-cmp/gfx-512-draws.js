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

export const declared = PROGRAMS.flatMap(([program, stem]) => [
  {
    program,
    file: "pass.ll",
    changelog,
    why: "GFX_PASS_COMMANDS and GFX_PASS_UNIFORMS grow with the raised limits, and the compares against those limits follow",
  },
  ...[`${stem}.d.ts`, `${stem}.mjs`].map((file) => ({
    program,
    file,
    changelog,
    why: "the storage lengths a page reads for GFX_PASS_COMMANDS and GFX_PASS_UNIFORMS are the raised ones",
  })),
])
