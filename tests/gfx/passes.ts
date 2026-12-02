// nish/gfx's render passes (WP89 S12b): a game's own WGSL drawn into the
// scene and chained after it. The scene hook fills the scene with a
// gradient, the sprites are drawn over it, and the post hook runs two
// passes: the scene halved into a target of half its size, then that
// target and the scene mixed into a full-size one, which it presents. An
// overlay sprite, staged after SpriteBatch.overlay, is drawn on the window
// last and unstyled. `counts` answers the arena bytes the loop left behind
// over the frames after the first, how many frames were not ready, and the
// refusals the pass API answers, and `report` adds a 16 by 9 grid of the
// frame's pixels. A page runs it through nish/page/gfx and reads `counts`;
// tests/gfx/passes-native.ts prints `report` natively, for
// tests/gfx/checks/passes.js to compare.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_LOAD_KEEP,
  GFX_MAX_TARGET_SIDE,
  GFX_TARGET_SCENE,
  gfxBind,
  gfxDraw,
  gfxPass,
  gfxPassPresent,
  gfxPassWidth,
  gfxPassHeight,
  gfxPassesReady,
  gfxShader,
  gfxShaderError,
  gfxTarget,
  gfxTargetScaled,
  gfxUniform,
} from "nish/gfx/pass"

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
const TINT: f64 = 0.5
const SQUARE: f64 = 16.0
const WHITE_X: f64 = 96.0
const WHITE_Y: f64 = 40.0

// The gradient: red across, green down, from the pixel's position and the
// target's size in the uniform block's first vector.
const SCENE_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[0].xy;
  return vec4<f32>(uv.x, uv.y, 0.25, 1.0);
}
`

// The scene sampled into a smaller target and tinted by the block's
// second vector.
const HALF_WGSL: string = `
@group(0) @binding(0) var linear: sampler;
@group(0) @binding(1) var scene: texture_2d<f32>;
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[0].xy;
  return textureSample(scene, linear, uv) * u[1];
}
`

// The half target and the scene, each read with binding 5's nearest
// sampler, mixed: the half's red and green, the scene's blue.
const MIX_WGSL: string = `
@group(0) @binding(2) var half: texture_2d<f32>;
@group(0) @binding(3) var scene: texture_2d<f32>;
@group(0) @binding(5) var nearest: sampler;
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[0].xy;
  let h = textureSample(half, nearest, uv);
  let s = textureSample(scene, nearest, uv);
  return vec4<f32>(h.r, h.g, s.b, 1.0);
}
`

// [0] the gradient, [1] the half, [2] the mix, [3] a shader that does not
// compile, [4] the half target, [5] the full one.
const IDS = new Int32Array(6)
// [0] what `report`'s runApp answered.
const STATUS = new Int32Array(1)
// [0] the frames drawn, [1] the frames not ready, [2] the arena bytes the
// loop left over the frames after the first.
const STATE = new Float64Array(3)
// [0] the arena's mark at the start of the last draw.
const MARK = new Float64Array(1)
// The refusals: 1 for each the pass API refused as it should.
const REFUSED = new Int32Array(8)

/** Declares the targets and shaders, and tries the declarations it must refuse. */
export const setup = (): void => {
  IDS[0] = gfxShader(SCENE_WGSL, GFX_FORMAT_SCENE)
  IDS[1] = gfxShader(HALF_WGSL, GFX_FORMAT_SCENE)
  IDS[2] = gfxShader(MIX_WGSL, GFX_FORMAT_SCENE)
  IDS[3] = gfxShader("@fragment fn fs( {", GFX_FORMAT_SCENE)
  IDS[4] = gfxTargetScaled(2, GFX_FORMAT_SCENE)
  IDS[5] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  REFUSED[0] = gfxTarget(GFX_MAX_TARGET_SIDE + 1, 1, GFX_FORMAT_SCENE) === -1 ? 1 : 0
  REFUSED[1] = gfxTarget(0, 1, GFX_FORMAT_SCENE) === -1 ? 1 : 0
  REFUSED[2] = gfxTargetScaled(0, GFX_FORMAT_SCENE) === -1 ? 1 : 0
  REFUSED[3] = gfxShader("", GFX_FORMAT_SCENE) === -1 ? 1 : 0
}

/**
 * Stages the sprites: a red square into the scene, a white one overlaid. It
 * counts the last frame when its passes were not drawn. From the third frame
 * on it adds the arena's growth since the last draw began to the loop's
 * leftover: the loop releases a frame's own bytes, so what stays is what
 * the frame kept.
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
  batch.rect(SQUARE, SQUARE, SQUARE, SQUARE, FULL, NONE, NONE, FULL)
  batch.overlay()
  batch.rect(WHITE_X, WHITE_Y, SQUARE, SQUARE, FULL, FULL, FULL, FULL)
  batch.end()
  STATE[0] = STATE[0] + FULL
}

/** Fills the scene with the gradient. */
export const scene = (alpha: f64): void => {
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxUniform(0, toF64(gfxPassWidth()))
  gfxUniform(1, toF64(gfxPassHeight()))
  gfxDraw(IDS[0], 3)
}

/**
 * Halves the scene, mixes it back with the scene, and presents the mix. On
 * the first frame only it also tries the records it must refuse, which
 * leave that frame not ready.
 */
export const post = (alpha: f64): void => {
  gfxPass(IDS[4], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxBind(1, GFX_TARGET_SCENE)
  gfxUniform(0, toF64(gfxPassWidth()))
  gfxUniform(1, toF64(gfxPassHeight()))
  gfxUniform(4, FULL)
  gfxUniform(5, TINT)
  gfxUniform(6, FULL)
  gfxUniform(7, FULL)
  gfxDraw(IDS[1], 3)
  gfxPass(IDS[5], GFX_LOAD_KEEP, NONE, NONE, NONE, FULL)
  gfxBind(2, IDS[4])
  gfxBind(3, GFX_TARGET_SCENE)
  gfxUniform(0, toF64(gfxPassWidth()))
  gfxUniform(1, toF64(gfxPassHeight()))
  gfxDraw(IDS[2], 3)
  gfxPassPresent(IDS[5])
  if (STATE[0] === FULL) {
    // Binding 4 is the uniform block, not a texture.
    REFUSED[4] = !gfxBind(4, IDS[4]) ? 1 : 0
    // A draw may not sample its own pass's target.
    gfxBind(1, IDS[5])
    REFUSED[5] = !gfxDraw(IDS[2], 3) ? 1 : 0
    // Nor draw a shader that did not compile.
    gfxBind(1, -1)
    REFUSED[6] = !gfxDraw(IDS[3], 3) ? 1 : 0
    // Nor draw no vertices.
    REFUSED[7] = !gfxDraw(IDS[2], 0) ? 1 : 0
  }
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
  app.scene = scene
  app.post = post
  return app
}

/**
 * Starts the app: in a page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => runApp(appFor(3))

/** The counts a page reads once its frames are drawn: dead, the refusals, then frames, unready and leftover. */
export const counts = (): string =>
  `dead ${gfxShaderError(IDS[3]).length > 0 ? 1 : 0}\nrefused ${REFUSED[0]}${REFUSED[1]}${REFUSED[2]}${REFUSED[3]}${REFUSED[4]}${REFUSED[5]}${REFUSED[6]}${REFUSED[7]}\nframes ${STATE[0]} unready ${STATE[1]} leftover ${STATE[2]}`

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
