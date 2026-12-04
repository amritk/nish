// `nish/base64`: an encoding that would not fit in the destination from `at`
// answers -1 with nothing written. Without the fit check the second call's
// last group would index past `dst`. A zero length fits at `dst`'s end and
// answers it, and one past the end answers -1: without the fit check it would
// answer 9, an index outside `dst`.
import { base64EncodeInto } from "nish/base64"

export const main = (): i32 => {
  const src: u8[] = [toU8(1), toU8(2), toU8(3), toU8(4)]
  const dst: u8[] = new Array<u8>(8)
  dst.fill(toU8(46))
  console.log(`${base64EncodeInto(src, 0, 4, dst, 0)}`)
  dst.fill(toU8(46))
  console.log(`${base64EncodeInto(src, 0, 4, dst, 1)}`)
  let untouched: boolean = true
  for (const b of dst) {
    untouched = untouched && b === toU8(46)
  }
  console.log(`dst untouched: ${untouched}`)
  console.log(`${base64EncodeInto(src, 0, 0, dst, 8)}`)
  console.log(`${base64EncodeInto(src, 0, 0, dst, 9)}`)
  return 0
}
