/**
 * `nish/ui/paint` — turns a `nish/ui/node` tree into a `nish/ui/display-list`,
 * and works out which parts of the window a frame changed.
 *
 *     import { Rt } from "nish/signals"
 *     import { makeUi } from "nish/ui/node"
 *     import { Paint } from "nish/ui/paint"
 *     import { CpuPainter } from "nish/ui/paint-cpu"
 *
 *     export const main = (): i32 => {
 *       const ui = makeUi(new Rt())
 *       const dot = ui.row().width(8).height(8).background(0xff0000)
 *       ui.row().width(64).height(32).background(0xffffff).child(dot)
 *       const paint = new Paint(ui)
 *       const painter = new CpuPainter()
 *       if (!painter.resize(64, 32)) {
 *         return 1
 *       }
 *       ui.dirty.frame()
 *       paint.update(64, 32)
 *       painter.repaint(paint)
 *       dot.background(0x0000ff)
 *       ui.dirty.frame()
 *       paint.update(64, 32)
 *       painter.repaint(paint)
 *       return paint.damageRight(0) === 8 && painter.pixel(4, 4) === 0x0000ff ? 0 : 1
 *     }
 *
 * `nish/ui/app` does this for each frame, so a program needs it only to draw a
 * tree without a window or with a painter of its own.
 *
 * **What a node draws**, in this order: its background, its border in the colour
 * of its text, its image, and its text, in the font of the node or else in
 * `nish/raster`'s. `rounded` curves the corners of the first three. Its children are
 * drawn over it, in order, and may be outside its box, unless it has `clip`: then
 * what is in it shows only inside its border. A tree is drawn over the ones whose top
 * was made before its own.
 *
 * **Opacity** makes each thing in the node fainter on its own. Where two of them
 * overlap, the lower one shows through the upper one.
 *
 * **Damage** is the parts of the window whose pixels may differ from the last
 * frame's: at most 8 rectangles that do not overlap, and one around them all where
 * there would be more. A node that comes out as it was adds none, even when it was laid
 * out again, and neither does what a clip cuts off. A painter that kept its last frame
 * draws only the damage.
 *
 * **Each node has a range of the list**, so a frame makes the ops again only for
 * the nodes that `Dirty` was told about. The ranges are not in the order they are
 * drawn: `walk` gives that order.
 */

import { DisplayList, opaque, Shape } from "./display-list"
import { BORDER, PAD, slot } from "./layout"
import { Ui, UiNode } from "./node"

// The most damage rectangles. Past this one large rectangle is less work than many small ones.
const RECTS: i32 = 8

// The numbers of a node in `ranges`.
const WORDS: i32 = 8
const START: i32 = 0
const COUNT: i32 = 1
const ROOM: i32 = 2
const BYTE_START: i32 = 3
const BYTE_COUNT: i32 = 4
const BYTE_ROOM: i32 = 5
// The id of the parent, or one of the two below.
const PARENT: i32 = 6
const TOP: i32 = -1
const UNSEEN: i32 = -2
// 1 for a node whose range ends with the start of a clip.
const CLIP: i32 = 7

// The numbers of a node in `looks`: the sides of what it draws, then its opacity.
const SIDES: i32 = 5
const RIGHT: i32 = 2
const BOTTOM: i32 = 3
const ALPHA: i32 = 4

// `Layout` makes no more nodes than this, so the products fit.
const NODES: i32 = 50000000
// More ops than memory holds, and few enough that two sums fit.
const MANY: i32 = 500000000

// Ranges that nothing uses are left alone until there are this many, and as many as the ones in use.
const WASTE: i32 = 64
const WASTE_BYTES: i32 = 1024

const NO: i32 = 0
const NOTHING: f64 = 0
const CLEAR: f64 = 0
const SOLID: f64 = 1
// `nish/ui/layout` measures a font this many font pixels high, and a glyph 6 wide.
const FONT_HIGH: f64 = 8
const FONT_WIDE: f64 = 6

const cell = (id: i32, each: i32, what: i32): i32 =>
  id >= 0 && id < NODES && each >= 0 && each <= WORDS && what >= 0 && what < WORDS ? id * each + what : -1

const get = (xs: i32[], i: i32): i32 => (i >= 0 && i < toI32(xs.length) ? xs[i] : NO)

