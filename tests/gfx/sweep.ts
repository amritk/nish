// The shapes nish/gfx/sweep builds along a curve (WP117 S2), each a mesh of
// `gfxMesh` drawn with `GFX_CULL_BACK` in two slots of its own, 32 pixels across
// and 36 down, four to a row:
//
//   row 0  a tube with two ends, and a tube along a closed curve
//   row 1  a ribbon round a climbing bend, and a trough down one
//
// The two views of a shape look along one line from its two ends, so every
// triangle faces the viewer in exactly one of them. Under each tube goes the
// same mesh in magenta with no culling: it covers the same pixels, so a
// triangle wound the wrong way is a hole the magenta shows through, and
// `report` counts those pixels for each shape. A tube wound the wrong way
// throughout has no such hole, since its far side is drawn instead: the grid
// holds that. A ribbon and a trough have one side, so they have the magenta
// only in their first slot, which looks at it, and nothing shows in the second.
//
// A pixel's red and green are the x and y of its normal as the shape was
// built, and its blue is the picture coordinates, so the grid holds those too.
//
// `counts` answers what the loop left behind and `report` adds the holes and
// the grid. A page runs this through nish/page/gfx; tests/gfx/sweep-native.ts
// prints `report` natively, for tests/gfx/checks/sweep.js to compare.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { curveThrough } from "nish/gfx/curve"
import {
  GFX_CULL_BACK,
  GFX_MESH_INSTANCES,
  GFX_VERTEX_F32X4,
  GfxShaderDesc,
  gfxDrawMesh,
  gfxMesh,
  gfxShaderFrom,
} from "nish/gfx/mesh"
import {
  GFX_DEPTH_TEST_WRITE,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  gfxPass,
  gfxPassPresent,
  gfxPassesReady,
  gfxTargetScaledDepth,
} from "nish/gfx/pass"
import { GfxShape, shapeAttributes } from "nish/gfx/shapes"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { ribbonShape, troughShape, tubeShape } from "nish/gfx/sweep"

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
// A slot's sides in pixels, and the slots in a row.
const SLOT_W: i32 = 32
const SLOT_H: i32 = 36
const ACROSS: i32 = 4
// The meshes, each in two slots.
const PAIRS: i32 = 4
const TUBE: i32 = 0
const HOOP: i32 = 1
const RIBBON: i32 = 2
const TROUGH: i32 = 3
// The floats an instance is: its place and scale in pixels, then its turn.
const INSTANCE_FLOATS: i32 = 8

// Turned about y, then about x, and laid on the slot with y up. The depth is
// less towards the viewer, who looks along -z.
const SHAPE_WGSL: string = `
fn placed(place: vec3<f32>, slot: vec4<f32>, turn: vec4<f32>) -> vec4<f32> {
  let x = place.x * turn.x + place.z * turn.y;
  let across = place.z * turn.x - place.x * turn.y;
  let y = place.y * turn.z - across * turn.w;
  let z = place.y * turn.w + across * turn.z;
  return vec4<f32>((slot.x + x * slot.z) / 64.0 - 1.0, 1.0 - (slot.y - y * slot.z) / 36.0,
                   0.5 - z * 0.25, 1.0);
}
@fragment fn fsUnder() -> @location(0) vec4<f32> {
  return vec4<f32>(1.0, 0.0, 1.0, 1.0);
}
struct Out {
  @builtin(position) @invariant at: vec4<f32>,
  @location(0) normal: vec3<f32>,
  @location(1) picture: vec2<f32>,
};
@vertex fn vs(@location(0) place: vec3<f32>, @location(1) normal: vec3<f32>,
              @location(2) picture: vec2<f32>, @location(3) slot: vec4<f32>,
              @location(4) turn: vec4<f32>) -> Out {
  return Out(placed(place, slot, turn), normal, picture);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(0.5 + 0.4 * in.normal.xy, 0.1 + 0.5 * in.picture.x + 0.3 * in.picture.y, 1.0);
}
`
// [0] the shapes' shader, [1] the magenta under them, [2] the target.
const IDS = new Int32Array(3)
const MESHES = new Int32Array(4)
// The triangles of each mesh.
const TRIANGLES = new Int32Array(4)
// [0] what `report`'s runApp answered, [1] the triangle to flip in every mesh,
// `NO_FLIP` or `EVERY`.
const STATUS = new Int32Array(2)
const NO_FLIP: i32 = -1
const EVERY: i32 = -2
// [0] the frames drawn, [1] the frames not ready, [2] the arena bytes the
// loop left over the frames after the first.
const STATE = new Float64Array(3)
// [0] the arena's mark at the start of the last draw.
const MARK = new Float64Array(1)

