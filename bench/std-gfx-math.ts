// What a 3D frame's arithmetic costs a program: `n` frames of a camera eased
// toward its target, its matrices and the planes of its view, and 64 turned
// things culled four at a time. Those in view are blended, placed, tested
// against one click's ray and culled one by one against a smaller view. Nothing
// is drawn. The camera swings past the things, so a frame sees some and not
// all. Before the first frame it builds one of each basic shape, as a program's
// setup does. It prints a sum (mod 2^32) over the shapes, what was seen and what
// was hit.
import { frustumPlanes, frustumSphere, frustumSpheres4 } from "nish/gfx/cull"
import { dampAngle, dampTo, smoothstep } from "nish/gfx/ease"
import {
  mat4Compose,
  mat4Identity,
  mat4Invert,
  mat4LookAt,
  mat4Multiply,
  mat4Orthographic,
  mat4Perspective,
  mat4Rotate,
  mat4RotateY,
  mat4Scale,
  mat4Translate,
} from "nish/gfx/mat4"
import { GfxShaderDesc } from "nish/gfx/mesh"
import {
  quatFromAngles,
  quatFromAxis,
  quatIdentity,
  quatMultiply,
  quatNormalize,
  quatRotate,
  quatSlerp,
} from "nish/gfx/quat"
import { rayBox, rayFromScreen, rayPlane, raySphere, rayTriangle } from "nish/gfx/ray"
import {
  GfxShape,
  boxShape,
  cylinderShape,
  planeShape,
  shapeAttributes,
  sphereShape,
  torusShape,
} from "nish/gfx/shapes"
import { wrappingAdd } from "nish:unsafe"

const THINGS: i32 = 64

const XS = new Float32Array(THINGS)
const YS = new Float32Array(THINGS)
const ZS = new Float32Array(THINGS)
const RADII = new Float32Array(THINGS)
// The turn each thing starts at, the one it ends at, and the one it has now.
const STARTS = new Float32Array(THINGS * 4)
const ENDS = new Float32Array(THINGS * 4)
const TURNS = new Float32Array(THINGS * 4)

const LENS = new Float32Array(16)
const VIEW = new Float32Array(16)
const CLIP = new Float32Array(16)
const BACK = new Float32Array(16)
const SHADOW = new Float32Array(16)
const PLANES = new Float32Array(24)
const SHADOW_PLANES = new Float32Array(24)
const MODEL = new Float32Array(16)
const PART = new Float32Array(16)
const WHOLE = new Float32Array(16)
const SPIN = new Float32Array(4)
const STEP = new Float32Array(4)
const NOSE = new Float32Array(3)
const RAY = new Float32Array(6)

// Eight rows of eight, five units apart, each with a turn of its own.
const place = (): void => {
  for (let i: i32 = 0; i < THINGS; i++) {
    const column = toF32(i & 7)
    const row = toF32(i >> 3)
    XS[i] = (column - 3.5) * 5.0
    YS[i] = column * 0.25
    ZS[i] = (row - 3.5) * 5.0
    RADII[i] = 1.0 + row * 0.125
    quatFromAngles(STARTS, i * 4, column, row * 0.25, 0.5)
    quatFromAxis(ENDS, i * 4, 1.0, column, row, 2.0)
  }
}

// The camera's matrices and planes, and those of a light straight above.
const lookFrom = (x: f64, y: f64, z: f64): boolean => {
  mat4Perspective(LENS, 1.0, 1.7777778, 0.5, 60.0)
  mat4LookAt(VIEW, toF32(x), toF32(y), toF32(z), 0.0, 0.0, 0.0)
  mat4Multiply(CLIP, LENS, VIEW)
  frustumPlanes(PLANES, CLIP)
  mat4Orthographic(LENS, 24.0, 24.0, 0.0, 40.0)
  mat4LookAt(VIEW, 0.0, 20.0, 0.0, 0.0, 0.0, 0.0)
  mat4Multiply(SHADOW, LENS, VIEW)
  frustumPlanes(SHADOW_PLANES, SHADOW)
  return mat4Invert(BACK, CLIP)
}

// One thing's matrix, built both ways a program may, and where its nose points.
const model = (i: i32, t: f32, angle: f32): f32 => {
  if (i < 0 || i >= THINGS) {
    return 0.0
  }
  const at: i32 = i * 4
  quatSlerp(TURNS, at, STARTS, at, ENDS, at, t)
  quatMultiply(TURNS, at, SPIN, 0, TURNS, at)
  quatNormalize(TURNS, at)
  quatRotate(NOSE, 0, TURNS, at, 0.0, 0.0, -1.0)
  mat4Compose(MODEL, XS[i], YS[i], ZS[i], TURNS, at, RADII[i], RADII[i], RADII[i])
  mat4Rotate(PART, 1.0, 1.0, 0.0, angle)
  mat4Multiply(WHOLE, MODEL, PART)
  return NOSE[0] + WHOLE[0] + WHOLE[13]
}