const set = (xs: i32[], i: i32, v: i32): void => {
  if (i >= 0 && i < toI32(xs.length)) {
    xs[i] = v
  }
}

const getLength = (xs: f64[], i: i32): f64 => (i >= 0 && i < toI32(xs.length) ? xs[i] : NOTHING)

const setLength = (xs: f64[], i: i32, v: f64): void => {
  if (i >= 0 && i < toI32(xs.length)) {
    xs[i] = v
  }
}

const plus = (a: i32, b: i32): i32 => (a >= 0 && a <= MANY && b >= 0 && b <= MANY ? a + b : MANY)

const less = (a: i32, b: i32): i32 => (b >= 0 && a >= b ? a - b : NO)

const lower = (a: i32, b: i32): i32 => (a < b ? a : b)

const higher = (a: i32, b: i32): i32 => (a > b ? a : b)

const smaller = (a: f64, b: f64): f64 => (a < b ? a : b)

const larger = (a: f64, b: f64): f64 => (a > b ? a : b)

// A whole pixel in the window.
const within = (v: f64, end: i32): i32 => {
  if (!(v > 0)) {
    return NO
  }
  return v < toF64(end) ? toI32(v) : end
}

/** The display list of one tree, and what the last frame changed of it. */
export class Paint {
  /** The tree. */
  readonly ui: Ui
  /** The ops of every node. `walk` says which to draw and in what order. */
  list: DisplayList = new DisplayList()
  /** The colour behind every tree, `0xRRGGBB`. A new one is seen at the next `update`. */
  backdrop: i32 = 0xffffff
  /** The number of damage rectangles. */
  damageCount: i32 = 0
  /** The number of spans the last `walk` found. */
  spanCount: i32 = 0
  private wasted: i32 = 0
  // Where `pack` copies the list to. The two change places.
  private spare: DisplayList = new DisplayList()
  private readonly damage: i32[] = []
  private readonly spans: i32[] = []
  private readonly ranges: i32[] = []
  private readonly looks: f64[] = []
  // `null` ends the opacity of a node whose children are done.
  private readonly stack: (UiNode | null)[] = []
  // The nodes whose clip `walk` is in, from the outermost. Each is in `stack` a second time.
  private readonly clips: UiNode[] = []
  private readonly box: Shape = new Shape()
  private readonly shown: Shape = new Shape()
  // What the list was made for. No tree has a scale of 0, so the first `update` makes the whole list.
  private frames: f64 = 0
  private scale: f64 = 0
  // The sides of what the node being built draws.
  private left: f64 = 0
  private top: f64 = 0
  private right: f64 = 0
  private bottom: f64 = 0
  // What the list was made for, too.
  private width: i32 = 0
  private height: i32 = 0
  private behind: i32 = 0
  private wastedBytes: i32 = 0

  /**
   * Starts with an empty list, which the first `update` fills.
   *
   * @param ui - the tree. Two `Paint`s of one tree do not disturb each other.
   */
  constructor(ui: Ui) {
    this.ui = ui
  }

  /**
   * Takes in what the last `ui.dirty.frame()` changed. Call it after each one: when
   * one was missed, the whole window is damage. A second call after one frame finds
   * no damage.
   *
   * @param width - the window's width in device pixels.
   * @param height - the window's height in device pixels.
   * @param shrink - how large the picture is for each device pixel. Below 1 for a picture smaller than its window, whose own `width` and `height` are then given.
   */
  update(width: i32, height: i32, shrink: f64 = 1): void {
    const { ui } = this
    const scale = ui.scale * shrink
    const { frames, laidOut, painted } = ui.dirty
    const isSame =
      this.width === width && this.height === height && this.scale === scale && this.behind === this.backdrop
    const isNext = frames === this.frames + 1
    const isSeen = frames === this.frames
    this.frames = frames
    this.width = width
    this.height = height
    this.scale = scale
    this.behind = this.backdrop
    this.damageCount = 0
    if (isSame && isSeen) {
      return
    }
    if (!isSame || !isNext) {
      this.whole()
      this.restart()
      return
    }
    for (const n of laidOut) {
      this.renew(n)
    }
    for (const n of painted) {
      this.renew(n)
    }
    const { list } = this
    if (
      (this.wasted > WASTE && this.wasted > less(list.length, this.wasted)) ||
      (this.wastedBytes > WASTE_BYTES && this.wastedBytes > less(list.byteLength, this.wastedBytes))
    ) {
      this.pack()
    }
  }

