/**
 * `nish/ui/paint-gpu` — the painter that turns a display list into quads for a GPU.
 *
 * It calls no GPU. It fills the room of `nish/ui/ui-shader`, and the runner of
 * `nish/gfx`, or the page in a browser, draws what is there. `nish/ui/app` makes one
 * and asks it first, and a program that uses that module has no need to import this one.
 *
 *     import { DisplayList, opaque, Shape } from "nish/ui/display-list"
 *     import { GpuPainter } from "nish/ui/paint-gpu"
 *
 *     export const main = (): i32 => {
 *       const list = new DisplayList()
 *       list.fill(new Shape().place(1, 1, 6, 6), opaque(0x3366cc))
 *       const painter = new GpuPainter()
 *       // No window is open here, so nobody would draw the quads.
 *       return painter.resize(8, 8) && !painter.draw(list, 0xffffff) ? 0 : 1
 *     }
 *
 * It draws every op of `nish/ui/display-list` with the maths of `nish/ui/paint-cpu`. It
 * hands a frame back, by answering false, when the frame is too large for the room, when
 * a picture or the glyphs are not all on the GPU yet, and when nobody draws what it
 * leaves. The room is there once for a program, so make one of these.
 *
 * The glyphs' texture has a place for each of a few atlases of `nish/ui/atlas`, and one
 * place for the small font and the glyphs that are in no atlas. Small pictures share a
 * texture, and a larger one has a texture of its own, which costs it a draw call.
 */
import { Coverage, floored } from "../font/raster"
import { Outline } from "../font/ttf"
import { rasterText } from "../raster"
import { ATLAS_SHIFTS, ATLAS_SIDE, drawGlyph, GlyphAtlas } from "./atlas"
import { DisplayList, EXTRA, GLYPH_BYTES, Op, OPS, Picture, STOPS } from "./display-list"
import { Paint } from "./paint"
import { Face } from "./text"
import {
  UI_ARC,
  UI_BATCHES,
  UI_BORDER,
  UI_CLIP,
  UI_CLIPS,
  UI_FILL,
  UI_GLYPH,
  UI_GLYPHS_ACROSS,
  UI_GLYPHS_DOWN,
  UI_GPU,
  UI_GPU_BACKDROP,
  UI_GPU_BATCHES,
  UI_GPU_BATCH_COUNT,
  UI_GPU_BYTES,
  UI_GPU_CLIPS,
  UI_GPU_CLIP_COUNT,
  UI_GPU_EDITION,
  UI_GPU_FILLED,
  UI_GPU_HEIGHT,
  UI_GPU_OWNER,
  UI_GPU_PAINTERS,
  UI_GPU_QUADS,
  UI_GPU_QUAD_COUNT,
  UI_GPU_READY,
  UI_GPU_SHADER,
  UI_GPU_SHOW,
  UI_GPU_TEXTURES,
  UI_GPU_UPLOADS,
  UI_GPU_UPLOAD_COUNT,
  UI_GPU_WIDTH,
  UI_GRADIENT,
  UI_INK,
  UI_PICTURE,
  UI_PICTURES_SIDE,
  UI_QUAD,
  UI_QUADS,
  UI_SHADOW,
  UI_TEXTURES,
  UI_UPLOADS,
  UI_UPLOAD_BYTES,
  WGSL_UI,
} from "./ui-shader"

const DEEPEST: i32 = 100000000
const LOWEST: i64 = -100000000
const HALF: f64 = 0.5
const PARTS: f64 = 64
const DEGREE: f64 = 0.017453292519943295
const FARTHEST: i32 = 1000000

const GLYPHS: string =
  " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~"
const GLYPH_COUNT: i32 = 95
const GLYPH_FIRST: i32 = 32
const GLYPH_UNKNOWN: i32 = 31
const GLYPH_ACROSS: i32 = 6
const GLYPH_DOWN: i32 = 7
const FONT_ACROSS: i32 = 570
const FONT_PIXELS: i32 = 3990

// The places for atlases in the glyphs' texture. The first is for what is in none.
const SLOTS: i32 = 8
// The rows at the top of the glyph texture that the built-in font's ink takes.
const INK_ROWS: i32 = 8
// The glyphs' texture, the one of the small pictures, and the first of one picture.
const INKS: i32 = 0
const SHARED: i32 = 1
const OWN: i32 = 2
// The longest side of a picture that shares a texture.
const SMALL: i32 = 256
// The longest side of any picture, and the most pixels of one.
const LARGE: i32 = 8192
const LARGEST: i32 = 16777216
// How much of the shared texture old pictures take before it is filled anew.
const STALE: i32 = 262144

// What the storage of `nish/ui/ui-shader` holds, as numbers the bounds are read from.
const WORDS: i32 = 16
const QUAD_WORDS: i32 = 524288
const LAST_FOUR: i32 = 524284
const LAST_TWO: i32 = 524286
const BYTES: i32 = 1048576

const most = (a: f64, b: f64): f64 => (a > b ? a : b)
const larger = (a: i32, b: i32): i32 => (a > b ? a : b)
const lesser = (a: i32, b: i32): i32 => (a < b ? a : b)
const near = (v: i64): i32 => (v > LOWEST && v < toI64(DEEPEST) ? toI32(v) : 0)
const plus = (a: i32, b: i32): i32 => near(toI64(a) + toI64(b))
const less = (a: i32, b: i32): i32 => near(toI64(a) - toI64(b))
const times = (a: i32, b: i32): i32 => (a >= 0 && a <= LARGE && b >= 0 && b <= LARGE ? a * b : 0)

