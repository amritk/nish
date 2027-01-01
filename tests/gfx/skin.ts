// nish/gfx/skin's characters (WP114 S3): one mesh posed by several skeletons
// through the block of joints at binding 15, drawn into a target the post hook
// presents. A model's units are pixels, its y up, and each part of the 16 by
// 9 grid is one behaviour:
//
//   top left      the tube at rest, its instance the first joint of the block
//   middle right  the same draw's second instance, its elbow turned a quarter
//                 by gfxPoseMix, the tube's middle shared by two joints
//   above it      a box with no joints of its own, placed by gfxSkinJoint
//   bottom left   a lit plate under a joint of uneven size, then under a
//                 mirrored one: a joint's own matrix would shade both wrong
//   right         the block's last joint, posed by the first frame alone, so
//                 later frames draw what the block kept
//
// A fragment's colour is its turned normal. `counts` answers what the loop
// left behind and `report` adds the grid. A page runs this through
// nish/page/gfx; tests/gfx/skin-native.ts prints `report` natively, for
// tests/gfx/checks/skin.js to compare.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import {
  GFX_MESH_INSTANCES,
  GFX_VERTEX_F32X3,
  GFX_VERTEX_F32X4,
  GfxShaderDesc,
  gfxDrawMesh,
  gfxMesh,
  gfxShaderFrom,
} from "nish/gfx/mesh"
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  gfxPass,
  gfxPassPresent,
  gfxPassesReady,
  gfxTargetScaledDepth,
} from "nish/gfx/pass"
import { gfxPoseMix, gfxSkeleton, gfxSkinJoint, gfxSkinPose, WGSL_SKIN } from "nish/gfx/skin"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const COLUMNS: i32 = 16
const ROWS: i32 = 9
// A grid cell's side in pixels: `WIDTH / COLUMNS` and `HEIGHT / ROWS`.
const CELL: i32 = 8
const WORLD_W: f64 = 128.0
const WORLD_H: f64 = 72.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
// The floats an instance is: where its model's origin is, then two of its own.
const INSTANCE_FLOATS: i32 = 4
const INSTANCES: i32 = 6
// The joints the tube's two poses, the two plates and the last joint start at.
const BENT: i32 = 3
const WIDE: i32 = 6
const MIRRORED: i32 = 7
const LAST: i32 = 1023

// The tube and the plates: an instance is its origin, its shade and the first
// of its joints.
const SKIN_WGSL: string = `
struct Out {
  @builtin(position) at: vec4<f32>,
  @location(0) normal: vec3<f32>,
  @location(1) shade: f32,
};
@vertex fn vs(@location(0) place: vec3<f32>, @location(1) normal: vec3<f32>,
              @location(2) joints: vec4<f32>, @location(3) weights: vec4<f32>,
              @location(4) own: vec4<f32>) -> Out {
  let p = gfxSkinPlace(place, joints, weights, own.w);
  let n = gfxSkinTurn(normal, joints, weights, own.w);
  return Out(vec4<f32>((own.x + p.x) / 64.0 - 1.0, 1.0 - (own.y - p.y) / 36.0, 0.5, 1.0), n, own.z);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>((vec3<f32>(0.5) + 0.5 * in.normal) * in.shade, 1.0);
}
`

// The box: an instance is the pixel its middle is at, its half size and shade.
const BOX_WGSL: string = `
struct Out {
  @builtin(position) at: vec4<f32>,
  @location(0) shade: f32,
};
@vertex fn vs(@location(0) corner: vec3<f32>, @location(1) own: vec4<f32>) -> Out {
  let p = own.xy + corner.xy * own.z;
  return Out(vec4<f32>(p.x / 64.0 - 1.0, 1.0 - p.y / 36.0, 0.5, 1.0), own.w);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(in.shade, in.shade, 0.0, 1.0);
}
`

// [0] the skinned shader, [1] the box's, [2] the target, [3] the tube, [4]
// the plate, [5] the box, [6] the tube's skeleton, [7] the plate's.
const IDS = new Int32Array(8)
// [0] what `report`'s runApp answered.
const STATUS = new Int32Array(1)
// [0] the frames drawn, [1] the frames not ready, [2] the arena bytes the
// loop left over the frames, [3] the poses nish/gfx/skin refused.
const STATE = new Float64Array(4)
// [0] the arena's mark at the start of the last draw.
const MARK = new Float64Array(1)
// The tube's three joints at rest, with the elbow turned half round, and
// halfway between the two: ten floats a joint.
const REST = new Float32Array(30)
const TURNED = new Float32Array(30)
const MIXED = new Float32Array(30)
// The plate's one joint: wide, mirrored, then lifted.
const PLATES = new Float32Array(30)
// Where the box's hand is, as a matrix.
const HAND = new Float32Array(16)

