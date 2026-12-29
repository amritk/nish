/**
 * `nish/ui/layout` — where each `nish/ui/node` box goes. It lays the tree out by
 * the rules of CSS flexbox and keeps the answers, so that a frame does again only
 * what a change can have moved.
 *
 *     import { Rt } from "nish/signals"
 *     import { makeUi } from "nish/ui/node"
 *
 *     export const main = (): i32 => {
 *       const ui = makeUi(new Rt())
 *       const side = ui.column().width(200)
 *       const body = ui.column().grow(1)
 *       ui.row().child(side).child(body)
 *       ui.viewport(800, 600, 1)
 *       ui.dirty.frame()
 *       console.log(body.x())   // 200
 *       console.log(body.w())   // 600
 *       return 0
 *     }
 *
 * A box is sized with its padding and its border, as CSS's `border-box` is. The
 * node's setters write what a box asks for, and `Dirty.frame` runs the layout.
 *
 * **The order** is the one CSS has. Widths are decided from the top down, from how
 * wide the content could be and how narrow it can be. Heights are decided from the
 * bottom up, from the widths. So a percentage of a width always means something, and
 * a percentage of a height is `auto` unless the parent's height is decided without
 * looking at its content.
 *
 * **What it asks of a leaf** goes through `Layout.measure`, which answers for the
 * nodes that hold text or an image.
 *
 * **A tree of any depth** is safe: nothing here calls itself, so a deep tree costs
 * memory and never the stack.
 */

import { wrappingAdd } from "nish:unsafe"
import { empty, Mark, takeLast } from "./dirty"
import { UiNode } from "./node"

/** Packs the children at the start. */
export const PACK_START: i32 = 0
/** Packs the children at the end. */
export const PACK_END: i32 = 1
/** Packs the children in the middle. */
export const PACK_CENTER: i32 = 2
/** Puts the spare room between the children. */
export const PACK_BETWEEN: i32 = 3
/** Puts the spare room around each child, so that the ends have half as much. */
export const PACK_AROUND: i32 = 4
/** Puts the same room between the children and at the ends. */
export const PACK_EVENLY: i32 = 5
/** Shares the spare room out among the lines. It is for the lines of a wrapped box only. */
export const PACK_STRETCH: i32 = 6

/** Makes a child as large as its line. */
export const ALIGN_STRETCH: i32 = 0
/** Puts a child at the start of its line. */
export const ALIGN_START: i32 = 1
/** Puts a child at the end of its line. */
export const ALIGN_END: i32 = 2
/** Puts a child in the middle of its line. */
export const ALIGN_CENTER: i32 = 3
/** Lines the first line of text of the children up. */
export const ALIGN_BASELINE: i32 = 4
/** Follows what the parent says for all its children. It is for one child only. */
export const ALIGN_AUTO: i32 = 5

/** Side by side. */
export const FLOW_ROW: i32 = 0
/** One below the other. */
export const FLOW_COL: i32 = 1
/** Side by side, from the right. */
export const FLOW_ROW_REVERSE: i32 = 2
/** One above the other, from the bottom. */
export const FLOW_COL_REVERSE: i32 = 3

/** One line, however long. */
export const WRAP_NONE: i32 = 0
/** As many lines as it takes. */
export const WRAP_LINES: i32 = 1
/** As many lines as it takes, from the bottom or the right. */
export const WRAP_REVERSE: i32 = 2

/** The room a measure function is given when nothing limits the width. */
export const ROOM_FREE: f64 = 1e300

/** A length that is not set. @internal */
export const AUTO: f64 = -1e300
// What a question answers while the child it is about is still being measured.
const MISS: f64 = -2e300
// The two as lengths. A bare literal in a choice of two is an i32.
const NIL: f64 = 0
const ONE: f64 = 1
// More than rounding can add to a line, and less than anyone sees.
const SLACK: f64 = 0.0001

// The lengths of a node, `STYLES` for each. A pair or a set of four starts with the
// horizontal one, so a line of code can take the axis as a number: 0 or 1.
/** @internal */
export const SIZE: i32 = 0
/** @internal */
export const MIN: i32 = 2
/** @internal */
export const MAX: i32 = 4
/** @internal */
export const BASIS: i32 = 6
/** Added to one of the above for the same length as a percentage. @internal */
export const PCT: i32 = 7
/** @internal */
export const GROW: i32 = 14
/** @internal */
export const SHRINK: i32 = 15
/** @internal */
export const RATIO: i32 = 16
/** @internal */
export const GAP: i32 = 17
/** Left, top, right, bottom, as are the three below. @internal */
export const PAD: i32 = 19
/** @internal */
export const BORDER: i32 = 23
/** @internal */
export const MARGIN: i32 = 27
/** @internal */
export const INSET: i32 = 31
const STYLES: i32 = 35

// The choices of a node, `WORDS` for each.
/** @internal */
export const FLOW: i32 = 0
/** @internal */
export const WRAP: i32 = 1
/** @internal */
export const JUSTIFY: i32 = 2
/** @internal */
export const ITEMS: i32 = 3
/** @internal */
export const SELF: i32 = 4
/** @internal */
export const CONTENT: i32 = 5
/** @internal */
export const ABSOLUTE: i32 = 6
// 1 when the parent's layout looked inside this box although its size is set.
const SEEN: i32 = 7
// Scratch: where the line that starts here ends, and whether the item is frozen.
const LINE_END: i32 = 8
const FROZEN: i32 = 9
// The frame that last laid the node out.
const STAMP: i32 = 10
const LISTED: i32 = 11
const WORDS: i32 = 12

// What is remembered about a node, `MEMOS` for each: the narrowest and the widest
// it can be, each after the height it was asked for, then the slots for its height.
const NARROW: i32 = 0
const WIDE: i32 = 2
const TALL: i32 = 4
// A height slot: the width, the height when it is given, what a percentage of the
// height is of, the answer, and the baseline or `MISS`.
const SLOT: i32 = 5
const SLOTS: i32 = 3
const MEMOS: i32 = 19

// Scratch for a node as an item of its parent's layout, then what came of it.
const BASE: i32 = 0
const TARGET: i32 = 1
const LEAST: i32 = 2
const MOST: i32 = 3
const CROSS: i32 = 4
const AT_MAIN: i32 = 5
const AT_CROSS: i32 = 6
const ASCENT: i32 = 7
const LINE_CROSS: i32 = 8
// The box in its parent, before it is snapped.
const REL: i32 = 9
const BOX: i32 = 11
// What it was laid out for last: 1 when a percentage of its height means something.
const FIRM: i32 = 13
const DONE: i32 = 14
// The corner in the window, before it is snapped, then the snapped box.
const ORIGIN: i32 = 15
const SNAP: i32 = 17
const RESULTS: i32 = 21

/** What a measure function answers in. */
export class Measured {
  /** The width of the content. */
  w: f64 = 0
  /** The height of the content at that width. */
  h: f64 = 0
  /** From the top of the content to the line its first text stands on. */
  baseline: f64 = 0
}

/**
 * What `Layout.measure` holds. It gets a node without children, the width there
 * is for its content, and where to put the answer. The width is 0 to ask how
 * narrow the content can be, and `ROOM_FREE` to ask how wide it would like to be.
 * It must answer the same for the same node and width until the node is marked.
 * A negative answer or NaN counts as 0, and none counts as more than 1e12.
 */
export type Measure = (n: UiNode, room: f64, out: Measured) => void

// The cell of `std/raster`'s font is 6 wide and 8 high, with 7 above the baseline.
// A text in it stays on one line, however little room there is.
const measureKind = (n: UiNode, room: f64, out: Measured): void => {
  const cell = toF64(n.fontPx) / 8
  const count = n.glyphs()
  if (n.isImage) {
    out.w = toF64(n.naturalW)
    out.h = toF64(n.naturalH)
    out.baseline = out.h
  } else if (count > 0) {
    const lines = n.lines(room)
    if (lines !== null) {
      out.w = lines.width
      out.h = lines.height
      out.baseline = lines.baseline
      return
    }
    out.w = toF64(count) * 6 * cell
    out.h = 8 * cell
    out.baseline = 7 * cell
  } else {
    out.w = 0
    out.h = 0
    out.baseline = 0
  }
}

// Past this many nodes the numbers below would not fit, and memory ran out long before.
const NODES: i32 = 50000000

