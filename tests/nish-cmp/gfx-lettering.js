// The programs of `nish/gfx/lettering` (WP117 S4). The reference's own standard
// library does not have that module, so it refuses them.
const changelog = "WP117 S4 — signs and scoreboards in a real font"

export const declared = [
  "bench/std-gfx-drawing.ts",
  "tests/link/gfx_lettering/main.ts",
  "tests/link/gfx_lettering_wasm/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "a case new in this change: it imports nish/gfx/lettering, which the reference's standard library does not have, so the reference refuses it",
}))