const pair = (list: DisplayList, at: i32): i32 =>
  at < OPS ? toI32(list.byte(at)) | (toI32(list.byte(at + 1)) << 8) : 0

const isWhole = (v: f64): boolean => Math.floor(v) === v

const setWord = (at: i32, v: i32): void => {
  if (at >= 0 && at < WORDS) {
    UI_GPU[at] = v
  }
}

const word = (at: i32): i32 => (at >= 0 && at < WORDS ? UI_GPU[at] : 0)

const setByte = (at: i32, v: i32): void => {
  if (at >= 0 && at < BYTES) {
    UI_GPU_BYTES[at] = toU8(v & 255)
  }
}

const texture = (which: i32, across: i32, down: i32): void => {
  if (which >= 0 && which < UI_TEXTURES) {
    const at = which * 3
    const length = toI32(UI_GPU_TEXTURES.length)
    if (at + 2 < length) {
      UI_GPU_TEXTURES[at] = across
      UI_GPU_TEXTURES[at + 1] = down
      UI_GPU_TEXTURES[at + 2] = plus(UI_GPU_TEXTURES[at + 2], 1)
    }
    // Takes back what waits for the texture as it was.
    const count = word(UI_GPU_UPLOAD_COUNT)
    for (let i: i32 = 0; i < count && i < UI_UPLOADS; i++) {
      const part = i * 6
      if (UI_GPU_UPLOADS[part] === which) {
        UI_GPU_UPLOADS[part + 3] = 0
      }
    }
  }
}

// What the clips and the opacities were before the one on top.
class Level {
  left: i32 = 0
  top: i32 = 0
  right: i32 = 0
  bottom: i32 = 0
  clip: i32 = 0
}

// A picture and where the GPU has it.
class Kept {
  picture: Picture | null = null
  texture: i32 = 0
  left: i32 = 0
  top: i32 = 0
  // The rows that are on their way or there.
  rows: i32 = 0
  // The last frame that drew it.
  frame: i32 = 0
}

/**
 * Draws display lists by leaving quads for a GPU.
 *
 * A program may have several. They share the textures, so the one that draws after
 * another sends its glyphs and its pictures again.
 */
export class GpuPainter {
  // The clips beneath the one on top, the opacity on top, and those beneath it.
  private levels: Level[] = []
  private opacity: f64 = 1
  private opacities: f64[] = []

  // Which atlas has each place of the glyphs' texture, and the last frame that used it.
  private readonly atlases: (GlyphAtlas | null)[] = new Array<GlyphAtlas | null>(8)
  private readonly used: i32[] = new Array<i32>(8)
  private readonly drawn: Coverage = new Coverage()
  private readonly outline: Outline = new Outline()
  private readonly kept: Kept[] = []
  private readonly owners: i32[] = []

  private width: i32 = 0
  private height: i32 = 0
  // Counts what was drawn, for the atlases and for what was used the longest ago.
  private frame: i32 = 0
  // Its number among the painters of the program, which share one GPU.
  private id: i32 = 0
  private quads: i32 = 0
  private clips: i32 = 0
  private batches: i32 = 0
  // How many quads the closed batches hold.
  private batched: i32 = 0
  private batch: i32 = -1

  // The clip on top: whole pixels, and the last one that is not.
  private left: i32 = 0
  private top: i32 = 0
  private right: i32 = 0
  private bottom: i32 = 0
  private clip: i32 = 0
  // How many clips and opacities are beneath.
  private depth: i32 = 0
  private opacityCount: i32 = 0

  // Where the next glyph that is in no atlas goes.
  private looseX: i32 = 0
  private looseY: i32 = INK_ROWS
  private looseDown: i32 = 0
  // Where the next small picture goes.
  private packX: i32 = 0
  private packY: i32 = 0
  private packDown: i32 = 0

  /**
   * After `draw` or `repaint` gave false: whether the same frame may be one it can
   * draw once the parts of textures that wait have been written.
   */
  isWaiting: boolean = false
  private isStale: boolean = false
  // Whether a part of a texture went, or was on its way, that no later frame sends again.
  private hasSent: boolean = false
  // False once something did not fit or is not ready.
  private fits: boolean = false
  // Whether the quads left are still the last list drawn.
  private isKept: boolean = false

  /** Leaves the shader for the page, and starts with no size: call `resize` next. */
  constructor() {
    this.id = plus(word(UI_GPU_PAINTERS), 1)
    setWord(UI_GPU_PAINTERS, this.id)
    if (!this.isReady()) {
      const text = WGSL_UI
      const count = toI32(text.length)
      for (let i: i32 = 0; i < count; i++) {
        setByte(i, toI32(text.charCodeAt(i)))
      }
      setWord(UI_GPU_SHADER, count)
    }
    for (let i: i32 = 0; i < UI_TEXTURES; i++) {
      this.owners.push(-1)
    }
  }

  /**
   * Whether someone draws the frames this painter leaves.
   *
   * @returns false for a program without a GPU, and for a frame of another kind.
   */
  isReady(): boolean {
    return word(UI_GPU_READY) === 1
  }

