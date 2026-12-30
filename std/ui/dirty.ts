/**
 * `nish/ui/dirty` — what the next frame of a `nish/ui/node` tree has to redo.
 * A setter that changed something marks its node here. Two queues hold the
 * marked nodes, one for layout and one for paint, and a mark on each node keeps
 * it from being queued twice.
 *
 *     import { signal, Rt } from "nish/signals"
 *     import { Dirty } from "nish/ui/dirty"
 *     import { makeUi } from "nish/ui/node"
 *
 *     const ask = (_dirty: Dirty): void => {
 *       console.log("draw a frame")
 *     }
 *
 *     export const main = (): i32 => {
 *       const rt = new Rt()
 *       const ui = makeUi(rt)
 *       const gap = signal(rt, 8)
 *       const row = ui.row().bindGap(gap.ref)
 *       ui.dirty.frame()
 *       ui.dirty.requestRedraw = ask
 *       gap.set(8)    // unchanged: marks nothing
 *       gap.set(12)   // draw a frame
 *       gap.set(16)   // already asked for
 *       ui.dirty.frame()
 *       return row.gapPx === 16 ? 0 : 1
 *     }
 *
 * **What a change marks** depends on what it can move:
 *
 * | property | marks |
 * | --- | --- |
 * | gap, text, font size, children, and how the children are placed | the node, then its ancestors up to the nearest fixed box |
 * | width, height, their limits, padding, border, grow, shrink, basis, margin, and where the node is placed | the node and its parent, then on up to the nearest fixed box |
 * | colour, background, opacity, checked, pressed, clip | the node, for paint only |
 * | shift | the node and what is in it, for paint only |
 *
 * A **fixed box** has a width and a height in pixels, each at least its padding and
 * border, no `grow` and no `basis`, and nothing above it had to look inside it. What
 * is inside it cannot move what is around it, so a walk marks the box and stops there.
 * A parent looks inside to find how far a child without a least size can shrink when
 * the room runs out. Any row above that lines up by baseline, not only the parent,
 * looks inside when the baseline it takes comes through the box. A walk stops at an
 * `absolute` node with an inset on each axis too: its parent takes nothing from it.
 *
 * **The order of one change** is: the graph runs every effect and binding that is
 * due, in one queue, and bindings mark nodes. The first mark since the last frame
 * calls `requestRedraw`. The frame then lays out, and then paints, so any number
 * of writes between two frames is one layout. What is marked during a frame, by a
 * measure function, waits for the next one and asks for it. What the handlers of
 * `afterLayout` mark is laid out in the same frame.
 *
 * `nish/ui/layout` computes the positions. A frame records which nodes it laid out
 * and which only look different, and `nish/ui/paint` draws from those two lists.
 */

import { Handler } from "../signals"
import { Layout } from "./layout"
import { UiNode } from "./node"

/** What a node waits for. Laying a node out paints it too, so it never waits for both. */
export enum Mark {
  /** Nothing: the next frame leaves the node alone. */
  None = 0,
  /** To be painted where it is. */
  Paint = 1,
  /** To be laid out, and so painted. */
  Layout = 2,
}

/**
 * What `Dirty.requestRedraw` holds. It is called in the middle of a setter, so
 * it should ask for a frame and not draw one. It should also read no signal: a
 * binding may be what runs the setter, and would then follow that signal too.
 */
export type Redraw = (dirty: Dirty) => void

const headless = (_dirty: Dirty): void => {
  // No window, so no frame to ask for.
}

/**
 * Empties a list and keeps its capacity: a fresh one each frame would grow the arena.
 *
 * @internal
 * @param xs - the list, empty afterwards.
 */
export const empty = (xs: UiNode[]): void => {
  while (xs.length > 0) {
    xs.pop()
  }
}

/**
 * Takes the last node off a list.
 *
 * @internal
 * @param xs - the list, one shorter afterwards.
 * @returns the node, or `null` when the list is empty.
 */
export const takeLast = (xs: UiNode[]): UiNode | null => {
  const at = toI32(xs.length) - 1
  const n: UiNode | null = at >= 0 ? xs[at] : null
  if (xs.length > 0) {
    xs.pop()
  }
  return n
}

