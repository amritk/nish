/**
 * `nish/ui/atlas` — the glyphs of one font at one size, drawn once and kept side by
 * side in one bitmap.
 *
 *     import { parseFont } from "nish/font/ttf"
 *     import { GlyphAtlas } from "nish/ui/atlas"
 *
 *     export const main = (): i32 => {
 *       const read = readBytesSync("Roboto-Regular.ttf")
 *       if (read.isErr()) {
 *         return 1
 *       }
 *       const parsed = parseFont(read.value)
 *       if (parsed.isErr()) {
 *         return 1
 *       }
 *       const font = parsed.value
 *       const atlas = new GlyphAtlas(font, 24)
 *       // The "A" of 24 pixels.
 *       const place = atlas.find(font.glyphOf(65), 0)
 *       if (place < 0) {
 *         return 1
 *       }
 *       console.log(`${atlas.width(place)} by ${atlas.height(place)}`)
 *       // A painter that keeps a copy of the bitmap copies what is new, then says so.
 *       console.log(`${atlas.dirtyRight - atlas.dirtyLeft} columns are new`)
 *       atlas.clean()
 *       return 0
 *     }
 *
 * **How it is filled.** The bitmap has `ATLAS_SIDE` pixels a side, and is filled
 * in shelves: rows of glyphs of about the same height. A glyph is kept once for
 * each quarter of a pixel its origin can be at. When there is no room, the shelf
 * that was used the longest ago is emptied, but never one that the current frame
 * has used, so a painter can collect the glyphs of a frame and draw them all at
 * its end.
 *
 * **Who uses it.** `nish/ui/text` keeps the atlases of a font, and
 * `nish/ui/paint-cpu` draws from them.
 */
import { Coverage, coverGlyph } from "../font/raster"
import { Font, Outline } from "../font/ttf"

/** The pixels on a side of an atlas. */
export const ATLAS_SIDE: i32 = 1024
/** How many places within a pixel the origin of a glyph can be at. */
export const ATLAS_SHIFTS: i32 = 4

// A shelf is as high as a multiple of this, so that glyphs of nearly one height share.
const STEP: i32 = 4
// An empty column and row after each glyph, which keep a painter that samples between
// two pixels out of the next glyph.
const GAP: i32 = 1
// What is left of a side for a glyph.
const LONGEST: i32 = 1023
const NIL: i32 = 0
const NONE: i32 = -1
// More glyphs and frames than there are.
const MANY: i32 = 100000000

// The numbers of a place, one after another in `places`.
const X: i32 = 0
const Y: i32 = 1
const WIDTH: i32 = 2
const HEIGHT: i32 = 3
const LEFT: i32 = 4
const TOP: i32 = 5
// Which entry of `slots` says where it is.
const SLOT: i32 = 6
// The place before it on its shelf, or in the list of free ones, or -1.
const BEFORE: i32 = 7
const SHELF: i32 = 8
const PLACE: i32 = 9

// The numbers of a shelf, one after another in `shelves`.
const SHELF_TOP: i32 = 0
const SHELF_HIGH: i32 = 1
// The first column that is free.
const SHELF_USED: i32 = 2
// The last frame that asked for one of its glyphs.
const SHELF_FRAME: i32 = 3
// The place that was put on it last, or -1.
const SHELF_LAST: i32 = 4
const SHELF_SIZE: i32 = 5

const lesser = (a: i32, b: i32): i32 => (a < b ? a : b)

const larger = (a: i32, b: i32): i32 => (a > b ? a : b)

/** @internal */
export const none = (xs: i32[]): void => {
  while (xs.length > 0) {
    xs.pop()
  }
}

// Where a number of a record is, or -1.
const cell = (record: i32, size: i32, what: i32): i32 =>
  record < 0 || record > MANY || size < 0 || size > 16 || what < 0 || what > 16 ? NONE : record * size + what

const read = (xs: i32[], i: i32): i32 => (i >= 0 && i < toI32(xs.length) ? xs[i] : NIL)

// Two lengths together.
const sum = (a: i32, b: i32): i32 => (a < 0 || a > MANY || b < 0 || b > MANY ? NIL : a + b)

// Where a pixel is in the bitmap, or -1.
const pixel = (x: i32, y: i32): i32 =>
  x < 0 || x >= ATLAS_SIDE || y < 0 || y >= ATLAS_SIDE ? NONE : y * ATLAS_SIDE + x