  /**
   * Sets the size of the frame.
   *
   * @param width - the pixels across.
   * @param height - the pixels down.
   * @returns false when it is larger than a texture can be or has no pixels.
   */
  resize(width: i32, height: i32): boolean {
    if (width < 1 || height < 1 || width > LARGE || height > LARGE) {
      return false
    }
    if (width !== this.width || height !== this.height) {
      this.width = width
      this.height = height
      this.isKept = false
    }
    return true
  }

  /** Forgets the last frame, which something else was drawn over. */
  forget(): void {
    this.isKept = false
    this.isWaiting = false
    setWord(UI_GPU_SHOW, 0)
  }

  /**
   * Draws a list.
   *
   * @param list - what to draw.
   * @param backdrop - the colour behind it, `0xRRGGBB`.
   * @returns false when this frame is not one it can draw. `isWaiting` says whether
   *   it may be one later.
   */
  draw(list: DisplayList, backdrop: i32): boolean {
    if (!this.begin(backdrop)) {
      return false
    }
    this.run(list, 0, list.length)
    return this.end()
  }

  /**
   * Draws what a `Paint` shows. Call `update` on it first.
   *
   * @param paint - the lists of a UI, and what changed. Its damage is not altered,
   *   so a painter that is handed the frame draws only what changed.
   * @returns false when this frame is not one it can draw, like `draw`.
   */
  repaint(paint: Paint): boolean {
    const isMine = word(UI_GPU_OWNER) === this.id
    if (isMine && this.isKept && paint.damageCount === 0 && word(UI_GPU_BACKDROP) === paint.backdrop) {
      setWord(UI_GPU_SHOW, 1)
      return true
    }
    if (!this.begin(paint.backdrop)) {
      return false
    }
    paint.walk(-1)
    const { list, spanCount } = paint
    for (let k: i32 = 0; k < spanCount; k++) {
      this.run(list, paint.spanStart(k), paint.spanLength(k))
    }
    return this.end()
  }

  private begin(backdrop: i32): boolean {
    const wasWaiting = this.isWaiting
    this.isKept = false
    this.isWaiting = false
    setWord(UI_GPU_SHOW, 0)
    if (this.width < 1 || !this.isReady()) {
      return false
    }
    // Another painter drew since, and took the textures. Two that take turns would send their pictures for ever.
    if (wasWaiting && word(UI_GPU_OWNER) !== this.id) {
      return false
    }
    this.frame = this.frame < OPS ? plus(this.frame, 1) : 0
    this.hasSent = word(UI_GPU_UPLOAD_COUNT) !== 0
    if (!this.hasSent) {
      setWord(UI_GPU_FILLED, 0)
    }
    if (word(UI_GPU_OWNER) !== this.id) {
      this.claim()
    }
    this.fits = true
    this.quads = 0
    this.clips = 0
    this.batches = 0
    this.batched = 0
    this.batch = -1
    this.left = 0
    this.top = 0
    this.right = this.width
    this.bottom = this.height
    this.clip = 0
    this.depth = 0
    this.opacity = 1
    this.opacityCount = 0
    this.looseX = 0
    this.looseY = INK_ROWS
    this.looseDown = 0
    if (UI_GPU_TEXTURES[2] === 0) {
      this.inks()
    }
    if (UI_GPU_TEXTURES[5] === 0) {
      // The binding needs a texture, also in a frame without a picture.
      texture(SHARED, 1, 1)
    }
    if (this.isStale) {
      this.empty()
    }
    setWord(UI_GPU_BACKDROP, backdrop)
    return true
  }

  // Ends a frame: the glyphs that were drawn for it go to the GPU too.
  private end(): boolean {
    const { atlases } = this
    for (let i: i32 = 1; i < SLOTS; i++) {
      const atlas: GlyphAtlas | null = i < toI32(atlases.length) ? atlases[i] : null
      if (atlas !== null && i < toI32(this.used.length) && this.used[i] === this.frame) {
        this.send(atlas, i)
      }
    }
    this.closeBatch(this.quads)
    if (!this.fits) {
      this.isWaiting = this.hasSent || this.isStale
      return false
    }
    UI_GPU_CLIPS[0] = toF32(this.width)
    UI_GPU_CLIPS[1] = toF32(this.height)
    setWord(UI_GPU_WIDTH, this.width)
    setWord(UI_GPU_HEIGHT, this.height)
    setWord(UI_GPU_QUAD_COUNT, this.quads)
    setWord(UI_GPU_CLIP_COUNT, this.clips)
    setWord(UI_GPU_BATCH_COUNT, this.batches)
    setWord(UI_GPU_EDITION, word(UI_GPU_EDITION) < OPS ? plus(word(UI_GPU_EDITION), 1) : 1)
    setWord(UI_GPU_SHOW, 1)
    this.isKept = true
    return true
  }

  private run(list: DisplayList, start: i32, count: i32): void {
    const end = lesser(plus(start, count), list.length)
    for (let op = larger(start, 0); op < end && this.fits; op++) {
      switch (list.kind(op)) {
        case Op.Rect:
        case Op.Rounded:
          this.fill(list, op)
          break
        case Op.Border:
          this.border(list, op)
          break
        case Op.Gradient:
          this.gradient(list, op)
          break
        case Op.Shadow:
          this.shadow(list, op)
          break
        case Op.Arc:
          this.arc(list, op)
          break
        case Op.Glyphs:
          this.glyphs(list, op)
          break
        case Op.Image:
          this.image(list, op)
          break
        case Op.ClipPush:
          this.pushClip(list, op)
          break
        case Op.ClipPop:
          this.popClip()
          break
        case Op.OpacityPush:
          this.pushOpacity(list.num(op, 0))
          break
        case Op.OpacityPop:
          this.popOpacity()
          break
      }
    }
  }

