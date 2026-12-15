// nish/gfx's storage writes, wide uniform block and creation counts (the
// neon trails S2): a game fills a storage from the CPU each frame, hands a
// draw more than 16 uniform floats, and reads how many GPU buffers and
// textures its device has made. One storage holds 16
// floats, a column of a 16 by 9 grid each. Every frame writes all 16 as a
// quarter, then floats 4 to 7 as 1 with a second write at byte 16, then
// dispatches a compute shader that adds the uniform block's first float, a
// half, to floats 8 to 11, and draws one full-height column an instance,
// its red the column's float. The draw's shader declares the block as 8
// vectors: columns 12 and 13 take their green from float 31, set to 1, and
// columns 14 and 15 from float 16, set to a half.
//
// So the last frame shows columns 0 to 3 a quarter red, 4 to 7 full red, 8
// to 11 three quarters red, 12 and 13 a quarter red and full green, and 14
// and 15 a quarter red and half green: a partial write that lands at byte
// 0 moves the full red to columns 0 to 3, one that reads the staged floats
// from their start leaves columns 4 to 7 a quarter, writes that run after
// the dispatch leave columns 8 to 11 a quarter, writes that never run let
// the dispatch's halves add up frame over frame, and a block of 16 floats
// loses the green.
//
// Frame 1 records the writes the API must refuse and the ones exactly at a
// bound it must take, and frame 2 stages `GFX_MAX_WRITE_FLOATS` floats,
// which must be taken, and one more, which must not: both frames are not
// ready. `counts` answers the refusals, the frames, the arena's leftover
// and the bytes the scene hooks kept while they ran. A page runs it through
// nish/page/gfx and reads `counts`; tests/gfx/passes-write-native.ts prints
// it natively with the last frame's grid and the device's creation counts,
// for tests/gfx/checks/write.js to read.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import {
  GFX_BLEND_NONE,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  gfxCompute,
  gfxDispatch,
  gfxDrawInstanced,
  gfxPass,
  gfxPassesReady,
  gfxShaderBlend,
  gfxStorage,
  gfxStorageBind,
  gfxStorageWrite,
  gfxUniform,
} from "nish/gfx/pass"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const WORLD_W: f64 = 128.0
const WORLD_H: f64 = 72.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
const HALF: f64 = 0.5
// The grid the report samples: 16 by 9 cells of 8 pixels, a float a column.
const COLUMNS: i32 = 16
const ROWS: i32 = 9
const CELL: i32 = 8
// The storage's floats, and its bytes.
const FLOATS: i32 = 16
const BYTES: i32 = 64
// The partial write: 4 floats at byte 16.
const PART_AT: i32 = 16
const PART: i32 = 4
// The caps, spelled here rather than imported, so a cap that moves fails a
// check instead of moving the test with it: `GFX_MAX_WRITE_FLOATS`,
// `GFX_MAX_STORAGES` and `GFX_PASS_UNIFORM_FLOATS`.
const WRITE_CAP: i32 = 65536
const STORAGES: i32 = 8
const UNIFORMS: i32 = 32

// Storage 0's floats at binding 0; the uniform block's first float is what
// the entry adds to floats 8 to 11.
const ADD_WGSL: string = `
@group(0) @binding(0) var<storage, read_write> vals: array<f32>;
@group(0) @binding(8) var<uniform> u: array<vec4<f32>, 8>;
@compute @workgroup_size(4) fn add(@builtin(global_invocation_id) id: vec3<u32>) {
  vals[8u + id.x] = vals[8u + id.x] + u[0].x;
}
`

