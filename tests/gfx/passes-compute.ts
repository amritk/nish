// nish/gfx's compute passes (WP89 S15a): a game steps a simulation on the
// GPU with its own compute shader and draws it with one instanced additive
// draw, with no readback. One module's two entries, `seed` and `step`, are
// two compute shaders over one storage of 144 particles: each frame `seed`
// puts particle i below 120 at cell (i % 16, i / 16) of a 16 by 9 grid, and
// the rest left of the frame, and `step`
// moves every particle one cell right, both dispatched before the frame's
// first pass, in that order. The draw then reads the storage at binding 6
// by `instance_index`, 6 vertices an instance and no vertex buffer, in
// both its stages, and adds half red to the scene's clear of a quarter blue. A frame draws 144
// particles over 5 workgroups when its index is even, 120 over 4 when odd.
// Particle 119 is seeded on particle 118's cell, so one cell adds two
// instances' red over the clear.
//
// The uniform block pins what a dispatch reads: `seed` and `step` each take
// the count and the move as they stood at their own dispatch, and the draw
// then sets the move to 7, which no dispatch may see. So the last frame
// shows red-and-blue cells from column 1 of rows 0
// to 6 and columns 1 to 7 of row 7, column 7 with twice the red, and blue
// elsewhere, on every frame the runner draws: a step run before its seed
// starts them at column 0, a dispatch that saw the draw's block at column 7.
//
// Frame 1 records 513 dispatches, past `GFX_MAX_DRAWS`, and frame 2 a
// dispatch after its first pass, dispatches of 65,536 and 0 workgroups and
// of a dead and an undeclared compute shader, a bind of an undeclared
// storage and draws of 4,194,305 and 0 instances: both frames are not
// ready. Frame 2 also records a dispatch of 65,535 workgroups on each axis
// and a draw of 4,194,304 instances, each exactly at its cap, which must be
// taken, and which the frame, not ready, never runs. `setup` declares a storage at the size cap, which must be taken,
// fills the 8 storages and 8 compute shaders a game may have, and tries
// the declarations it must refuse. `counts`
// answers the refusals, the dead compute shader, the frames, the arena's
// leftover and the bytes the scene hooks kept while they ran. A page runs it through nish/page/gfx and reads `counts`;
// tests/gfx/passes-compute-native.ts prints it natively with the last
// frame's grid, for tests/gfx/checks/passes.js to read.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import {
  GFX_BLEND_ADD,
  GFX_COMPUTE_UNDECLARED,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  gfxCompute,
  gfxComputeError,
  gfxDispatch,
  gfxDrawInstanced,
  gfxPass,
  gfxPassesReady,
  gfxShaderBlend,
  gfxStorage,
  gfxStorageBind,
  gfxUniform,
} from "nish/gfx/pass"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const WORLD_W: f64 = 128.0
const WORLD_H: f64 = 72.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
const HALF: f64 = 0.5
const QUARTER: f64 = 0.25
// The grid the report samples: 16 by 9 cells of 8 pixels, a particle a cell.
const COLUMNS: i32 = 16
const ROWS: i32 = 9
const CELL: i32 = 8
// 144 particles of a `vec4<f32>` each.
const PARTICLE_BYTES: i32 = 144 * 16
// The caps, spelled here rather than imported, so a cap that moves fails a
// check instead of moving the test with it: `GFX_MAX_STORAGE_BYTES`,
// `GFX_MAX_INSTANCES`, `GFX_MAX_DRAWS`, `GFX_MAX_STORAGES`,
// `GFX_MAX_COMPUTES` and `GFX_MAX_WORKGROUPS`.
const STORAGE_CAP: i32 = 134217728
const INSTANCE_CAP: i32 = 4194304
const DRAWS: i32 = 512
const STORAGES: i32 = 8
const COMPUTES: i32 = 8
const WORKGROUPS: i32 = 65535
// A blend no `GFX_BLEND_*` names.
const NO_BLEND: i32 = 3
// The particles a frame shows, and the ones every other frame adds, which
// `seed` puts left of the frame: the count changes each frame and the
// picture does not, so a page read at any frame past the last sees it.
const SHOWN: i32 = 120
const EXTRA: i32 = 24
// The compute shaders' workgroup size.
const GROUP: i32 = 32
// The move `step` takes, and the one the draw sets after it, which no
// dispatch may read.
const MOVE: f64 = 1.0
const DRAW_MOVE: f64 = 7.0