  // ---- Quads ----

  // Starts a quad that takes in a box, and answers where its floats are, or -1 when
  // nothing of it shows.
  private quad(kind: i32, left: f64, top: f64, right: f64, bottom: f64): i32 {
    const x0 = floored(left, this.left, this.right)
    const y0 = floored(top, this.top, this.bottom)
    const x1 = floored(Math.ceil(right), this.left, this.right)
    const y1 = floored(Math.ceil(bottom), this.top, this.bottom)
    return this.cell(kind, x0, y0, x1, y1)
  }

  private cell(kind: i32, x0: i32, y0: i32, x1: i32, y1: i32): i32 {
    if (x0 >= x1 || y0 >= y1 || !(this.opacity > 0)) {
      return -1
    }
    const n = this.quads
    if (n < 0 || n >= UI_QUADS) {
      this.fits = false
      return -1
    }
    this.quads = n + 1
    const at = n * UI_QUAD
    UI_GPU_QUADS[at] = toF32(x0)
    UI_GPU_QUADS[at + 1] = toF32(y0)
    UI_GPU_QUADS[at + 2] = toF32(x1)
    UI_GPU_QUADS[at + 3] = toF32(y1)
    UI_GPU_QUADS[at + 28] = toF32(kind)
    UI_GPU_QUADS[at + 29] = toF32(this.opacity)
    UI_GPU_QUADS[at + 30] = toF32(this.clip)
    UI_GPU_QUADS[at + 31] = 0
    return at
  }

  private four(at: i32, a: f64, b: f64, c: f64, d: f64): void {
    if (at >= 0 && at <= LAST_FOUR) {
      UI_GPU_QUADS[at] = toF32(a)
      UI_GPU_QUADS[at + 1] = toF32(b)
      UI_GPU_QUADS[at + 2] = toF32(c)
      UI_GPU_QUADS[at + 3] = toF32(d)
    }
  }

  private dye(at: i32, list: DisplayList, op: i32, count: i32): void {
    for (let i: i32 = 0; i < count && i < STOPS; i++) {
      const colour = list.colour(op, i)
      const to = plus(at, i * 2 + 20)
      if (to >= 0 && to <= LAST_TWO) {
        UI_GPU_QUADS[to] = toF32(colour >> 16)
        UI_GPU_QUADS[to + 1] = toF32(colour & 0xffff)
      }
    }
  }

  // Starts a quad for the box of an op, which has round corners and can be grown.
  private shape(list: DisplayList, op: i32, kind: i32, grown: f64): i32 {
    const left = list.num(op, 0)
    const top = list.num(op, 1)
    const right = left + list.num(op, 2)
    const bottom = top + list.num(op, 3)
    const at = this.quad(kind, left - grown, top - grown, right + grown, bottom + grown)
    if (at >= 0) {
      this.four(plus(at, 4), left, top, right, bottom)
      this.four(plus(at, 8), list.num(op, 4), list.num(op, 5), list.num(op, 6), list.num(op, 7))
    }
    return at
  }

  private fill(list: DisplayList, op: i32): void {
    const at = this.shape(list, op, UI_FILL, 0)
    if (at >= 0) {
      this.dye(at, list, op, 1)
    }
  }

  private border(list: DisplayList, op: i32): void {
    const at = this.shape(list, op, UI_BORDER, 0)
    if (at < 0) {
      return
    }
    const left = list.num(op, 0)
    const top = list.num(op, 1)
    const a = list.num(op, EXTRA)
    const b = list.num(op, EXTRA + 1)
    const c = list.num(op, EXTRA + 2)
    const d = list.num(op, EXTRA + 3)
    this.four(plus(at, 12), left + a, top + b, left + list.num(op, 2) - c, top + list.num(op, 3) - d)
    this.four(
      plus(at, 16),
      most(list.num(op, 4) - most(a, b), 0),
      most(list.num(op, 5) - most(c, b), 0),
      most(list.num(op, 6) - most(c, d), 0),
      most(list.num(op, 7) - most(a, d), 0)
    )
    this.dye(at, list, op, 1)
  }

  private gradient(list: DisplayList, op: i32): void {
    const count = toI32(list.num(op, EXTRA + 1))
    if (count < 1 || count > STOPS) {
      return
    }
    const at = this.shape(list, op, UI_GRADIENT, 0)
    if (at < 0) {
      return
    }
    const turn = list.num(op, EXTRA) * DEGREE
    const dx = Math.sin(turn)
    const dy = -Math.cos(turn)
    const across = list.num(op, 2)
    const down = list.num(op, 3)
    const line = across * Math.abs(dx) + down * Math.abs(dy)
    const middle = (list.num(op, 0) + across / 2) * dx + (list.num(op, 1) + down / 2) * dy
    this.four(plus(at, 12), dx / line, dy / line, HALF - middle / line, 0)
    this.four(
      plus(at, 16),
      list.num(op, EXTRA + 2),
      list.num(op, EXTRA + 3),
      list.num(op, EXTRA + 4),
      list.num(op, EXTRA + 5)
    )
    this.dye(at, list, op, count)
    this.extra(at, count)
  }