const write = (xs: i32[], i: i32, v: i32): void => {
  if (i >= 0 && i < toI32(xs.length)) {
    xs[i] = v
  }
}

/**
 * Draws a glyph into a bitmap of its own.
 *
 * @param font - the font.
 * @param glyph - the number of the glyph.
 * @param size - the size, in pixels.
 * @param quarter - how far right of a whole pixel its origin is, in quarters: 0 to 3.
 * @param outline - lent for the outline. Nothing in it is read.
 * @param out - what the bitmap is written to. It is empty for a glyph the font lacks,
 *   or whose outline is damaged.
 * @returns `false` when the glyph is too large for a `Coverage`, and `out` is empty.
 */
export const drawGlyph = (
  font: Font,
  glyph: i32,
  size: f64,
  quarter: i32,
  outline: Outline,
  out: Coverage
): boolean => {
  if (font.outline(glyph, outline).isErr()) {
    outline.clear()
  }
  const upem = font.unitsPerEm
  return coverGlyph(outline, size / toF64(upem), toF64(quarter) / toF64(ATLAS_SHIFTS), out)
}

/** The glyphs of a font at a size. */
export class GlyphAtlas {
  /** The font. */
  readonly font: Font
  /** The bitmap, a row after another: 0 for a pixel no glyph covers to 255 for one covered whole. */
  readonly alpha: u8[]
  /**
   * The bitmap of the last glyph `find` drew, which is where a glyph that has no
   * place is.
   */
  readonly drawn: Coverage = new Coverage()
  private readonly outline: Outline = new Outline()
  // For each glyph and each quarter of a pixel, one more than its place, or 0.
  private readonly slots: i32[] = []
  private readonly places: i32[] = []
  private readonly shelves: i32[] = []
  private pixels: f64 = 0
  // The first of the places that are free, or -1.
  private free: i32 = -1
  // The first row under the shelves.
  private bottom: i32 = 0
  /**
   * The number of the frame that is painted, which only grows. Raise it before the
   * first glyph of a frame. `Face.atlas` does.
   */
  frame: i32 = 0
  /** The first column that changed since `clean`. */
  dirtyLeft: i32 = 0
  /** The first row that changed since `clean`. */
  dirtyTop: i32 = 0
  /** One more than the last column that changed since `clean`, and 0 when none did. */
  dirtyRight: i32 = 0
  /** One more than the last row that changed since `clean`, and 0 when none did. */
  dirtyBottom: i32 = 0

  /**
   * Makes an atlas without a glyph in it.
   *
   * @param font - the font.
   * @param size - the size, in pixels.
   */
  constructor(font: Font, size: f64) {
    this.font = font
    this.pixels = size
    this.alpha = new Array<u8>(1048576)
    const glyphs = font.glyphCount
    const count = cell(glyphs, ATLAS_SHIFTS, 0)
    const slots = this.slots
    for (let i: i32 = 0; i < count; i++) {
      slots.push(0)
    }
    this.blank()
  }

  /**
   * The size of the glyphs.
   *
   * @returns the size, in pixels.
   */
  size(): f64 {
    return this.pixels
  }

  /**
   * How much of the bitmap has glyphs in it.
   *
   * @returns the rows from the top that can have ink. Those under them have none.
   */
  rows(): i32 {
    return this.bottom
  }

  /**
   * Finds a glyph, and draws it when it is not there.
   *
   * @param glyph - the number of the glyph.
   * @param quarter - how far right of a whole pixel its origin is, in quarters: 0 to 3.
   * @returns its place, which is good until the next frame, or -1 when it has none: it
   *   is not in the font, it is larger than the atlas, or there is no room for it. That
   *   is so when this frame uses each shelf that is high enough, and there is no space
   *   for another, even if lower shelves are free. `drawn` then has its bitmap, which is
   *   empty for a glyph the font lacks or that is larger than a `Coverage` can be. A
   *   glyph without ink has a place without a width.
   */
  find(glyph: i32, quarter: i32): i32 {
    const { slots, drawn, outline, places, font } = this
    const slot = quarter < ATLAS_SHIFTS ? cell(glyph, ATLAS_SHIFTS, quarter) : NONE
    if (slot < 0 || slot >= toI32(slots.length)) {
      drawGlyph(font, -1, this.pixels, 0, outline, drawn)
      return -1
    }
    const known = slots[slot]
    if (known > 0) {
      write(
        this.shelves,
        cell(read(places, cell(known - 1, PLACE, SHELF)), SHELF_SIZE, SHELF_FRAME),
        this.frame
      )
      return known - 1
    }
    if (!drawGlyph(font, glyph, this.pixels, quarter, outline, drawn)) {
      return -1
    }
    const { width, height } = drawn
    if (width < 1 || height < 1) {
      write(slots, slot, 1)
      return 0
    }
    const shelf = this.room(width, height)
    if (shelf < 0) {
      return -1
    }
    const left = read(this.shelves, cell(shelf, SHELF_SIZE, SHELF_USED))
    const top = read(this.shelves, cell(shelf, SHELF_SIZE, SHELF_TOP))
    this.copy(left, top)
    write(this.shelves, cell(shelf, SHELF_SIZE, SHELF_USED), sum(left, sum(width, GAP)))
    write(this.shelves, cell(shelf, SHELF_SIZE, SHELF_FRAME), this.frame)
    return this.put(slot, shelf, left, top)
  }

