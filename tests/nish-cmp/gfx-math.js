// The programs of `nish/gfx`'s 3D maths (WP113 S3). They import modules the
// reference's own standard library does not have, so it refuses them.
const changelog = "WP113 S3 — turns, cameras, culling and rays"
const why =
  "a case new in this change: it imports nish/gfx/cull, quat, ray and ease, which the reference's standard library does not have, so the reference refuses it"

export const declared = [
  "bench/std-gfx-math.ts",
  "tests/link/gfx_math/main.ts",
  "tests/link/gfx_math_wasm/main.ts",
].map((program) => ({ program, file: "exit", changelog, why }))
