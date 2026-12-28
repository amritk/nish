// What courtyardSignShow writes (WP113 S8): the courtyard calls it in every
// frame after its sign's picture is ready, and one call must be all that
// counts. A number that grew in each frame would run into the bits an f32
// drops, which hold the board's lamps. tests/gfx/checks/picture.js builds it
// beside a copy of examples/gfx/demos/courtyard-place.ts.
import {
  COURTYARD_RECORDS,
  COURTYARD_STRIDE,
  courtyardPlace,
  courtyardSignObject,
  courtyardSignShow,
} from "./courtyard-place"

/** How many numbers of the scene's records differ from `was`. */
const moved = (was: f32[]): i32 => {
  let count: i32 = 0
  for (let i: i32 = 0; i < COURTYARD_RECORDS.length && i < was.length; i++) {
    if (COURTYARD_RECORDS[i] !== was[i]) {
      count++
    }
  }
  return count
}

export const main = (): i32 => {
  courtyardPlace()
  const was: f32[] = []
  for (const value of COURTYARD_RECORDS) {
    was.push(value)
  }
  const at: i32 = courtyardSignObject() * COURTYARD_STRIDE + 7
  courtyardSignShow()
  const once: f64 = toF64(COURTYARD_RECORDS[at])
  console.log(`one frame: ${moved(was)} moved by ${once - toF64(was[at])}`)
  courtyardSignShow()
  courtyardSignShow()
  console.log(`three frames: ${moved(was)} moved by ${toF64(COURTYARD_RECORDS[at]) - toF64(was[at])}`)
  courtyardPlace()
  console.log(`placed again: ${moved(was)} moved`)
  return 0
}
