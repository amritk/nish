// The demo HUD (WP89 S12): F1 shows or hides it over any demo on the
// harness. It reads, in the window's top-left corner, the frames a second,
// the loop thread's CPU time a frame, the scale dynamic resolution drew at,
// the present mode the surface gave, the style chain drawn (none in a demo
// with no chain), the GPU adapter's name and, in a demo that calls
// `hudCount`, the objects a frame drew of how many, over a graph
// of the last 240 frame times against the display's refresh interval (60 Hz
// when the display reports none).
//
// The text is a bitmap font drawn through the demo's own SpriteBatch: the
// glyph table below, 5 by 7 pixels each, space through underscore, made into
// one texture by `hudSetup` before the first frame. A lowercase letter draws
// as its capital, and a byte the table has no glyph for as `?`. The HUD draws
// no string it builds: numbers go digit by digit, so a frame of it leaves
// nothing in the arena.
import { adapterName, frameCpuMs, framePresentMode, frameRefreshHz, frameScale } from "nish/gfx"
import { GfxInput } from "nish/gfx/input"
import { Sprite, SpriteBatch } from "nish/gfx/sprite"
import { gfxAddTexture } from "nish/gfx/texture"
import { ACTION_PRESS, EVENT_KEY, KEY_F1 } from "nish/term"
import {
  demoFrameCount,
  demoFrameMs,
  demoStyle,
  demoStyleName,
  demoWidth,
  presentModeName,
} from "./harness.ts"

// The glyphs of the bytes 32 to 95, drawn for this file: a glyph's 7 rows
// from the top, 5 bits a row with the top row highest and a row's left pixel
// its bit 4: 35 bits, which an f64 holds exactly.
const GLYPHS: readonly f64[] = [
  0, // space
  4433514500, // !
  11072962560, // "
  11105828170, // #
  4819720132, // $
  27684643443, // %
  13510137421, // &
  4429185024, // '
  2290360450, // (
  8726317192, // )
  156718208, // *
  139432064, // +
  12424, // ,
  1015808, // -
  396, // .
  1109533200, // /
  15623448110, // 0
  4701950094, // 1
  15603929375, // 2
  33357366830, // 3
  2359917634, // 4
  33854359086, // 5
  6728664622, // 6
  33321787656, // 7
  15621113390, // 8
  15621129292, // 9
  415248768, // :
  415248520, // ;
  2290622594, // <
  32537600, // =
  8726284424, // >
  15603929092, // ?
  15604307630, // @
  15621670449, // A
  32801506878, // B
  15620129326, // C
  30687151708, // D
  33840644639, // E
  33840644624, // F
  15620359727, // G
  18842895921, // H
  15170932878, // I
  7585466956, // J
  18879369809, // K
  17734058527, // L
  19182306865, // M
  18850958897, // N
  15621211694, // O
  32801505808, // P
  15621215821, // Q
  32801509969, // R
  16660235326, // S
  33424543876, // T
  18842437166, // U
  18842436932, // V
  18842572458, // W
  18834663985, // X
  18834657412, // Y
  33321787935, // Z
  15309480206, // [
  17725261857, // backslash
  15101659214, // ]
  4648337408, // ^
  31, // _
]

// The font texture: 16 glyphs a row, 4 rows, each glyph in a cell of 6 by 8
// pixels, its 5 by 7 in the cell's top-left.
const FONT_COLUMNS: i32 = 16
const FONT_ROWS: i32 = 4
const CELL_W: i32 = 6
const CELL_H: i32 = 8
const FONT_W: i32 = 96
const FONT_H: i32 = 32
const FIRST: i32 = 32
const LAST: i32 = 95
const UNKNOWN: i32 = 63

/** The frame times the graph shows. */
export const HUD_GRAPH_FRAMES: i32 = 240

// [HUD_SHOWN] 1 while shown, [HUD_FONT] the font's texture plus 1, 0 before hudSetup.
const HUD = new Float64Array(2)
const HUD_SHOWN: i32 = 0
const HUD_FONT: i32 = 1

// Window pixels a font pixel covers, and the graph's pixels a millisecond.
const PIXEL: f64 = 2.0
const GRAPH_PX_PER_MS: f64 = 3.0
const GRAPH_HEIGHT: f64 = 100.0
const MARGIN: f64 = 8.0