// Where a node keeps one of its values, or -1 for a node that is not there.
const cell = (id: i32, each: i32, what: i32): i32 => {
  if (id < 0 || id >= NODES || each < 0 || each > STYLES || what < 0 || what >= STYLES) {
    return -1
  }
  return id * each + what
}

// More than any `cell`, with room for what is added to one.
const CELLS: i32 = 2000000000

// The slot of a side or an axis, counted from that of the first.
/** @internal */
export const slot = (first: i32, by: i32): i32 =>
  first >= 0 && first <= STYLES && by >= 0 && by <= STYLES ? first + by : -1

const next = (i: i32): i32 => (i < CELLS ? i + 1 : i)

const read = (xs: f64[], i: i32): f64 => (i >= 0 && i < toI32(xs.length) ? xs[i] : 0)

const write = (xs: f64[], i: i32, v: f64): void => {
  if (i >= 0 && i < toI32(xs.length)) {
    xs[i] = v
  }
}

const larger = (a: f64, b: f64): f64 => (a > b ? a : b)

// The longest a box can be. A percentage or a ratio of a length is the length of the
// next box down, so without an end a deep tree would reach Infinity, and then NaN.
const LONGEST: f64 = 1e12

// What a measure function answered, as a length. NaN is not above 0.
const measured = (v: f64): f64 => (v > 0 ? Math.min(v, LONGEST) : 0)

enum Task {
  // How wide a box is when it may be as wide, or must be as narrow, as it can.
  Width,
  // How high a box is at a width.
  Height,
  // Where the children of a box go.
  Place,
}

// One box whose layout is under way. A box waits while a child is measured, and
// goes on from `step` and `i`.
class Frame {
  n: UiNode
  // The question: `h` is `AUTO` when it is what is asked, and `of` is what a
  // percentage of the box's own height is of. When a width is asked, `w` is the least
  // the content can answer.
  room: f64 = 0
  w: f64 = 0
  h: f64 = 0
  of: f64 = 0
  // A total so far, and how many items it has.
  sum: f64 = 0
  // The content box along the line and across it. `AUTO` when not known yet.
  main: f64 = 0
  cross: f64 = 0
  // What a percentage of the height is of, for a child.
  high: f64 = 0
  task: Task = Task.Width
  step: i32 = 0
  i: i32 = 0
  count: i32 = 0
  baseline: boolean = false

  constructor(n: UiNode) {
    this.n = n
  }
}

/** The layout of one `Ui`. A node's setters fill it and `Dirty.frame` runs it. */
export class Layout {
  /** Measures the nodes without children. It starts as one that knows text and images. */
  measure: Measure
  private readonly styles: f64[] = []
  private readonly words: i32[] = []
  private readonly memos: f64[] = []
  private readonly results: f64[] = []
  private readonly frames: Frame[] = []
  private readonly queue: UiNode[] = []
  private readonly walk: UiNode[] = []
  private readonly out: Measured = new Measured()
  // The parent of a box that is laid out by itself. Made at the first of those.
  private aside: Frame | null = null
  private winW: f64 = -1e300
  private winH: f64 = -1e300
  private scale: f64 = 1
  // What the question last answered said of the baseline.
  private ascent: f64 = 0
  // What `findShared` answers: how far a line reaches from its shared baseline.
  private above: f64 = 0
  private below: f64 = 0
  // What `spread` answers: the room before the first, and more of it between two.
  private lead: f64 = 0
  private apart: f64 = 0
  // The nodes that were laid out as the top of a tree. One that got a parent since
  // then is dropped at the next `resize`.
  private readonly tops: UiNode[] = []
  private depth: i32 = 0
  private nodes: i32 = 0
  private stamp: i32 = 1
  // Whether the next frame, and then this one, rounds each box again.
  private isRescaled: boolean = false
  private isForced: boolean = false

  /** @internal */
  constructor() {
    this.measure = measureKind
  }

  /**
   * Makes room for one more node.
   *
   * @returns its number.
   * @internal
   */
  add(flow: i32): i32 {
    const id = this.nodes
    if (id < 0 || id >= NODES) {
      return -1
    }
    const unchosen: i32 = 0
    for (let i: i32 = 0; i < STYLES; i++) {
      const isSet = i >= GROW && i < INSET
      this.styles.push(isSet ? NIL : AUTO)
    }
    for (let i: i32 = 0; i < WORDS; i++) {
      this.words.push(unchosen)
    }
    for (let i: i32 = 0; i < MEMOS; i++) {
      this.memos.push(MISS)
    }
    for (let i: i32 = 0; i < RESULTS; i++) {
      this.results.push(NIL)
    }
    this.nodes = id + 1
    write(this.styles, cell(id, STYLES, SHRINK), 1)
    this.choose(id, FLOW, flow)
    this.choose(id, SELF, ALIGN_AUTO)
    this.choose(id, CONTENT, PACK_STRETCH)
    return id
  }

  /** @internal */
  length(id: i32, what: i32): f64 {
    return read(this.styles, cell(id, STYLES, what))
  }

  /**
   * Sets a length, and answers whether it was another one.
   *
   * @internal
   */
  put(id: i32, what: i32, v: f64): boolean {
    const at = cell(id, STYLES, what)
    if (read(this.styles, at) === v) {
      return false
    }
    write(this.styles, at, v)
    return true
  }

  /** @internal */
  choice(id: i32, what: i32): i32 {
    const words = this.words
    const at = cell(id, WORDS, what)
    return at >= 0 && at < toI32(words.length) ? words[at] : 0
  }

  /**
   * Makes a choice, and answers whether it was another one.
   *
   * @internal
   */
  choose(id: i32, what: i32, v: i32): boolean {
    const words = this.words
    const at = cell(id, WORDS, what)
    if (at < 0 || at >= toI32(words.length) || words[at] === v) {
      return false
    }
    words[at] = v
    return true
  }

  /**
   * Whether the parent's layout looked at what is inside a box although its size is
   * set: at how narrow it can be, or at its baseline.
   *
   * @internal
   */
  isSeen(id: i32): boolean {
    return this.choice(id, SEEN) !== 0
  }

  /**
   * Whether a box keeps its size and its place whatever is inside it.
   *
   * @internal
   */
  isFixed(id: i32): boolean {
    return (
      this.length(id, SIZE) >= this.edges(id, 0) &&
      this.length(id, SIZE + 1) >= this.edges(id, 1) &&
      this.length(id, GROW) === 0 &&
      this.length(id, BASIS) === AUTO &&
      this.length(id, BASIS + PCT) === AUTO &&
      !this.isSeen(id)
    )
  }

  /**
   * Whether a box is out of the flow with an inset on each axis. Its parent then takes
   * nothing from it, neither its size nor its place, so it can be laid out by itself.
   *
   * @internal
   */
  isApart(id: i32): boolean {
    return (
      this.choice(id, ABSOLUTE) !== 0 &&
      (this.length(id, INSET) !== AUTO || this.length(id, INSET + 2) !== AUTO) &&
      (this.length(id, INSET + 1) !== AUTO || this.length(id, INSET + 3) !== AUTO)
    )
  }

  /**
   * Sets the window. A side below 0 is no limit.
   *
   * @param w - the width.
   * @param h - the height.
   * @param scale - the device pixels for each pixel.
   * @param stale - takes the top of each tree when that is another window.
   * @internal
   */
  resize(w: i32, h: i32, scale: f64, stale: UiNode[]): void {
    const winW = w < 0 ? AUTO : toF64(w)
    const winH = h < 0 ? AUTO : toF64(h)
    const to = scale > 0 && scale <= 1000 ? scale : ONE
    if (winW === this.winW && winH === this.winH && to === this.scale) {
      return
    }
    this.isRescaled = this.isRescaled || to !== this.scale
    this.winW = winW
    this.winH = winH
    this.scale = to
    const tops = this.tops
    for (let n = takeLast(tops); n !== null; n = takeLast(tops)) {
      this.choose(n.id, LISTED, 0)
      if (n.parent === null) {
        stale.push(n)
      }
    }
  }

  /** The snapped box: `i` is 0 to 3 for x, y, w and h. @internal */
  box(id: i32, i: i32): f64 {
    return this.got(id, slot(SNAP, i))
  }

