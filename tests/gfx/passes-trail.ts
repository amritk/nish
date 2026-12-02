// nish/gfx's scene load (WP89 S12b): the sprites keep the scene only when
// the scene hook drew into the scene itself. Here the scene hook records
// one pass, into a target of its own, and nothing into the scene, so each
// frame's sprites must clear the scene: a red square that moves each frame
// must show at one place only, never at the places it was drawn before.
// The post hook copies the scene into a target, that target into another,
// and presents the last: a steady two-pass chain whose bind groups are made
// on its first drawn frame and found in the cache on every frame after.
// `counts` answers the red places, the groups each part of the run made and
// the frames not ready. A page runs it through nish/page/gfx and reads
// `counts`; tests/gfx/passes-trail-native.ts prints it natively, for
// tests/gfx/checks/passes.js to read.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  gfxBind,
  gfxDraw,
  gfxPass,
  gfxPassGroupsRebuilt,
  gfxPassPresent,
  gfxPassesReady,
  gfxShader,
  gfxTargetScaled,
  gfxUniform,
} from "nish/gfx/pass"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const WORLD_W: f64 = 128.0
const WORLD_H: f64 = 72.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
const SQUARE: f64 = 16.0
// The square's left edge on frame n is `LEFT + STEP * (n % 3)`, its top
// `TOP`: three places apart, centred on x 16, 56 and 96, y 36.
const LEFT: f64 = 8.0
const STEP: f64 = 40.0
const TOP: f64 = 28.0
const PLACES: i32 = 3
const CENTRE_Y: i32 = 36
// A sampled channel above `BRIGHT` reads as lit, below `DARK` as off.
const BRIGHT: i32 = 200
const DARK: i32 = 50

// A full-screen triangle in the uniform block's second vector.
const FILL_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  return u[1];
}
`

// The target at binding 1, pixel for pixel.
const COPY_WGSL: string = `
@group(0) @binding(1) var src: texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  return textureLoad(src, vec2<i32>(p.xy), 0);
}
`

// [0] the fill, [1] the copy, [2] the scene hook's own target, [3] the
// first copy, [4] the second, which is presented.
const IDS = new Int32Array(5)
// [0] what `report`'s runApp answered.
const STATUS = new Int32Array(1)
// [0] the frames drawn, [1] the frames not ready, [2] the groups the first
// frame that made any made, [3] the groups every frame after it made.
const STATE = new Float64Array(4)
// [0] 1 once a frame has made groups.
const BUILT = new Int32Array(1)

/** Declares the two shaders and the three targets. */
export const setup = (): void => {
  IDS[0] = gfxShader(FILL_WGSL, GFX_FORMAT_SCENE)
  IDS[1] = gfxShader(COPY_WGSL, GFX_FORMAT_SCENE)
  IDS[2] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[3] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[4] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
}

/**
 * Stages a red square on black at the frame's place. It first counts the
 * last frame: whether its passes were drawn, and the groups its replay made.
 */
export const draw = (alpha: f64): void => {
  if (STATE[0] >= 1.0) {
    if (!gfxPassesReady()) {
      STATE[1] = STATE[1] + FULL
    }
    const made = toF64(gfxPassGroupsRebuilt())
    if (BUILT[0] === 1) {
      STATE[3] = STATE[3] + made
    } else if (made > 0.0) {
      STATE[2] = made
      BUILT[0] = 1
    }
  }
  const place: f64 = toF64(toI32(STATE[0]) % PLACES)
  const batch = new SpriteBatch(new Camera2D(WORLD_W, WORLD_H))
  batch.clear(NONE, NONE, NONE)
  batch.rect(LEFT + STEP * place, TOP, SQUARE, SQUARE, FULL, NONE, NONE, FULL)
  batch.end()
  STATE[0] = STATE[0] + FULL
}

/** Fills the scene hook's own target blue, and draws nothing into the scene. */
export const scene = (alpha: f64): void => {
  gfxPass(IDS[2], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxUniform(6, FULL)
  gfxUniform(7, FULL)
  gfxDraw(IDS[0], 3)
}

/** Copies the scene into one target, that into another, and presents it. */
export const post = (alpha: f64): void => {
  gfxPass(IDS[3], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxBind(1, GFX_TARGET_SCENE)
  gfxDraw(IDS[1], 3)
  gfxPass(IDS[4], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxBind(1, IDS[3])
  gfxDraw(IDS[1], 3)
  gfxPassPresent(IDS[4])
}

/**
 * The places of the 3 the frame shows red, a digit each, 1 for red, 0 for
 * black, and "?" for any other colour or a frame too small.
 */
const places = (pixels: u8[]): string => {
  let out = ""
  for (let k: i32 = 0; k < PLACES; k++) {
    const x: i32 = 16 + 40 * k
    const at: i32 = (CENTRE_Y * WIDTH + x) * 4
    if (at + 3 >= toI32(pixels.length)) {
      return "???"
    }
    const r: i32 = toI32(pixels[at])
    const g: i32 = toI32(pixels[at + 1])
    const b: i32 = toI32(pixels[at + 2])
    if (r > BRIGHT && g < DARK && b < DARK) {
      out = `${out}1`
    } else if (r < DARK && g < DARK && b < DARK) {
      out = `${out}0`
    } else {
      out = `${out}?`
    }
  }
  return out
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
  app.post = post
  return app
}

/**
 * Starts the app: in a page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => runApp(appFor(5))

/** The counts a page reads once its frames are drawn: the groups made, then the frames and unready. */
export const counts = (): string =>
  `groups first ${STATE[2]} later ${STATE[3]}\nframes ${STATE[0]} unready ${STATE[1]}`

/**
 * Runs the app offscreen for `frames` frames and answers the counts, then
 * the last frame's red places.
 *
 * @param frames how many frames to draw
 * @returns the counts and the places, or "" when runApp does not answer 0
 */
export const report = (frames: i32): string => {
  const app = appFor(frames)
  STATUS[0] = runApp(app)
  if (STATUS[0] !== 0) {
    return ""
  }
  return `${counts()}\nred ${places(app.pixels)}`
}

/**
 * What the last `report`'s runApp answered.
 *
 * @returns runApp's status
 */
export const status = (): i32 => STATUS[0]
