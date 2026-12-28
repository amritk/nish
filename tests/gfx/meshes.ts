// nish/gfx/mesh's meshes (WP111 S3): indexed, instanced quads and triangles
// drawn into a target with depth, which the post hook presents. Each row of
// the 16 by 9 grid is one behaviour, so a wrong offset, cull mode, entry
// point, uniform block or instance stride moves cells of its own row:
//
//   row 0  sixteen instances of one quad, a colour an instance
//   row 1  a mesh with an odd index count, then one whose first vertex no
//          index uses, both from an instance past the first
//   row 2  no culling, back faces and front faces culled, each over a
//          counter-clockwise quad and a clockwise one
//   row 3  the last vector of gfxFrameUniform's block
//   row 4  the shader's other entry points, over the same WGSL
//   row 5  a nearer instance drawn before a farther one and after it, under
//          a test-and-write shader, then before it with depth off
//   row 6  the last instance the buffer holds
//   row 7  two draws of one mesh, each with its own gfxUniform tint
//   row 8  a draw with no mesh, in the pass the meshes are drawn in
//
// `counts` answers what the loop left behind and `report` adds the grid. A
// page runs this through nish/page/gfx; tests/gfx/meshes-native.ts prints
// `report` natively, for tests/gfx/checks/meshes.js to compare.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import {
  GFX_CULL_BACK,
  GFX_CULL_FRONT,
  GFX_MESH_INSTANCES,
  GFX_VERTEX_F32,
  GFX_VERTEX_F32X2,
  GFX_VERTEX_F32X3,
  GFX_VERTEX_F32X4,
  GfxShaderDesc,
  gfxDrawMesh,
  gfxFrameUniform,
  gfxMesh,
  gfxShaderFrom,
} from "nish/gfx/mesh"
import {
  GFX_DEPTH_TEST_WRITE,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_PASS_BYTES_AT,
  GFX_PASS_STATE,
  gfxDraw,
  gfxPass,
  gfxPassPresent,
  gfxPassesReady,
  gfxShader,
  gfxTargetScaledDepth,
  gfxUniform,
} from "nish/gfx/pass"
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
const HALF: f64 = 0.5
const FULL: f64 = 1.0
const NEAR: f64 = 0.25
const FAR: f64 = 0.75
// The floats an instance is: x, y, half size and depth, then a colour.
const INSTANCE_FLOATS: i32 = 7
// The last instance of that size `GFX_MESH_INSTANCES` holds whole.
const LAST_INSTANCE: i32 = 9361