  /**
   * Forgets what is remembered about a node, because it or something in it changed.
   *
   * @internal
   */
  forget(n: UiNode): void {
    write(this.memos, cell(n.id, MEMOS, NARROW), MISS)
    write(this.memos, cell(n.id, MEMOS, WIDE), MISS)
    for (let i: i32 = 0; i < SLOTS; i++) {
      write(this.memos, cell(n.id, MEMOS, TALL + i * SLOT), MISS)
    }
    this.keep(n.id, DONE, 0)
    // The next layout of this node says again which children it looks into.
    for (const c of n.children) {
      this.choose(c.id, SEEN, 0)
    }
  }

  /** Whether this frame laid a node out. @internal */
  isLaidOut(id: i32): boolean {
    return this.choice(id, STAMP) === this.stamp
  }

  /** Whether a node is where it belongs. @internal */
  isDone(id: i32): boolean {
    return this.got(id, DONE) !== 0
  }

  /**
   * Starts a frame.
   *
   * @internal
   */
  begin(): void {
    this.stamp = wrappingAdd(this.stamp, 1)
    this.isForced = this.isRescaled
    this.isRescaled = false
  }

  /**
   * Lays out a node its parent does not have to be laid out for: the top of a tree, a
   * fixed box, or one that is apart. Then goes on to each node below that a new size
   * reaches.
   *
   * @param root - the node.
   * @param laidOut - takes the nodes that were laid out, a level at a time.
   * @param moved - takes the ones that only moved.
   * @internal
   */
  run(root: UiNode, laidOut: UiNode[], moved: UiNode[]): void {
    if (root.parent === null) {
      if (this.choose(root.id, LISTED, 1)) {
        this.tops.push(root)
      }
      this.sizeTop(root)
    }
    const queue = this.queue
    const above = root.parent
    if (above !== null && this.isApart(root.id)) {
      this.sizeApart(root, above)
    } else {
      queue.push(root)
    }
    // The queue grows while it is walked.
    for (const n of queue) {
      this.keep(n.id, DONE, 1)
      n.mark = Mark.None
      if (this.choose(n.id, STAMP, this.stamp)) {
        laidOut.push(n)
      }
      const f = this.enter(n, Task.Place)
      f.w = this.got(n.id, BOX)
      f.h = this.got(n.id, BOX + 1)
      f.of = this.got(n.id, FIRM) !== 0 ? f.h : AUTO
      this.drain()
    }
    empty(queue)
    this.snapAll(root, moved)
  }

  /**
   * Moves a node to where its shift puts it now, with all that is in it.
   *
   * @param n - the node, which was laid out before.
   * @param moved - takes the ones that this frame did not lay out.
   * @internal
   */
  shift(n: UiNode, moved: UiNode[]): void {
    this.snapAll(n, moved)
  }

  // --- small readers ---

  // The width there is for the content of a node, before it is rounded: what the text
  // in it was measured for.
  /** @internal */
  inside(id: i32): f64 {
    return larger(this.got(id, BOX) - this.edges(id, 0), 0)
  }

  /** The height of a box, before it is rounded to the pixels of the screen. @internal */
  tall(id: i32): f64 {
    return this.got(id, BOX + 1)
  }

  private got(id: i32, what: i32): f64 {
    return read(this.results, cell(id, RESULTS, what))
  }

  private keep(id: i32, what: i32, v: f64): void {
    write(this.results, cell(id, RESULTS, what), v)
  }

  // A length in pixels, or `AUTO` when it is not set or is a percentage of nothing.
  private pixels(id: i32, what: i32, of: f64): f64 {
    const px = this.length(id, what)
    if (px !== AUTO) {
      return px
    }
    const share = this.length(id, slot(what, PCT))
    return share !== AUTO && of !== AUTO ? Math.min((of * share) / 100, LONGEST) : AUTO
  }

  // The padding and the border before what is inside: the left ones, or the top ones.
  private before(id: i32, axis: i32): f64 {
    return this.length(id, slot(PAD, axis)) + this.length(id, slot(BORDER, axis))
  }

  // The padding and the border of both sides.
  private edges(id: i32, axis: i32): f64 {
    return (
      this.length(id, slot(PAD, axis)) +
      this.length(id, slot(PAD + 2, axis)) +
      this.length(id, slot(BORDER, axis)) +
      this.length(id, slot(BORDER + 2, axis))
    )
  }

  // One margin, where `auto` counts for nothing.
  private margin(id: i32, side: i32): f64 {
    const v = this.length(id, slot(MARGIN, side))
    return v === AUTO ? NIL : v
  }

  // One distance from the parent, where `auto` counts for nothing.
  private inset(id: i32, side: i32): f64 {
    const v = this.length(id, slot(INSET, side))
    return v === AUTO ? NIL : v
  }

  private margins(id: i32, axis: i32): f64 {
    return this.margin(id, axis) + this.margin(id, slot(axis, 2))
  }

  private autoMargins(id: i32, axis: i32): i32 {
    const near: i32 = this.length(id, slot(MARGIN, axis)) === AUTO ? 1 : 0
    const far: i32 = this.length(id, slot(MARGIN + 2, axis)) === AUTO ? 1 : 0
    return near + far
  }

  private clamp(id: i32, axis: i32, v: f64, of: f64): f64 {
    const most = this.pixels(id, slot(MAX, axis), of)
    const upTo = most !== AUTO && v > most ? most : v
    const size = larger(larger(upTo, this.pixels(id, slot(MIN, axis), of)), this.edges(id, axis))
    return Math.min(size, LONGEST)
  }

  private isRow(id: i32): boolean {
    const flow = this.choice(id, FLOW)
    return flow === FLOW_ROW || flow === FLOW_ROW_REVERSE
  }

  private isBack(id: i32): boolean {
    const flow = this.choice(id, FLOW)
    return flow === FLOW_ROW_REVERSE || flow === FLOW_COL_REVERSE
  }

  private isOneLine(id: i32): boolean {
    return this.choice(id, WRAP) === WRAP_NONE
  }

  private inFlow(id: i32): boolean {
    return this.choice(id, ABSOLUTE) === 0
  }

  private alignOf(n: UiNode, c: UiNode): i32 {
    const own = this.choice(c.id, SELF)
    return own === ALIGN_AUTO ? this.choice(n.id, ITEMS) : own
  }

  // A percentage of a size that is not known gives no size, and does not stretch.
  private stretches(f: Frame, c: UiNode, axis: i32): boolean {
    return (
      this.alignOf(f.n, c) === ALIGN_STRETCH &&
      this.autoMargins(c.id, axis) === 0 &&
      this.length(c.id, SIZE + axis) === AUTO &&
      this.length(c.id, slot(SIZE + axis, PCT)) === AUTO
    )
  }

  // --- the questions, each answered from what is remembered or by a new frame ---

  private enter(n: UiNode, task: Task): Frame {
    const { frames, depth: at } = this
    this.depth = next(at)
    if (at >= toI32(frames.length)) {
      frames.push(new Frame(n))
    }
    const f = at >= 0 && at < toI32(frames.length) ? frames[at] : new Frame(n)
    f.n = n
    f.task = task
    f.room = 0
    f.w = 0
    f.h = AUTO
    f.of = AUTO
    f.baseline = false
    f.step = 0
    f.i = 0
    f.sum = 0
    f.count = 0
    return f
  }

  private leave(): void {
    const depth = this.depth
    this.depth = depth > 0 ? depth - 1 : 0
  }

  // How wide a box is with all the room it wants, or with none, whatever its own
  // width, minimum and maximum say. `h` is its height when that is known.
  private widthIn(n: UiNode, room: f64, h: f64): f64 {
    const what = room === 0 ? NARROW : WIDE
    if (read(this.memos, cell(n.id, MEMOS, what)) === h) {
      return read(this.memos, cell(n.id, MEMOS, what + 1))
    }
    const f = this.enter(n, Task.Width)
    f.w = 0
    f.room = room
    f.h = h
    return MISS
  }

  // As wide as the content likes, but no wider than the room, unless it must be.
  private fit(n: UiNode, room: f64, h: f64): f64 {
    const wide = this.widthIn(n, ROOM_FREE, h)
    if (wide === MISS || wide <= room) {
      return wide === MISS || h !== AUTO ? wide : this.byRatio(n.id, 0, wide)
    }
    const narrow = this.widthIn(n, 0, h)
    if (narrow === MISS) {
      return MISS
    }
    const w = larger(narrow, room)
    return h !== AUTO ? w : this.byRatio(n.id, 0, w)
  }

