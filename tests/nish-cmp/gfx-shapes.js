// The programs of `nish/gfx/shapes` (WP113 S4). The reference's own standard
// library does not have that module, so it refuses them.
const changelog = "WP113 S4 — basic shapes"

export const declared = ["tests/link/gfx_shapes/main.ts", "tests/link/gfx_shapes_wasm/main.ts"].map(
  (program) => ({
    program,
    file: "exit",
    changelog,
    why: "a case new in this change: it imports nish/gfx/shapes, which the reference's standard library does not have, so the reference refuses it",
  })
)
