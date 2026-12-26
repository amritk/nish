// nish/gfx/shapes' shapes (WP113 S4), each a mesh of `gfxMesh` drawn with
// `GFX_CULL_BACK` in a slot of its own, 24 pixels square, five to a row:
//
//   row 0  the box from the front and from behind, the plane from above and
//          from below, the sphere from the front
//   row 1  the sphere from behind, then the cylinder and the cone, each from
//          the front and from behind
//   row 2  the torus from the front and from behind, a cylinder wider at its
//          top from both, and the largest sphere the mesh pools leave room for
//
// The two views of a shape look along one line from its two ends, so every
// triangle faces the viewer in exactly one of them. Under each shape goes the
// same mesh in magenta with no culling: it covers the same pixels, so a
// triangle wound the wrong way is a hole the magenta shows through, and
// `report` counts those pixels for each shape. A closed shape wound the wrong
// way throughout has no such hole, since its far side is drawn instead: the
// grid holds that. The plane from below has no magenta under it, since there it
// is not drawn at all.
//
// A pixel's red and green are the x and y of its normal as the shape was
// built, and its blue is the picture coordinates, so the grid holds those too.
//
// `counts` answers what the loop left behind and `report` adds the holes and
// the grid. A page runs this through nish/page/gfx; tests/gfx/shapes-native.ts
// prints `report` natively, for tests/gfx/checks/shapes.js to compare.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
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
import {
  GfxShape,
  boxShape,
  cylinderShape,
  planeShape,
  shapeAttributes,
  sphereShape,
  torusShape,
} from "nish/gfx/shapes"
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
// A slot's side in pixels, and the slots in a row.
const SLOT: i32 = 24
const ACROSS: i32 = 5
// The shapes drawn from both sides, each in two slots, then the large sphere.
const PAIRS: i32 = 7
const PLANE: i32 = 1
const SPHERE: i32 = 2
const TORUS: i32 = 5
const WIDER: i32 = 6
// The floats an instance is: its place and scale in pixels, then its turn.
const INSTANCE_FLOATS: i32 = 8

// Turned about y, then about x, and laid on the slot with y up. The depth is
// less towards the viewer, who looks along -z.
const SHAPE_WGSL: string = `
struct Out {
  @builtin(position) @invariant at: vec4<f32>,
  @location(0) normal: vec3<f32>,
  @location(1) picture: vec2<f32>,
};
@vertex fn vs(@location(0) place: vec3<f32>, @location(1) normal: vec3<f32>,
              @location(2) picture: vec2<f32>, @location(3) slot: vec4<f32>,
              @location(4) turn: vec4<f32>) -> Out {
  let x = place.x * turn.x + place.z * turn.y;
  let across = place.z * turn.x - place.x * turn.y;
  let y = place.y * turn.z - across * turn.w;
  let z = place.y * turn.w + across * turn.z;
  let at = vec4<f32>((slot.x + x * slot.z) / 64.0 - 1.0, 1.0 - (slot.y - y * slot.z) / 36.0,
                     0.5 - z * 0.25, 1.0);
  return Out(at, normal, picture);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(0.5 + 0.4 * in.normal.xy, 0.1 + 0.5 * in.picture.x + 0.3 * in.picture.y, 1.0);
}
@fragment fn fsUnder(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(1.0, 0.0, 1.0, 1.0);
}
`

// [0] the shapes' shader, [1] the magenta under them, [2] the target.
const IDS = new Int32Array(3)
// The mesh of each pair, then the large sphere's.
const MESHES = new Int32Array(8)
// The triangles of each pair's shape.
const TRIANGLES = new Int32Array(7)
// [0] what `report`'s runApp answered, [1] the triangle to flip in every
// shape of a pair, `NO_FLIP` or `EVERY`.
const STATUS = new Int32Array(2)
const NO_FLIP: i32 = -1
const EVERY: i32 = -2
// [0] the frames drawn, [1] the frames not ready, [2] the arena bytes the
// loop left over the frames after the first.
const STATE = new Float64Array(3)
// [0] the arena's mark at the start of the last draw.
const MARK = new Float64Array(1)

/** Declares `shape` as a mesh, with triangle `flipped`, or `EVERY` one, wound the other way. */
const meshOf = (shape: GfxShape, flipped: i32): i32 => {
  const indices = shape.indices
  for (let at: i32 = 0; at < toI32(indices.length) - 2; at += 3) {
    if (flipped === EVERY || at / 3 === flipped) {
      const second = indices[at + 1]
      indices[at + 1] = indices[at + 2]
      indices[at + 2] = second
    }
  }
  return gfxMesh(shape.vertices, indices)
}

/** Declares pair `pair`'s mesh, as `meshOf` does, and keeps how many triangles it has. */
const declare = (pair: i32, shape: GfxShape, flipped: i32): void => {
  if (pair < 0 || pair >= PAIRS) {
    return
  }
  TRIANGLES[pair] = toI32(shape.indices.length) / 3
  MESHES[pair] = meshOf(shape, flipped)
}