  // What the content makes of a box that keeps its proportions is held to the limits
  // of its other axis as well.
  private byRatio(id: i32, axis: i32, v: f64): f64 {
    const ratio = this.length(id, RATIO)
    if (ratio <= 0 || v === MISS) {
      return v
    }
    const over: i32 = axis === 0 ? 1 : 0
    const each = axis === 0 ? ratio : 1 / ratio
    const least = this.pixels(id, MIN + over, AUTO)
    const most = this.pixels(id, MAX + over, AUTO)
    const upTo = most !== AUTO && v > most * each ? most * each : v
    return least !== AUTO ? larger(upTo, least * each) : upTo
  }

  // The height of a box that sets none: that of its content, which its ratio can
  // only add to. The caller asks again when it is `MISS`.
  private contentHeight(n: UiNode, w: f64): f64 {
    const h = this.heightAt(n, w, AUTO, AUTO, false)
    const ratio = this.length(n.id, RATIO)
    return h !== MISS && ratio > 0 ? larger(this.byRatio(n.id, 1, h), w / ratio) : h
  }

  // How high the content makes a box that is `w` wide. With `baseline`, `ascent`
  // holds that of the box at height `h` afterwards.
  private heightAt(n: UiNode, w: f64, h: f64, of: f64, baseline: boolean): f64 {
    const memos = this.memos
    if (baseline) {
      this.choose(n.id, SEEN, 1)
    }
    for (let i: i32 = 0; i < SLOTS; i++) {
      const at = cell(n.id, MEMOS, TALL + i * SLOT)
      if (at < 0 || at >= CELLS) {
        break
      }
      if (read(memos, at) === w && read(memos, at + 1) === h && read(memos, at + 2) === of) {
        const ascent = read(memos, at + 4)
        if (!baseline || ascent !== MISS) {
          this.ascent = ascent
          return read(memos, at + 3)
        }
      }
    }
    const f = this.enter(n, Task.Height)
    f.w = w
    f.h = h
    f.of = of
    f.baseline = baseline
    return MISS
  }

  private answerWidth(f: Frame, v: f64): void {
    const what = f.room === 0 ? NARROW : WIDE
    write(this.memos, cell(f.n.id, MEMOS, what), f.h)
    write(this.memos, cell(f.n.id, MEMOS, what + 1), v + this.edges(f.n.id, 0))
    this.leave()
  }

  // The newest answer goes first, so the box that asked finds it.
  private answerHeight(f: Frame, v: f64, ascent: f64): void {
    const memos = this.memos
    const at = cell(f.n.id, MEMOS, TALL)
    if (at >= 0 && at < CELLS) {
      for (let i: i32 = SLOT * SLOTS - 1; i >= SLOT; i--) {
        write(memos, at + i, read(memos, at + i - SLOT))
      }
      write(memos, at, f.w)
      write(memos, at + 1, f.h)
      write(memos, at + 2, f.of)
      write(memos, at + 3, v)
      write(memos, at + 4, Math.min(ascent, LONGEST))
    }
    this.leave()
  }

  private drain(): void {
    const frames = this.frames
    for (let depth = this.depth; depth > 0; depth = this.depth) {
      const at = depth - 1
      if (at < toI32(frames.length)) {
        this.advance(frames[at])
      }
    }
  }

  // Goes on with a box until it is answered or has to wait for a child.
  private advance(f: Frame): void {
    const n = f.n
    if (f.task === Task.Width) {
      this.sumWidths(f)
    } else if (n.children.length > 0) {
      this.flow(f)
    } else if (f.task === Task.Place) {
      this.leave()
    } else {
      const out = this.out
      const inside = larger(f.w - this.edges(n.id, 0), 0)
      this.ask(n, inside)
      if (n.isImage) {
        out.h = this.imageHeight(f, inside)
        out.baseline = out.h
      }
      const top = this.before(n.id, 1)
      const all = f.h === AUTO ? out.h + this.edges(n.id, 1) : f.h
      this.answerHeight(f, all, out.h > 0 ? top + out.baseline : all)
    }
  }

  // Leaves the size of what is in `n` in `out`.
  private ask(n: UiNode, room: f64): void {
    const out = this.out
    this.measure(n, room, out)
    out.w = measured(out.w)
    out.h = measured(out.h)
    out.baseline = measured(out.baseline)
  }

  // An image keeps its shape: the one its content has in `out`, or the ratio that is
  // set, which is of the whole box.
  private imageHeight(f: Frame, inside: f64): f64 {
    const { w, h } = this.out
    const ratio = this.length(f.n.id, RATIO)
    if (ratio > 0) {
      return larger(f.w / ratio - this.edges(f.n.id, 1), 0)
    }
    return w > 0 ? (inside * h) / w : h
  }

  // Without a height, a limit on the height is one on the width as well.
  private imageWidth(f: Frame): f64 {
    const id = f.n.id
    const { w, h } = this.out
    const ratio = this.length(id, RATIO)
    if (ratio > 0) {
      return f.h === AUTO ? w : larger(f.h * ratio - this.edges(id, 0), 0)
    }
    const edge = this.edges(id, 1)
    const high = f.h === AUTO ? this.clamp(id, 1, h + edge, AUTO) : f.h
    return h > 0 ? (larger(high - edge, 0) * w) / h : w
  }

  // --- how wide the content is ---

  private sumWidths(f: Frame): void {
    const n = f.n
    const kids = n.children
    const isRow = this.isRow(n.id)
    if (kids.length === 0) {
      this.ask(n, f.room)
      this.answerWidth(f, n.isImage ? this.imageWidth(f) : this.out.w)
      return
    }
    f.high = f.h === AUTO ? AUTO : larger(f.h - this.edges(n.id, 1), 0)
    f.main = isRow ? AUTO : f.high
    f.cross = isRow ? f.high : AUTO
    if (f.step === 1) {
      this.sumColumns(f)
      return
    }
    const inLine = isRow && (f.room > 0 || this.isOneLine(n.id))
    const hasColumns = !isRow && f.room > 0 && this.lineLimit(f, false) !== AUTO
    for (let i = f.i; i >= 0 && i < toI32(kids.length); i++) {
      const c = kids[i]
      f.i = i
      if (this.inFlow(c.id)) {
        const w = this.share(f, c, isRow)
        if (w === MISS) {
          return
        }
        if (hasColumns) {
          this.keep(c.id, CROSS, w)
        }
        const outer = w + this.margins(c.id, 0)
        f.sum = inLine ? f.sum + outer : larger(f.sum, outer)
        f.count = next(f.count)
      }
    }
    if (hasColumns) {
      f.step = 1
      f.i = 0
      this.sumColumns(f)
      return
    }
    const gaps = inLine && f.count > 1 ? (toF64(f.count) - 1) * this.length(n.id, GAP) : NIL
    this.answerWidth(f, larger(larger(f.sum, 0) + gaps, f.w))
  }

  // A column that wraps is as wide as all its lines, and how high its items are says
  // how many those are. `CROSS` holds the width each item would like.
  private sumColumns(f: Frame): void {
    const kids = f.n.children
    for (let i = f.i; i >= 0 && i < toI32(kids.length); i++) {
      const c = kids[i]
      f.i = i
      if (this.inFlow(c.id) && !this.sizeItem(f, c, false)) {
        return
      }
    }
    this.breakLines(f, false)
    this.answerWidth(f, larger(this.sizeLines(f, false), 0))
  }

  // What a child adds to the width of the content.
  private share(f: Frame, c: UiNode, isRow: boolean): f64 {
    const id = c.id
    let w = this.pixels(id, SIZE, AUTO)
    if (w === AUTO) {
      const h = this.givenHeight(f, c, isRow)
      const ratio = this.length(id, RATIO)
      if (ratio > 0 && h !== AUTO) {
        // In a column, as `itemWidth` has it, or the column is narrower than the item. A
        // minimum that is a share of a width not known yet counts as one that is set.
        const least = !isRow && this.pixels(id, MIN, NIL) === AUTO ? this.widthIn(c, 0, h) : NIL
        w = least === MISS ? MISS : larger(h * ratio, least)
      } else {
        w = this.widthIn(c, f.room, h)
      }
    }
    if (w === MISS) {
      return MISS
    }
    // As in a browser, a row that wraps does not look at where its items start from to
    // find how narrow it can be, and never likes to be narrower than that.
    const wraps = isRow && !this.isOneLine(f.n.id)
    const basis = isRow && !(wraps && f.room === 0) ? this.pixels(id, BASIS, AUTO) : AUTO
    if (basis === AUTO) {
      return this.clamp(id, 0, w, AUTO)
    }
    if (wraps) {
      const narrow = this.widthIn(f.n, 0, f.h)
      if (narrow === MISS) {
        return MISS
      }
      f.w = larger(f.w, narrow - this.edges(f.n.id, 0))
    }
    // An item that starts from a size of its own only leaves it the way it may flex,
    // and never gets smaller than its minimum.
    if (this.length(id, GROW) === 0 && basis < w) {
      w = basis
    }
    if (this.length(id, SHRINK) === 0) {
      w = larger(w, basis)
    }
    const least = this.pixels(id, MIN, AUTO) === AUTO ? this.leastOf(f, c, true) : NIL
    return least === MISS ? MISS : larger(this.clamp(id, 0, w, AUTO), least)
  }

