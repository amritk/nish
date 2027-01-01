// The programs of `nish/gfx/noise` (WP119 S6). The reference's own standard
// library does not have that module, so it refuses them.
const changelog = "WP119 S6 — noise a program and its shaders agree on"

export const declared = [
  "bench/std-gfx-noise.ts",
  "tests/link/gfx_noise/main.ts",
  "tests/link/gfx_noise_wasm/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "a case new in this change: it imports nish/gfx/noise, which the reference's standard library does not have, so the reference refuses it",
}))