  /**
   * The left edge of a damage rectangle.
   *
   * @param i - which, from 0.
   * @returns the first pixel across that is in it.
   */
  damageLeft(i: i32): i32 {
    return this.side(i, 0)
  }

  /**
   * The top edge of a damage rectangle.
   *
   * @param i - which, from 0.
   * @returns the first pixel down that is in it.
   */
  damageTop(i: i32): i32 {
    return this.side(i, 1)
  }

  /**
   * The right edge of a damage rectangle.
   *
   * @param i - which, from 0.
   * @returns the first pixel across that is past it.
   */
  damageRight(i: i32): i32 {
    return this.side(i, 2)
  }

  /**
   * The bottom edge of a damage rectangle.
   *
   * @param i - which, from 0.
   * @returns the first pixel down that is past it.
   */
  damageBottom(i: i32): i32 {
    return this.side(i, 3)
  }

  /**
   * Finds the ops that show in one damage rectangle, as spans of `list` to draw in
   * order: `spanCount`, `spanStart` and `spanLength`. The next `walk` replaces them.
   *
   * @param i - which rectangle, from 0. A negative one is the whole window.
   */
  walk(i: i32): void {
    const { stack, looks, clips } = this
    let left = toF64(this.edge(i, 0))
    let top = toF64(this.edge(i, 1))
    let right = toF64(this.edge(i, 2))
    let bottom = toF64(this.edge(i, 3))
    this.spanCount = 0
    for (const root of this.ui.nodes) {
      if (root.parent !== null) {
        continue
      }
      stack.push(root)
      while (stack.length > 0) {
        const n = this.unstack()
        if (n === null) {
          // The first op of the list, which every node shares.
          this.span(NO, 1)
          continue
        }
        const { id, children } = n
        if (clips.length > 0 && n === clips[clips.length - 1]) {
          clips.pop()
          this.span(1, 1)
          left = toF64(this.edge(i, 0))
          top = toF64(this.edge(i, 1))
          right = toF64(this.edge(i, 2))
          bottom = toF64(this.edge(i, 3))
          for (const c of clips) {
            left = larger(left, getLength(looks, cell(c.id, SIDES, 0)))
            top = larger(top, getLength(looks, cell(c.id, SIDES, 1)))
            right = smaller(right, getLength(looks, cell(c.id, SIDES, RIGHT)))
            bottom = smaller(bottom, getLength(looks, cell(c.id, SIDES, BOTTOM)))
          }
          continue
        }
        const alpha = getLength(looks, cell(id, SIDES, ALPHA))
        // A node made since the last frame has no opacity here either.
        if (!(alpha > CLEAR)) {
          continue
        }
        const isNear =
          getLength(looks, cell(id, SIDES, 0)) < right &&
          getLength(looks, cell(id, SIDES, 1)) < bottom &&
          getLength(looks, cell(id, SIDES, RIGHT)) > left &&
          getLength(looks, cell(id, SIDES, BOTTOM)) > top
        const isClip = this.word(id, CLIP) !== 0
        if (isClip && !isNear) {
          // Nothing in it shows either.
          continue
        }
        if (alpha < SOLID) {
          const nothing: UiNode | null = null
          stack.push(nothing)
        }
        if (alpha < SOLID || isNear) {
          this.span(this.word(id, START), this.word(id, COUNT))
        }
        if (isClip) {
          stack.push(n)
          clips.push(n)
          left = larger(left, getLength(looks, cell(id, SIDES, 0)))
          top = larger(top, getLength(looks, cell(id, SIDES, 1)))
          right = smaller(right, getLength(looks, cell(id, SIDES, RIGHT)))
          bottom = smaller(bottom, getLength(looks, cell(id, SIDES, BOTTOM)))
        }
        for (let k = toI32(children.length) - 1; k >= 0; k--) {
          if (k < toI32(children.length)) {
            stack.push(children[k])
          }
        }
      }
    }
  }

