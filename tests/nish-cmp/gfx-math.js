// The programs of `nish/gfx`'s 3D maths (WP113 S3). They import modules, or
// functions of `nish/gfx/mat4`, that the reference's own standard library does
// not have, so it refuses them.
const changelog = "WP113 S3 — turns, cameras, culling and rays"
const refused = (programs, why) =>
  programs.map((program) => ({
    program,
    file: "exit",
    changelog,
    why: `${why}, which the reference's standard library does not have, so the reference refuses it`,
  }))

export const declared = [
  ...refused(
    ["bench/std-gfx-math.ts", "tests/link/gfx_math/main.ts", "tests/link/gfx_math_wasm/main.ts"],
    "a case new in this change: it imports nish/gfx/cull, quat, ray and ease"
  ),
  ...refused(
    ["tests/link/gfx_mat4/main.ts", "tests/link/gfx_mat4_wasm/main.ts"],
    "the case now also covers mat4Orthographic, mat4Rotate, mat4Compose and mat4Invert of nish/gfx/mat4"
  ),
]
