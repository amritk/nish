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
 * | gap, padding, text, font size, children | the node, then its ancestors up to the nearest fixed box |
 * | width, height, flex | the node and its parent, then on up to the nearest fixed box |
 * | colour, background, opacity, checked, pressed | the node, for paint only |
 *
 * A **fixed box** has a width and a height and no flex. What is inside it cannot
 * move what is around it, so a walk marks the box and stops there.
 *
 * **The order of one change** is: the graph runs every effect and binding that is
 * due, in one queue, and bindings mark nodes. The first mark since the last frame
 * calls `requestRedraw`. The frame then lays out, and then paints, so any number
 * of writes between two frames is one layout.
 *
 * Layout and paint are stubs: a frame records which nodes each was asked for,
 * and computes no position and draws nothing.
 */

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

// Keeps the capacity: a fresh array each frame would grow the arena.
const empty = (xs: UiNode[]): void => {
  while (xs.length > 0) {
    xs.pop()
  }
}

/** The two queues of one `Ui`. */
export class Dirty {
  /**
   * Called at the first mark after a frame. It does nothing until a runner sets
   * it. Set it before the first node is made, or draw a frame after: a mark that
   * was made before is not told to it.
   */
  requestRedraw: Redraw
  /** Whether something was marked since the last frame, and so a redraw was asked for. */
  waiting: boolean = false
  /**
   * Where each walk stopped: a fixed box, or the top of a tree. A frame starts
   * its layout from the ones whose parent is not marked.
   */
  readonly layoutDirty: UiNode[] = []
  /** The nodes marked for paint. One marked for layout since then is still here, and a frame skips it. */
  readonly paintDirty: UiNode[] = []
  /** The nodes the last frame laid out, each after its parent when that is one of them. */
  readonly laidOut: UiNode[] = []
  /** The nodes the last frame painted without laying them out. */
  readonly painted: UiNode[] = []

  /** @internal */
  constructor() {
    this.requestRedraw = headless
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
    let at: UiNode = n
    // A marked node ends the walk: the one that marked it went on from there.
    while (at.mark !== Mark.Layout) {
      at.mark = Mark.Layout
      const above = at.parent
      if (above === null || at.isFixed()) {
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
   * is marked too, even when the node is a fixed box.
   *
   * @param n - the node.
   * @returns `false`, and marks nothing, when the node belongs to another `Ui`.
   */
  size(n: UiNode): boolean {
    const above = n.parent
    return this.content(n) && (above === null || this.content(above))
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
    if (n.mark === Mark.None) {
      n.mark = Mark.Paint
      this.paintDirty.push(n)
      this.ask()
    }
    return true
  }

  private ask(): void {
    if (!this.waiting) {
      this.waiting = true
      this.requestRedraw(this)
    }
  }

  /**
   * Lays out and paints what is marked, and clears the marks. The runner calls
   * it once for each frame it draws.
   */
  frame(): void {
    this.layout()
    this.repaint()
    this.waiting = false
  }

  // The layout stub. The marked nodes hang together under the queued ones, so a
  // walk down from the topmost visits each once.
  private layout(): void {
    const order = this.laidOut
    empty(order)
    for (const n of this.layoutDirty) {
      const above = n.parent
      if (above === null || above.mark !== Mark.Layout) {
        order.push(n)
      }
    }
    for (const n of order) {
      n.mark = Mark.None
    }
    let i: i32 = 0
    while (i >= 0 && i < toI32(order.length)) {
      for (const c of order[i].children) {
        if (c.mark === Mark.Layout) {
          c.mark = Mark.None
          order.push(c)
        }
      }
      i = i + 1
    }
    empty(this.layoutDirty)
  }

  // The paint stub. A node that was laid out has no mark left, so it is not in the list.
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