  /**
   * Where a span starts.
   *
   * @param k - which, from 0.
   * @returns the first op of it.
   */
  spanStart(k: i32): i32 {
    return k >= 0 && k < this.spanCount && k < MANY ? get(this.spans, k * 2) : NO
  }

  /**
   * How long a span is.
   *
   * @param k - which, from 0.
   * @returns the number of ops in it.
   */
  spanLength(k: i32): i32 {
    return k >= 0 && k < this.spanCount && k < MANY ? get(this.spans, k * 2 + 1) : NO
  }

  // A side of what `walk(i)` walks, which is the whole window for a negative `i`.
  private edge(i: i32, which: i32): i32 {
    if (i >= 0) {
      return this.side(i, which)
    }
    if (which === 2) {
      return this.width
    }
    return which === 3 ? this.height : NO
  }

  private side(i: i32, which: i32): i32 {
    return i >= 0 && i < RECTS && i < this.damageCount && which >= 0 && which < 4
      ? get(this.damage, i * 4 + which)
      : NO
  }

  private word(id: i32, what: i32): i32 {
    return get(this.ranges, cell(id, WORDS, what))
  }

  private setWord(id: i32, what: i32, v: i32): void {
    set(this.ranges, cell(id, WORDS, what), v)
  }

  private unstack(): UiNode | null {
    const { stack } = this
    const at = toI32(stack.length) - 1
    const n: UiNode | null = at >= 0 ? stack[at] : null
    if (stack.length > 0) {
      stack.pop()
    }
    return n
  }

  private span(start: i32, count: i32): void {
    const { spans } = this
    const at = this.spanCount
    if (count <= 0 || at < 0 || at >= MANY) {
      return
    }
    if (at > 0) {
      const last = at * 2 - 1
      const length = get(spans, last)
      if (plus(get(spans, last - 1), length) === start) {
        set(spans, last, plus(length, count))
        return
      }
    }
    if (at * 2 + 1 < toI32(spans.length)) {
      set(spans, at * 2, start)
      set(spans, at * 2 + 1, count)
    } else {
      spans.push(start)
      spans.push(count)
    }
    this.spanCount = at + 1
  }

  /**
   * Makes the whole window the only damage, for a painter that has no picture of the
   * last frame to add to. Call it after `update`.
   */
  whole(): void {
    this.damageCount = 0
    this.hurt(NOTHING, NOTHING, toF64(this.width), toF64(this.height))
  }

  // Adds a rectangle to the damage. It takes in the ones it meets, so that no pixel is drawn twice.
  private hurt(x0: f64, y0: f64, x1: f64, y1: f64): void {
    const { damage } = this
    let left = within(Math.floor(x0), this.width)
    let top = within(Math.floor(y0), this.height)
    let right = within(Math.ceil(x1), this.width)
    let bottom = within(Math.ceil(y1), this.height)
    if (left >= right || top >= bottom) {
      return
    }
    let i: i32 = 0
    while (i >= 0 && i < this.damageCount && i < RECTS) {
      if (
        this.side(i, 0) < right &&
        this.side(i, 1) < bottom &&
        this.side(i, 2) > left &&
        this.side(i, 3) > top
      ) {
        left = lower(left, this.side(i, 0))
        top = lower(top, this.side(i, 1))
        right = higher(right, this.side(i, 2))
        bottom = higher(bottom, this.side(i, 3))
        // The last one takes its place, and the larger rectangle may meet one it did not before.
        const last = less(this.damageCount, 1)
        set(damage, i * 4, this.side(last, 0))
        set(damage, i * 4 + 1, this.side(last, 1))
        set(damage, i * 4 + 2, this.side(last, 2))
        set(damage, i * 4 + 3, this.side(last, 3))
        this.damageCount = last
        i = 0
      } else {
        i++
      }
    }
    let at = this.damageCount
    if (at < 0 || at >= RECTS) {
      for (let k: i32 = 0; k < RECTS; k++) {
        left = lower(left, this.side(k, 0))
        top = lower(top, this.side(k, 1))
        right = higher(right, this.side(k, 2))
        bottom = higher(bottom, this.side(k, 3))
      }
      at = 0
    }
    while (toI32(damage.length) < RECTS * 4) {
      damage.push(NO)
    }
    set(damage, at * 4, left)
    set(damage, at * 4 + 1, top)
    set(damage, at * 4 + 2, right)
    set(damage, at * 4 + 3, bottom)
    this.damageCount = at + 1
  }

