// Meshes that change every frame (WP114 S4). The target keeps what a frame
// drew, and even and odd frames write one ribbon into two shapes, each in rows
// of its own, so after two frames the 16 by 9 grid is the same whichever
// frame it is read from:
//
//   rows 0 to 3  the ribbon as the even frames write it, 16 cells long
//   rows 4 to 7  the ribbon as the odd frames write it, its bends the other
//                way up and its last 4 cells collapsed to a point
//   row 8        two cells each: a mesh that does not change; one declared
//                after it; four quads of one changing mesh, whose second is
//                written twice a frame, red and then green, from the front of
//                an array whose other floats are white; the last quad of a
//                mesh written whole from 70,000 floats; and a changing mesh
//                nothing writes, which draws nothing
//
// So a write that did not land, one that reached a mesh beside it and the
// first of two writes to one place each move cells. `counts` answers the
// arena bytes the frames left behind, and tests/gfx/meshes-moving-native.ts
// prints `report` natively, for tests/gfx/checks/meshes.js to compare.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import {
  GFX_VERTEX_F32X2,
  GFX_VERTEX_F32X3,
  GfxShaderDesc,
  gfxDrawMesh,
  gfxMesh,
  gfxMeshMoving,
  gfxMeshWrite,
  gfxShaderFrom,
} from "nish/gfx/mesh"
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_KEEP,
  gfxPass,
  gfxPassPresent,
  gfxPassesReady,
  gfxTargetScaled,
} from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const COLUMNS: i32 = 16
const ROWS: i32 = 9
// A grid cell's side in pixels: `WIDTH / COLUMNS` and `HEIGHT / ROWS`.
const CELL: i32 = 8
// The floats of a vertex, x and y in pixels and a colour, and of a quad.
const VERTEX_FLOATS: i32 = 5
const QUAD_FLOATS: i32 = 20
// The columns of the ribbon the odd frames draw.
const SHORT: i32 = 12
// The first float of the last quad of `LONG`.
const LONG_LAST: i32 = 69980

const MESH_WGSL: string = `
struct Out {
  @builtin(position) at: vec4<f32>,
  @location(0) colour: vec3<f32>,
};
@vertex fn vs(@location(0) p: vec2<f32>, @location(1) colour: vec3<f32>) -> Out {
  return Out(vec4<f32>(p.x / 64.0 - 1.0, 1.0 - p.y / 36.0, 0.5, 1.0), colour);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(in.colour, 1.0);
}
`

// The ribbon: 17 pairs of vertices, one above the other.
const RIBBON = new Float32Array(170)
const RIBBON_INDICES = new Int32Array(96)
const QUAD = new Float32Array(20)
const QUAD_INDICES = new Int32Array(6)
const PATCH = new Float32Array(80)
const PATCH_INDICES = new Int32Array(24)
const LONG = new Float32Array(70000)
const LONG_INDICES = new Int32Array(6)

// [0] the target, [1] the shader, [2] 1 when a mesh or a write was refused,
// [3] what `report`'s runApp answered, [4] its `App.buffersCreated`, [5] the
// frames `post` has recorded, modulo 2.
const STATE = new Int32Array(6)
// The meshes: [0] and [2] do not change, [1] is the ribbon, [3] the four
// quads, [4] the long one, [5] the one nothing writes.
const MESHES = new Int32Array(6)
// [0] the frames drawn, [1] the frames not ready, [2] the arena bytes the
// frames left behind, [3] the arena's mark at the start of the last draw.
const FRAMES = new Float64Array(4)

/** Writes the vertex at float `at` of `into`. */
const vertex = (into: Float32Array, at: i32, x: f64, y: f64, r: f64, g: f64, b: f64): void => {
  if (at >= 0 && at < into.length - 4) {
    into[at] = toF32(x)
    into[at + 1] = toF32(y)
    into[at + 2] = toF32(r)
    into[at + 3] = toF32(g)
    into[at + 4] = toF32(b)
  }
}

