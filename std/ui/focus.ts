/**
 * `nish/ui/focus` — which node of a tree gets the keys. The `Input` of
 * `nish/ui/events` has one, moves it with Tab and the pointer, and gives keys to
 * the node it is on. A program calls it to put the focus somewhere itself:
 * `app.input.focus.focus(search)`.
 *
 * **What takes the focus** is a node with a click or key handler, and any node
 * after `tabIndex`. A node that is not drawn takes none: its opacity, or that of
 * one it is in, is 0.
 *
 * **Tab goes in tree order**, each node before its children. The nodes with a
 * `tabIndex` above 0 come first, the lowest first, and one below 0 is passed over.
 * After the last comes the first.
 *
 * **In a scrolled view**, a node that `focus`, `next` or `previous` gives the focus is
 * brought into view, through `Ui.reveal`. A press leaves the view as it is.
 *
 * **The ring** is a tree of its own, made when a node first takes the focus. It is
 * drawn over the trees that were made before it, and never takes the pointer. Its colour
 * is `Theme.focus` of the tree's theme, and its corners follow those of the node. When a
 * node with `clip(true)` cuts some of the node off, the ring is around the rest.
 */

import { Signal } from "../signals"
import { drawnOrder, isDrawn, isNode, Sides, statesOf } from "./events"
import { Ui, UiNode } from "./node"

/** How thick the focus ring is, in pixels. */
export const RING_WIDTH: i32 = 2
/** How far the inside of the focus ring is from the node, in pixels. */
export const RING_GAP: i32 = 1

// After every index a program can give, because those with 0 come after them.
const LAST_RANK: i64 = 4294967296
const RING_OUT: f64 = toF64(RING_GAP + RING_WIDTH)

const canFocus = (n: UiNode): boolean => {
  const input = n.input
  return n.click !== null || (input !== null && (input.hasTab || input.key !== null))
}

const rankOf = (n: UiNode): i64 => {
  const input = n.input
  const tab: i32 = input === null ? 0 : input.tab
  return tab === 0 ? LAST_RANK : toI64(tab)
}

/** The focus of one tree. */
export class Focus {
  private readonly ui: Ui
  /**
   * The `UiNode.id` of the node with the focus, or -1. An effect that reads it runs when the
   * focus moves. It lives until `Rt.close`. A computed can make no signal, so when the first
   * `Input` of a tree is made inside one, its `current` never changes.
   */
  readonly current: Signal<i32>
  /**
   * The box of the focus ring, to change its `border`. Its colour is `Theme.focus` of
   * `Ui.theme`, and each new theme sets it. `null` until a node first takes the focus.
   */
  ring: UiNode | null = null
  // The box the ring is around.
  private ringX: i32 = 0
  private ringY: i32 = 0
  private ringW: i32 = -1
  private ringH: i32 = -1
  // The corner of the node the ring was last put around.
  private ringInner: i32 = 0
  private readonly order: UiNode[] = []
  private readonly stack: UiNode[] = []
  private readonly sides: Sides = new Sides()

  /** @internal */
  constructor(ui: Ui) {
    this.ui = ui
    this.current = ui.focusSignal()
  }

  /**
   * The node with the focus.
   *
   * @returns the node, or `null`.
   */
  node(): UiNode | null {
    return this.ui.routing.focused
  }

  /**
   * Gives a node the focus.
   *
   * @param n - the node.
   * @returns `false`, and moves nothing, for a node that takes no focus or is of another `Ui`.
   */
  focus(n: UiNode): boolean {
    if (n.ui !== this.ui || !canFocus(n) || !isDrawn(n)) {
      return false
    }
    this.moveTo(n)
    this.ui.reveal(n)
    return true
  }

  /** Takes the focus away, so that no node has it. */
  blur(): void {
    this.moveTo(null)
  }

  /**
   * Moves the focus to the next node in the order of Tab, or to the first when no node has it.
   *
   * @returns `false` when no node can be reached.
   */
  next(): boolean {
    return this.step(true)
  }

  /**
   * Moves the focus to the node before in the order of Tab, or to the last when no node has it.
   *
   * @returns `false` when no node can be reached.
   */
  previous(): boolean {
    return this.step(false)
  }