/** Declares the target, the meshes and the shaders. */
export const setup = (): void => {
  IDS[2] = gfxTargetScaledDepth(1, GFX_FORMAT_SCENE)
  const flipped = STATUS[1]
  declare(0, boxShape(1.2, 1.1, 1.0), flipped)
  declare(1, planeShape(1.4, 1.4, 2, 2), flipped)
  declare(2, sphereShape(0.95, 7, 4), flipped)
  declare(3, cylinderShape(0.6, 0.6, 1.4, 7), flipped)
  declare(4, cylinderShape(0.0, 0.7, 1.3, 7), flipped)
  declare(5, torusShape(0.62, 0.32, 7, 4), flipped)
  declare(6, cylinderShape(0.7, 0.4, 1.2, 7), flipped)
  // Never flipped, and most of the vertices, so a run that flips one triangle
  // goes without it.
  if (flipped < 0) {
    MESHES[PAIRS] = meshOf(sphereShape(0.95, 104, 52), NO_FLIP)
  }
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

/** Writes slot `id`'s instance: the shape turned by `yaw` about y, then `pitch` about x. */
const put = (id: i32, yaw: f64, pitch: f64): void => {
  if (id < 0 || id > PAIRS * 2) {
    return
  }
  const at: i32 = id * INSTANCE_FLOATS
  if (at + 7 >= toI32(GFX_MESH_INSTANCES.length)) {
    return
  }
  GFX_MESH_INSTANCES[at] = toF32((id % ACROSS) * SLOT + SLOT / 2)
  GFX_MESH_INSTANCES[at + 1] = toF32((id / ACROSS) * SLOT + SLOT / 2)
  GFX_MESH_INSTANCES[at + 2] = toF32(11.5)
  GFX_MESH_INSTANCES[at + 3] = toF32(0.0)
  GFX_MESH_INSTANCES[at + 4] = toF32(Math.cos(yaw))
  GFX_MESH_INSTANCES[at + 5] = toF32(Math.sin(yaw))
  GFX_MESH_INSTANCES[at + 6] = toF32(Math.cos(pitch))
  GFX_MESH_INSTANCES[at + 7] = toF32(Math.sin(pitch))
}

/** Draws every shape, its magenta first, into the target with depth and presents it. */
export const post = (alpha: f64): void => {
  for (let pair: i32 = 0; pair < PAIRS; pair++) {
    // Angles at which every triangle covers the middle of a few pixels. The
    // torus is seen nearer its axis, where its hole does not hide its tube.
    const yaw: f64 = pair === SPHERE || pair === TORUS || pair === WIDER ? 0.2 : 0.5
    const pitch: f64 = pair === TORUS ? 1.2 : pair === WIDER ? 0.75 : 0.6
    put(pair * 2, yaw, pitch)
    // Half a turn about y and the other pitch: the same line of sight from
    // its other end.
    put(pair * 2 + 1, yaw + Math.PI, -pitch)
  }
  put(PAIRS * 2, 0.5, 0.6)
  gfxPass(IDS[2], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  for (let pair: i32 = 0; pair < PAIRS; pair++) {
    gfxDrawMesh(IDS[1], MESHES[pair], pair * 2, pair === PLANE ? 1 : 2)
    gfxDrawMesh(IDS[0], MESHES[pair], pair * 2, 2)
  }
  if (STATUS[1] < 0) {
    gfxDrawMesh(IDS[1], MESHES[PAIRS], PAIRS * 2, 1)
    gfxDrawMesh(IDS[0], MESHES[PAIRS], PAIRS * 2, 1)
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
  for (let y: i32 = 0; y < SLOT; y++) {
    for (let x: i32 = 0; x < SLOT; x++) {
      if (pixelAt(pixels, (id % ACROSS) * SLOT + x, (id / ACROSS) * SLOT + y) === "255,0,255") {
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
 * holes in each shape in the order they are drawn, the triangles of each but
 * the large sphere, then a 16 by 9 grid of the
 * frame's pixels, each cell's centre as `r,g,b`, a row a line. It answers ""
 * when runApp does not answer 0, and `status` answers what it did.
 *
 * @param frames how many frames to draw
 * @param flipped the triangle to wind the other way in every shape but the
 * large sphere, -1 for none or -2 for every one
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
  for (let pair: i32 = 0; pair < PAIRS; pair++) {
    holes.push(`${holesIn(pixels, pair * 2) + holesIn(pixels, pair * 2 + 1)}`)
  }
  holes.push(`${holesIn(pixels, PAIRS * 2)}`)
  const triangles: string[] = []
  for (let pair: i32 = 0; pair < PAIRS; pair++) {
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