// How often one frame goes back to the layout for what `afterLayout` marked. A view in a
// view in a view settles in fewer, and two handlers that never agree must not hold the frame.
const ROUNDS: i32 = 8

/** The two queues of one `Ui`. */
export class Dirty {
  /**
   * Where each walk stopped: a fixed box, or the top of a tree. A frame starts
   * its layout from the ones whose parent is not marked.
   */
  readonly layoutDirty: UiNode[] = []
  /** The nodes marked for paint. One marked for layout since then is still here, and a frame skips it. */
  readonly paintDirty: UiNode[] = []
  /**
   * The nodes the last frame laid out. Below each one it started from, a parent
   * comes before its children.
   */
  readonly laidOut: UiNode[] = []
  /** The nodes the last frame painted without laying them out. One that only moved is here. */
  readonly painted: UiNode[] = []
  private readonly places: Layout
  // What moved in this frame and was not laid out.
  private readonly moved: UiNode[] = []
  private readonly lateLayout: UiNode[] = []
  private readonly latePaint: UiNode[] = []
  // What has another shift than the last frame drew.
  private readonly shifted: UiNode[] = []
  private readonly followers: Handler[] = []
  // How many frames there were, so that `nish/ui/paint` notices one it missed.
  /** @internal */
  frames: f64 = 0
  // How many times there was a layout, of which a frame has several with `afterLayout`.
  /** @internal */
  rounds: f64 = 0
  /**
   * Called at the first mark after a frame. It does nothing until a runner sets
   * it. Set it before the first node is made, or draw a frame after: a mark that
   * was made before is not told to it.
   */
  requestRedraw: Redraw
  /** Whether something was marked since the last frame, and so a redraw was asked for. */
  waiting: boolean = false
  // Whether a frame runs. What is marked during one is kept for the next.
  private busy: boolean = false
  // Whether the handlers of `afterLayout` run. What they mark is for this frame.
  private isSettling: boolean = false
  // Whether the last frame ended before the handlers of `afterLayout` were done.
  private isCut: boolean = false

  /** @internal */
  constructor(places: Layout) {
    this.requestRedraw = headless
    this.places = places
  }

  /**
   * Marks a node whose content changed, and its ancestors up to the nearest fixed box.
   *
   * @param n - the node. A setter does this itself; a widget does it for what it measures itself.
   * @returns `false`, and marks nothing, when the node belongs to another `Ui`.
   */
  content(n: UiNode): boolean {
    if (n.ui.dirty !== this) {
      return false
    }
    if (this.busy) {
      this.lateLayout.push(n)
      return true
    }
    let at: UiNode = n
    const { places } = this
    // A marked node ends the walk: the one that marked it went on from there.
    while (at.mark !== Mark.Layout) {
      at.mark = Mark.Layout
      places.forget(at)
      const above = at.parent
      if (above === null || at.isFixed() || places.isApart(at.id)) {
        this.layoutDirty.push(at)
        this.ask()
        return true
      }
      at = above
    }
    return true
  }

  /**
   * Marks a node whose own size changed. That moves its siblings, so its parent
   * is marked too, even when the node is a fixed box. One that is out of the flow with
   * an inset on each axis moves none, and is marked alone.
   *
   * @param n - the node.
   * @returns `false`, and marks nothing, when the node belongs to another `Ui`.
   */
  size(n: UiNode): boolean {
    const above = n.parent
    return this.content(n) && (above === null || this.places.isApart(n.id) || this.content(above))
  }

  /**
   * Marks a node that looks different and is the same size.
   *
   * @param n - the node. A setter does this itself; a widget does it for what it draws itself.
   * @returns `false`, and marks nothing, when the node belongs to another `Ui`.
   */
  paint(n: UiNode): boolean {
    if (n.ui.dirty !== this) {
      return false
    }
    if (this.busy) {
      this.latePaint.push(n)
      return true
    }
    if (n.mark === Mark.None) {
      n.mark = Mark.Paint
      this.paintDirty.push(n)
      this.ask()
    }
    return true
  }