  private shadow(list: DisplayList, op: i32): void {
    const blur = list.num(op, EXTRA)
    if (blur < 1) {
      this.fill(list, op)
      return
    }
    const sigma = blur / 2
    const at = this.shape(list, op, UI_SHADOW, 3 * sigma)
    if (at >= 0) {
      this.four(plus(at, 12), sigma, 0, 0, 0)
      this.dye(at, list, op, 1)
    }
  }

  private arc(list: DisplayList, op: i32): void {
    const x = list.num(op, 0)
    const y = list.num(op, 1)
    const outer = list.num(op, 2)
    const inner = list.num(op, 3)
    const sweep = list.num(op, 5)
    if (outer <= inner || sweep <= 0) {
      return
    }
    const at = this.quad(UI_ARC, x - outer, y - outer, x + outer, y + outer)
    if (at < 0) {
      return
    }
    const half = (sweep * DEGREE) / 2
    const middle = list.num(op, 4) * DEGREE + half
    this.four(plus(at, 4), x, y, outer, inner)
    this.four(plus(at, 12), Math.sin(middle), -Math.cos(middle), Math.cos(half), Math.sin(half))
    this.dye(at, list, op, 1)
    this.extra(at, sweep < 360 ? 0 : 1)
  }

  private extra(at: i32, v: i32): void {
    const to = plus(at, 31)
    if (to > 0 && to < QUAD_WORDS) {
      UI_GPU_QUADS[to] = toF32(v)
    }
  }

  // ---- Clips and opacity ----

  private pushClip(list: DisplayList, op: i32): void {
    const at = this.depth
    if (at < 0 || at >= DEEPEST) {
      return
    }
    if (at >= toI32(this.levels.length)) {
      this.levels.push(new Level())
    }
    const { levels } = this
    if (at >= toI32(levels.length)) {
      return
    }
    const level = levels[at]
    level.left = this.left
    level.top = this.top
    level.right = this.right
    level.bottom = this.bottom
    level.clip = this.clip
    this.depth = at + 1
    const left = list.num(op, 0)
    const top = list.num(op, 1)
    const right = left + list.num(op, 2)
    const bottom = top + list.num(op, 3)
    this.left = floored(left, level.left, level.right)
    this.top = floored(top, level.top, level.bottom)
    this.right = floored(Math.ceil(right), level.left, level.right)
    this.bottom = floored(Math.ceil(bottom), level.top, level.bottom)
    const a = list.num(op, 4)
    const b = list.num(op, 5)
    const c = list.num(op, 6)
    const d = list.num(op, 7)
    const isSquare = a <= 0 && b <= 0 && c <= 0 && d <= 0
    if (isSquare && isWhole(left) && isWhole(top) && isWhole(right) && isWhole(bottom)) {
      // Each pixel is in it or not, and the edges of the quads say which.
      return
    }
    const n = this.clips
    if (n < 0 || n >= UI_CLIPS) {
      this.fits = false
      return
    }
    const to = n * UI_CLIP + 4
    UI_GPU_CLIPS[to] = toF32(left)
    UI_GPU_CLIPS[to + 1] = toF32(top)
    UI_GPU_CLIPS[to + 2] = toF32(right)
    UI_GPU_CLIPS[to + 3] = toF32(bottom)
    UI_GPU_CLIPS[to + 4] = toF32(a)
    UI_GPU_CLIPS[to + 5] = toF32(b)
    UI_GPU_CLIPS[to + 6] = toF32(c)
    UI_GPU_CLIPS[to + 7] = toF32(d)
    UI_GPU_CLIPS[to + 8] = toF32(this.clip)
    this.clips = n + 1
    this.clip = n + 1
  }

  private popClip(): void {
    const at = less(this.depth, 1)
    const { levels } = this
    if (at >= 0 && at < toI32(levels.length)) {
      const level = levels[at]
      this.left = level.left
      this.top = level.top
      this.right = level.right
      this.bottom = level.bottom
      this.clip = level.clip
      this.depth = at
    }
  }

  private pushOpacity(v: f64): void {
    const at = this.opacityCount
    const { opacities } = this
    if (at < 0 || at >= DEEPEST) {
      return
    }
    if (at < toI32(opacities.length)) {
      opacities[at] = this.opacity
    } else {
      opacities.push(this.opacity)
    }
    this.opacityCount = at + 1
    this.opacity *= v
  }

  private popOpacity(): void {
    const at = less(this.opacityCount, 1)
    const { opacities } = this
    if (at >= 0 && at < toI32(opacities.length)) {
      this.opacity = opacities[at]
      this.opacityCount = at
    }
  }

  // ---- Textures ----

  // Keeps room for a part of a texture that goes to the GPU before the next frame is
  // drawn, and answers where its bytes go, or -1 when there is none.
  private stage(which: i32, x: i32, y: i32, across: i32, down: i32, texel: i32): i32 {
    const n = word(UI_GPU_UPLOAD_COUNT)
    const start = word(UI_GPU_FILLED)
    const pixels = times(across, down)
    const bytes =
      pixels >= 0 && pixels <= LARGEST && texel >= 1 && texel <= 4 ? pixels * texel : UI_UPLOAD_BYTES
    const room = less(UI_UPLOAD_BYTES, start)
    if (n < 0 || n >= UI_UPLOADS || bytes < 1 || bytes > room || start < 0) {
      this.fits = false
      return -1
    }
    const at = n * 6
    UI_GPU_UPLOADS[at] = which
    UI_GPU_UPLOADS[at + 1] = x
    UI_GPU_UPLOADS[at + 2] = y
    UI_GPU_UPLOADS[at + 3] = across
    UI_GPU_UPLOADS[at + 4] = down
    UI_GPU_UPLOADS[at + 5] = start
    setWord(UI_GPU_UPLOAD_COUNT, n + 1)
    setWord(UI_GPU_FILLED, plus(start, bytes))
    return start
  }

