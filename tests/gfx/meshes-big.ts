// A scene larger than the module's own memory (WP114 S1): 300 meshes, one of
// 40,000 vertices, each sent to the GPU as it is declared. They are declared
// in the first frame and not in `setup`, so what meshes are drawn with has to
// be made for a program that had none when its loop started. The page build
// that tests/gfx/checks/meshes.js links with `--memory` pinned below what
// their arrays take together still draws them. The meshes fill more than one
// vertex buffer and more than one index buffer, and the large one crosses in
// several windows. The 16 by 9 grid is:
//
//   rows 0 to 2  48 of the small meshes, from the first to the last, each a
//                square of 625 vertices in a colour made from its id
//   rows 3 to 8  the large mesh, 200 by 200 vertices, red from the left to
//                the right, blue from the top to the bottom and green over
//                every second column of cells
//
// A frame draws 64 times at most, so it draws 48 of them and not all 300. The
// pass clears to a blue no small mesh has, so a mesh left undrawn shows.
//
// The large mesh is drawn by a shader that reads no instance floats, and the
// first frame draws it alone, so that frame writes no instances at all.
//
// tests/gfx/meshes-big-native.ts prints `report` natively.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import {
  GFX_MESH_INSTANCES,
  GFX_VERTEX_F32X2,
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
  gfxTargetScaled,
} from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const COLUMNS: i32 = 16
const ROWS: i32 = 9
// A grid cell's side in pixels: `WIDTH / COLUMNS` and `HEIGHT / ROWS`.
const CELL: i32 = 8
const MESHES: i32 = 300
// The large mesh's id, which no small mesh's cell asks for.
const LARGE: i32 = 149
// The vertices along a side of a small mesh and of the large one.
const SMALL_SIDE: i32 = 25
const LARGE_SIDE: i32 = 200
// The cells the small meshes fill.
const CELLS: i32 = 48
// The last of them, which draws the last small mesh.
const LAST_CELL: i32 = 47
// x, y and a colour a vertex; a centre and half sizes an instance.
const VERTEX_FLOATS: i32 = 5
const INSTANCE_FLOATS: i32 = 4

const MESH_WGSL: string = `
struct Out {
  @builtin(position) at: vec4<f32>,
  @location(0) colour: vec3<f32>,
};
@vertex fn vs(@location(0) corner: vec2<f32>, @location(1) colour: vec3<f32>,
              @location(2) box: vec4<f32>) -> Out {
  let p = box.xy + corner * box.zw;
  return Out(vec4<f32>(p.x / 64.0 - 1.0, 1.0 - p.y / 36.0, 0.5, 1.0), colour);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(in.colour, 1.0);
}
`

// MESH_WGSL for the large mesh, whose place is written in the shader.
const LARGE_WGSL: string = `
struct Out {
  @builtin(position) at: vec4<f32>,
  @location(0) colour: vec3<f32>,
};
@vertex fn vs(@location(0) corner: vec2<f32>, @location(1) colour: vec3<f32>) -> Out {
  let p = vec2<f32>(64.0, 48.0) + corner * vec2<f32>(64.0, 24.0);
  return Out(vec4<f32>(p.x / 64.0 - 1.0, 1.0 - p.y / 36.0, 0.5, 1.0), colour);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(in.colour, 1.0);
}
`

// [0] the target, [1] the small meshes' shader, [2] 1 when a mesh's id was not its place
// in the order they were declared, [3] what `report`'s runApp answered,
// [4] 1 once the meshes are declared, [5] the large mesh's shader.
const STATE = new Int32Array(6)
// [0] the frames drawn, [1] the frames not ready.
const FRAMES = new Float64Array(2)

/**
 * Declares mesh `id`, a square of `side` by `side` vertices. Its arrays are
 * this call's own, so they are freed before the next mesh's are made.
 */