/** Writes joint `id` of `pose`: a place, a turn about z and a size along x. */
const joint = (pose: Float32Array, id: i32, x: f64, y: f64, sin: f64, cos: f64, size: f64): void => {
  if (id < 0 || id > 2) {
    return
  }
  const at: i32 = id * 10
  if (at + 9 >= toI32(pose.length)) {
    return
  }
  pose[at] = toF32(x)
  pose[at + 1] = toF32(y)
  pose[at + 5] = toF32(sin)
  pose[at + 6] = toF32(cos)
  pose[at + 7] = toF32(size)
  pose[at + 8] = toF32(1)
  pose[at + 9] = toF32(1)
}

/** Declares the target, the meshes, the shaders and the skeletons. */
export const setup = (): void => {
  IDS[2] = gfxTargetScaledDepth(1, GFX_FORMAT_SCENE)
  // A vertex is a place, a normal, four joints and their weights. The middle
  // pair gives each of two joints half, in two parts.
  const tube: Float32Array = [
    0.0, 13.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0,
    0.0, -13.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0,
    24.0, 13.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 0.25, 0.125, 0.375, 0.25,
    24.0, -13.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 0.25, 0.125, 0.375, 0.25,
    48.0, 13.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0,
    48.0, -13.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0,
  ]
  IDS[3] = gfxMesh(tube, [0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5])
  // A plate that leans: its z is its x, and its normal is half left, half up.
  const plate: Float32Array = [
    -6.0, -6.0, -6.0, -0.70710678, 0.0, 0.70710678, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0,
    6.0, -6.0, 6.0, -0.70710678, 0.0, 0.70710678, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0,
    6.0, 6.0, 6.0, -0.70710678, 0.0, 0.70710678, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0,
    -6.0, 6.0, -6.0, -0.70710678, 0.0, 0.70710678, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0,
  ]
  IDS[4] = gfxMesh(plate, [0, 1, 2, 0, 2, 3])
  const box: Float32Array = [-1.0, -1.0, 0.0, 1.0, -1.0, 0.0, 1.0, 1.0, 0.0, -1.0, 1.0, 0.0]
  IDS[5] = gfxMesh(box, [0, 1, 2, 0, 2, 3])
  const skinned = new GfxShaderDesc([WGSL_SKIN, SKIN_WGSL].join(""))
  skinned.vertexStride = 56
  skinned.attribute(GFX_VERTEX_F32X3, 0, 0)
  skinned.attribute(GFX_VERTEX_F32X3, 12, 1)
  skinned.attribute(GFX_VERTEX_F32X4, 24, 2)
  skinned.attribute(GFX_VERTEX_F32X4, 40, 3)
  skinned.instanceStride = INSTANCE_FLOATS * 4
  skinned.instanceAttribute(GFX_VERTEX_F32X4, 0, 4)
  IDS[0] = gfxShaderFrom(skinned)
  const plain = new GfxShaderDesc(BOX_WGSL)
  plain.vertexStride = 12
  plain.attribute(GFX_VERTEX_F32X3, 0, 0)
  plain.instanceStride = INSTANCE_FLOATS * 4
  plain.instanceAttribute(GFX_VERTEX_F32X4, 0, 1)
  IDS[1] = gfxShaderFrom(plain)
  joint(REST, 0, 0.0, 0.0, 0.0, 1.0, 1.0)
  joint(REST, 1, 24.0, 0.0, 0.0, 1.0, 1.0)
  joint(REST, 2, 24.0, 0.0, 0.0, 1.0, 1.0)
  joint(TURNED, 0, 0.0, 0.0, 0.0, 1.0, 1.0)
  joint(TURNED, 1, 24.0, 0.0, 1.0, 0.0, 1.0)
  joint(TURNED, 2, 24.0, 0.0, 0.0, 1.0, 1.0)
  joint(PLATES, 0, 0.0, 0.0, 0.0, 1.0, 2.0)
  joint(PLATES, 1, 0.0, 0.0, 0.0, 1.0, -1.0)
  joint(PLATES, 2, 0.0, 24.0, 0.0, 1.0, 1.0)
  IDS[6] = gfxSkeleton([-1, 0, 1], REST)
  const still: Float32Array = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 1.0]
  IDS[7] = gfxSkeleton([-1], still)
}

/**
 * Stages a frame's sprites, none, and counts the last frame when its passes
 * were not drawn. From the second frame on it adds the arena's growth since
 * the last draw began to the loop's leftover.
 */
export const draw = (alpha: f64): void => {
  if (STATE[0] >= 1.0 && !gfxPassesReady()) {
    STATE[1] = STATE[1] + FULL
  }
  const before = Arena.mark()
  if (STATE[0] >= 1.0) {
    STATE[2] = STATE[2] + (toF64(before) - MARK[0])
  }
  MARK[0] = toF64(before)
  const batch = new SpriteBatch(new Camera2D(WORLD_W, WORLD_H))
  batch.clear(NONE, NONE, NONE)
  batch.end()
  STATE[0] = STATE[0] + FULL
}