  /**
   * The first column of a glyph in the bitmap.
   *
   * @param place - what `find` answered.
   * @returns the column.
   */
  x(place: i32): i32 {
    return read(this.places, cell(place, PLACE, X))
  }

  /**
   * The first row of a glyph in the bitmap.
   *
   * @param place - what `find` answered.
   * @returns the row.
   */
  y(place: i32): i32 {
    return read(this.places, cell(place, PLACE, Y))
  }

  /**
   * How wide a glyph is.
   *
   * @param place - what `find` answered.
   * @returns the pixels, which are 0 for a glyph without ink.
   */
  width(place: i32): i32 {
    return read(this.places, cell(place, PLACE, WIDTH))
  }

  /**
   * How high a glyph is.
   *
   * @param place - what `find` answered.
   * @returns the pixels, which are 0 for a glyph without ink.
   */
  height(place: i32): i32 {
    return read(this.places, cell(place, PLACE, HEIGHT))
  }

  /**
   * Where the first column of a glyph goes.
   *
   * @param place - what `find` answered.
   * @returns the pixels right of its origin, which can be below 0.
   */
  left(place: i32): i32 {
    return read(this.places, cell(place, PLACE, LEFT))
  }

  /**
   * Where the first row of a glyph goes.
   *
   * @param place - what `find` answered.
   * @returns the pixels under the baseline: below 0 for one that is above it.
   */
  top(place: i32): i32 {
    return read(this.places, cell(place, PLACE, TOP))
  }

  /** Forgets which pixels changed. A painter calls it when its copy has them. */
  clean(): void {
    this.dirtyLeft = 0
    this.dirtyTop = 0
    this.dirtyRight = 0
    this.dirtyBottom = 0
  }

  /**
   * Takes every glyph out, and starts over at another size.
   *
   * @param size - the size, in pixels.
   */
  reset(size: f64): void {
    const { slots, alpha, places, shelves } = this
    this.pixels = size
    slots.fill(0)
    alpha.fill(0)
    none(places)
    none(shelves)
    this.free = -1
    this.bottom = 0
    this.blank()
    this.dirtyLeft = 0
    this.dirtyTop = 0
    this.dirtyRight = ATLAS_SIDE
    this.dirtyBottom = ATLAS_SIDE
  }

  // Place 0, which every glyph without ink has. It is on no shelf, so that nothing takes
  // it from a painter that holds it.
  private blank(): void {
    const places = this.places
    for (let i: i32 = 0; i < PLACE; i++) {
      places.push(0)
    }
    write(places, SHELF, -1)
  }

  // A shelf with room for a glyph, which is emptied or made when there is none, or -1.
  private room(width: i32, height: i32): i32 {
    const { frame } = this
    if (width < 1 || height < 1 || width > LONGEST || height > LONGEST) {
      return -1
    }
    const shelves = this.shelves
    const need = ((height + GAP + STEP - 1) / STEP) * STEP
    const count = toI32(shelves.length) / SHELF_SIZE
    // The lowest shelf that is high enough, unless it is more than half as high again.
    let best: i32 = -1
    let bestHigh = sum(need, need >> 1)
    // The one that was used the longest ago, among those high enough and then all.
    let old: i32 = -1
    let oldFrame = frame
    let isBusy = false
    for (let i: i32 = 0; i < count; i++) {
      const high = read(shelves, cell(i, SHELF_SIZE, SHELF_HIGH))
      const used = read(shelves, cell(i, SHELF_SIZE, SHELF_USED))
      const last = read(shelves, cell(i, SHELF_SIZE, SHELF_FRAME))
      if (high >= need && high <= bestHigh && used < ATLAS_SIDE - width) {
        best = i
        bestHigh = high
      }
      if (high >= need && last < oldFrame) {
        old = i
        oldFrame = last
      }
      isBusy = isBusy || last === frame
    }
    if (best >= 0) {
      return best
    }
    const top = this.bottom
    if (top >= 0 && top <= ATLAS_SIDE - need) {
      return this.shelf(top, need)
    }
    if (old >= 0) {
      this.strip(old)
      return old
    }
    if (isBusy) {
      return -1
    }
    // Every shelf is too low, and none is in use.
    this.reset(this.pixels)
    return this.shelf(0, need)
  }

