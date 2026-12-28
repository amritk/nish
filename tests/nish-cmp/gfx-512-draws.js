// `nish/gfx` records 512 draws and 2,048 commands a frame (WP114 S2).
const changelog = "record up to 512 draws and 2,048 commands a frame"

export const declared = [
  {
    program: "tests/link/gfx_image/main.ts",
    file: "pass.ll",
    changelog,
    why: "GFX_PASS_COMMANDS and GFX_PASS_UNIFORMS grow with the raised limits, and the compares against those limits follow",
  },
  ...["main.d.ts", "main.mjs"].map((file) => ({
    program: "tests/link/gfx_image/main.ts",
    file,
    changelog,
    why: "the storage lengths a page reads for GFX_PASS_COMMANDS and GFX_PASS_UNIFORMS are the raised ones",
  })),
]
