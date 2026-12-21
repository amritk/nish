// A sketch of the retained tree S3 builds in `std/ui`: chained setters, one
// effect a bound property, and the two dirty queues. Layout is a stack of
// boxes and a glyph is 8 by 16, which is enough to count what a write redoes.

import { Rt } from './graph'
import { Handler, Ref, Store } from './signals'
import { TextBuf } from './text'

// What has to be redone. `LAYOUT` includes painting.
const PAINT: i32 = 1
const LAYOUT: i32 = 2

const ZERO: f64 = 0

/** Why a node ignored a setter. */
export enum UiError {
  None = 0,
  DeadRef = 1,
}

/** Called once when the first node is marked after a frame. */
export type Redraw = (ui: Ui) => void

const up = (n: i32): i32 => (n >= 0 && n < 1000000000 ? n + 1 : n)

// Keeps the capacity: a fresh array a frame would grow the arena.
const empty = (xs: UiNode[]): void => {
  while (xs.length > 0) {
    xs.pop()
  }
}

const asleep = (_ui: Ui): void => {}

/** A node of the tree. Lengths are pixels; -1 is "as large as the content". */
export class UiNode {
  readonly ui: Ui
  readonly isRow: boolean
  parent: UiNode | null = null
  children: UiNode[] = []
  dirty: i32 = 0
  error: UiError = UiError.None

  gapPx: i32 = 0
  paddingPx: i32 = 0
  widthPx: i32 = -1
  heightPx: i32 = -1
  ink: i32 = 0
  glyph: i32 = 16
  isChecked: boolean = false
  label: string = ''
  bound: Ref<TextBuf> | null = null
  click: Handler | null = null

  // Set by layout, except that a list moves its rows itself.
  x: f64 = 0
  y: f64 = 0
  w: f64 = 0
  h: f64 = 0

  constructor(ui: Ui, isRow: boolean) {
    this.ui = ui
    this.isRow = isRow
  }

  gap(v: i32): UiNode {
    if (v !== this.gapPx) {
      this.gapPx = v
      this.ui.layoutFrom(this)
    }
    return this
  }

  padding(v: i32): UiNode {
    if (v !== this.paddingPx) {
      this.paddingPx = v
      this.ui.layoutFrom(this)
    }
    return this
  }

  width(v: i32): UiNode {
    if (v !== this.widthPx) {
      this.widthPx = v
      this.ui.sizeChanged(this)
    }
    return this
  }

  height(v: i32): UiNode {
    if (v !== this.heightPx) {
      this.heightPx = v
      this.ui.sizeChanged(this)
    }
    return this
  }

  fontSize(v: i32): UiNode {
    if (v !== this.glyph) {
      this.glyph = v
      this.ui.layoutFrom(this)
    }
    return this
  }

  color(v: i32): UiNode {
    if (v !== this.ink) {
      this.ink = v
      this.ui.paintOnly(this)
    }
    return this
  }

  checked(v: boolean): UiNode {
    if (v !== this.isChecked) {
      this.isChecked = v
      this.ui.paintOnly(this)
    }
    return this
  }

  text(s: string): UiNode {
    if (s !== this.label) {
      this.label = s
      this.ui.layoutFrom(this)
    }
    return this
  }

  child(n: UiNode): UiNode {
    n.parent = this
    this.children.push(n)
    this.ui.layoutFrom(this)
    return this
  }

  onClick(h: Handler): UiNode {
    this.click = h
    return this
  }

  bindGap(r: Ref<i32>): UiNode {
    return this.bindI32(r, putGap)
  }

  bindFontSize(r: Ref<i32>): UiNode {
    return this.bindI32(r, putFontSize)
  }

  bindColor(r: Ref<i32>): UiNode {
    return this.bindI32(r, putColor)
  }

  bindChecked(r: Ref<boolean>): UiNode {
    if (this.usable(r.rt, r.live())) {
      this.ui.bools.effect(new BindBool(this, r), putChecked)
    }
    return this
  }

  bindText(r: Ref<TextBuf>): UiNode {
    if (this.usable(r.rt, r.live())) {
      this.bound = r
      this.ui.texts.effect(this, textChanged)
    }
    return this
  }

  bindI32(r: Ref<i32>, f: PutI32): UiNode {
    if (this.usable(r.rt, r.live())) {
      this.ui.ints.effect(new BindI32(this, r), f)
    }
    return this
  }

  // A dead or foreign ref makes no effect, and the node remembers that it did not.
  usable(rt: Rt, live: boolean): boolean {
    if (live && rt === this.ui.rt) {
      return true
    }
    this.error = UiError.DeadRef
    return false
  }

  // Nothing inside a fixed box can move anything outside it.
  isFixed(): boolean {
    return this.widthPx >= 0 && this.heightPx >= 0
  }

  shown(): string {
    const b = this.bound
    return b === null ? this.label : b.peek().toStr()
  }
}

class BindI32 {
  node: UiNode
  ref: Ref<i32>
  constructor(node: UiNode, ref: Ref<i32>) {
    this.node = node
    this.ref = ref
  }
}

class BindBool {
  node: UiNode
  ref: Ref<boolean>
  constructor(node: UiNode, ref: Ref<boolean>) {
    this.node = node
    this.ref = ref
  }
}