  /**
   * Has the next frame move a node, with what is in it, to where its shift puts it.
   *
   * @param n - the node.
   * @internal
   */
  shift(n: UiNode): void {
    if (!n.isShifted) {
      n.isShifted = true
      this.shifted.push(n)
      if (!this.busy) {
        this.ask()
      }
    }
  }

  /**
   * Calls a handler in each frame that laid something out, before the frame paints. The
   * handler reads the new boxes, and what it marks is laid out in the same frame, after
   * which it is called again, at most 8 times in one frame. When that was not enough, the
   * frame asks for another one, which goes on from there.
   *
   * @param h - the handler. It is dropped once it is disposed.
   */
  afterLayout(h: Handler): void {
    this.followers.push(h)
  }

  private ask(): void {
    if (!this.waiting) {
      this.waiting = true
      this.requestRedraw(this)
    }
  }

  /**
   * Lays out and paints what is marked, and clears the marks. The runner calls
   * it once for each frame it draws. A call from inside a frame does nothing.
   */
  frame(): void {
    if (this.busy || this.isSettling) {
      return
    }
    this.busy = true
    this.frames += 1
    empty(this.laidOut)
    this.places.begin()
    this.layout()
    this.isCut = this.followers.length > 0 && (this.isCut || this.laidOut.length > 0) && !this.settle()
    this.repaint()
    this.waiting = false
    this.busy = false
    if (this.isCut) {
      this.ask()
    }
    // Only now, so that each asks for the frame it needs.
    for (let n = takeLast(this.lateLayout); n !== null; n = takeLast(this.lateLayout)) {
      this.content(n)
    }
    for (let n = takeLast(this.latePaint); n !== null; n = takeLast(this.latePaint)) {
      this.paint(n)
    }
  }

  // How high the last layout made a node, before it was rounded to the pixels of the screen.
  /** @internal */
  tall(n: UiNode): f64 {
    return this.places.tall(n.id)
  }

  // Lays out what the handlers of `afterLayout` mark, until they mark nothing. It answers
  // `false` when they still did in the last round, and have not been told of the last layout.
  private settle(): boolean {
    const { followers } = this
    for (let round: i32 = 0; round < ROUNDS; round++) {
      this.isSettling = true
      this.waiting = true
      this.busy = false
      let kept: i32 = 0
      for (let i: i32 = 0; i < toI32(followers.length); i++) {
        const h = followers[i]
        if (h.fire()) {
          // Only a disposed one leaves a gap for the ones after it.
          if (kept < i && kept < toI32(followers.length)) {
            followers[kept] = h
          }
          kept++
        }
      }
      while (followers.length > 0 && toI32(followers.length) > kept) {
        followers.pop()
      }
      this.busy = true
      this.isSettling = false
      if (this.layoutDirty.length === 0 && this.shifted.length === 0) {
        return true
      }
      this.layout()
    }
    return false
  }

  private layout(): void {
    const places = this.places
    this.rounds += 1
    empty(this.moved)
    // The trees first: one of them may reach a box that is queued as well.
    for (const n of this.layoutDirty) {
      if (n.parent === null && !places.isDone(n.id)) {
        places.run(n, this.laidOut, this.moved)
      }
    }
    // A box in a marked parent is reached from the queued node that parent is under.
    for (const n of this.layoutDirty) {
      const above = n.parent
      if (above !== null && above.mark !== Mark.Layout && !places.isDone(n.id)) {
        places.run(n, this.laidOut, this.moved)
      }
    }
    empty(this.layoutDirty)
    const { shifted } = this
    // In order, so that a list has moved before its rows go to their places in it.
    for (const n of shifted) {
      n.isShifted = false
      // One that was never laid out goes to its place when it is.
      if (places.isDone(n.id)) {
        places.shift(n, this.moved)
      }
    }
    empty(shifted)
    for (const n of this.moved) {
      if (n.mark === Mark.None && !places.isLaidOut(n.id)) {
        n.mark = Mark.Paint
        this.paintDirty.push(n)
      }
    }
  }

  // A node that was laid out has no mark left, so it is not in the list.
  private repaint(): void {
    empty(this.painted)
    for (const n of this.paintDirty) {
      if (n.mark === Mark.Paint) {
        n.mark = Mark.None
        this.painted.push(n)
      }
    }
    empty(this.paintDirty)
  }
}
