// The scene again, as a native program: the same steps, and the same lines as
// run.mjs prints. build.mjs compiles it beside the native bindings.
//
// smoke: skip needs the bindings build.mjs writes; node tests/run.js page-box3d builds and runs it
import { drop, movedAt, places, step, touched, touchedAt } from "./scene"

export const main = (): i32 => {
  if (!drop()) {
    console.error("box3d-page: the scene did not fit in a world")
    return 1
  }
  for (let i = 0; i < 600; i++) {
    step()
  }
  for (let box = 0; box < 16; box++) {
    const x = places[box * 3]
    const y = places[box * 3 + 1]
    const z = places[box * 3 + 2]
    console.log(`box ${box}: ${x} ${y} ${z} bits ${f32ToBits(x)} ${f32ToBits(y)} ${f32ToBits(z)}`)
  }
  console.log(`first touch: step ${touchedAt[0]}, ${touched[0]} and ${touched[1]}`)
  console.log(`last moved: step ${movedAt[0]}`)
  return 0
}
