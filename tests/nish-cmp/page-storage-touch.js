// The one program compiled for two memories that reaches a storage with a hull: four of
// the pass recorder's arrays (`isHulled`, src/features/module-storage/mirror.ts).
const recorder = "tests/link/gfx_shapes_wasm/main.ts"

export const declared = [
  {
    program: recorder,
    file: "pass.ll",
    changelog: "a page call copies only what it touches of the frame std/gfx records",
    why: "a function that names an array of the pass recorder touches it before use, so it has a write effect, and the `; nish.mirror` line names the hull",
  },
]
