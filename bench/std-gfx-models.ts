// What a program pays to make its models in code, as its setup does: `n` rounds
// that each build one of every shape of nish/gfx/solids and fold four copies of
// it, placed, turned and coloured, into one mesh of nish/gfx/merge, which is
// then taken out as arrays. Nothing is drawn. The mesh is kept between rounds,
// so its room grows in the first and is used again after that. It prints a sum
// (mod 2^32) over the last vertex and the last index of every round's mesh.
import { GfxMerge, mergeAttributes, mergeShape } from "nish/gfx/merge"
import { mat4Compose } from "nish/gfx/mat4"
import { GfxShaderDesc } from "nish/gfx/mesh"
import { quatFromAxis } from "nish/gfx/quat"
import { GfxShape } from "nish/gfx/shapes"
import {
  ballShape,
  capsuleShape,
  extrudeShape,
  flatShape,
  latheShape,
  openCylinderShape,
  ringShape,
  torusPartShape,
} from "nish/gfx/solids"
import { wrappingAdd } from "nish:unsafe"

const PLACE = new Float32Array(16)
const TURN = new Float32Array(4)

// A star of 16 points: 32 corners, every other one an ear.
const star = (): f64[] => {
  const outline: f64[] = []
  for (let i: i32 = 0; i < 32; i++) {
    const angle: f64 = (toF64(i) * Math.PI) / 16.0
    const reach: f64 = i % 2 === 0 ? 1.0 : 0.5
    outline.push(Math.cos(angle) * reach)
    outline.push(Math.sin(angle) * reach)
  }
  return outline
}

// Four copies of `shape` in a row, each turned further than the last.
const fold = (mesh: GfxMerge, shape: GfxShape, round: i32): boolean => {
  let all = true
  for (let i: i32 = 0; i < 4; i++) {
    quatFromAxis(TURN, 0, 0.0, 1.0, 0.0, toF32(i + (round & 7)))
    mat4Compose(PLACE, toF32(i * 3), 0.0, 0.0, TURN, 0, 1.0, 1.5, 1.0)
    all = mergeShape(mesh, shape, PLACE, 0x2f6b3a, 0x3f8b4a, 2.0, 1.0) && all
  }
  return all
}

const sumOf = (mesh: GfxMerge): i32 => {
  const vertices = mesh.vertices()
  const indices = mesh.indices()
  if (vertices.length === 0 || indices.length === 0) {
    return 0
  }
  const last = vertices[vertices.length - 1]
  return wrappingAdd(toI32(last * 1000.0), indices[indices.length - 1])
}

export const main = (): i32 => {
  const n: i32 = 60 // bench:n
  const desc = new GfxShaderDesc("")
  mergeAttributes(desc)
  const outline = star()
  const profile: f64[] = [0.0, -1.0, 0.8, -0.8, 0.8, -0.8, 0.4, 0.2, 0.6, 1.0, 0.0, 1.2]
  const mesh = new GfxMerge()
  let sum = 0
  let refused = 0
  for (let round: i32 = 0; round < n; round++) {
    mesh.clear()
    let all = fold(mesh, openCylinderShape(0.5, 0.75, 1.0, 24), round)
    all = fold(mesh, torusPartShape(1.0, 0.25, 16, 24, 4.0), round) && all
    all = fold(mesh, capsuleShape(0.5, 1.0, 24, 6), round) && all
    all = fold(mesh, latheShape(profile, 24), round) && all
    all = fold(mesh, ballShape(1.0, 2, 0.25, round), round) && all
    all = fold(mesh, extrudeShape(outline, 0.5), round) && all
    all = fold(mesh, flatShape(outline), round) && all
    all = fold(mesh, ringShape(0.5, 1.0, 32), round) && all
    if (!all) {
      refused++
    }
    sum = wrappingAdd(sum, sumOf(mesh))
  }
  console.log(`${sum}`)
  console.log(`${mesh.vertexCount()} ${refused} ${desc.vertexStride}`)
  return 0
}
