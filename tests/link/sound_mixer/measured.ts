// Make the measured ear table n times, for `bench/run.mjs --instructions`: the
// counted program of nish/sound/ears-measured, named sound-ears-measured there.
import { measuredDelays, measuredTaps } from "nish/sound/ears-measured"

/** Every entry of `xs` added up. */
const sumOf = (xs: readonly f32[]): f64 => {
  let sum: f64 = 0.0
  for (const x of xs) {
    sum += toF64(x)
  }
  return sum
}

export const main = (): i32 => {
  let asked: i32 = 1
  const words = process.argv
  if (words.length > 1) {
    asked = parseInt(words[1])
  }
  let sum: f64 = 0.0
  for (let k: i32 = 0; k < asked; k++) {
    sum += sumOf(measuredTaps()) + sumOf(measuredDelays())
  }
  console.log(sum)
  return 0
}