  // Makes the glyphs' texture, with the small font in its corner.
  private inks(): void {
    texture(INKS, UI_GLYPHS_ACROSS, UI_GLYPHS_DOWN)
    const at = this.stage(INKS, 0, 0, FONT_ACROSS, GLYPH_DOWN, 1)
    if (at < 0) {
      return
    }
    const font = new Int32Array(FONT_PIXELS)
    rasterText(font, FONT_ACROSS, GLYPH_DOWN, 0, 0, 1, GLYPHS, 1)
    for (let i: i32 = 0; i < toI32(font.length); i++) {
      setByte(plus(at, i), font[i] !== 0 ? 255 : 0)
    }
  }

  // The place of an atlas in the glyphs' texture, or -1 when this frame uses them all.
  private place(atlas: GlyphAtlas): i32 {
    const { atlases, used, frame } = this
    let free: i32 = -1
    let oldest = frame
    for (let i: i32 = 1; i < SLOTS && i < toI32(atlases.length) && i < toI32(used.length); i++) {
      const other = atlases[i]
      if (other !== null && other === atlas) {
        used[i] = frame
        return i
      }
      const last: i32 = other === null ? -1 : used[i]
      if (last < oldest) {
        oldest = last
        free = i
      }
    }
    if (free >= 0 && free < toI32(atlases.length) && free < toI32(used.length)) {
      atlases[free] = atlas
      used[free] = frame
      // All of it goes, whatever was sent to another place.
      atlas.dirtyLeft = 0
      atlas.dirtyTop = 0
      atlas.dirtyRight = ATLAS_SIDE
      atlas.dirtyBottom = ATLAS_SIDE
    }
    return free
  }

  // Sends what changed of an atlas.
  private send(atlas: GlyphAtlas, slot: i32): void {
    const left = larger(atlas.dirtyLeft, 0)
    const top = larger(atlas.dirtyTop, 0)
    const right = lesser(atlas.dirtyRight, ATLAS_SIDE)
    const bottom = lesser(atlas.dirtyBottom, lesser(atlas.rows(), ATLAS_SIDE))
    if (left < right && top < bottom) {
      const x = plus(left, times(slot & 1, ATLAS_SIDE))
      const y = plus(top, times(slot >> 1, ATLAS_SIDE))
      const at = this.stage(INKS, x, y, less(right, left), less(bottom, top), 1)
      if (at < 0) {
        return
      }
      this.copy(atlas, left, top, right, bottom, at)
      this.hasSent = true
    }
    atlas.clean()
  }

  private copy(atlas: GlyphAtlas, left: i32, top: i32, right: i32, bottom: i32, start: i32): void {
    const { alpha } = atlas
    let to = start
    for (let y = top; y < bottom && y >= 0 && y < ATLAS_SIDE; y++) {
      for (let x = left; x < right && x >= 0 && x < ATLAS_SIDE; x++) {
        const at = y * ATLAS_SIDE + x
        setByte(to, at < toI32(alpha.length) ? toI32(alpha[at]) : 0)
        to = plus(to, 1)
      }
    }
  }

  // ---- Text ----

  private glyphs(list: DisplayList, op: i32): void {
    const face = list.face(op)
    if (face !== null) {
      this.glyphRun(list, op, face)
      return
    }
    const left = list.num(op, 0)
    const top = list.num(op, 1)
    const scale = list.num(op, 2)
    const first = toI32(list.num(op, 3))
    const count = toI32(list.num(op, 4))
    if (scale <= 0 || first < 0 || first >= OPS || this.left >= this.right) {
      return
    }
    const advance = scale * toF64(GLYPH_ACROSS)
    // Only the glyphs in sight, so a long line costs what shows of it.
    const start = floored((toF64(this.left) - left) / advance, 0, count)
    const end = floored(Math.ceil((toF64(this.right) - left) / advance), 0, count)
    for (let i = start; i < end && this.fits; i++) {
      if (i < 0 || i >= OPS) {
        return
      }
      const code = toI32(list.byte(first + i)) - GLYPH_FIRST
      if (code === 0) {
        continue
      }
      const x = left + advance * toF64(i)
      const at = this.quad(UI_INK, x, top, x + advance, top + scale * toF64(GLYPH_DOWN))
      if (at >= 0) {
        const glyph = code > 0 && code < GLYPH_COUNT ? code : GLYPH_UNKNOWN
        this.four(plus(at, 12), x, top, scale, toF64(glyph))
        this.dye(at, list, op, 1)
      }
    }
  }