  // The height of a child when it is known without looking at the content.
  private givenHeight(f: Frame, c: UiNode, isRow: boolean): f64 {
    let h = this.pixels(c.id, SIZE + 1, f.high)
    if (h === AUTO && isRow && f.high !== AUTO && this.isOneLine(f.n.id) && this.stretches(f, c, 1)) {
      h = f.high - this.margins(c.id, 1)
    }
    return h === AUTO ? AUTO : this.clamp(c.id, 1, h, f.high)
  }

  // --- the flexbox algorithm, for a height or for the places of the children ---

  private flow(f: Frame): void {
    const n = f.n
    const isRow = this.isRow(n.id)
    if (f.step === 0) {
      const wide = larger(f.w - this.edges(n.id, 0), 0)
      const edge = this.edges(n.id, 1)
      const high = f.h === AUTO ? AUTO : larger(f.h - edge, 0)
      f.main = isRow ? wide : high
      f.cross = isRow ? high : wide
      f.high = f.of === AUTO ? AUTO : larger(f.of - edge, 0)
      f.step = 1
    }
    if (f.step === 1) {
      if (!this.sizeItems(f, isRow)) {
        return
      }
      this.breakLines(f, isRow)
      f.i = 0
      f.step = 2
    }
    if (f.step === 2) {
      if (!this.flexLines(f, isRow)) {
        return
      }
      f.i = 0
      f.step = 3
    }
    if (f.step === 3) {
      if (isRow && !this.sizeAcross(f)) {
        return
      }
      const across = this.sizeLines(f, isRow)
      if (f.task === Task.Height && !f.baseline) {
        const all = isRow ? across : f.sum
        this.answerHeight(f, f.h === AUTO ? all + this.edges(n.id, 1) : f.h, MISS)
        return
      }
      // A baseline is asked at a height, or for the height the content makes.
      if (isRow && f.cross === AUTO) {
        f.cross = across
      } else if (!isRow && f.main === AUTO) {
        f.main = f.sum
      }
      this.alignLines(f, isRow, across)
      f.i = 0
      f.step = 4
    }
    if (f.task === Task.Place) {
      this.settleAll(f, isRow)
    } else {
      this.findBaseline(f, isRow)
    }
  }

  // The base size of each item, its limits, and its size before it flexes.
  private sizeItems(f: Frame, isRow: boolean): boolean {
    const kids = f.n.children
    for (let i = f.i; i >= 0 && i < toI32(kids.length); i++) {
      const c = kids[i]
      f.i = i
      if (this.inFlow(c.id)) {
        if (!isRow) {
          const w = this.itemWidth(f, c)
          if (w === MISS) {
            return false
          }
          this.keep(c.id, CROSS, w)
        }
        if (!this.sizeItem(f, c, isRow)) {
          return false
        }
      }
    }
    return true
  }

  private itemWidth(f: Frame, c: UiNode): f64 {
    const room = f.cross - this.margins(c.id, 0)
    let w = this.pixels(c.id, SIZE, f.cross)
    if (w === AUTO) {
      const h = this.givenHeight(f, c, false)
      const ratio = this.length(c.id, RATIO)
      if (this.isOneLine(f.n.id) && this.stretches(f, c, 0)) {
        w = room
      } else if (ratio > 0 && h !== AUTO) {
        // Its proportions do not make it narrower than its content can be.
        const least = this.pixels(c.id, MIN, f.cross) === AUTO ? this.widthIn(c, 0, h) : NIL
        w = least === MISS ? MISS : larger(h * ratio, least)
      } else {
        w = this.fit(c, room, h)
      }
    }
    return w === MISS ? MISS : this.clamp(c.id, 0, w, f.cross)
  }

  private sizeItem(f: Frame, c: UiNode, isRow: boolean): boolean {
    const axis: i32 = isRow ? 0 : 1
    const of = isRow ? f.main : f.high
    const ratio = this.length(c.id, RATIO)
    let base = this.pixels(c.id, BASIS, of)
    let least = this.pixels(c.id, MIN + axis, of)
    // The least a box may shrink to is its content. That is no more than a base size
    // that comes from the content or from its own size, so it can wait until then.
    let mayWait = false
    if (base === AUTO) {
      base = this.pixels(c.id, SIZE + axis, of)
      mayWait = base !== AUTO
    }
    if (base === AUTO && ratio > 0) {
      const over = isRow ? this.givenHeight(f, c, true) : this.got(c.id, CROSS)
      if (over !== AUTO) {
        base = isRow ? over * ratio : over / ratio
      }
    }
    if (base === AUTO) {
      mayWait = true
      base = isRow
        ? this.byRatio(c.id, 0, this.widthIn(c, ROOM_FREE, this.givenHeight(f, c, true)))
        : this.heightAt(c, this.got(c.id, CROSS), AUTO, AUTO, false)
    }
    if (base === MISS) {
      return false
    }
    if (least === AUTO) {
      least = mayWait ? MISS : this.leastOf(f, c, isRow)
      if (least === MISS && !mayWait) {
        return false
      }
    }
    const edge = this.edges(c.id, axis)
    const most = this.pixels(c.id, MAX + axis, of)
    const upTo = most === AUTO ? ROOM_FREE : most
    this.keep(c.id, BASE, Math.min(larger(base, edge), LONGEST))
    this.keep(c.id, LEAST, least)
    this.keep(c.id, MOST, upTo)
    this.keep(c.id, TARGET, this.within(c.id, axis, base))
    return true
  }

  // A main size within the limits `sizeItem` found.
  private within(id: i32, axis: i32, v: f64): f64 {
    const most = this.got(id, MOST)
    const size = larger(larger(v > most ? most : v, this.got(id, LEAST)), this.edges(id, axis))
    return Math.min(size, LONGEST)
  }

  // The minimum of an item that sets none.
  private leastOf(f: Frame, c: UiNode, isRow: boolean): f64 {
    const axis: i32 = isRow ? 0 : 1
    const of = isRow ? f.main : f.high
    let least = isRow
      ? this.widthIn(c, 0, this.givenHeight(f, c, true))
      : this.heightAt(c, this.got(c.id, CROSS), AUTO, AUTO, false)
    if (least === MISS) {
      return MISS
    }
    least = this.byRatio(c.id, axis, least)
    const own = this.pixels(c.id, SIZE + axis, of)
    if (own !== AUTO) {
      this.choose(c.id, SEEN, 1)
      least = Math.min(own, least)
    }
    const most = this.pixels(c.id, MAX + axis, of)
    return most !== AUTO && most < least ? most : least
  }

  // How long a line may get before the next one starts, or `AUTO` for no end. A column
  // without a height breaks at the most it may be.
  private lineLimit(f: Frame, isRow: boolean): f64 {
    const id = f.n.id
    if (this.isOneLine(id)) {
      return AUTO
    }
    if (isRow || f.main !== AUTO) {
      return f.main
    }
    const most = this.pixels(id, MAX + 1, AUTO)
    return most === AUTO ? AUTO : larger(this.clamp(id, 1, most, AUTO) - this.edges(id, 1), 0)
  }

