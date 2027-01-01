// The programs of `nish/gfx/drawing` (WP117 S3). The reference's own standard
// library does not have that module, so it refuses them.
const changelog = "WP117 S3 — pictures painted in code"

export const declared = [
  "bench/std-gfx-drawing.ts",
  "tests/link/gfx_drawing/main.ts",
  "tests/link/gfx_drawing_wasm/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "a case new in this change: it imports nish/gfx/drawing, which the reference's standard library does not have, so the reference refuses it",
}))