  private shelf(top: i32, high: i32): i32 {
    const shelves = this.shelves
    const at = toI32(shelves.length) / SHELF_SIZE
    shelves.push(top)
    shelves.push(high)
    shelves.push(0)
    shelves.push(0)
    shelves.push(-1)
    this.bottom = sum(top, high)
    return at
  }

  // Takes the glyphs off a shelf.
  private strip(shelf: i32): void {
    const { shelves, places, slots } = this
    let place = read(shelves, cell(shelf, SHELF_SIZE, SHELF_LAST))
    while (place >= 0) {
      const before = read(places, cell(place, PLACE, BEFORE))
      write(slots, read(places, cell(place, PLACE, SLOT)), 0)
      write(places, cell(place, PLACE, BEFORE), this.free)
      this.free = place
      place = before
    }
    write(shelves, cell(shelf, SHELF_SIZE, SHELF_USED), 0)
    write(shelves, cell(shelf, SHELF_SIZE, SHELF_LAST), -1)
  }

  // Copies `drawn` into the bitmap, with the gap after it: the shelf may have held
  // another glyph there.
  private copy(left: i32, top: i32): void {
    const { alpha, drawn } = this
    const { width, height } = drawn
    if (left < 0 || top < 0 || width < 1 || height < 1) {
      return
    }
    if (width > LONGEST || height > LONGEST) {
      return
    }
    if (left >= ATLAS_SIDE - width || top >= ATLAS_SIDE - height) {
      return
    }
    const rows = height + GAP
    const columns = width + GAP
    for (let y: i32 = 0; y < rows; y++) {
      const row = sum(top, y)
      for (let x: i32 = 0; x < columns; x++) {
        const at = pixel(sum(left, x), row)
        if (at >= 0 && at < toI32(alpha.length)) {
          // `at` is 0 outside of the glyph, which is what the gap has.
          alpha[at] = toU8(drawn.at(x, y))
        }
      }
    }
    const isClean = this.dirtyRight === 0
    this.dirtyLeft = isClean ? left : lesser(this.dirtyLeft, left)
    this.dirtyTop = isClean ? top : lesser(this.dirtyTop, top)
    this.dirtyRight = larger(this.dirtyRight, sum(left, columns))
    this.dirtyBottom = larger(this.dirtyBottom, sum(top, rows))
  }

  // Writes down where `drawn` is, for a slot.
  private put(slot: i32, shelf: i32, x: i32, y: i32): i32 {
    const { places, shelves, slots, drawn } = this
    let place = this.free
    if (place < 0) {
      place = toI32(places.length) / PLACE
      for (let i: i32 = 0; i < PLACE; i++) {
        places.push(0)
      }
    } else {
      this.free = read(places, cell(place, PLACE, BEFORE))
    }
    write(places, cell(place, PLACE, X), x)
    write(places, cell(place, PLACE, Y), y)
    write(places, cell(place, PLACE, WIDTH), drawn.width)
    write(places, cell(place, PLACE, HEIGHT), drawn.height)
    write(places, cell(place, PLACE, LEFT), drawn.left)
    write(places, cell(place, PLACE, TOP), drawn.top)
    write(places, cell(place, PLACE, SLOT), slot)
    write(places, cell(place, PLACE, BEFORE), read(shelves, cell(shelf, SHELF_SIZE, SHELF_LAST)))
    write(places, cell(place, PLACE, SHELF), shelf)
    write(shelves, cell(shelf, SHELF_SIZE, SHELF_LAST), place)
    if (place < MANY) {
      write(slots, slot, place + 1)
    }
    return place
  }
}