  // Each line's first child holds where the line ends.
  private breakLines(f: Frame, isRow: boolean): void {
    const kids = f.n.children
    const count = toI32(kids.length)
    const axis: i32 = isRow ? 0 : 1
    const gap = this.length(f.n.id, GAP + axis)
    const limit = this.lineLimit(f, isRow)
    let start: i32 = 0
    let used: f64 = 0
    let items: i32 = 0
    let longest: f64 = 0
    for (let i: i32 = 0; i >= 0 && i < count; i++) {
      const c = kids[i]
      if (this.inFlow(c.id)) {
        const outer = this.got(c.id, TARGET) + this.margins(c.id, axis)
        if (limit !== AUTO && items > 0 && used + gap + outer > limit + SLACK) {
          longest = larger(longest, used)
          this.endLine(kids, start, i)
          start = i
          used = 0
          items = 0
        }
        used += items > 0 ? gap + outer : outer
        items = next(items)
      }
    }
    this.endLine(kids, start, count)
    f.sum = larger(longest, used)
  }

  private endLine(kids: UiNode[], start: i32, end: i32): void {
    if (start >= 0 && start < toI32(kids.length)) {
      this.choose(kids[start].id, LINE_END, end)
    }
  }

  // Where the line that starts at a child ends. A measure function may add a child
  // to the box under way, whose line is not known: it always gets past `start`.
  private lineEnd(kids: UiNode[], start: i32): i32 {
    const count = toI32(kids.length)
    if (start < 0 || start >= count) {
      return count
    }
    const end = this.choice(kids[start].id, LINE_END)
    return end > start && end <= count ? end : count
  }

  private flexLines(f: Frame, isRow: boolean): boolean {
    if (f.main === AUTO) {
      return true
    }
    const kids = f.n.children
    while (f.i < toI32(kids.length)) {
      const end = this.lineEnd(kids, f.i)
      if (!this.flexLine(f, f.i, end, isRow)) {
        return false
      }
      f.i = end
    }
    return true
  }

  // Section 9.7 of the specification: shares out what is left of the line, or what
  // it lacks. An item that reaches a limit stays there and the others share again.
  private flexLine(f: Frame, start: i32, end: i32, isRow: boolean): boolean {
    const kids = f.n.children
    const axis: i32 = isRow ? 0 : 1
    let taken: f64 = 0
    let used: f64 = 0
    let items: i32 = 0
    for (let i = start; i >= 0 && i < end && i < toI32(kids.length); i++) {
      const id = kids[i].id
      if (this.inFlow(id)) {
        taken += this.margins(id, axis)
        used += this.got(id, TARGET)
        items = next(items)
      }
    }
    if (items > 1) {
      taken += toF64(items - 1) * this.length(f.n.id, GAP + axis)
    }
    const room = f.main - taken
    if (used === room) {
      return true
    }
    const grows = used < room
    // Every item that has to be asked is asked before the line waits. Coming back
    // after each one would start the line over as often as it has items.
    let isWaiting = false
    for (let i = start; i >= 0 && i < end && i < toI32(kids.length); i++) {
      const c = kids[i]
      const id = c.id
      if (this.inFlow(id)) {
        if (!grows && this.got(id, LEAST) === MISS && this.length(id, SHRINK) > 0) {
          const least = this.leastOf(f, c, isRow)
          if (least === MISS) {
            isWaiting = true
            continue
          }
          this.keep(id, LEAST, least)
        }
        const base = this.got(id, BASE)
        const target = this.got(id, TARGET)
        const share = this.length(id, grows ? GROW : SHRINK)
        const stays = share === 0 || (grows ? base > target : base < target)
        this.choose(id, FROZEN, stays ? 1 : 0)
      }
    }
    if (isWaiting) {
      return false
    }
    let first = AUTO
    // Each turn freezes at least one item.
    for (let turn: i32 = 0; turn <= items && turn < CELLS; turn++) {
      let free = room
      let shares: f64 = 0
      let weights: f64 = 0
      for (let i = start; i >= 0 && i < end && i < toI32(kids.length); i++) {
        const id = kids[i].id
        if (this.inFlow(id)) {
          if (this.choice(id, FROZEN) !== 0) {
            free -= this.got(id, TARGET)
          } else {
            free -= this.got(id, BASE)
            shares += this.length(id, grows ? GROW : SHRINK)
            weights += this.weight(id, axis, grows)
          }
        }
      }
      if (shares === 0) {
        return true
      }
      if (first === AUTO) {
        first = free
      }
      if (shares < 1) {
        const part = first * shares
        if (Math.abs(part) < Math.abs(free)) {
          free = part
        }
      }
      let over: f64 = 0
      for (let i = start; i >= 0 && i < end && i < toI32(kids.length); i++) {
        const id = kids[i].id
        if (this.inFlow(id) && this.choice(id, FROZEN) === 0) {
          const more = weights > 0 ? (free * this.weight(id, axis, grows)) / weights : NIL
          const wants = this.got(id, BASE) + more
          const gets = this.within(id, axis, wants)
          this.keep(id, AT_MAIN, wants)
          this.keep(id, TARGET, gets)
          over += gets - wants
        }
      }
      if (over === 0) {
        return true
      }
      for (let i = start; i >= 0 && i < end && i < toI32(kids.length); i++) {
        const id = kids[i].id
        if (this.inFlow(id) && this.choice(id, FROZEN) === 0) {
          const by = this.got(id, TARGET) - this.got(id, AT_MAIN)
          if (over > 0 ? by > 0 : by < 0) {
            this.choose(id, FROZEN, 1)
          }
        }
      }
    }
    return true
  }

  // A larger item gives up more of its size than a smaller one with the same share.
  private weight(id: i32, axis: i32, grows: boolean): f64 {
    return grows
      ? this.length(id, GROW)
      : this.length(id, SHRINK) * (this.got(id, BASE) - this.edges(id, axis))
  }

  // How high the items of a row are, and where their baselines are.
  private sizeAcross(f: Frame): boolean {
    const kids = f.n.children
    for (let i = f.i; i >= 0 && i < toI32(kids.length); i++) {
      const c = kids[i]
      f.i = i
      if (this.inFlow(c.id)) {
        const h = this.itemHeight(f, c)
        if (h === MISS) {
          return false
        }
        this.keep(c.id, CROSS, h)
        if (this.isOnBaseline(f, c, true)) {
          const w = this.got(c.id, TARGET)
          if (this.heightAt(c, w, h, this.isFirm(f, c, true) ? h : AUTO, true) === MISS) {
            return false
          }
          this.keep(c.id, ASCENT, this.margin(c.id, 1) + this.ascent)
        }
      }
    }
    return true
  }

  private itemHeight(f: Frame, c: UiNode): f64 {
    let h = this.pixels(c.id, SIZE + 1, f.high)
    if (h === AUTO) {
      if (f.cross !== AUTO && this.isOneLine(f.n.id) && this.stretches(f, c, 1)) {
        h = f.cross - this.margins(c.id, 1)
      } else {
        h = this.contentHeight(c, this.got(c.id, TARGET))
      }
    }
    return h === MISS ? MISS : this.clamp(c.id, 1, h, f.high)
  }

  private isOnBaseline(f: Frame, c: UiNode, isRow: boolean): boolean {
    return isRow && this.alignOf(f.n, c) === ALIGN_BASELINE && this.autoMargins(c.id, 1) === 0
  }

  // Whether a percentage of an item's height means something.
  private isFirm(f: Frame, c: UiNode, isRow: boolean): boolean {
    if (this.pixels(c.id, SIZE + 1, f.high) !== AUTO || this.length(c.id, RATIO) > 0) {
      return true
    }
    return isRow ? this.stretches(f, c, 1) : f.high !== AUTO
  }

  // Both answers are `MISS` when no item of the line is on a baseline.
  private findShared(f: Frame, start: i32, end: i32, isRow: boolean): void {
    this.above = MISS
    this.below = MISS
    if (!isRow) {
      return
    }
    const kids = f.n.children
    for (let i = start; i >= 0 && i < end && i < toI32(kids.length); i++) {
      const c = kids[i]
      if (this.inFlow(c.id) && this.isOnBaseline(f, c, true)) {
        const ascent = this.got(c.id, ASCENT)
        const outer = this.got(c.id, CROSS) + this.margins(c.id, 1)
        this.above = larger(this.above, ascent)
        this.below = larger(this.below, outer - ascent)
      }
    }
  }