const declare = (id: i32, side: i32): i32 => {
  if (side < 2 || side > LARGE_SIDE) {
    return -1
  }
  const floats: i32 = side * side * VERTEX_FLOATS
  const count: i32 = (side - 1) * (side - 1) * 6
  if (floats < 0 || count < 0) {
    return -1
  }
  const vertices = new Float32Array(floats)
  const indices = new Int32Array(count)
  const last: f64 = toF64(side - 1)
  let v: i32 = 0
  let q: i32 = 0
  for (let row: i32 = 0; row < side; row++) {
    for (let column: i32 = 0; column < side; column++) {
      const x: f64 = toF64(column) / last
      const y: f64 = toF64(row) / last
      if (v >= 0 && v < vertices.length - 4) {
        vertices[v] = toF32(x * 2.0 - 1.0)
        vertices[v + 1] = toF32(y * 2.0 - 1.0)
        if (id === LARGE) {
          vertices[v + 2] = toF32(x)
          vertices[v + 3] = toF32(Math.floor(x * 16.0) % 2.0)
          vertices[v + 4] = toF32(y)
        } else {
          vertices[v + 2] = toF32(toF64(id % 16) / 15.0)
          vertices[v + 3] = toF32(toF64((id / 16) % 16) / 15.0)
          vertices[v + 4] = toF32(id < 256 ? 0.0 : 1.0)
        }
        v += VERTEX_FLOATS
      }
      if (row > 0 && column > 0 && q >= 0 && q < indices.length - 5) {
        const corner: i32 = (row - 1) * side + column - 1
        indices[q] = corner
        indices[q + 1] = corner + 1
        indices[q + 2] = corner + side
        indices[q + 3] = corner + 1
        indices[q + 4] = corner + side + 1
        indices[q + 5] = corner + side
        q += 6
      }
    }
  }
  return gfxMesh(vertices, indices)
}

/** Declares the target and the shaders. */
export const setup = (): void => {
  STATE[0] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  const desc = new GfxShaderDesc(MESH_WGSL)
  desc.vertexStride = VERTEX_FLOATS * 4
  desc.attribute(GFX_VERTEX_F32X2, 0, 0)
  desc.attribute(GFX_VERTEX_F32X3, 8, 1)
  desc.instanceStride = INSTANCE_FLOATS * 4
  desc.instanceAttribute(GFX_VERTEX_F32X4, 0, 2)
  STATE[1] = gfxShaderFrom(desc)
  const large = new GfxShaderDesc(LARGE_WGSL)
  large.vertexStride = VERTEX_FLOATS * 4
  large.attribute(GFX_VERTEX_F32X2, 0, 0)
  large.attribute(GFX_VERTEX_F32X3, 8, 1)
  STATE[5] = gfxShaderFrom(large)
}

/** Declares the meshes. */
const declareAll = (): void => {
  for (let id: i32 = 0; id < MESHES; id++) {
    if (declare(id, id === LARGE ? LARGE_SIDE : SMALL_SIDE) !== id) {
      STATE[2] = 1
    }
  }
}

/** Stages no sprite, and counts the last frame when its passes were not drawn. */
export const draw = (alpha: f64): void => {
  if (FRAMES[0] >= 1.0 && !gfxPassesReady()) {
    FRAMES[1] = FRAMES[1] + 1.0
  }
  const batch = new SpriteBatch(new Camera2D(128.0, 72.0))
  batch.clear(0.0, 0.0, 0.0)
  batch.end()
  FRAMES[0] = FRAMES[0] + 1.0
}

/** Writes instance `id`: a centre and half sizes, in pixels. */
const put = (id: i32, x: f64, y: f64, halfWidth: f64, halfHeight: f64): void => {
  if (id < 0 || id >= CELLS) {
    return
  }
  const at: i32 = id * INSTANCE_FLOATS
  if (at >= 0 && at < GFX_MESH_INSTANCES.length - 3) {
    GFX_MESH_INSTANCES[at] = toF32(x)
    GFX_MESH_INSTANCES[at + 1] = toF32(y)
    GFX_MESH_INSTANCES[at + 2] = toF32(halfWidth)
    GFX_MESH_INSTANCES[at + 3] = toF32(halfHeight)
  }
}

/** Draws the large mesh and, from the second frame, a small one in each cell of the rows over it. */
export const post = (alpha: f64): void => {
  const first: boolean = STATE[4] === 0
  if (first) {
    STATE[4] = 1
    declareAll()
  }
  gfxPass(STATE[0], GFX_LOAD_CLEAR, 0.0, 0.0, 0.5, 1.0)
  for (let cell: i32 = 0; cell < CELLS && !first; cell++) {
    put(cell, toF64(cell % COLUMNS) * 8.0 + 4.0, toF64(cell / COLUMNS) * 8.0 + 4.0, 4.0, 4.0)
    gfxDrawMesh(STATE[1], (cell * (MESHES - 1)) / LAST_CELL, cell, 1)
  }
  gfxDrawMesh(STATE[5], LARGE, 0, 1)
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

/** 1 when a mesh was refused or numbered out of turn, then the frames and how many were not ready. */
export const counts = (): string => `refused ${STATE[2]}\nframes ${FRAMES[0]} unready ${FRAMES[1]}`

/**
 * Runs the app offscreen for 3 frames and answers the counts, then a 16 by 9
 * grid of each cell's centre pixel as `r,g,b`, a row a line, or "" when
 * runApp does not answer 0.
 *
 * @returns the counts and the grid, or ""
 */
export const report = (): string => {
  const app = appFor(3)
  STATE[3] = runApp(app)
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
