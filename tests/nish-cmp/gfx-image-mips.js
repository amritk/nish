// `GfxImageDesc` gains `mips` (WP113 S2).
const changelog = "images that stay smooth at a distance"
const why = "GfxImageDesc gains the field mips, so the struct and every literal of it are one field longer"

export const declared = ["image.ll", "main.h", "main.ll"].map((file) => ({
  program: "tests/link/gfx_image/main.ts",
  file,
  changelog,
  why,
}))