  // How far each line reaches across, and all of them together.
  private sizeLines(f: Frame, isRow: boolean): f64 {
    const kids = f.n.children
    const count = toI32(kids.length)
    const axis: i32 = isRow ? 1 : 0
    const isWhole = this.isOneLine(f.n.id) && f.cross !== AUTO
    let all: f64 = 0
    let start: i32 = 0
    while (start >= 0 && start < count) {
      const end = this.lineEnd(kids, start)
      let line: f64 = 0
      for (let i = start; i >= 0 && i < end && i < count; i++) {
        const c = kids[i]
        if (this.inFlow(c.id)) {
          line = larger(line, this.got(c.id, CROSS) + this.margins(c.id, axis))
        }
      }
      this.findShared(f, start, end, isRow)
      if (this.above !== MISS) {
        line = larger(line, this.above + this.below)
      }
      this.keep(kids[start].id, LINE_CROSS, isWhole ? f.cross : line)
      all += start > 0 ? line + this.length(f.n.id, GAP + axis) : line
      start = end
    }
    return isWhole ? f.cross : all
  }

  // Shares out `free` among `count` things by one of the `PACK_` choices. Around and
  // evenly never put the first one before the left or the top, which with `isBack` is
  // where they end.
  private spread(pack: i32, free: f64, count: i32, isBack: boolean): void {
    const n = toF64(count)
    this.lead = 0
    this.apart = 0
    if (pack === PACK_END) {
      this.lead = free
    } else if (pack === PACK_CENTER) {
      this.lead = free / 2
    } else if (free > 0 && count > 0) {
      if (pack === PACK_BETWEEN && count > 1) {
        this.apart = free / (n - 1)
      } else if (pack === PACK_AROUND) {
        this.apart = free / n
        this.lead = this.apart / 2
      } else if (pack === PACK_EVENLY) {
        this.apart = free / (n + 1)
        this.lead = this.apart
      }
    } else if (isBack && (pack === PACK_AROUND || pack === PACK_EVENLY)) {
      this.lead = free
    }
  }

  // Puts the lines in the box and the items in their lines.
  private alignLines(f: Frame, isRow: boolean, across: f64): void {
    const n = f.n
    const kids = n.children
    const count = toI32(kids.length)
    const gap = this.length(n.id, GAP + (isRow ? 1 : 0))
    const pack = this.isOneLine(n.id) ? PACK_START : this.choice(n.id, CONTENT)
    const free = f.cross - across
    let lines: i32 = 0
    for (let i: i32 = 0; i < count; i = this.lineEnd(kids, i)) {
      lines = next(lines)
    }
    this.spread(pack, free, lines, this.choice(n.id, WRAP) === WRAP_REVERSE)
    let at = this.lead
    const apart = this.apart + gap
    const more = pack === PACK_STRETCH && free > 0 && lines > 0 ? free / toF64(lines) : NIL
    let start: i32 = 0
    while (start >= 0 && start < count) {
      const end = this.lineEnd(kids, start)
      const line = this.got(kids[start].id, LINE_CROSS) + more
      this.alignMain(f, start, end, isRow)
      this.alignCross(f, start, end, isRow, at, line)
      at += line + apart
      start = end
    }
  }

  private alignMain(f: Frame, start: i32, end: i32, isRow: boolean): void {
    const n = f.n
    const kids = n.children
    const count = toI32(kids.length)
    const axis: i32 = isRow ? 0 : 1
    const gap = this.length(n.id, GAP + axis)
    let free = f.main
    let items: i32 = 0
    let autos: f64 = 0
    for (let i = start; i >= 0 && i < end && i < count; i++) {
      const id = kids[i].id
      if (this.inFlow(id)) {
        free -= this.got(id, TARGET) + this.margins(id, axis) + (items > 0 ? gap : 0)
        autos += toF64(this.autoMargins(id, axis))
        items = next(items)
      }
    }
    const each = autos > 0 && free > 0 ? free / autos : NIL
    const isBack = this.isBack(n.id)
    this.spread(this.choice(n.id, JUSTIFY), each > 0 ? NIL : free, items, isBack)
    let at = this.lead
    for (let i = start; i >= 0 && i < end && i < count; i++) {
      const id = kids[i].id
      if (this.inFlow(id)) {
        const size = this.got(id, TARGET)
        const autoRoom = each * toF64(this.autoMargins(id, axis))
        const outer = size + this.margins(id, axis) + autoRoom
        const near = this.length(id, MARGIN + axis)
        const from = isBack ? f.main - at - outer : at
        this.keep(id, AT_MAIN, from + (near === AUTO ? each : near))
        at += outer + gap + this.apart
      }
    }
  }

  private alignCross(f: Frame, start: i32, end: i32, isRow: boolean, at: f64, line: f64): void {
    const n = f.n
    const kids = n.children
    const count = toI32(kids.length)
    const axis: i32 = isRow ? 1 : 0
    const isBack = this.choice(n.id, WRAP) === WRAP_REVERSE
    // Where the shared baseline is: as near the side the lines start on as it fits.
    this.findShared(f, start, end, isRow)
    const shared = isBack ? line - this.below : this.above
    for (let i = start; i >= 0 && i < end && i < count; i++) {
      const c = kids[i]
      const id = c.id
      if (this.inFlow(id)) {
        if (this.stretches(f, c, axis)) {
          const to = line - this.margins(id, axis)
          this.keep(id, CROSS, this.clamp(id, axis, to, isRow ? f.high : f.cross))
        }
        const outer = this.got(id, CROSS) + this.margins(id, axis)
        const from = isBack ? f.cross - at - line : at
        const autos = this.autoMargins(id, axis)
        let near = this.margin(id, axis)
        let off: f64 = 0
        if (autos > 0) {
          const each = line > outer ? (line - outer) / toF64(autos) : NIL
          near = this.length(id, MARGIN + axis) === AUTO ? each : near
        } else if (this.isOnBaseline(f, c, isRow)) {
          off = shared - this.got(id, ASCENT)
        } else {
          off = this.offset(this.alignOf(n, c), line - outer, isBack)
        }
        this.keep(id, AT_CROSS, from + off + near)
      }
    }
  }

  // Where one box goes in a room that has `free` more than it needs.
  private offset(align: i32, free: f64, isBack: boolean): f64 {
    if (align === ALIGN_CENTER) {
      return free / 2
    }
    // A baseline that nothing shares falls back to the top or the left.
    if (align === ALIGN_BASELINE) {
      return NIL
    }
    return (align === ALIGN_END) !== isBack ? free : NIL
  }

  // The baseline of a box is that of the first item its first line has on a shared
  // baseline, or else of the first item. First is the topmost or the leftmost, which
  // is the last one when the box runs backwards.
  private findBaseline(f: Frame, isRow: boolean): void {
    const n = f.n
    const kids = n.children
    const count = toI32(kids.length)
    let start: i32 = 0
    let end = this.lineEnd(kids, 0)
    if (this.choice(n.id, WRAP) === WRAP_REVERSE) {
      while (end < count) {
        start = end
        end = this.lineEnd(kids, start)
      }
    }
    const isBack = this.isBack(n.id)
    let from: UiNode | null = null
    const by: i32 = isBack ? -1 : 1
    for (let i = isBack && end > 0 ? end - 1 : start; i >= start && i >= 0 && i < end && i < count; i += by) {
      const c = kids[i]
      if (this.inFlow(c.id)) {
        if (from === null) {
          from = c
        }
        if (this.isOnBaseline(f, c, isRow)) {
          from = c
          break
        }
      }
    }
    const all = f.h !== AUTO ? f.h : (isRow ? f.cross : f.main) + this.edges(n.id, 1)
    if (from === null) {
      this.answerHeight(f, all, all)
      return
    }
    const id = from.id
    const main = this.got(id, TARGET)
    const cross = this.got(id, CROSS)
    const h = isRow ? cross : main
    const of = this.isFirm(f, from, isRow) ? h : AUTO
    if (this.heightAt(from, isRow ? main : cross, h, of, true) !== MISS) {
      const top = this.before(n.id, 1)
      const at = this.got(id, isRow ? AT_CROSS : AT_MAIN)
      this.answerHeight(f, all, top + at + this.ascent)
    }
  }

  // --- what came of it ---

  private settleAll(f: Frame, isRow: boolean): void {
    const n = f.n
    const kids = n.children
    const left = this.before(n.id, 0)
    const top = this.before(n.id, 1)
    for (let i = f.i; i >= 0 && i < toI32(kids.length); i++) {
      const c = kids[i]
      f.i = i
      const id = c.id
      if (this.inFlow(id)) {
        const main = this.got(id, TARGET)
        const cross = this.got(id, CROSS)
        const atMain = this.got(id, AT_MAIN)
        const atCross = this.got(id, AT_CROSS)
        this.keep(id, REL, left + (isRow ? atMain : atCross))
        this.keep(id, REL + 1, top + (isRow ? atCross : atMain))
        this.settle(c, isRow ? main : cross, isRow ? cross : main, this.isFirm(f, c, isRow))
      } else if (!this.settleAbsolute(f, c, isRow)) {
        return
      }
    }
    this.leave()
  }