// A column an instance, its red the instance's float. The block is 8
// vectors: float 31 is `u[7].w` and float 16 `u[4].x`.
const DRAW_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 8>;
@group(0) @binding(6) var<storage, read> vals: array<f32>;
struct Out {
  @builtin(position) pos: vec4<f32>,
  @location(0) colour: vec4<f32>,
};
@vertex fn vs(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Out {
  var corners = array<vec2<f32>, 6>(
    vec2<f32>(0.0, 0.0), vec2<f32>(1.0, 0.0), vec2<f32>(0.0, 1.0),
    vec2<f32>(0.0, 1.0), vec2<f32>(1.0, 0.0), vec2<f32>(1.0, 1.0)
  );
  let x = (f32(i) + corners[v].x) / 16.0;
  var green = 0.0;
  if (i >= 14u) {
    green = u[4].x;
  } else if (i >= 12u) {
    green = u[7].w;
  }
  var out: Out;
  out.pos = vec4<f32>(x * 2.0 - 1.0, 1.0 - corners[v].y * 2.0, 0.0, 1.0);
  out.colour = vec4<f32>(vals[i], green, 0.0, 1.0);
  return out;
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return in.colour;
}
`

// [0] the 16 floats, [1] a storage of one float more than the staging cap,
// [2] the compute shader, [3] the draw.
const IDS = new Int32Array(4)
// [0] what `report`'s runApp answered.
const STATUS = new Int32Array(1)
// [0] the frames drawn, [1] the frames not ready, [2] the arena bytes the
// loop left over the frames after the first, [3] the scene hooks run.
const STATE = new Float64Array(4)
// [0] the arena's mark at the start of the last draw.
const MARK = new Float64Array(1)
// [0] the arena bytes the scene hooks held at their end over their start,
// summed over every frame.
const SCENE_HELD = new Float64Array(1)
// The refusals: 1 for each the pass API refused, or took, as it should.
const REFUSED = new Int32Array(13)
// What every frame writes over the whole storage, and over floats 4 to 7.
const BASE = new Float32Array(16)
const LIT = new Float32Array(4)
// As many floats as a frame may stage.
const MANY = new Float32Array(65536)

/** Declares the storages, the compute shader and the draw, and fills the floats the frames write. */
export const setup = (): void => {
  IDS[0] = gfxStorage(BYTES)
  IDS[1] = gfxStorage((WRITE_CAP + 1) * 4)
  IDS[2] = gfxCompute(ADD_WGSL, "add")
  IDS[3] = gfxShaderBlend(DRAW_WGSL, GFX_FORMAT_SCENE, GFX_BLEND_NONE)
  for (let i: i32 = 0; i < FLOATS; i++) {
    BASE[i] = toF32(0.25)
  }
  for (let i: i32 = 0; i < PART; i++) {
    LIT[i] = toF32(1.0)
  }
  REFUSED[11] = gfxUniform(UNIFORMS, FULL) || gfxUniform(-1, FULL) ? 0 : 1
  REFUSED[12] = gfxUniform(UNIFORMS - 1, NONE) ? 1 : 0
}

/**
 * Stages no sprites over the scene. It counts the last frame when its
 * passes were not drawn, and from the third frame on adds the arena's
 * growth since the last draw began to the loop's leftover.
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
 * Writes the storage, steps it and draws it. Frame 1 records the writes
 * the API must refuse and the ones at a bound it must take, and frame 2
 * stages the cap and one float more. It adds the arena bytes it holds at
 * its end over its start to the scenes' total.
 */
export const scene = (alpha: f64): void => {
  const start = Arena.mark()
  const frame: i32 = toI32(STATE[3])
  STATE[3] = STATE[3] + FULL
  if (frame === 1) {
    REFUSED[0] = gfxStorageWrite(IDS[0], 2, BASE, 1) || gfxStorageWrite(IDS[0], 17, BASE, 1) ? 0 : 1
    REFUSED[1] = gfxStorageWrite(IDS[0], -4, BASE, 1) ? 0 : 1
    REFUSED[2] = gfxStorageWrite(IDS[0], BYTES, BASE, 1) || gfxStorageWrite(IDS[0], PART_AT, BASE, 13) ? 0 : 1
    REFUSED[3] = gfxStorageWrite(IDS[0], BYTES - 4, BASE, 1) && gfxStorageWrite(IDS[0], PART_AT, BASE, 12) ? 1 : 0
    REFUSED[4] = gfxStorageWrite(IDS[0], 0, BASE, 0) || gfxStorageWrite(IDS[0], 0, BASE, -1) ? 0 : 1
    REFUSED[5] = gfxStorageWrite(IDS[1], 0, BASE, FLOATS + 1) ? 0 : 1
    REFUSED[6] = gfxStorageWrite(STORAGES, 0, BASE, 1) || gfxStorageWrite(-1, 0, BASE, 1) || gfxStorageWrite(2, 0, BASE, 1) ? 0 : 1
  }
  if (frame === 2) {
    REFUSED[9] = gfxStorageWrite(IDS[1], 4, MANY, WRITE_CAP) ? 1 : 0
    REFUSED[10] = gfxStorageWrite(IDS[0], 0, BASE, 1) ? 0 : 1
  }
  gfxStorageWrite(IDS[0], 0, BASE, FLOATS)
  gfxStorageWrite(IDS[0], PART_AT, LIT, PART)
  gfxUniform(0, HALF)
  gfxDispatch(IDS[2], 1, 1, 1)
  if (frame === 1) {
    REFUSED[7] = gfxStorageWrite(IDS[0], 0, BASE, 1) ? 0 : 1
  }
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxUniform(16, HALF)
  gfxUniform(31, FULL)
  gfxStorageBind(IDS[0])
  gfxDrawInstanced(IDS[3], 6, FLOATS)
  if (frame === 1) {
    REFUSED[8] = gfxStorageWrite(IDS[0], 0, BASE, 1) ? 0 : 1
  }
  SCENE_HELD[0] = SCENE_HELD[0] + (toF64(Arena.mark()) - toF64(start))
}

/**
 * The game's pixels at `x`, `y` as `r,g,b`, or "none" past the frame.
 */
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
 * The app for `frames` frames, its hooks set: what `report` runs, and, with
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
  app.scene = scene
  return app
}

/**
 * Starts the app: in a page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => runApp(appFor(5))

/**
 * The counts a page reads once its frames are drawn: the refusals, then
 * the frames, unready, leftover and the scene hooks' held bytes.
 *
 * @returns the counts, a line each
 */
export const counts = (): string => {
  let refused = ""
  for (const digit of REFUSED) {
    refused = `${refused}${digit}`
  }
  return `refused ${refused}\nframes ${STATE[0]} unready ${STATE[1]} leftover ${STATE[2]} scene ${SCENE_HELD[0]}`
}

/**
 * Runs the app offscreen for `frames` frames and answers the counts, the
 * buffers and textures the device made, then a 16 by 9 grid of the frame's
 * pixels, each cell's centre as `r,g,b`, a row a line. It answers "" when
 * runApp does not answer 0, and `status` answers what it did.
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
  const lines: string[] = [counts(), `created ${app.buffersCreated} ${app.texturesCreated}`]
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
