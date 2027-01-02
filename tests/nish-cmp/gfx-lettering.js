// The programs of `nish/gfx/lettering` (WP117 S4). The reference's own standard
// library does not have that module, so it refuses them.
const changelog = "WP117 S4 — signs and scoreboards in a real font"

const fresh = [
  "bench/std-gfx-drawing.ts",
  "tests/link/gfx_lettering/main.ts",
  "tests/link/gfx_lettering_wasm/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "it imports nish/gfx/lettering, which the reference's standard library does not have, so the reference refuses it",
}))

// `GfxDrawing` gains `holdPath` and `keepPath`, which lettering needs to take back a line of text
// that does not fit. No other function of `nish/gfx/drawing` changes what it does.
const moved = ["tests/link/gfx_drawing/main.ts", "tests/link/gfx_drawing_wasm/main.ts"].flatMap((program) => [
  {
    program,
    file: "drawing.ll",
    changelog,
    why: "Path gains seven fields that remember it, so it is larger and its constructor sets them, and it gains hold and keep, which GfxDrawing calls in its new holdPath and keepPath",
  },
  {
    program,
    file: "main.ll",
    changelog,
    why: "the module imports nish/gfx/drawing, so it has the larger Path type and declares the new holdPath, keepPath, hold and keep",
  },
])

export const declared = [...fresh, ...moved]