  // No more than the clips the node is in let show. Where one of those moved, or began or
  // ceased to clip, `renew` hurts all of it, so it does not matter which of the two was first.
  private hurtNode(n: UiNode): void {
    const { looks } = this
    const { id } = n
    let left = getLength(looks, cell(id, SIDES, 0))
    let top = getLength(looks, cell(id, SIDES, 1))
    let right = getLength(looks, cell(id, SIDES, RIGHT))
    let bottom = getLength(looks, cell(id, SIDES, BOTTOM))
    if (this.ui.hasClip && !this.isHurt(left, top, right, bottom) && this.isAtHome(n)) {
      let p = n.parent
      while (p !== null) {
        if (this.word(p.id, CLIP) !== 0) {
          left = larger(left, getLength(looks, cell(p.id, SIDES, 0)))
          top = larger(top, getLength(looks, cell(p.id, SIDES, 1)))
          right = smaller(right, getLength(looks, cell(p.id, SIDES, RIGHT)))
          bottom = smaller(bottom, getLength(looks, cell(p.id, SIDES, BOTTOM)))
        }
        p = p.parent
      }
    }
    this.hurt(left, top, right, bottom)
  }

  // Whether one damage rectangle has all of it already, as where a view was scrolled.
  private isHurt(left: f64, top: f64, right: f64, bottom: f64): boolean {
    for (let i: i32 = 0; i < this.damageCount && i < RECTS; i++) {
      if (
        toF64(this.side(i, 0)) <= left &&
        toF64(this.side(i, 1)) <= top &&
        toF64(this.side(i, 2)) >= right &&
        toF64(this.side(i, 3)) >= bottom
      ) {
        return true
      }
    }
    return false
  }

  // Whether each node from this one up has the parent it was drawn in.
  private isAtHome(n: UiNode): boolean {
    let at = n
    let p = n.parent
    while (p !== null) {
      if (this.word(at.id, PARENT) !== p.id) {
        return false
      }
      at = p
      p = p.parent
    }
    return this.word(at.id, PARENT) === TOP
  }

  // The opacity, or what the nodes are over, changed: that shows wherever one of them draws.
  private hurtTree(top: UiNode): void {
    const { stack } = this
    this.hurtNode(top)
    stack.push(top)
    while (stack.length > 0) {
      const n = this.unstack()
      if (n !== null) {
        for (const child of n.children) {
          this.hurtNode(child)
          stack.push(child)
        }
      }
    }
  }

  // Empties a list but for its first two ops, the end of an opacity and of a clip, which
  // `walk` uses for every node.
  private begin(list: DisplayList): void {
    list.clear()
    list.popOpacity()
    list.popClip()
    this.wasted = 0
    this.wastedBytes = 0
  }

  // Makes the whole list again, without damage.
  private restart(): void {
    const { list } = this
    this.begin(list)
    for (const n of this.ui.nodes) {
      const { id } = n
      this.reserve(id)
      const { length: start, byteLength: byteStart } = list
      this.build(n)
      this.keep(n, start, byteStart)
    }
  }

  private reserve(id: i32): void {
    const { ranges, looks } = this
    if (id < 0 || id >= NODES) {
      return
    }
    while (toI32(ranges.length) < (id + 1) * WORDS) {
      ranges.push(toI32(ranges.length) % WORDS === PARENT ? UNSEEN : NO)
    }
    while (toI32(looks.length) < (id + 1) * SIDES) {
      looks.push(NOTHING)
    }
  }

  // Records the ops from `start` on as the node's.
  private keep(n: UiNode, start: i32, byteStart: i32): void {
    const { id } = n
    const { list } = this
    const count = less(list.length, start)
    const byteCount = less(list.byteLength, byteStart)
    this.setWord(id, START, start)
    this.setWord(id, COUNT, count)
    this.setWord(id, ROOM, count)
    this.setWord(id, BYTE_START, byteStart)
    this.setWord(id, BYTE_COUNT, byteCount)
    this.setWord(id, BYTE_ROOM, byteCount)
    this.look(n)
  }