/** Declares `shape` as mesh `pair`, with triangle `flipped`, or `EVERY` one, wound the other way, and keeps how many triangles it has. */
const declare = (pair: i32, shape: GfxShape, flipped: i32): void => {
  if (pair < 0 || pair >= PAIRS) {
    return
  }
  const indices = shape.indices
  for (let at: i32 = 0; at < toI32(indices.length) - 2; at += 3) {
    if (flipped === EVERY || at / 3 === flipped) {
      const second = indices[at + 1]
      indices[at + 1] = indices[at + 2]
      indices[at + 2] = second
    }
  }
  TRIANGLES[pair] = toI32(indices.length) / 3
  MESHES[pair] = gfxMesh(shape.vertices, indices)
}

/** Declares the target, the meshes and the shaders. */
export const setup = (): void => {
  IDS[2] = gfxTargetScaledDepth(1, GFX_FORMAT_SCENE)
  const flipped = STATUS[1]
  const bend = curveThrough([-0.7, -0.6, 0.2, 0.0, -0.1, -0.2, 0.5, 0.7, 0.2], false)
  declare(TUBE, tubeShape(bend, 0.3, 4, 5), flipped)
  const round = curveThrough([0.65, 0.0, 0.0, 0.0, 0.2, -0.65, -0.65, 0.0, 0.0, 0.0, -0.2, 0.65], true)
  declare(HOOP, tubeShape(round, 0.25, 6, 4), flipped)
  const climb = curveThrough([0.6, -0.4, 0.7, 0.5, 0.0, -0.3, -0.7, 0.4, -0.6], false)
  declare(RIBBON, ribbonShape(climb, 0.5, 6), flipped)
  const slide = curveThrough([-0.5, 0.5, -0.8, -0.3, 0.1, 0.1, 0.5, -0.1, 0.7], false)
  declare(TROUGH, troughShape(slide, 0.4, 4, 4), flipped)
  const desc = new GfxShaderDesc(SHAPE_WGSL)
  shapeAttributes(desc)
  desc.instanceStride = INSTANCE_FLOATS * 4
  desc.instanceAttribute(GFX_VERTEX_F32X4, 0, 3)
  desc.instanceAttribute(GFX_VERTEX_F32X4, 16, 4)
  desc.fragment = "fsUnder"
  IDS[1] = gfxShaderFrom(desc)
  desc.fragment = "fs"
  desc.cull = GFX_CULL_BACK
  desc.depth = GFX_DEPTH_TEST_WRITE
  IDS[0] = gfxShaderFrom(desc)
}

/**
 * Stages a frame's sprites, none, and counts the last frame when its passes
 * were not drawn. From the third frame on it adds the arena's growth since
 * the last draw began to the loop's leftover.
 */
export const draw = (alpha: f64): void => {
  if (STATE[0] >= 1.0 && !gfxPassesReady()) {
    STATE[1] = STATE[1] + FULL
  }
  const before = Arena.mark()
  if (STATE[0] >= 2.0) {
    STATE[2] = STATE[2] + (toF64(before) - MARK[0])
  }
  MARK[0] = toF64(before)
  const batch = new SpriteBatch(new Camera2D(WORLD_W, WORLD_H))
  batch.clear(NONE, NONE, NONE)
  batch.end()
  STATE[0] = STATE[0] + FULL
}

/**
 * The angles each mesh is looked at from, found by trying many: at these, each
 * of its triangles covers the middle of a pixel in one of its two slots.
 */
const YAWS: readonly f64[] = [0.0, 0.0, 6.1, 4.8]
const PITCHES: readonly f64[] = [0.0, 1.3, 0.9, 1.5]

