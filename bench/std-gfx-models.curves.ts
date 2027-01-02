// What a program pays for its curves (WP117 S2): `n` rounds that each make one
// curve of every kind in nish/gfx/curve, which measures it, run the three
// shapes of nish/gfx/sweep along them, and ride the smooth one at 4,096
// distances, as a game does once a frame. Nothing is drawn. It prints a sum
// (mod 2^32) over every ride and the last vertex and index of every shape.
import {
  curveAlong,
  curveAt,
  curveCubic,
  curveLine,
  curveQuadratic,
  curveThrough,
  GfxCurve,
} from "nish/gfx/curve"
import { GfxShape } from "nish/gfx/shapes"
import { ribbonShape, troughShape, tubeShape } from "nish/gfx/sweep"
import { wrappingAdd } from "nish:unsafe"

// Where a rider is, then the way it goes.
const RIDER = new Float32Array(6)

const ride = (path: GfxCurve): i32 => {
  let sum: i32 = 0
  for (let i: i32 = 0; i < 4096; i++) {
    const distance: f64 = (toF64(i) * path.length) / 4096.0
    if (curveAt(path, distance, RIDER, 0) && curveAlong(path, distance, RIDER, 3)) {
      sum = wrappingAdd(sum, toI32(toF64(RIDER[0] + RIDER[5]) * 1000.0))
    }
  }
  return sum
}

const sumOf = (shape: GfxShape): i32 => {
  const vertices = shape.vertices
  const indices = shape.indices
  if (vertices.length === 0 || indices.length === 0) {
    return 0
  }
  return wrappingAdd(toI32(toF64(vertices[vertices.length - 1]) * 1000.0), indices[indices.length - 1])
}

export const main = (): i32 => {
  const n: i32 = 60 // bench:n
  const arch: f64[] = [-2.0, 0.0, 0.0, 0.0, 4.0, 0.0, 2.0, 0.0, 0.0]
  let sum: i32 = 0
  let length: f64 = 0.0
  for (let round: i32 = 0; round < n; round++) {
    // The points move a little, so that no round is the one before it.
    const start: f64 = toF64(round & 7) * 0.125
    const points: f64[] = [start, 0.0, 0.0, 3.0, 1.0, -4.0, -2.0, 2.0, -9.0, 1.0, 0.0, -14.0]
    const path = curveThrough(points, false)
    sum = wrappingAdd(sum, sumOf(tubeShape(path, 0.25, 64, 12)))
    sum = wrappingAdd(sum, sumOf(ribbonShape(curveCubic(points), 1.0, 64)))
    sum = wrappingAdd(sum, sumOf(troughShape(curveQuadratic(arch), 0.5, 32, 12)))
    sum = wrappingAdd(sum, sumOf(tubeShape(curveLine(points), 0.125, 32, 8)))
    sum = wrappingAdd(sum, ride(path))
    length += path.length
  }
  console.log(`${sum}`)
  console.log(`${toI32(length * 1000.0)}`)
  return 0
}