// Pixels to clip space, y up in the mesh and down in the instance's place.
const MESH_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 8>;
@group(0) @binding(7) var<uniform> frame: array<vec4<f32>, 64>;
struct Out {
  @builtin(position) at: vec4<f32>,
  @location(0) colour: vec3<f32>,
};
fn place(corner: vec2<f32>, box: vec4<f32>) -> vec4<f32> {
  let x = box.x + corner.x * box.z;
  let y = box.y - corner.y * box.z;
  return vec4<f32>(x / 64.0 - 1.0, 1.0 - y / 36.0, box.w, 1.0);
}
@vertex fn vs(@location(0) corner: vec2<f32>, @location(1) shade: f32,
              @location(2) box: vec4<f32>, @location(3) colour: vec3<f32>) -> Out {
  return Out(place(corner, box), colour * shade);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(in.colour * u[0].rgb + frame[63].rgb * u[0].a, 1.0);
}
@vertex fn vsHull(@location(0) corner: vec2<f32>, @location(1) shade: f32,
                  @location(2) box: vec4<f32>, @location(3) colour: vec3<f32>) -> Out {
  return Out(place(corner, box), vec3<f32>(1.0) - colour * shade);
}
@fragment fn fsHull(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(in.colour.r, in.colour.g, 0.0, 1.0);
}
`

// A triangle over the last cell of the last row, from the vertex index.
const PLAIN_WGSL: string = `
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = 120.0 + f32((i << 1u) & 2u) * 8.0;
  let y = 72.0 - f32(i & 2u) * 8.0;
  return vec4<f32>(x / 64.0 - 1.0, 1.0 - y / 36.0, 0.0, 1.0);
}
@fragment fn fs() -> @location(0) vec4<f32> {
  return vec4<f32>(1.0, 0.0, 1.0, 1.0);
}
`

// [0] no culling, [1] back faces, [2] front faces, [3] the hull, [4] depth
// tested and written, [5] the draw with no mesh, [6] the target.
const IDS = new Int32Array(7)
// [0] the triangle, [1] the quad, [2] the half-bright quad after a vertex no
// index uses, [3] the clockwise quad.
const MESHES = new Int32Array(4)
// [0] what `report`'s runApp answered, [1] the bytes of WGSL and names the
// shaders after the first stored, [2] the GPU buffers it had made by its end.
const STATUS = new Int32Array(3)
// [0] the frames drawn, [1] the frames not ready, [2] the arena bytes the
// loop left over the frames, [3] 1 for a run that draws no mesh.
const STATE = new Float64Array(4)
// [0] the arena's mark at the start of the last draw.
const MARK = new Float64Array(1)

/** Declares the target, the meshes and the shaders. */
export const setup = (): void => {
  IDS[6] = gfxTargetScaledDepth(1, GFX_FORMAT_SCENE)
  const triangle: Float32Array = [-1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 0.0, 1.0, 1.0]
  MESHES[0] = gfxMesh(triangle, [0, 1, 2])
  const quad: Float32Array = [-1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0, 1.0, 1.0, -1.0, 1.0, 1.0]
  MESHES[1] = gfxMesh(quad, [0, 1, 2, 0, 2, 3])
  const spare: Float32Array = [9.0, 9.0, 9.0, -1.0, -1.0, 0.5, 1.0, -1.0, 0.5, 1.0, 1.0, 0.5, -1.0, 1.0, 0.5]
  MESHES[2] = gfxMesh(spare, [1, 2, 3, 1, 3, 4])
  MESHES[3] = gfxMesh(quad, [0, 2, 1, 0, 3, 2])
  const desc = new GfxShaderDesc(MESH_WGSL)
  desc.vertexStride = 12
  desc.attribute(GFX_VERTEX_F32X2, 0, 0)
  desc.attribute(GFX_VERTEX_F32, 8, 1)
  desc.instanceStride = INSTANCE_FLOATS * 4
  desc.instanceAttribute(GFX_VERTEX_F32X4, 0, 2)
  desc.instanceAttribute(GFX_VERTEX_F32X3, 16, 3)
  IDS[0] = gfxShaderFrom(desc)
  const stored = GFX_PASS_STATE[GFX_PASS_BYTES_AT]
  desc.cull = GFX_CULL_BACK
  IDS[1] = gfxShaderFrom(desc)
  desc.cull = GFX_CULL_FRONT
  IDS[2] = gfxShaderFrom(desc)
  desc.vertex = "vsHull"
  desc.fragment = "fsHull"
  IDS[3] = gfxShaderFrom(desc)
  desc.vertex = "vs"
  desc.fragment = "fs"
  desc.cull = GFX_CULL_BACK
  desc.depth = GFX_DEPTH_TEST_WRITE
  IDS[4] = gfxShaderFrom(desc)
  STATUS[1] = toI32(GFX_PASS_STATE[GFX_PASS_BYTES_AT] - stored)
  IDS[5] = gfxShader(PLAIN_WGSL, GFX_FORMAT_SCENE)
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

/** Writes instance `id`: a quad over the grid's cell at `column`, `row`. */
const put = (id: i32, column: i32, row: i32, z: f64, r: f64, g: f64, b: f64): void => {
  if (id < 0 || id > LAST_INSTANCE) {
    return
  }
  const at: i32 = id * INSTANCE_FLOATS
  if (at + 6 >= toI32(GFX_MESH_INSTANCES.length)) {
    return
  }
  GFX_MESH_INSTANCES[at] = toF32(toF64(column) * 8.0 + 4.0)
  GFX_MESH_INSTANCES[at + 1] = toF32(toF64(row) * 8.0 + 4.0)
  GFX_MESH_INSTANCES[at + 2] = toF32(4.0)
  GFX_MESH_INSTANCES[at + 3] = toF32(z)
  GFX_MESH_INSTANCES[at + 4] = toF32(r)
  GFX_MESH_INSTANCES[at + 5] = toF32(g)
  GFX_MESH_INSTANCES[at + 6] = toF32(b)
}

/** Fills the frame's instances in place. */
const fill = (): void => {
  for (let column: i32 = 0; column < COLUMNS; column++) {
    const part: f64 = toF64(column) / 15.0
    put(column, column, 0, HALF, part, FULL - part, NONE)
  }
  for (let column: i32 = 0; column < 8; column++) {
    put(column + 16, column, 1, HALF, FULL, FULL, HALF)
  }
  for (let column: i32 = 0; column < 6; column++) {
    put(column + 24, column, 2, HALF, FULL, FULL, FULL)
  }
  put(30, 0, 3, HALF, HALF, NONE, NONE)
  put(31, 0, 4, HALF, FULL, NONE, NONE)
  put(32, 0, 5, NEAR, FULL, NONE, NONE)
  put(33, 0, 5, FAR, NONE, FULL, NONE)
  put(34, 1, 5, FAR, NONE, FULL, NONE)
  put(35, 1, 5, NEAR, FULL, NONE, NONE)
  put(36, 2, 5, NEAR, FULL, NONE, NONE)
  put(37, 2, 5, FAR, NONE, FULL, NONE)
  put(38, 0, 7, HALF, FULL, FULL, FULL)
  put(39, 1, 7, HALF, FULL, FULL, FULL)
  put(LAST_INSTANCE, 0, 6, HALF, NONE, HALF, FULL)
}

/** The next draws' uniform: a tint, and how much of the frame's colour they add. */
const tint = (r: f64, g: f64, b: f64, shared: f64): void => {
  gfxUniform(0, r)
  gfxUniform(1, g)
  gfxUniform(2, b)
  gfxUniform(3, shared)
}

/**
 * Draws every row into the target with depth and presents it. A run that
 * draws no mesh writes no instances either, and draws the last cell alone.
 */
export const post = (alpha: f64): void => {
  if (STATE[3] === 1.0) {
    gfxPass(IDS[6], GFX_LOAD_CLEAR, NONE, NONE, NEAR, FULL)
    gfxDraw(IDS[5], 3)
    gfxPassPresent(IDS[6])
    return
  }
  fill()
  gfxFrameUniform(252, NONE)
  gfxFrameUniform(253, HALF)
  gfxFrameUniform(254, FULL)
  gfxPass(IDS[6], GFX_LOAD_CLEAR, NONE, NONE, NEAR, FULL)
  tint(FULL, FULL, FULL, NONE)
  gfxDrawMesh(IDS[1], MESHES[1], 0, 16)
  gfxDrawMesh(IDS[1], MESHES[0], 16, 4)
  gfxDrawMesh(IDS[1], MESHES[2], 20, 4)
  gfxDrawMesh(IDS[0], MESHES[1], 24, 1)
  gfxDrawMesh(IDS[0], MESHES[3], 25, 1)
  gfxDrawMesh(IDS[1], MESHES[1], 26, 1)
  gfxDrawMesh(IDS[1], MESHES[3], 27, 1)
  gfxDrawMesh(IDS[2], MESHES[1], 28, 1)
  gfxDrawMesh(IDS[2], MESHES[3], 29, 1)
  gfxDrawMesh(IDS[3], MESHES[3], 31, 1)
  gfxDrawMesh(IDS[4], MESHES[1], 32, 4)
  gfxDrawMesh(IDS[1], MESHES[1], 36, 2)
  gfxDrawMesh(IDS[1], MESHES[1], LAST_INSTANCE, 1)
  tint(FULL, FULL, FULL, FULL)
  gfxDrawMesh(IDS[1], MESHES[1], 30, 1)
  tint(HALF, NONE, NONE, NONE)
  gfxDrawMesh(IDS[1], MESHES[1], 38, 1)
  tint(NONE, HALF, NONE, NONE)
  gfxDrawMesh(IDS[1], MESHES[1], 39, 1)
  gfxDraw(IDS[5], 3)
  gfxPassPresent(IDS[6])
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

/** The bytes the later shaders stored, then the frames, unready and leftover. */
export const counts = (): string =>
  `stored ${STATUS[1]}\nframes ${STATE[0]} unready ${STATE[1]} leftover ${STATE[2]}`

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
  STATUS[2] = app.buffersCreated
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

/** Has the next `report` declare every mesh and draw none. */
export const idle = (): void => {
  STATE[3] = FULL
}

/**
 * The GPU buffers the last `report`'s run had made by its end, the runner's
 * own among them.
 *
 * @returns `App.buffersCreated`
 */
export const buffers = (): i32 => STATUS[2]