/** Writes slot `id`'s instance: the shape turned by `yaw` about y, then `pitch` about x. */
const put = (id: i32, yaw: f64, pitch: f64): void => {
  if (id < 0 || id >= PAIRS * 2) {
    return
  }
  const at: i32 = id * INSTANCE_FLOATS
  if (at + 7 >= toI32(GFX_MESH_INSTANCES.length)) {
    return
  }
  GFX_MESH_INSTANCES[at] = toF32((id % ACROSS) * SLOT_W + SLOT_W / 2)
  GFX_MESH_INSTANCES[at + 1] = toF32((id / ACROSS) * SLOT_H + SLOT_H / 2)
  GFX_MESH_INSTANCES[at + 2] = toF32(15.0)
  GFX_MESH_INSTANCES[at + 3] = toF32(0.0)
  GFX_MESH_INSTANCES[at + 4] = toF32(Math.cos(yaw))
  GFX_MESH_INSTANCES[at + 5] = toF32(Math.sin(yaw))
  GFX_MESH_INSTANCES[at + 6] = toF32(Math.cos(pitch))
  GFX_MESH_INSTANCES[at + 7] = toF32(Math.sin(pitch))
}

/** Draws every shape, its magenta first, into the target with depth and presents it. */
export const post = (alpha: f64): void => {
  for (let pair: i32 = 0; pair < PAIRS; pair++) {
    const yaw: f64 = YAWS[pair]
    const pitch: f64 = PITCHES[pair]
    put(pair * 2, yaw, pitch)
    // Half a turn about y and the other pitch: the same line of sight from
    // its other end.
    put(pair * 2 + 1, yaw + Math.PI, -pitch)
  }
  gfxPass(IDS[2], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  for (let pair: i32 = 0; pair < PAIRS; pair++) {
    gfxDrawMesh(IDS[1], MESHES[pair], pair * 2, pair === RIBBON || pair === TROUGH ? 1 : 2)
    gfxDrawMesh(IDS[0], MESHES[pair], pair * 2, 2)
  }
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

/** How many pixels of slot `id` are the magenta under the shapes. */
const holesIn = (pixels: u8[], id: i32): f64 => {
  let holes: f64 = 0.0
  for (let y: i32 = 0; y < SLOT_H; y++) {
    for (let x: i32 = 0; x < SLOT_W; x++) {
      if (pixelAt(pixels, (id % ACROSS) * SLOT_W + x, (id / ACROSS) * SLOT_H + y) === "255,0,255") {
        holes = holes + FULL
      }
    }
  }
  return holes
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
export const start = (): i32 => {
  STATUS[1] = NO_FLIP
  return runApp(appFor(3))
}

/** The frames, unready and leftover. */
export const counts = (): string => `frames ${STATE[0]} unready ${STATE[1]} leftover ${STATE[2]}`

/**
 * Runs the app offscreen for `frames` frames and answers the counts, the
 * holes in each mesh in the order they are drawn, the triangles of each, then a
 * 16 by 9 grid of the frame's pixels, each cell's centre as `r,g,b`, a row a line. It answers ""
 * when runApp does not answer 0, and `status` answers what it did.
 *
 * @param frames how many frames to draw
 * @param flipped the triangle to wind the other way in every mesh, -1 for none or -2 for every one
 * @returns the counts, the holes, the triangles and the grid, or ""
 */
export const report = (frames: i32, flipped: i32): string => {
  STATUS[1] = flipped
  const app = appFor(frames)
  STATUS[0] = runApp(app)
  if (STATUS[0] !== 0) {
    return ""
  }
  const pixels = app.pixels
  const holes: string[] = []
  const triangles: string[] = []
  for (let pair: i32 = 0; pair < PAIRS; pair++) {
    holes.push(`${holesIn(pixels, pair * 2) + holesIn(pixels, pair * 2 + 1)}`)
    triangles.push(`${TRIANGLES[pair]}`)
  }
  const lines: string[] = [counts(), `holes ${holes.join(" ")}`, `triangles ${triangles.join(" ")}`]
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