/**
 * Makes the font's texture: call it once before `runApp`.
 *
 * @param shown whether the HUD starts shown
 */
export const hudSetup = (shown: boolean): void => {
  // FONT_W * FONT_H * 4 bytes: the prover reads a literal length.
  const texels = new Array<u8>(12288)
  for (let i: i32 = 0; i < texels.length; i++) {
    texels[i] = 0
  }
  // The LAST - FIRST + 1 = 64 glyphs, FONT_COLUMNS = 16 to a row of CELL_W = 6
  // by CELL_H = 8 pixels in a FONT_W = 96 row, spelled as literals the prover bounds.
  for (let g: i32 = 0; g < 64; g++) {
    const cx: i32 = (g % 16) * 6
    const cy: i32 = (g >> 4) * 8
    const glyph: f64 = g < GLYPHS.length ? GLYPHS[g] : 0.0
    for (let row: i32 = 0; row < 7; row++) {
      // Row `row` is the 5 bits 5 * (6 - row) up.
      const bits: i32 = toI32(Math.floor(glyph / Math.pow(32.0, toF64(6 - row))) % 32.0)
      for (let col: i32 = 0; col < 5; col++) {
        if (((bits >> (4 - col)) & 1) === 1) {
          const p: i32 = ((cy + row) * 96 + cx + col) * 4
          if (p >= 0 && p + 3 < texels.length) {
            texels[p] = 255
            texels[p + 1] = 255
            texels[p + 2] = 255
            texels[p + 3] = 255
          }
        }
      }
    }
  }
  HUD[HUD_FONT] = toF64(gfxAddTexture(texels, FONT_W, FONT_H)) + 1.0
  HUD[HUD_SHOWN] = shown ? 1.0 : 0.0
}

// [COUNT_SET] 1 once a demo calls hudCount, then [COUNT_DRAWN] of [COUNT_OF].
const COUNT = new Float64Array(3)
const COUNT_SET: i32 = 0
const COUNT_DRAWN: i32 = 1
const COUNT_OF: i32 = 2
// The most a reading (frames a second, ms, scale) and a count show.
const READING_MOST: f64 = 999999.0
const COUNT_MOST: f64 = 99999999.0

/**
 * Adds a line `DRAWN D OF N` under the adapter's name: what a demo that draws
 * a sample of its objects drew a frame, out of how many. A demo that never
 * calls it draws the HUD without the line, at the size it always had.
 *
 * @param drawn the objects a frame draws
 * @param of the objects there are
 */
export const hudCount = (drawn: f64, of: f64): void => {
  COUNT[COUNT_SET] = 1.0
  COUNT[COUNT_DRAWN] = drawn
  COUNT[COUNT_OF] = of
}

/**
 * Whether the HUD is shown.
 *
 * @returns true while it is
 */
export const hudShown = (): boolean => HUD[HUD_SHOWN] !== 0.0

/**
 * Reads a step's input: an F1 press shows or hides the HUD. Call it once a
 * step with what `gfxReadInput` answered.
 *
 * @param input the step's input
 */
export const hudInput = (input: GfxInput): void => {
  const events = input.step.events
  for (let i: i32 = 0; i < events.length; i++) {
    const e = events[i]
    if (e.type === EVENT_KEY && e.action === ACTION_PRESS && e.key === KEY_F1) {
      HUD[HUD_SHOWN] = HUD[HUD_SHOWN] !== 0.0 ? 0.0 : 1.0
    }
  }
}

// Where the HUD draws: the world point under the window's top-left pixel, and
// world units a window pixel. Set by hudDraw from the batch's camera.
const VIEW = new Float64Array(3)
const VIEW_LEFT: i32 = 0
const VIEW_TOP: i32 = 1
const VIEW_UNIT: i32 = 2

/** A rectangle at window pixels `x`, `y`, `w` by `h`. */
const box = (batch: SpriteBatch, x: f64, y: f64, w: f64, h: f64, r: f64, g: f64, b: f64, a: f64): void => {
  const u = VIEW[VIEW_UNIT]
  batch.rect(VIEW[VIEW_LEFT] + x * u, VIEW[VIEW_TOP] + y * u, w * u, h * u, r, g, b, a)
}