// Storage 0 the particles, read and written at binding 0; storage 1, at the
// size cap, at binding 1, which neither entry reads. The uniform block's
// first vector is the count and the move.
const SIM_WGSL: string = `
@group(0) @binding(0) var<storage, read_write> parts: array<vec4<f32>>;
@group(0) @binding(8) var<uniform> u: array<vec4<f32>, 4>;
@compute @workgroup_size(32) fn seed(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  if (i >= u32(u[0].x)) {
    return;
  }
  if (i == 119u) {
    parts[i] = vec4<f32>(6.0, 7.0, 0.0, 1.0);
  } else if (i < 120u) {
    parts[i] = vec4<f32>(f32(i % 16u), f32(i / 16u), 0.0, 1.0);
  } else {
    parts[i] = vec4<f32>(-2.0, 0.0, 0.0, 1.0);
  }
}
@compute @workgroup_size(32) fn step(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  if (i >= u32(u[0].x)) {
    return;
  }
  parts[i] = parts[i] + vec4<f32>(u[0].y, 0.0, 0.0, 0.0);
}
`

// A particle a cell-sized quad, its colour the uniform block's second vector
// scaled by particle 0's w, which `seed` sets to 1: both stages read the
// storage at binding 6, so a pass layout that shows it to the vertex stage
// alone refuses the draw, and the frame, which reads back black.
const DRAW_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@group(0) @binding(6) var<storage, read> parts: array<vec4<f32>>;
struct Out {
  @builtin(position) pos: vec4<f32>,
  @location(0) colour: vec4<f32>,
};
@vertex fn vs(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Out {
  var corners = array<vec2<f32>, 6>(
    vec2<f32>(0.0, 0.0), vec2<f32>(1.0, 0.0), vec2<f32>(0.0, 1.0),
    vec2<f32>(0.0, 1.0), vec2<f32>(1.0, 0.0), vec2<f32>(1.0, 1.0)
  );
  let c = (parts[i].xy + corners[v]) / vec2<f32>(16.0, 9.0);
  var out: Out;
  out.pos = vec4<f32>(c.x * 2.0 - 1.0, 1.0 - c.y * 2.0, 0.0, 1.0);
  out.colour = u[1];
  return out;
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return in.colour * parts[0].w;
}
`

// [0] the particles, [1] the storage at the cap, [2] seed, [3] step, [4] a
// compute shader that does not compile, [5] the draw.
const IDS = new Int32Array(6)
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
const REFUSED = new Int32Array(17)
// [0] 1 when gfxComputeError named an id no gfxCompute had answered
// GFX_COMPUTE_UNDECLARED, read in `setup` while id 7 was still free.
const UNDECLARED = new Int32Array(1)

/** Declares the storages, the compute shaders and the draw, and tries the declarations it must refuse. */
export const setup = (): void => {
  IDS[0] = gfxStorage(PARTICLE_BYTES)
  IDS[1] = gfxStorage(STORAGE_CAP)
  IDS[2] = gfxCompute(SIM_WGSL, "seed")
  IDS[3] = gfxCompute(SIM_WGSL, "step")
  IDS[4] = gfxCompute("@compute @workgroup_size(1) fn step( {", "step")
  IDS[5] = gfxShaderBlend(DRAW_WGSL, GFX_FORMAT_SCENE, GFX_BLEND_ADD)
  REFUSED[0] = gfxStorage(0) === -1 ? 1 : 0
  REFUSED[1] = gfxStorage(STORAGE_CAP + 1) === -1 ? 1 : 0
  REFUSED[2] = IDS[1] === 1 ? 1 : 0
  UNDECLARED[0] = gfxComputeError(COMPUTES - 1) === GFX_COMPUTE_UNDECLARED ? 1 : 0
  let storages: i32 = 2
  while (storages < STORAGES && gfxStorage(4) === storages) {
    storages++
  }
  REFUSED[6] = storages === STORAGES && gfxStorage(4) === -1 ? 1 : 0
  let computes: i32 = 3
  while (computes < COMPUTES && gfxCompute(SIM_WGSL, "step") === computes) {
    computes++
  }
  REFUSED[7] = computes === COMPUTES && gfxCompute(SIM_WGSL, "step") === -1 ? 1 : 0
  REFUSED[8] = gfxShaderBlend(DRAW_WGSL, GFX_FORMAT_SCENE, NO_BLEND) === -1 ? 1 : 0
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
 * Seeds and steps the particles, then draws them into the scene. Frame 1
 * records a dispatch past the cap first, and frame 2 a dispatch after its
 * pass, a draw past the instance cap, and a dispatch and a draw exactly at
 * their caps. It adds the arena bytes it holds at its end over its start to
 * the scenes' total.
 */
export const scene = (alpha: f64): void => {
  const start = Arena.mark()
  const frame: i32 = toI32(STATE[3])
  STATE[3] = STATE[3] + FULL
  const count: i32 = SHOWN + EXTRA * (1 - frame % 2)
  const groups: i32 = (count + GROUP - 1) / GROUP
  if (frame === 1) {
    let taken: i32 = 0
    for (let i: i32 = 0; i < DRAWS; i++) {
      if (gfxDispatch(IDS[2], 1, 1, 1)) {
        taken++
      }
    }
    REFUSED[3] = taken === DRAWS && !gfxDispatch(IDS[2], 1, 1, 1) ? 1 : 0
  }
  if (frame === 2) {
    REFUSED[9] =
      gfxDispatch(IDS[2], WORKGROUPS + 1, 1, 1) ||
      gfxDispatch(IDS[2], 1, WORKGROUPS + 1, 1) ||
      gfxDispatch(IDS[2], 1, 1, WORKGROUPS + 1)
        ? 0
        : 1
    REFUSED[10] = gfxDispatch(IDS[2], 0, 1, 1) || gfxDispatch(IDS[2], 1, 0, 1) ? 0 : 1
    REFUSED[11] = gfxDispatch(IDS[4], 1, 1, 1) ? 0 : 1
    REFUSED[12] = gfxDispatch(COMPUTES, 1, 1, 1) || gfxDispatch(-1, 1, 1, 1) ? 0 : 1
    REFUSED[15] = gfxDispatch(IDS[2], WORKGROUPS, WORKGROUPS, WORKGROUPS) ? 1 : 0
  }
  gfxUniform(0, toF64(count))
  gfxUniform(1, NONE)
  gfxDispatch(IDS[2], groups, 1, 1)
  gfxUniform(1, MOVE)
  gfxDispatch(IDS[3], groups, 1, 1)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, NONE, NONE, QUARTER, FULL)
  gfxUniform(1, DRAW_MOVE)
  gfxUniform(4, HALF)
  gfxUniform(5, NONE)
  gfxUniform(6, NONE)
  gfxUniform(7, FULL)
  gfxStorageBind(IDS[0])
  gfxDrawInstanced(IDS[5], 6, count)
  if (frame === 2) {
    REFUSED[4] = gfxDispatch(IDS[3], 1, 1, 1) ? 0 : 1
    REFUSED[5] = gfxDrawInstanced(IDS[5], 6, INSTANCE_CAP + 1) ? 0 : 1
    REFUSED[13] = gfxStorageBind(STORAGES) || gfxStorageBind(-2) ? 0 : 1
    REFUSED[14] = gfxDrawInstanced(IDS[5], 6, 0) ? 0 : 1
    REFUSED[16] = gfxDrawInstanced(IDS[5], 6, INSTANCE_CAP) ? 1 : 0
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
export const start = (): i32 => runApp(appFor(4))

/**
 * The counts a page reads once its frames are drawn: the refusals, whether
 * the bad compute shader is dead and an undeclared one named so, then the
 * frames, unready, leftover and the scene hooks' held bytes.
 *
 * @returns the counts, a line each
 */
export const counts = (): string => {
  const dead: i32 = gfxComputeError(IDS[4]).length > 0 && gfxComputeError(IDS[2]) === "" ? 1 : 0
  const undeclared: i32 =
    UNDECLARED[0] === 1 && gfxComputeError(COMPUTES) === GFX_COMPUTE_UNDECLARED ? 1 : 0
  let refused = ""
  for (const digit of REFUSED) {
    refused = `${refused}${digit}`
  }
  return `refused ${refused}\ncompute dead ${dead} undeclared ${undeclared}\nframes ${STATE[0]} unready ${STATE[1]} leftover ${STATE[2]} scene ${SCENE_HELD[0]}`
}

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
