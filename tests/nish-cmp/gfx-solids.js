// The programs of `nish/gfx/solids` and `nish/gfx/merge` (WP117 S1). The reference's own standard
// library does not have those modules, so it refuses them.
const changelog = "WP117 S1 — more shapes, and many shapes in one mesh"

const fresh = [
  "bench/std-gfx-models.ts",
  "tests/link/gfx_merge/main.ts",
  "tests/link/gfx_merge_wasm/main.ts",
  "tests/link/gfx_solids/main.ts",
  "tests/link/gfx_solids_wasm/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "a case new in this change: it imports nish/gfx/solids or nish/gfx/merge, which the reference's standard library does not have, so the reference refuses it",
}))

// `nish/gfx/shapes` now exports the helpers the new module shares, and three of them check how many
// corners they are given.
const moved = [
  "bench/std-gfx-math.ts",
  "tests/link/gfx_shapes/main.ts",
  "tests/link/gfx_shapes_wasm/main.ts",
].map((program) => ({
  program,
  file: "shapes.ll",
  changelog,
  why: "nish/gfx/shapes exports the helpers nish/gfx/solids shares, so they are no longer internal to its module, and three of them check how many corners they are given",
}))

export const declared = [...fresh, ...moved]