/** Writes the quad at float `at` of `into`: two cells of row 8, from column `column`. */
const quad = (into: Float32Array, at: i32, column: i32, r: f64, g: f64, b: f64): void => {
  if (at < 0 || at > LONG_LAST) {
    return
  }
  const x: f64 = toF64(column) * 8.0
  vertex(into, at, x, 64.0, r, g, b)
  vertex(into, at + VERTEX_FLOATS, x + 16.0, 64.0, r, g, b)
  vertex(into, at + 2 * VERTEX_FLOATS, x, 72.0, r, g, b)
  vertex(into, at + 3 * VERTEX_FLOATS, x + 16.0, 72.0, r, g, b)
}

/** Bends the ribbon for an even frame, or for an odd one. */
const swing = (odd: boolean): void => {
  for (let i: i32 = 0; i < 17; i++) {
    const column: i32 = odd && i > SHORT ? SHORT : i
    const step: i32 = column % 8
    const up: i32 = step < 4 ? step : 8 - step
    const middle: f64 = odd ? 58.5 - toF64(up) * 4.0 : 10.5 + toF64(up) * 4.0
    const half: f64 = column < i ? 0.0 : 6.0
    const x: f64 = toF64(column) * 8.0
    const red: f64 = toF64(column) / 16.0
    const green: f64 = odd ? 1.0 : 0.0
    vertex(RIBBON, i * 2 * VERTEX_FLOATS, x, middle - half, red, green, 1.0)
    vertex(RIBBON, (i * 2 + 1) * VERTEX_FLOATS, x, middle + half, red, green, 1.0)
  }
}

/** Notes a refusal. */
const wrote = (ok: boolean): void => {
  if (!ok) {
    STATE[2] = 1
  }
}

/** Fills `into` with the indices of its quads, the first from vertex `first` and each `step` vertices on. */
const quads = (into: Int32Array, first: i32, step: i32): void => {
  let corner: i32 = first
  for (let at: i32 = 0; at >= 0 && at < into.length - 5; at += 6) {
    if (corner < 0 || corner > LONG_LAST || step < 0 || step > 4) {
      return
    }
    into[at] = corner
    into[at + 1] = corner + 1
    into[at + 2] = corner + 2
    into[at + 3] = corner + 1
    into[at + 4] = corner + 3
    into[at + 5] = corner + 2
    corner = corner + step
  }
}

/** Declares the target, the shader and the meshes. */
export const setup = (): void => {
  STATE[0] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  const desc = new GfxShaderDesc(MESH_WGSL)
  desc.vertexStride = VERTEX_FLOATS * 4
  desc.attribute(GFX_VERTEX_F32X2, 0, 0)
  desc.attribute(GFX_VERTEX_F32X3, 8, 1)
  STATE[1] = gfxShaderFrom(desc)
  quads(QUAD_INDICES, 0, 4)
  quads(RIBBON_INDICES, 0, 2)
  quads(PATCH_INDICES, 0, 4)
  quads(LONG_INDICES, LONG_LAST / VERTEX_FLOATS, 4)
  quad(QUAD, 0, 0, 1.0, 0.0, 0.0)
  MESHES[0] = gfxMesh(QUAD, QUAD_INDICES)
  MESHES[1] = gfxMeshMoving(toI32(RIBBON.length), RIBBON_INDICES)
  MESHES[3] = gfxMeshMoving(toI32(PATCH.length), PATCH_INDICES)
  quad(QUAD, 0, 2, 1.0, 1.0, 0.0)
  MESHES[2] = gfxMesh(QUAD, QUAD_INDICES)
  MESHES[4] = gfxMeshMoving(toI32(LONG.length), LONG_INDICES)
  MESHES[5] = gfxMeshMoving(toI32(QUAD.length), QUAD_INDICES)
  for (const mesh of MESHES) {
    wrote(mesh >= 0)
  }
  for (let i: i32 = 0; i < 4; i++) {
    quad(PATCH, i * QUAD_FLOATS, 4 + i * 2, 0.0, 0.0, 1.0)
  }
  wrote(gfxMeshWrite(MESHES[3], 0, PATCH, toI32(PATCH.length)))
  // From here the array holds the second quad alone, and white after it.
  for (let i: i32 = 0; i < PATCH.length; i++) {
    PATCH[i] = 1.0
  }
  quad(LONG, LONG_LAST, 12, 0.0, 1.0, 1.0)
}