  /** What a press does: the nearest node that takes the focus gets it, or no node has it. @internal */
  take(over: UiNode | null): void {
    let at = over
    while (at !== null && !canFocus(at)) {
      at = at.parent
    }
    this.moveTo(at)
  }

  /**
   * Puts the ring around the node with the focus, where the last frame laid that out.
   * `nish/ui/app` calls it after each frame.
   *
   * @returns whether the ring changed, so that it takes another `Dirty.frame()` to be laid out.
   */
  place(): boolean {
    const ring = this.ring
    if (ring === null) {
      return false
    }
    const n = this.ui.routing.focused
    const sides = n === null ? this.sides : this.sides.of(n)
    if (n === null || !isDrawn(n) || !(sides.right > sides.left) || !(sides.bottom > sides.top)) {
      const wasShown = ring.alpha > 0
      ring.opacity(0)
      return wasShown
    }
    const x = Math.floor(sides.left) - RING_OUT
    const y = Math.floor(sides.top) - RING_OUT
    const left = toI32(x)
    const top = toI32(y)
    const w = toI32(Math.ceil(sides.right) + RING_OUT - x)
    const h = toI32(Math.ceil(sides.bottom) + RING_OUT - y)
    const inner = n.cornerPx
    if (
      ring.alpha > 0 &&
      left === this.ringX &&
      top === this.ringY &&
      w === this.ringW &&
      h === this.ringH &&
      inner === this.ringInner
    ) {
      return false
    }
    this.ringX = left
    this.ringY = top
    this.ringW = w
    this.ringH = h
    this.ringInner = inner
    // As round as the node, with one middle for both curves.
    const corner: i32 = inner > 0 ? toI32(toF64(inner) + RING_OUT) : 0
    ring.left(left).top(top).width(w).height(h).rounded(corner).opacity(1)
    return true
  }

  private step(isForward: boolean): boolean {
    const { ui, order } = this
    const from = ui.routing.focused
    drawnOrder(ui, order, this.stack, from)
    const to = this.nearest(from, isForward) ?? this.nearest(null, isForward)
    // The one that has the focus is listed even when it is not drawn.
    if (to === null || !isDrawn(to)) {
      return false
    }
    this.moveTo(to)
    ui.reveal(to)
    return true
  }

  // The first of the nodes after `from` in the order of Tab, or the last of those before it,
  // and with no `from` the first or last of all. The list is in tree order, so of two nodes
  // with one rank the one listed first is the earlier. Tab goes on from a node it passes
  // over by the place of that in the tree.
  private nearest(from: UiNode | null, isForward: boolean): UiNode | null {
    let here: i64 = from === null ? 0 : rankOf(from)
    if (here < 0) {
      here = LAST_RANK
    }
    let isPast = false
    let best: UiNode | null = null
    let bestRank: i64 = 0
    for (const n of this.order) {
      if (isNode(from, n)) {
        isPast = true
        continue
      }
      const rank = rankOf(n)
      if (rank < 0 || !canFocus(n)) {
        continue
      }
      if (from !== null) {
        const isAfter = rank === here ? isPast : rank > here
        if (isAfter !== isForward) {
          continue
        }
      }
      if (best === null || (isForward ? rank < bestRank : rank >= bestRank)) {
        best = n
        bestRank = rank
      }
    }
    return best
  }

  private moveTo(n: UiNode | null): void {
    const { ui } = this
    const { routing } = ui
    const before = routing.focused
    if (isNode(before, n)) {
      return
    }
    routing.focused = n
    if (n !== null && this.ring === null) {
      const ring = ui.row().absolute().border(RING_WIDTH)
      ui.followFocus(ring)
      this.ring = ring
      ui.column().pointerEvents(false).child(ring)
    }
    this.place()
    // In one batch, so that an effect on one of these that moves the focus finds all of them set.
    ui.rt.begin()
    this.current.set(n === null ? -1 : n.id)
    const left = statesOf(before)
    if (left !== null) {
      left.focused.set(false)
    }
    const states = statesOf(n)
    if (states !== null) {
      states.focused.set(true)
    }
    ui.rt.end()
  }
}