/** Writes instance `id`: its origin, then two floats its shader names. */
const put = (id: i32, x: f64, y: f64, c: f64, d: f64): void => {
  if (id < 0 || id >= INSTANCES) {
    return
  }
  const at: i32 = id * INSTANCE_FLOATS
  GFX_MESH_INSTANCES[at] = toF32(x)
  GFX_MESH_INSTANCES[at + 1] = toF32(y)
  GFX_MESH_INSTANCES[at + 2] = toF32(c)
  GFX_MESH_INSTANCES[at + 3] = toF32(d)
}

/** Counts a pose nish/gfx/skin refused. */
const expect = (posed: boolean): void => {
  if (!posed) {
    STATE[3] = STATE[3] + FULL
  }
}

/** Poses the frame's skeletons, draws every mesh and presents the target. */
export const post = (alpha: f64): void => {
  gfxPoseMix(MIXED, REST, TURNED, toF32(0.5))
  expect(gfxSkinPose(IDS[6], REST, 0, 0))
  expect(gfxSkinPose(IDS[6], MIXED, 0, BENT))
  expect(gfxSkinPose(IDS[7], PLATES, 0, WIDE))
  expect(gfxSkinPose(IDS[7], PLATES, 10, MIRRORED))
  if (STATE[0] <= FULL) {
    expect(gfxSkinPose(IDS[7], PLATES, 20, LAST))
  }
  expect(gfxSkinJoint(HAND, IDS[6], 2, BENT))
  put(0, 0.0, 16.0, 1.0, 0.0)
  put(1, 64.0, 56.0, 0.5, toF64(BENT))
  put(2, 20.0, 52.0, 1.0, toF64(WIDE))
  put(3, 44.0, 52.0, 1.0, toF64(MIRRORED))
  put(4, 116.0, 60.0, 1.0, toF64(LAST))
  // Eight along the hand's own x, from the bent tube's origin.
  put(5, 64.0 + toF64(HAND[0]) * 8.0 + toF64(HAND[12]), 56.0 - toF64(HAND[1]) * 8.0 - toF64(HAND[13]), 6.0, 1.0)
  gfxPass(IDS[2], GFX_LOAD_CLEAR, NONE, NONE, 0.25, FULL)
  gfxDrawMesh(IDS[0], IDS[3], 0, 2)
  gfxDrawMesh(IDS[0], IDS[4], 2, 3)
  gfxDrawMesh(IDS[1], IDS[5], 5, 1)
  gfxPassPresent(IDS[2])
}

/** `r,g,b` of the pixel at `x`, `y` of an RGBA frame `WIDTH` pixels wide. */
const pixelAt = (pixels: u8[], x: i32, y: i32): string => {
  if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) {
    return "none"
  }
  const at: i32 = (y * WIDTH + x) * 4
  if (at + 3 >= toI32(pixels.length)) {
    return "none"
  }
  return `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]}`
}

/**
 * The app for `frames` frames, its hooks set: what `main` runs, and, with
 * the hooks exported by name, what nish/page/gfx calls in a page.
 *
 * @param frames how many frames an offscreen run draws
 * @returns the app, not yet run
 */
const appFor = (frames: i32): App => {
  const app = new App(draw)
  app.offscreen = true
  app.width = WIDTH
  app.height = HEIGHT
  app.frames = frames
  app.presentMode = GFX_PRESENT_FIFO
  app.setup = setup
  app.post = post
  return app
}

/**
 * Starts the app: in a page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => runApp(appFor(3))

/** A line of the frames, unready and leftover, then one of the poses refused. */
export const counts = (): string =>
  `frames ${STATE[0]} unready ${STATE[1]} leftover ${STATE[2]}\nrefused ${STATE[3]}`

/**
 * Runs the app offscreen for `frames` frames and answers the counts, then a
 * 16 by 9 grid of the frame's pixels, each cell's centre as `r,g,b`, a row a
 * line. It answers "" when runApp does not answer 0, and `status` answers
 * what it did.
 *
 * @param frames how many frames to draw
 * @returns the counts and the grid, or ""
 */
export const report = (frames: i32): string => {
  const app = appFor(frames)
  STATUS[0] = runApp(app)
  if (STATUS[0] !== 0) {
    return ""
  }
  const lines: string[] = [counts()]
  const pixels = app.pixels
  for (let row: i32 = 0; row < ROWS; row++) {
    const cells: string[] = []
    for (let column: i32 = 0; column < COLUMNS; column++) {
      cells.push(pixelAt(pixels, column * CELL + CELL / 2, row * CELL + CELL / 2))
    }
    lines.push(cells.join(" "))
  }
  return lines.join("\n")
}

/**
 * What the last `report`'s runApp answered.
 *
 * @returns runApp's status
 */
export const status = (): i32 => STATUS[0]