  private look(n: UiNode): void {
    const { id, parent } = n
    const { looks } = this
    this.setWord(id, PARENT, parent === null ? TOP : parent.id)
    setLength(looks, cell(id, SIDES, 0), this.left)
    setLength(looks, cell(id, SIDES, 1), this.top)
    setLength(looks, cell(id, SIDES, RIGHT), this.right)
    setLength(looks, cell(id, SIDES, BOTTOM), this.bottom)
    setLength(looks, cell(id, SIDES, ALPHA), n.alpha)
    this.setWord(id, CLIP, n.isClip ? 1 : 0)
  }

  // Makes the ops of one node again.
  private renew(n: UiNode): void {
    const { id, parent } = n
    const { list, looks } = this
    this.reserve(id)
    const { length: start, byteLength: byteStart } = list
    this.build(n)
    const count = less(list.length, start)
    const byteCount = less(list.byteLength, byteStart)
    const oldStart = this.word(id, START)
    const oldByteStart = this.word(id, BYTE_START)
    const above = parent === null ? TOP : parent.id
    const isRecut = (this.word(id, CLIP) !== 0) !== n.isClip
    const from = this.word(id, PARENT)
    const isOver = isRecut || from !== above || getLength(looks, cell(id, SIDES, ALPHA)) !== n.alpha
    if (
      !isOver &&
      count === this.word(id, COUNT) &&
      byteCount === this.word(id, BYTE_COUNT) &&
      list.same(start, oldStart, count)
    ) {
      list.cut(start, byteStart)
      return
    }
    if ((isRecut && n.isClip) || (from !== above && from !== UNSEEN)) {
      // What is cut off from now on showed until now. The nodes in one that has another
      // parent are still seen to be away from home, and so nothing here cuts them.
      this.hurtTree(n)
    } else {
      this.hurtNode(n)
    }
    if (count <= this.word(id, ROOM) && byteCount <= this.word(id, BYTE_ROOM)) {
      list.move(list, start, oldStart, count, byteStart, oldByteStart, byteCount)
      list.cut(start, byteStart)
      this.setWord(id, COUNT, count)
      this.setWord(id, BYTE_COUNT, byteCount)
      this.look(n)
    } else {
      this.wasted = plus(this.wasted, this.word(id, ROOM))
      this.wastedBytes = plus(this.wastedBytes, this.word(id, BYTE_ROOM))
      this.keep(n, start, byteStart)
    }
    if (isOver) {
      this.hurtTree(n)
    } else {
      this.hurtNode(n)
    }
  }

  // Copies the ranges that are in use, and not the nodes: one that a measure function has
  // changed since would come out as it will look, and then the next frame would find no damage.
  private pack(): void {
    const { list: from, spare: to } = this
    this.begin(to)
    for (const n of this.ui.nodes) {
      const { id } = n
      const { length: start, byteLength: byteStart } = to
      const count = this.word(id, COUNT)
      const byteCount = this.word(id, BYTE_COUNT)
      to.append(from, this.word(id, START), count, this.word(id, BYTE_START), byteCount)
      this.setWord(id, START, start)
      this.setWord(id, ROOM, count)
      this.setWord(id, BYTE_START, byteStart)
      this.setWord(id, BYTE_ROOM, byteCount)
    }
    this.list = to
    this.spare = from
  }

  // Adds the ops of a node at the end of the list, and works out the sides of what they
  // draw. The last op of a node that clips is the start of the clip its children are in.
  private build(n: UiNode): void {
    this.draw(n)
    if (n.isClip) {
      const { scale, box } = this
      const x = Math.round(n.x() * scale)
      const y = Math.round(n.y() * scale)
      const w = Math.round((n.x() + n.w()) * scale) - x
      const h = Math.round((n.y() + n.h()) * scale) - y
      const left = n.edge(0) * scale
      const top = n.edge(1) * scale
      const right = n.edge(2) * scale
      const bottom = n.edge(3) * scale
      // `draw` left the round corners in the box, and a view cuts to its sides alone.
      this.list.pushClip(
        box
          .place(x + left, y + top, larger(w - left - right, NOTHING), larger(h - top - bottom, NOTHING))
          .round(NOTHING)
      )
      // `walk` looks inside where the sides meet the damage.
      this.reach(x, y, w, h)
    }
  }