  // A line of text in a font of its own.
  private glyphRun(list: DisplayList, op: i32, face: Face): void {
    const left = list.num(op, 0)
    const height = list.num(op, 2)
    const first = toI32(list.num(op, 3))
    const count = toI32(list.num(op, 4)) / GLYPH_BYTES
    const boxX = list.num(op, 5)
    const boxY = list.num(op, 6)
    // The glyphs are cut to this box like to a clip.
    const x0 = floored(boxX, this.left, this.right)
    const y0 = floored(boxY, this.top, this.bottom)
    const x1 = floored(Math.ceil(boxX + list.num(op, 7)), this.left, this.right)
    const y1 = floored(Math.ceil(boxY + list.num(op, 8)), this.top, this.bottom)
    if (height <= 0 || first < 0 || first >= OPS || x0 >= x1 || y0 >= y1) {
      return
    }
    const atlas = face.atlas(height, this.frame)
    const slot: i32 = atlas === null ? -1 : this.place(atlas)
    const row = floored(list.num(op, 1) + HALF, -FARTHEST, FARTHEST)
    const quarters = toF64(ATLAS_SHIFTS)
    for (let i: i32 = 0; i < count && i < OPS && this.fits; i++) {
      const at = first + i * GLYPH_BYTES
      const glyph = pair(list, at)
      const along = pair(list, at + 2) | (pair(list, at + 4) << 16)
      // The nearest quarter of a pixel, which is what the glyph was drawn for.
      const x = Math.round((left + toF64(along) / PARTS) * quarters) / quarters
      const column = Math.floor(x)
      const quarter = toI32((x - column) * quarters)
      const start = floored(column, -FARTHEST, FARTHEST)
      const place: i32 = atlas === null ? -1 : atlas.find(glyph, quarter)
      let from = this.drawn
      let px: i32 = 0
      let py: i32 = 0
      let wide: i32 = 0
      let high: i32 = 0
      if (atlas !== null && place >= 0) {
        px = plus(start, atlas.left(place))
        py = plus(row, atlas.top(place))
        wide = atlas.width(place)
        high = atlas.height(place)
      } else {
        if (atlas === null) {
          drawGlyph(face.font, glyph, height, quarter, this.outline, from)
        } else {
          from = atlas.drawn
        }
        px = plus(start, from.left)
        py = plus(row, from.top)
        wide = from.width
        high = from.height
      }
      const ax = larger(px, x0)
      const ay = larger(py, y0)
      const bx = lesser(plus(px, wide), x1)
      const by = lesser(plus(py, high), y1)
      if (ax >= bx || ay >= by || !(this.opacity > 0)) {
        continue
      }
      let u: i32 = 0
      let v: i32 = 0
      let sx: i32 = 0
      let sy: i32 = 0
      if (atlas !== null && place >= 0 && slot >= 0) {
        u = plus(atlas.x(place), times(slot & 1, ATLAS_SIDE))
        v = plus(atlas.y(place), times(slot >> 1, ATLAS_SIDE))
      } else {
        // Only the part in sight, so a glyph that is larger than the room can be drawn.
        sx = less(ax, px)
        sy = less(ay, py)
        const across = less(bx, ax)
        const down = less(by, ay)
        if (!this.loose(across, down)) {
          return
        }
        u = this.looseX
        v = this.looseY
        const to = this.stage(INKS, u, v, across, down, 1)
        if (to < 0) {
          return
        }
        if (atlas !== null && place >= 0) {
          const ox = plus(atlas.x(place), sx)
          const oy = plus(atlas.y(place), sy)
          this.copy(atlas, ox, oy, plus(ox, across), plus(oy, down), to)
        } else {
          let next = to
          for (let y: i32 = 0; y < down; y++) {
            for (let ix: i32 = 0; ix < across; ix++) {
              setByte(next, from.at(plus(sx, ix), plus(sy, y)))
              next = plus(next, 1)
            }
          }
        }
        this.looseX = plus(u, across)
        this.looseDown = larger(this.looseDown, down)
      }
      const quad = this.cell(UI_GLYPH, ax, ay, bx, by)
      if (quad >= 0) {
        this.four(plus(quad, 12), toF64(less(u, plus(px, sx))), toF64(less(v, plus(py, sy))), 0, 0)
        this.dye(quad, list, op, 1)
      }
    }
  }

  // Finds room for a glyph that is in no atlas, for this frame only.
  private loose(across: i32, down: i32): boolean {
    if (plus(this.looseX, across) > ATLAS_SIDE) {
      this.looseX = 0
      this.looseY = plus(this.looseY, this.looseDown)
      this.looseDown = 0
    }
    if (across > ATLAS_SIDE || plus(this.looseY, down) > ATLAS_SIDE) {
      this.fits = false
      return false
    }
    return true
  }

  // ---- Pictures ----

  private image(list: DisplayList, op: i32): void {
    const picture = list.picture(op)
    if (picture === null || picture.width < 1 || picture.height < 1) {
      return
    }
    // What does not show sends no pixels.
    const at = this.shape(list, op, UI_PICTURE, 0)
    if (at < 0) {
      return
    }
    const slot = this.keep(picture)
    const { kept } = this
    if (slot < 0 || slot >= toI32(kept.length)) {
      this.fits = false
      return
    }
    const one = kept[slot]
    one.frame = this.frame
    this.fetch(one, picture)
    if (this.batch >= 0 && this.batch !== one.texture) {
      // The quad of this picture is the first of the next draw call.
      this.closeBatch(less(this.quads, 1))
    }
    this.batch = one.texture
    this.four(plus(at, 12), toF64(one.left), toF64(one.top), toF64(picture.width), toF64(picture.height))
  }

