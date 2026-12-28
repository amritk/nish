// `nish/gfx` records 512 draws and 2,048 commands a frame (WP114 S2).
const changelog = "record up to 512 draws and 2,048 commands a frame"

/** The programs that link `nish/gfx/pass` and that the last release compiles too. */
const PROGRAMS = ["tests/link/gfx_image/main.ts", "tests/link/gfx_picture/main.ts"]

export const declared = PROGRAMS.flatMap((program) => [
  {
    program,
    file: "pass.ll",
    changelog,
    why: "GFX_PASS_COMMANDS and GFX_PASS_UNIFORMS grow with the raised limits, and the compares against those limits follow",
  },
  ...["main.d.ts", "main.mjs"].map((file) => ({
    program,
    file,
    changelog,
    why: "the storage lengths a page reads for GFX_PASS_COMMANDS and GFX_PASS_UNIFORMS are the raised ones",
  })),
])