// What a click on one thing meets: its sphere, the box and triangle in it.
const hit = (i: i32): f32 => {
  if (i < 0 || i >= THINGS) {
    return 0.0
  }
  const x = XS[i]
  const y = YS[i]
  const z = ZS[i]
  const r = RADII[i]
  return (
    raySphere(RAY, x, y, z, r) +
    rayBox(RAY, x - r, y - r, z - r, x + r, y + r, z + r) +
    rayTriangle(RAY, x - r, y, z, x + r, y, z, x, y + r, z)
  )
}

// Every number of a shape, so that the answer depends on each.
const shapeSum = (shape: GfxShape): i32 => {
  let sum: i32 = 0
  for (const value of shape.vertices) {
    sum = wrappingAdd(sum, toI32(value * 64.0))
  }
  for (const index of shape.indices) {
    sum = wrappingAdd(sum, index)
  }
  return sum
}

// One of each shape, at the counts the guide shows a sphere at, and their layout.
const shapes = (): i32 => {
  const desc = new GfxShaderDesc("")
  shapeAttributes(desc)
  let sum: i32 = wrappingAdd(desc.vertexStride, shapeSum(boxShape(1.0, 2.0, 3.0)))
  sum = wrappingAdd(sum, shapeSum(planeShape(40.0, 40.0, 16, 16)))
  sum = wrappingAdd(sum, shapeSum(sphereShape(0.5, 32, 16)))
  sum = wrappingAdd(sum, shapeSum(cylinderShape(0.5, 0.75, 2.0, 32)))
  sum = wrappingAdd(sum, shapeSum(cylinderShape(0.0, 0.5, 1.0, 32)))
  return wrappingAdd(sum, shapeSum(torusShape(1.0, 0.25, 32, 16)))
}

export const main = (): i32 => {
  const n: i32 = 4000 // bench:n
  let check: i32 = shapes()
  let far: f64 = 30.0
  let heading: f64 = 0.0
  place()
  for (let frame: i32 = 0; frame < n; frame++) {
    const phase = toF64(frame & 255) / 256.0
    far = dampTo(far, (frame & 256) === 0 ? 12.0 : 34.0, 3.0, 0.016)
    heading = dampAngle(heading, phase * 6.0, 4.0, 0.016)
    const t = toF32(smoothstep(0.0, 1.0, phase))
    const angle = toF32(heading)
    quatIdentity(SPIN, 0)
    quatFromAxis(STEP, 0, 0.0, 1.0, 0.0, angle)
    quatMultiply(SPIN, 0, STEP, 0, SPIN, 0)
    // Off its length, as a long chain of products leaves a turn, so that the
    // answer depends on `quatNormalize`.
    SPIN[3] = SPIN[3] + 0.0625
    if (!lookFrom(Math.sin(heading) * far, 6.0, Math.cos(heading) * far)) {
      return 1
    }
    // The ground under everything: moved, turned and stretched, once a frame.
    mat4Identity(PART)
    mat4Translate(MODEL, 0.0, -1.0, 0.0)
    mat4Multiply(WHOLE, MODEL, PART)
    mat4RotateY(PART, angle)
    mat4Multiply(MODEL, WHOLE, PART)
    mat4Scale(PART, 40.0, 1.0, 40.0)
    mat4Multiply(WHOLE, MODEL, PART)
    check = wrappingAdd(check, toI32((WHOLE[0] + WHOLE[13]) * 64.0))
    if (rayFromScreen(RAY, BACK, t - 0.5, 0.25 - t * 0.5, false)) {
      check = wrappingAdd(check, toI32(rayPlane(RAY, 0.0, 1.0, 0.0, 1.0) * 64.0))
    }
    for (let i: i32 = 0; i < THINGS; i += 4) {
      const seen = frustumSpheres4(PLANES, XS, YS, ZS, RADII, i)
      for (let k: i32 = 0; k < 4; k++) {
        if (((seen >> k) & 1) === 0) {
          continue
        }
        const thing: i32 = i + k
        check = wrappingAdd(check, toI32((model(thing, t, angle) + hit(thing)) * 64.0))
        if (thing < THINGS && frustumSphere(SHADOW_PLANES, XS[thing], YS[thing], ZS[thing], RADII[thing])) {
          check = wrappingAdd(check, thing)
        }
      }
    }
  }
  console.log(`${check}`)
  return 0
}