/** The glyph of byte `c` at window pixels `x`, `y`; answers the next glyph's `x`. */
const glyph = (batch: SpriteBatch, s: Sprite, c: i32, x: f64, y: f64): f64 => {
  let code: i32 = c >= 97 && c <= 122 ? c - 32 : c
  if (code < FIRST || code > LAST) {
    code = UNKNOWN
  }
  const g: i32 = code - FIRST
  const col: i32 = g % FONT_COLUMNS
  const row: i32 = toI32(Math.floor(toF64(g) / toF64(FONT_COLUMNS)))
  const u = VIEW[VIEW_UNIT]
  s.u0 = (toF64(col) * toF64(CELL_W)) / toF64(FONT_W)
  s.v0 = (toF64(row) * toF64(CELL_H)) / toF64(FONT_H)
  s.u1 = ((toF64(col) + 1.0) * toF64(CELL_W)) / toF64(FONT_W)
  s.v1 = ((toF64(row) + 1.0) * toF64(CELL_H)) / toF64(FONT_H)
  s.x = VIEW[VIEW_LEFT] + x * u
  s.y = VIEW[VIEW_TOP] + y * u
  s.width = toF64(CELL_W) * PIXEL * u
  s.height = toF64(CELL_H) * PIXEL * u
  batch.draw(s)
  return x + toF64(CELL_W) * PIXEL
}

/** The bytes of `text` from window pixels `x`, `y`; answers the `x` after them. */
const text = (batch: SpriteBatch, s: Sprite, words: string, x: f64, y: f64): f64 => {
  let at: f64 = x
  for (let i: i32 = 0; i < words.length; i++) {
    at = glyph(batch, s, toI32(words.charCodeAt(i)), at, y)
  }
  return at
}

/**
 * `value` with `decimals` places, at most `most`, from window pixels `x`, `y`;
 * answers the `x` after it.
 */
const number = (batch: SpriteBatch, s: Sprite, value: f64, decimals: i32, most: f64, x: f64, y: f64): f64 => {
  let at: f64 = x
  let v: f64 = value > 0.0 ? value : 0.0
  if (v > most) {
    v = most
  }
  let scale: f64 = 1.0
  for (let i: i32 = 0; i < decimals; i++) {
    scale = scale * 10.0
  }
  // Rounded once, then split, so a carry reaches the whole part: 0.996 at
  // 2 places is 1.00.
  const rounded: f64 = Math.floor(v * scale + 0.5)
  const whole: f64 = Math.floor(rounded / scale)
  const part: f64 = rounded - whole * scale
  // The whole part's digits, the highest first.
  let place: f64 = 1.0
  while (place * 10.0 <= whole) {
    place = place * 10.0
  }
  while (place >= 1.0) {
    const digit: f64 = Math.floor(whole / place) % 10.0
    at = glyph(batch, s, toI32(48.0 + digit), at, y)
    place = place / 10.0
  }
  if (decimals > 0) {
    at = glyph(batch, s, 46, at, y)
    let p: f64 = scale / 10.0
    for (let i: i32 = 0; i < decimals; i++) {
      const digit: f64 = Math.floor(part / p) % 10.0
      at = glyph(batch, s, toI32(48.0 + digit), at, y)
      p = p / 10.0
    }
  }
  return at
}

/** The mean of the newest `n` frame times in the ring, in ms. */
const recentMs = (n: i32): f64 => {
  let sum: f64 = 0.0
  let count: i32 = 0
  for (let i: i32 = 0; i < n && i < demoFrameCount(); i++) {
    sum = sum + demoFrameMs(i)
    count = count + 1
  }
  return count > 0 ? sum / toF64(count) : 0.0
}

/**
 * Draws the HUD, when it is shown, into the demo's batch over what the demo
 * drew: call it after the demo's sprites and before `batch.end()`. It starts
 * the batch's overlay, so a style chain leaves it unstyled, and places itself
 * by the batch's camera, which it takes as unturned.
 *
 * @param batch the frame's batch
 */