/** Stages no sprite, and counts the last frame: its passes not drawn, and what it left in the arena. */
export const draw = (alpha: f64): void => {
  const before: f64 = toF64(Arena.mark())
  if (FRAMES[0] >= 1.0) {
    FRAMES[2] = FRAMES[2] + (before - FRAMES[3])
    if (!gfxPassesReady()) {
      FRAMES[1] = FRAMES[1] + 1.0
    }
  }
  FRAMES[3] = before
  const batch = new SpriteBatch(new Camera2D(128.0, 72.0))
  batch.clear(0.0, 0.0, 0.0)
  batch.end()
  FRAMES[0] = FRAMES[0] + 1.0
}

/** Writes the meshes that change and draws every mesh over what the last frame left. */
export const post = (alpha: f64): void => {
  const odd: boolean = STATE[5] === 1
  STATE[5] = odd ? 0 : 1
  swing(odd)
  wrote(gfxMeshWrite(MESHES[1], 0, RIBBON, toI32(RIBBON.length)))
  quad(PATCH, 0, 6, 1.0, 0.0, 0.0)
  wrote(gfxMeshWrite(MESHES[3], QUAD_FLOATS, PATCH, QUAD_FLOATS))
  wrote(gfxMeshWrite(MESHES[4], 0, LONG, toI32(LONG.length)))
  gfxPass(STATE[0], GFX_LOAD_KEEP, 0.0, 0.0, 0.0, 1.0)
  for (const mesh of MESHES) {
    gfxDrawMesh(STATE[1], mesh, 0, 1)
  }
  // After the draw that shows it: every write of a frame lands before its draws.
  quad(PATCH, 0, 6, 0.0, 1.0, 0.0)
  wrote(gfxMeshWrite(MESHES[3], QUAD_FLOATS, PATCH, QUAD_FLOATS))
  gfxPassPresent(STATE[0])
}

/** `r,g,b` of the pixel at `x`, `y` of an RGBA frame `WIDTH` pixels wide. */
const pixelAt = (pixels: u8[], x: i32, y: i32): string => {
  const at: i32 = (y * WIDTH + x) * 4
  if (at < 0 || at + 3 >= toI32(pixels.length)) {
    return "none"
  }
  return `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]}`
}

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

/** 1 when a mesh or a write was refused, then the frames, unready and leftover. */
export const counts = (): string =>
  `refused ${STATE[2]}\nframes ${FRAMES[0]} unready ${FRAMES[1]} leftover ${FRAMES[2]}`

/**
 * Runs the app offscreen for `frames` frames and answers the counts, then a
 * 16 by 9 grid of each cell's centre pixel as `r,g,b`, a row a line, or ""
 * when runApp does not answer 0.
 *
 * @param frames how many frames to draw
 * @returns the counts and the grid, or ""
 */
export const report = (frames: i32): string => {
  const app = appFor(frames)
  STATE[3] = runApp(app)
  STATE[4] = app.buffersCreated
  if (STATE[3] !== 0) {
    return ""
  }
  const lines: string[] = [counts()]
  for (let row: i32 = 0; row < ROWS; row++) {
    const cells: string[] = []
    for (let column: i32 = 0; column < COLUMNS; column++) {
      cells.push(pixelAt(app.pixels, column * CELL + CELL / 2, row * CELL + CELL / 2))
    }
    lines.push(cells.join(" "))
  }
  return lines.join("\n")
}

/**
 * What `report`'s runApp answered.
 *
 * @returns runApp's status
 */
export const status = (): i32 => STATE[3]

/**
 * The GPU buffers `report`'s run had made by its end.
 *
 * @returns `App.buffersCreated`
 */
export const buffers = (): i32 => STATE[4]
