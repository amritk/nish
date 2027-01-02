// The programs of `nish/gfx/curve` and `nish/gfx/sweep` (WP117 S2). The reference's own standard
// library does not have those modules, so it refuses them.
const changelog = "WP117 S2 — curves, and shapes along them"

export const declared = [
  "bench/std-gfx-models.curves.ts",
  "tests/link/gfx_curve/main.ts",
  "tests/link/gfx_curve_wasm/main.ts",
  "tests/link/gfx_sweep/main.ts",
  "tests/link/gfx_sweep_wasm/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "a case new in this change: it imports nish/gfx/curve or nish/gfx/sweep, which the reference's standard library does not have, so the reference refuses it",
}))