  private draw(n: UiNode): void {
    const { list, scale, box, ui } = this
    const { id } = n
    const { layout } = ui
    // The layout put each edge on a device pixel, which is off a pixel of a picture that was shrunk.
    // At full size, dividing by the scale may have moved it off by a rounding.
    const x = Math.round(n.x() * scale)
    const y = Math.round(n.y() * scale)
    // From the far edges, so that two nodes that touch still do in a picture that was shrunk.
    const w = Math.round((n.x() + n.w()) * scale) - x
    const h = Math.round((n.y() + n.h()) * scale) - y
    this.left = 0
    this.top = 0
    this.right = 0
    this.bottom = 0
    if (n.alpha < 1) {
      list.pushOpacity(n.alpha)
    }
    box.place(x, y, w, h).round(toF64(n.cornerPx) * scale)
    if (n.fill >= 0) {
      list.fill(box, opaque(n.fill))
      this.reach(x, y, w, h)
    }
    const left = larger(layout.length(id, slot(BORDER, 0)), NOTHING) * scale
    const top = larger(layout.length(id, slot(BORDER, 1)), NOTHING) * scale
    const right = larger(layout.length(id, slot(BORDER, 2)), NOTHING) * scale
    const bottom = larger(layout.length(id, slot(BORDER, 3)), NOTHING) * scale
    if (left > 0 || top > 0 || right > 0 || bottom > 0) {
      list.border(box, left, top, right, bottom, opaque(n.ink))
      this.reach(x, y, w, h)
    }
    const { picture } = n
    if (picture !== null) {
      // The clip rounds each edge as the background does, so a scale leaves no gap.
      const inX = Math.round((n.x() + n.inset(0)) * scale)
      const inY = Math.round((n.y() + n.inset(1)) * scale)
      const inR = Math.round((n.x() + n.w() - n.inset(2)) * scale)
      const inB = Math.round((n.y() + n.h() - n.inset(3)) * scale)
      const shown = n.imageBox(this.shown)
      const imageX = Math.round(shown.x * scale)
      const imageY = Math.round(shown.y * scale)
      shown.place(
        imageX,
        imageY,
        Math.round((shown.x + shown.w) * scale) - imageX,
        Math.round((shown.y + shown.h) * scale) - imageY
      )
      // As far from the border's outer curve as its sides are.
      const inner = larger(toF64(n.cornerPx) * scale - larger(left, top), NOTHING)
      list.pushClip(box.place(inX, inY, inR - inX, inB - inY).round(inner))
      list.image(shown, picture)
      list.popClip()
      this.reach(inX, inY, inR - inX, inB - inY)
    }
    const glyphs = n.glyphs()
    if (glyphs > 0 && n.fontPx > 0) {
      const textX = x + left + larger(layout.length(id, slot(PAD, 0)), NOTHING) * scale
      const textY = y + top + larger(layout.length(id, slot(PAD, 1)), NOTHING) * scale
      // As wide as it was measured for, so that it breaks where it did.
      const lines = n.lines(layout.inside(id))
      if (lines !== null) {
        list.typeset(textX, textY, scale, opaque(n.ink), lines)
        // `typeset` lets no more of a glyph show outside its line.
        const past = lines.overhang() * scale
        const { width, height } = lines
        this.reach(textX - past, textY - past, width * scale + past * 2, height * scale + past * 2)
        return
      }
      const size = (toF64(n.fontPx) / FONT_HIGH) * scale
      list.run(textX, textY, size, opaque(n.ink))
      for (let i: i32 = 0; i < glyphs; i++) {
        list.glyph(n.glyph(i))
      }
      this.reach(textX, textY, toF64(glyphs) * FONT_WIDE * size, FONT_HIGH * size)
    }
  }

  private reach(x: f64, y: f64, w: f64, h: f64): void {
    if (!(w > 0) || !(h > 0)) {
      return
    }
    if (this.right <= this.left) {
      this.left = x
      this.top = y
      this.right = x + w
      this.bottom = y + h
      return
    }
    this.left = smaller(this.left, x)
    this.top = smaller(this.top, y)
    this.right = larger(this.right, x + w)
    this.bottom = larger(this.bottom, y + h)
  }
}