type PutI32 = (b: BindI32) => void

// A binding calls the constant's setter, so the setter alone decides whether
// the value changed and what a change marks.
const putGap = (b: BindI32): void => {
  b.node.gap(b.ref.get())
}
const putFontSize = (b: BindI32): void => {
  b.node.fontSize(b.ref.get())
}
const putColor = (b: BindI32): void => {
  b.node.color(b.ref.get())
}
const putChecked = (b: BindBool): void => {
  b.node.checked(b.ref.get())
}
// A text computed has compared its bytes already: running at all means they changed.
const textChanged = (n: UiNode): void => {
  const b = n.bound
  if (b !== null) {
    b.get()
    n.ui.layoutFrom(n)
  }
}

/** One tree's state: the library's own stores, and what the next frame redoes. */
export class Ui {
  readonly rt: Rt
  readonly ints: Store<BindI32>
  readonly bools: Store<BindBool>
  readonly texts: Store<UiNode>
  onRedraw: Redraw
  awake: boolean = false
  layoutDirty: UiNode[] = []
  paintDirty: UiNode[] = []

  // What the last frame did, for the sketches to check.
  redraws: i32 = 0
  measured: i32 = 0
  painted: i32 = 0

  constructor(rt: Rt) {
    this.rt = rt
    this.ints = new Store<BindI32>(rt, rt.addStore(updateInts))
    this.bools = new Store<BindBool>(rt, rt.addStore(updateBools))
    this.texts = new Store<UiNode>(rt, rt.addStore(updateTexts))
    this.onRedraw = asleep
  }

  row(): UiNode {
    return new UiNode(this, true)
  }

  column(): UiNode {
    return new UiNode(this, false)
  }

  text(s: string): UiNode {
    return new UiNode(this, true).text(s)
  }

  /** `n`'s content changed: its own fixed box is where the change stops. */
  layoutFrom(n: UiNode): void {
    let at: UiNode = n
    while ((at.dirty & LAYOUT) === 0) {
      at.dirty = at.dirty | LAYOUT
      const above = at.parent
      if (at.isFixed() || above === null) {
        this.layoutDirty.push(at)
        this.wake()
        return
      }
      at = above
    }
  }

  /** `n`'s own size changed: that moves its siblings, even when `n` is a fixed box. */
  sizeChanged(n: UiNode): void {
    this.layoutFrom(n)
    const above = n.parent
    if (above !== null) {
      this.layoutFrom(above)
    }
  }

  paintOnly(n: UiNode): void {
    if (n.dirty === 0) {
      n.dirty = PAINT
      this.paintDirty.push(n)
      this.wake()
    }
  }

  wake(): void {
    if (!this.awake) {
      this.awake = true
      this.redraws = up(this.redraws)
      this.onRedraw(this)
    }
  }

  /** What the runner calls after `requestRedraw`. The graph has settled by then. */
  frame(): void {
    this.measured = 0
    this.painted = 0
    for (const n of this.layoutDirty) {
      if ((n.dirty & LAYOUT) !== 0) {
        this.measure(n)
        this.painted = up(this.painted)
      }
    }
    for (const n of this.paintDirty) {
      if (n.dirty !== 0) {
        n.dirty = 0
        this.painted = up(this.painted)
      }
    }
    empty(this.layoutDirty)
    empty(this.paintDirty)
    this.awake = false
  }

  // Measures `n` and its marked children, and places every child.
  measure(n: UiNode): void {
    n.dirty = 0
    this.measured = up(this.measured)
    const pad = toF64(n.paddingPx)
    const bound = n.bound
    const letters = bound === null ? n.label.length : bound.peek().length
    let along = toF64(letters) * toF64(n.glyph) * 0.5
    let across = letters > 0 ? toF64(n.glyph) : ZERO
    let first = true
    for (const c of n.children) {
      if ((c.dirty & LAYOUT) !== 0) {
        this.measure(c)
      }
      if (!first) {
        along = along + toF64(n.gapPx)
      }
      first = false
      c.x = pad + (n.isRow ? along : ZERO)
      c.y = pad + (n.isRow ? ZERO : along)
      along = along + (n.isRow ? c.w : c.h)
      const side = n.isRow ? c.h : c.w
      across = side > across ? side : across
    }
    const inner = pad * 2
    n.w = n.widthPx >= 0 ? toF64(n.widthPx) : (n.isRow ? along : across) + inner
    n.h = n.heightPx >= 0 ? toF64(n.heightPx) : (n.isRow ? across : along) + inner
  }
}

// The library's own root slot: an app's bridges are for the app's stores.
const UI = new Array<Ui | null>(1)

const updateInts = (_rt: Rt, n: i32): boolean => {
  const ui = UI[0]
  return ui === null ? false : ui.ints.update(n)
}
const updateBools = (_rt: Rt, n: i32): boolean => {
  const ui = UI[0]
  return ui === null ? false : ui.bools.update(n)
}
const updateTexts = (_rt: Rt, n: i32): boolean => {
  const ui = UI[0]
  return ui === null ? false : ui.texts.update(n)
}

export const makeUi = (rt: Rt): Ui => {
  const ui = new Ui(rt)
  UI[0] = ui
  return ui
}