  // Gives a box its size. It is laid out again when that is another one.
  private settle(n: UiNode, w: f64, h: f64, isFirm: boolean): void {
    const id = n.id
    const firm = isFirm ? ONE : NIL
    if (
      this.got(id, DONE) === 0 ||
      this.got(id, BOX) !== w ||
      this.got(id, BOX + 1) !== h ||
      this.got(id, FIRM) !== firm
    ) {
      this.keep(id, BOX, w)
      this.keep(id, BOX + 1, h)
      this.keep(id, FIRM, firm)
      this.queue.push(n)
    }
  }

  // A box out of the flow, in the padding box of its parent.
  private settleAbsolute(f: Frame, c: UiNode, isRow: boolean): boolean {
    const n = f.n
    const id = c.id
    const wide = f.w - this.length(n.id, BORDER) - this.length(n.id, BORDER + 2)
    const high = f.h - this.length(n.id, BORDER + 1) - this.length(n.id, BORDER + 3)
    const ratio = this.length(id, RATIO)
    let w = this.between(id, 0, wide)
    let h = this.between(id, 1, high)
    if (h !== AUTO) {
      h = this.clamp(id, 1, h, high)
    }
    if (w === AUTO && h !== AUTO && ratio > 0) {
      // Its proportions do not make it narrower than its content can be.
      const least = this.pixels(id, MIN, wide) === AUTO ? this.widthIn(c, 0, h) : NIL
      if (least === MISS) {
        return false
      }
      w = larger(h * ratio, least)
    }
    if (w === AUTO) {
      const taken = this.inset(id, 0) + this.inset(id, 2)
      w = this.fit(c, wide - taken - this.margins(id, 0), h)
      if (w === MISS) {
        return false
      }
    }
    w = this.clamp(id, 0, w, wide)
    const isFirm = h !== AUTO || ratio > 0
    if (h === AUTO) {
      h = this.contentHeight(c, w)
      if (h === MISS) {
        return false
      }
      h = this.clamp(id, 1, h, high)
    }
    this.keep(id, REL, this.absoluteAt(f, c, 0, isRow, w, wide))
    this.keep(id, REL + 1, this.absoluteAt(f, c, 1, !isRow, h, high))
    this.settle(c, w, h, isFirm)
    return true
  }

  // Settles a box that is apart in a parent that stays as it is. The frame is not one of
  // `frames`, so that `drain` answers what the box asks and does not go on to its parent.
  private sizeApart(n: UiNode, above: UiNode): void {
    const f = this.aside ?? new Frame(above)
    this.aside = f
    f.n = above
    f.w = this.got(above.id, BOX)
    f.h = this.got(above.id, BOX + 1)
    while (!this.settleAbsolute(f, n, false)) {
      this.drain()
    }
  }

  // The size a box out of the flow sets, or the one its two insets leave.
  private between(id: i32, axis: i32, of: f64): f64 {
    const own = this.pixels(id, slot(SIZE, axis), of)
    const near = this.length(id, slot(INSET, axis))
    const far = this.length(id, slot(INSET + 2, axis))
    return own === AUTO && near !== AUTO && far !== AUTO
      ? larger(of - near - far - this.margins(id, axis), 0)
      : own
  }

  private absoluteAt(f: Frame, c: UiNode, axis: i32, isMain: boolean, size: f64, of: f64): f64 {
    const n = f.n
    const id = c.id
    const border = this.length(n.id, slot(BORDER, axis))
    const near = this.length(id, slot(INSET, axis))
    const far = this.length(id, slot(INSET + 2, axis))
    const outer = size + this.margins(id, axis)
    const autos = this.autoMargins(id, axis)
    if (near !== AUTO && far !== AUTO && autos > 0) {
      // One auto margin takes what is missing too, but two never put a box left of its inset.
      const free = larger(of - near - far, 0) - outer
      const each = free < 0 && autos === 2 && axis === 0 ? NIL : free / toF64(autos)
      const isAuto = this.length(id, slot(MARGIN, axis)) === AUTO
      return border + near + (isAuto ? each : this.margin(id, axis))
    }
    if (near !== AUTO) {
      return border + near + this.margin(id, axis)
    }
    if (far !== AUTO) {
      return border + of - far - size - this.margin(id, slot(axis, 2))
    }
    // Without insets it goes where it would be as the only child in the flow.
    const free = (isMain ? f.main : f.cross) - outer
    let off: f64 = 0
    if (isMain) {
      const pack = this.choice(n.id, JUSTIFY)
      const isMiddle = pack === PACK_AROUND || pack === PACK_EVENLY
      const isBack = this.isBack(n.id)
      // It stays in the middle where a box in the flow would not.
      this.spread(isMiddle ? PACK_CENTER : pack, free, 1, isBack)
      off = isBack ? free - this.lead : this.lead
    } else {
      off = this.offset(this.alignOf(n, c), free, this.choice(n.id, WRAP) === WRAP_REVERSE)
    }
    return border + this.length(n.id, slot(PAD, axis)) + off + this.margin(id, axis)
  }

  // The top of a tree fills the width of the window and is as high as its content.
  private sizeTop(n: UiNode): void {
    const id = n.id
    const ratio = this.length(id, RATIO)
    let h = this.pixels(id, SIZE + 1, this.winH)
    let w = this.pixels(id, SIZE, this.winW)
    if (h !== AUTO) {
      h = this.clamp(id, 1, h, this.winH)
    }
    if (w === AUTO && h !== AUTO && ratio > 0) {
      w = h * ratio
    } else if (w === AUTO && this.winW !== AUTO) {
      w = this.winW - this.margins(id, 0)
    }
    while (w === AUTO || w === MISS) {
      w = this.widthIn(n, ROOM_FREE, h)
      this.drain()
    }
    w = this.clamp(id, 0, w, this.winW)
    const isFirm = h !== AUTO || ratio > 0
    if (h === AUTO) {
      while (h === AUTO || h === MISS) {
        h = this.contentHeight(n, w)
        this.drain()
      }
      h = this.clamp(id, 1, h, this.winH)
    }
    this.keep(id, BOX, w)
    this.keep(id, BOX + 1, h)
    this.keep(id, FIRM, isFirm ? ONE : NIL)
    this.keep(id, REL, this.margin(id, 0))
    this.keep(id, REL + 1, this.margin(id, 1))
  }

  // Both edges of a box are rounded to the pixels of the screen, so two boxes that
  // touch still do. It goes down only where something was laid out or moved.
  private snapAll(root: UiNode, moved: UiNode[]): void {
    const walk = this.walk
    const above = root.parent
    const x = above === null ? NIL : this.got(above.id, ORIGIN)
    const y = above === null ? NIL : this.got(above.id, ORIGIN + 1)
    this.snap(root, x, y, moved)
    for (let n = takeLast(walk); n !== null; n = takeLast(walk)) {
      const left = this.got(n.id, ORIGIN)
      const top = this.got(n.id, ORIGIN + 1)
      for (const c of n.children) {
        this.snap(c, left, top, moved)
      }
    }
  }

  private snap(n: UiNode, left: f64, top: f64, moved: UiNode[]): void {
    const id = n.id
    const x = left + this.got(id, REL) + n.shiftX
    const y = top + this.got(id, REL + 1) + n.shiftY
    const isNew = this.isLaidOut(id)
    if (!isNew && !this.isForced && x === this.got(id, ORIGIN) && y === this.got(id, ORIGIN + 1)) {
      return
    }
    if (!isNew) {
      moved.push(n)
    }
    this.keep(id, ORIGIN, x)
    this.keep(id, ORIGIN + 1, y)
    const x0 = this.snapped(x)
    const y0 = this.snapped(y)
    this.keep(id, SNAP, x0)
    this.keep(id, SNAP + 1, y0)
    this.keep(id, SNAP + 2, this.snapped(x + this.got(id, BOX)) - x0)
    this.keep(id, SNAP + 3, this.snapped(y + this.got(id, BOX + 1)) - y0)
    this.walk.push(n)
  }

  private snapped(v: f64): f64 {
    return Math.floor(v * this.scale + 0.5) / this.scale
  }
}