  // Ends a draw call before quad `until`.
  private closeBatch(until: i32): void {
    const first = this.batched
    if (until <= first) {
      return
    }
    const n = this.batches
    if (n < 0 || n >= UI_BATCHES) {
      this.fits = false
      return
    }
    const at = n * 3
    UI_GPU_BATCHES[at] = first
    UI_GPU_BATCHES[at + 1] = less(until, first)
    UI_GPU_BATCHES[at + 2] = this.batch < 0 ? SHARED : this.batch
    this.batches = n + 1
    this.batched = until
  }

  // Finds the place of a picture, or gives it one. -1 when there is none now.
  private keep(picture: Picture): i32 {
    const { kept } = this
    const hint = picture.slot
    if (hint >= 0 && hint < toI32(kept.length)) {
      const held = kept[hint].picture
      if (held !== null && held === picture) {
        return hint
      }
    }
    const { width, height } = picture
    if (width > LARGE || height > LARGE || times(width, height) > LARGEST) {
      return -1
    }
    if (width <= SMALL && height <= SMALL) {
      if (this.packX === 0 && this.packY === 0 && this.packDown === 0) {
        texture(SHARED, UI_PICTURES_SIDE, UI_PICTURES_SIDE)
      }
      if (plus(this.packX, width) > UI_PICTURES_SIDE) {
        this.packX = 0
        this.packY = plus(this.packY, this.packDown)
        this.packDown = 0
      }
      if (plus(this.packY, height) <= UI_PICTURES_SIDE) {
        const made = this.entry(picture, SHARED, this.packX, this.packY)
        this.packX = plus(this.packX, width)
        this.packDown = larger(this.packDown, height)
        return made
      }
      if (this.stale() >= STALE) {
        this.isStale = true
        return -1
      }
    }
    return this.own(picture)
  }

  private entry(picture: Picture, which: i32, left: i32, top: i32): i32 {
    const { kept } = this
    let at: i32 = -1
    for (let i: i32 = 0; i < toI32(kept.length); i++) {
      if (kept[i].picture === null) {
        at = i
        break
      }
    }
    if (at < 0) {
      at = toI32(kept.length)
      kept.push(new Kept())
    }
    if (at < toI32(kept.length)) {
      const one = kept[at]
      one.picture = picture
      one.texture = which
      one.left = left
      one.top = top
      one.rows = 0
      picture.slot = at
    }
    return at
  }

  // A texture for one picture: one that is free, or that was used the longest ago.
  private own(picture: Picture): i32 {
    const { kept, owners, frame } = this
    let free: i32 = -1
    let oldest = frame
    for (let i = OWN; i < UI_TEXTURES && i < toI32(owners.length); i++) {
      const owner = owners[i]
      const last: i32 = owner >= 0 && owner < toI32(kept.length) ? kept[owner].frame : -1
      if (last < oldest) {
        oldest = last
        free = i
      }
    }
    if (free < 0 || free >= toI32(owners.length)) {
      return -1
    }
    const owner = owners[free]
    if (owner >= 0 && owner < toI32(kept.length)) {
      kept[owner].picture = null
    }
    texture(free, picture.width, picture.height)
    const at = this.entry(picture, free, 0, 0)
    if (free < toI32(owners.length)) {
      owners[free] = at
    }
    return at
  }

  // How many pixels of the shared texture have pictures that are not drawn any more.
  private stale(): i32 {
    let pixels: i32 = 0
    for (const one of this.kept) {
      const { picture } = one
      if (picture !== null && one.texture === SHARED && one.frame < less(this.frame, 1)) {
        pixels = plus(pixels, times(picture.width, picture.height))
      }
    }
    return pixels
  }

  // Forgets each picture of the shared texture.
  private empty(): void {
    this.isStale = false
    for (const one of this.kept) {
      if (one.texture === SHARED) {
        one.picture = null
      }
    }
    this.packX = 0
    this.packY = 0
    this.packDown = 0
  }

  // Takes the textures over from another painter: nothing this one sent is there.
  private claim(): void {
    setWord(UI_GPU_OWNER, this.id)
    this.empty()
    for (const one of this.kept) {
      one.picture = null
    }
    for (let i: i32 = 0; i < toI32(this.owners.length); i++) {
      this.owners[i] = -1
    }
    for (let i: i32 = 0; i < toI32(this.atlases.length); i++) {
      this.atlases[i] = null
    }
  }

  // Sends the rows of a picture that were not sent, as many as there is room for.
  private fetch(one: Kept, picture: Picture): void {
    const { width, height, pixels } = picture
    const from = one.rows
    const wide = times(width, 4)
    if (from >= height || from < 0 || wide < 4) {
      return
    }
    const rows = lesser(less(height, from), less(UI_UPLOAD_BYTES, word(UI_GPU_FILLED)) / wide)
    const start: i32 = rows > 0 ? this.stage(one.texture, one.left, plus(one.top, from), width, rows, 4) : -1
    if (start < 0) {
      this.fits = false
      return
    }
    let to = start
    let at = times(from, width)
    const count = times(rows, width)
    for (let i: i32 = 0; i < count; i++) {
      const colour: u32 = at >= 0 && at < toI32(pixels.length) ? pixels[at] : 0
      setByte(to, toI32(colour & 255))
      setByte(plus(to, 1), toI32((colour >> 8) & 255))
      setByte(plus(to, 2), toI32((colour >> 16) & 255))
      setByte(plus(to, 3), toI32(colour >> 24))
      to = plus(to, 4)
      at = plus(at, 1)
    }
    one.rows = plus(from, rows)
    this.hasSent = true
    if (one.rows < height) {
      this.fits = false
    }
  }
}