export const hudDraw = (batch: SpriteBatch): void => {
  if (HUD[HUD_SHOWN] === 0.0 || HUD[HUD_FONT] < 1.0) {
    return
  }
  batch.overlay()
  const cam = batch.camera
  const zoom: f64 = cam.zoom !== 0.0 ? cam.zoom : 1.0
  const windowW: f64 = demoWidth() >= 1.0 ? demoWidth() : cam.viewWidth
  VIEW[VIEW_LEFT] = cam.x - cam.viewWidth / (2.0 * zoom)
  VIEW[VIEW_TOP] = cam.y - cam.viewHeight / (2.0 * zoom)
  VIEW[VIEW_UNIT] = cam.viewWidth / (zoom * windowW)
  const line: f64 = toF64(CELL_H) * PIXEL + 2.0
  const panelW: f64 = MARGIN * 2.0 + toF64(HUD_GRAPH_FRAMES) * 2.0
  const counted: boolean = COUNT[COUNT_SET] !== 0.0
  const panelH: f64 = MARGIN * 3.0 + line * (counted ? 7.0 : 6.0) + GRAPH_HEIGHT
  box(batch, 0.0, 0.0, panelW, panelH, 0.0, 0.0, 0.0, 0.6)
  const s = new Sprite(toI32(HUD[HUD_FONT] - 1.0), 1.0, 1.0)
  s.originX = 0.0
  s.originY = 0.0
  const ms: f64 = recentMs(30)
  let y: f64 = MARGIN
  let x: f64 = text(batch, s, "FPS ", MARGIN, y)
  number(batch, s, ms > 0.0 ? 1000.0 / ms : 0.0, 1, READING_MOST, x, y)
  y = y + line
  x = text(batch, s, "CPU ", MARGIN, y)
  x = number(batch, s, frameCpuMs(), 2, READING_MOST, x, y)
  text(batch, s, " MS", x, y)
  y = y + line
  x = text(batch, s, "SCALE ", MARGIN, y)
  number(batch, s, frameScale(), 2, READING_MOST, x, y)
  y = y + line
  x = text(batch, s, "PRESENT ", MARGIN, y)
  text(batch, s, presentModeName(framePresentMode()), x, y)
  y = y + line
  x = text(batch, s, "STYLE ", MARGIN, y)
  text(batch, s, demoStyleName(demoStyle()), x, y)
  y = y + line
  const name = new Array<u8>(48)
  const n: i32 = adapterName(name)
  x = MARGIN
  for (let i: i32 = 0; i < n && i < name.length; i++) {
    x = glyph(batch, s, toI32(name[i]), x, y)
  }
  if (counted) {
    y = y + line
    x = text(batch, s, "DRAWN ", MARGIN, y)
    x = number(batch, s, COUNT[COUNT_DRAWN], 0, COUNT_MOST, x, y)
    x = text(batch, s, " OF ", x, y)
    number(batch, s, COUNT[COUNT_OF], 0, COUNT_MOST, x, y)
  }
  y = y + line + MARGIN
  // The graph: a bar a frame, the newest at the right, and a line at the
  // display's refresh interval.
  const hz: f64 = frameRefreshHz() > 0.0 ? frameRefreshHz() : 60.0
  const bottom: f64 = y + GRAPH_HEIGHT
  for (let i: i32 = 0; i < HUD_GRAPH_FRAMES; i++) {
    const frame: f64 = demoFrameMs(i)
    if (frame > 0.0) {
      let h: f64 = frame * GRAPH_PX_PER_MS
      if (h > GRAPH_HEIGHT) {
        h = GRAPH_HEIGHT
      }
      const over: boolean = frame > 1000.0 / hz
      const bx: f64 = MARGIN + toF64(HUD_GRAPH_FRAMES - 1 - i) * 2.0
      box(batch, bx, bottom - h, 2.0, h, over ? 1.0 : 0.3, over ? 0.3 : 1.0, 0.3, 1.0)
    }
  }
  const budget: f64 = (1000.0 / hz) * GRAPH_PX_PER_MS
  if (budget <= GRAPH_HEIGHT) {
    box(batch, MARGIN, bottom - budget, toF64(HUD_GRAPH_FRAMES) * 2.0, 1.0, 1.0, 1.0, 0.0, 1.0)
  }
}
