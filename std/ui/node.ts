/**
 * `nish/ui/node` — the retained tree a native UI is made of. A `UiNode` has two
 * setters for each property: `gap(8)` sets a value, and `bindGap(ref)` follows a
 * signal or a computed from `nish/signals`.
 *
 *     import { Rt, signal } from "nish/signals"
 *     import { makeUi } from "nish/ui/node"
 *
 *     export const main = (): i32 => {
 *       const rt = new Rt()
 *       const ui = makeUi(rt)
 *       const ink = signal(rt, 0x202020)
 *       const title = ui.text("Inbox").fontSize(24).bindColor(ink.ref)
 *       const page = ui.column().padding(16).gap(8).child(title)
 *       ui.dirty.frame()
 *       ink.set(0x808080)
 *       console.log(title.ink === 0x808080)   // true
 *       ui.dirty.frame()
 *       console.log(ui.dirty.painted.length)  // 1, the title
 *       console.log(ui.dirty.laidOut.length)  // 0
 *       return page.children.length === 1 ? 0 : 1
 *     }
 *
 * **A setter compares.** Setting the value a property has marks nothing, and a
 * binding calls the same setter, so a signal that did not change what is shown
 * asks for no frame. `bindText` is the exception: it marks each time it runs.
 * `nish/ui/dirty` has the rule for what each change marks.
 *
 * **A binding is an effect** in the scope that is current when the bind setter
 * runs. It ends with that scope or, when an effect made it, as soon as that
 * effect runs again. The property then keeps its last value. Setting a value by
 * hand does not end a binding: the next change of what it follows sets the
 * property again. Binding a property a second time does end the first binding.
 *
 * **A setter never fails and never stops the program.** One that was refused
 * changes nothing, answers the node so that the chain goes on, and leaves the
 * reason in `UiNode.error`.
 */

import { Effect, Handler, Ref, Rt, Store, TextBuf } from "../signals"
import { Dirty, Mark } from "./dirty"

/** Why a node refused a setter. */
export enum UiError {
  /** Nothing was refused. */
  None = 0,
  /** The `Ref` was disposed, its graph was closed, or it is on another graph than the node's `Ui`. */
  DeadRef = 1,
  /** The binding could not be made, because a computed was running. */
  NoBinding = 2,
  /** The child has a parent already, holds this node, or belongs to another `Ui`. */
  BadChild = 3,
}

// Which property a binding sets.
enum Prop {
  Gap,
  Padding,
  Width,
  Height,
  Flex,
  FontSize,
  Color,
  Background,
  Opacity,
  Checked,
  Pressed,
  Text,
}

const AUTO: i32 = -1
const NONE: f64 = 0
const FULL: f64 = 1

const atLeast = (low: i32, v: i32): i32 => (v > low ? v : low)

// The binding a property has now.
class Bound {
  prop: Prop
  effect: Effect

  constructor(prop: Prop, effect: Effect) {
    this.prop = prop
    this.effect = effect
  }
}

/**
 * A node of the tree. `Ui.row`, `Ui.column` and `Ui.text` make one.
 *
 * The fields are for reading: set a property with its setter, which marks what
 * the change touches. Lengths are in pixels.
 */
export class UiNode {
  /** The tree's state. */
  readonly ui: Ui
  /** The node that holds this one. */
  parent: UiNode | null = null
  /** The nodes in this one, in order. */
  readonly children: UiNode[] = []
  /** The handler `onClick` set. */
  click: Handler | null = null

  private label: string = ""
  // `bytes` is set while a binding decides the text. `room` is where they are, and
  // stays when `text` takes over, so that the binding's next run makes no other.
  private bytes: TextBuf | null = null
  private room: TextBuf | null = null
  /** @internal */
  readonly bindings: Bound[] = []

  /** The opacity, from 0 to 1. */
  alpha: f64 = 1
  /** What the node waits for. A frame clears it. */
  mark: Mark = Mark.None
  /** Why the first setter that was refused was. */
  error: UiError = UiError.None
  /** The space between two children. */
  gapPx: i32 = 0
  /** The space around the children. */
  paddingPx: i32 = 0
  /** The width, or -1 for as wide as the content. */
  widthPx: i32 = -1
  /** The height, or -1 for as high as the content. */
  heightPx: i32 = -1
  /** The share of the parent's spare room the node takes, or 0 for none. */
  flexShare: i32 = 0
  /** The font size. */
  fontPx: i32 = 16
  /** The colour of the text. */
  ink: i32 = 0
  /** The colour behind the content. */
  fill: i32 = 0
  /** Whether the children are side by side. Otherwise they are one below the other. */
  readonly isRow: boolean
  /** Whether the node looks checked. */
  isChecked: boolean = false
  /** Whether the node looks pressed. */
  isPressed: boolean = false

  /** @internal */
  constructor(ui: Ui, isRow: boolean) {
    this.ui = ui
    this.isRow = isRow
  }

  /**
   * Sets the space between two children.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  gap(v: i32): UiNode {
    const to = atLeast(0, v)
    if (to !== this.gapPx) {
      this.gapPx = to
      this.ui.dirty.content(this)
    }
    return this
  }

  /**
   * Sets the space around the children.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  padding(v: i32): UiNode {
    const to = atLeast(0, v)
    if (to !== this.paddingPx) {
      this.paddingPx = to
      this.ui.dirty.content(this)
    }
    return this
  }

  /**
   * Sets the width.
   *
   * @param v - the pixels, or a negative value for as wide as the content.
   * @returns the node.
   */
  width(v: i32): UiNode {
    const to = atLeast(AUTO, v)
    if (to !== this.widthPx) {
      this.widthPx = to
      this.ui.dirty.size(this)
    }
    return this
  }

  /**
   * Sets the height.
   *
   * @param v - the pixels, or a negative value for as high as the content.
   * @returns the node.
   */
  height(v: i32): UiNode {
    const to = atLeast(AUTO, v)
    if (to !== this.heightPx) {
      this.heightPx = to
      this.ui.dirty.size(this)
    }
    return this
  }

  /**
   * Sets the share of the parent's spare room the node takes.
   *
   * @param v - the share, against those of its siblings. A negative value counts as 0, which is none.
   * @returns the node.
   */
  flex(v: i32): UiNode {
    const to = atLeast(0, v)
    if (to !== this.flexShare) {
      this.flexShare = to
      this.ui.dirty.size(this)
    }
    return this
  }

  /**
   * Sets the font size.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  fontSize(v: i32): UiNode {
    const to = atLeast(0, v)
    if (to !== this.fontPx) {
      this.fontPx = to
      this.ui.dirty.content(this)
    }
    return this
  }

  /**
   * Sets the colour of the text.
   *
   * @param v - the colour.
   * @returns the node.
   */
  color(v: i32): UiNode {
    if (v !== this.ink) {
      this.ink = v
      this.ui.dirty.paint(this)
    }
    return this
  }

  /**
   * Sets the colour behind the content.
   *
   * @param v - the colour.
   * @returns the node.
   */
  background(v: i32): UiNode {
    if (v !== this.fill) {
      this.fill = v
      this.ui.dirty.paint(this)
    }
    return this
  }

  /**
   * Sets the opacity.
   *
   * @param v - from 0 to 1. A value outside counts as the nearer end, and NaN as 0.
   * @returns the node.
   */
  opacity(v: f64): UiNode {
    let to = NONE
    if (v >= FULL) {
      to = FULL
    } else if (v > NONE) {
      to = v
    }
    if (to !== this.alpha) {
      this.alpha = to
      this.ui.dirty.paint(this)
    }
    return this
  }

  /**
   * Sets whether the node looks checked.
   *
   * @param v - `true` for the checked look.
   * @returns the node.
   */
  checked(v: boolean): UiNode {
    if (v !== this.isChecked) {
      this.isChecked = v
      this.ui.dirty.paint(this)
    }
    return this
  }

  /**
   * Sets whether the node looks pressed.
   *
   * @param v - `true` for the pressed look.
   * @returns the node.
   */
  pressed(v: boolean): UiNode {
    if (v !== this.isPressed) {
      this.isPressed = v
      this.ui.dirty.paint(this)
    }
    return this
  }

  /**
   * Sets the text.
   *
   * @param s - the text.
   * @returns the node.
   */
  text(s: string): UiNode {
    const changed = s !== this.shown()
    this.bytes = null
    this.label = s
    if (changed) {
      this.ui.dirty.content(this)
    }
    return this
  }

  /**
   * Adds a node after the children there are.
   *
   * @param n - the child. One that has a parent, holds this node or belongs to
   *   another `Ui` is refused as `UiError.BadChild`.
   * @returns this node, not the child.
   */
  child(n: UiNode): UiNode {
    if (n.ui !== this.ui || n.parent !== null || this.top() === n) {
      return this.refuse(UiError.BadChild)
    }
    n.parent = this
    this.children.push(n)
    this.ui.dirty.content(this)
    return this
  }

  // A node without a parent holds this one only when it is the top of its tree.
  private top(): UiNode {
    let at: UiNode = this
    let above = at.parent
    while (above !== null) {
      at = above
      above = at.parent
    }
    return at
  }

  /**
   * Keeps the handler a click on the node fires, in place of any before. It
   * marks nothing.
   *
   * @param h - the handler. One that was disposed is kept too, and its `fire` answers `false`.
   * @returns the node.
   */
  onClick(h: Handler): UiNode {
    this.click = h
    return this
  }

  /**
   * As `gap`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindGap(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Gap, r)
  }

  /**
   * As `padding`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindPadding(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Padding, r)
  }

  /**
   * As `width`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindWidth(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Width, r)
  }

  /**
   * As `height`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindHeight(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Height, r)
  }

  /**
   * As `flex`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindFlex(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Flex, r)
  }

  /**
   * As `fontSize`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindFontSize(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.FontSize, r)
  }

  /**
   * As `color`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindColor(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Color, r)
  }

  /**
   * As `background`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindBackground(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Background, r)
  }

  /**
   * As `opacity`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindOpacity(r: Ref<f64>): UiNode {
    if (this.follows(r.rt, r.live())) {
      const b = new Binding<f64>(this, Prop.Opacity, r)
      this.hold(Prop.Opacity, this.ui.f64s.effect(b, putF64), b.ran)
    }
    return this
  }

  /**
   * As `checked`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindChecked(r: Ref<boolean>): UiNode {
    return this.bindBool(Prop.Checked, r)
  }

  /**
   * As `pressed`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindPressed(r: Ref<boolean>): UiNode {
    return this.bindBool(Prop.Pressed, r)
  }

  /**
   * As `text`, from a `Text` or a `computedStr`. The node copies the bytes, so
   * it still shows them after the text is disposed. It does not compare them:
   * each edit of a `Text` marks the node, and so does a batch whose edits undo
   * each other.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindText(r: Ref<TextBuf>): UiNode {
    if (this.follows(r.rt, r.live())) {
      const b = new Binding<TextBuf>(this, Prop.Text, r)
      this.hold(Prop.Text, this.ui.texts.effect(b, putText), b.ran)
    }
    return this
  }

  private bindI32(prop: Prop, r: Ref<i32>): UiNode {
    if (this.follows(r.rt, r.live())) {
      const b = new Binding<i32>(this, prop, r)
      this.hold(prop, this.ui.i32s.effect(b, putI32), b.ran)
    }
    return this
  }

  private bindBool(prop: Prop, r: Ref<boolean>): UiNode {
    if (this.follows(r.rt, r.live())) {
      const b = new Binding<boolean>(this, prop, r)
      this.hold(prop, this.ui.bools.effect(b, putBool), b.ran)
    }
    return this
  }

  private refuse(why: UiError): UiNode {
    if (this.error === UiError.None) {
      this.error = why
    }
    return this
  }

  private follows(rt: Rt, live: boolean): boolean {
    if (live && rt === this.ui.rt) {
      return true
    }
    this.refuse(UiError.DeadRef)
    return false
  }

  // Keeps the property's new binding and ends the one before. An effect that
  // did not run could not be made, and then the one before goes on.
  private hold(prop: Prop, effect: Effect, ran: boolean): void {
    if (!ran) {
      this.refuse(UiError.NoBinding)
      return
    }
    for (const b of this.bindings) {
      if (b.prop === prop) {
        b.effect.dispose()
        b.effect = effect
        return
      }
    }
    this.bindings.push(new Bound(prop, effect))
  }

  /** @internal */
  showBytes(t: TextBuf): void {
    const to = this.room ?? new TextBuf()
    this.room = to
    to.take(t)
    this.bytes = to
    this.ui.dirty.content(this)
  }

  /**
   * Whether the node is a fixed box: a width and a height, and no flex.
   *
   * @returns `true` when nothing inside it can change its size.
   */
  isFixed(): boolean {
    return this.widthPx >= 0 && this.heightPx >= 0 && this.flexShare === 0
  }

  /**
   * The text the node shows.
   *
   * @returns the text. It is a new string when the text is bound.
   */
  shown(): string {
    const bytes = this.bytes
    return bytes === null ? this.label : bytes.toStr()
  }
}

// What a binding's effect is given. `ran` tells an effect that was made from one
// that was not, which a handle does not say.
class Binding<T> {
  node: UiNode
  prop: Prop
  ref: Ref<T>
  ran: boolean = false

  constructor(node: UiNode, prop: Prop, ref: Ref<T>) {
    this.node = node
    this.prop = prop
    this.ref = ref
  }
}

const putI32 = (b: Binding<i32>): void => {
  b.ran = true
  const n = b.node
  const v = b.ref.get()
  switch (b.prop) {
    case Prop.Gap:
      n.gap(v)
      break
    case Prop.Padding:
      n.padding(v)
      break
    case Prop.Width:
      n.width(v)
      break
    case Prop.Height:
      n.height(v)
      break
    case Prop.Flex:
      n.flex(v)
      break
    case Prop.FontSize:
      n.fontSize(v)
      break
    case Prop.Color:
      n.color(v)
      break
    default:
      n.background(v)
  }
}

const putF64 = (b: Binding<f64>): void => {
  b.ran = true
  b.node.opacity(b.ref.get())
}

const putBool = (b: Binding<boolean>): void => {
  b.ran = true
  const v = b.ref.get()
  if (b.prop === Prop.Checked) {
    b.node.checked(v)
  } else {
    b.node.pressed(v)
  }
}

const putText = (b: Binding<TextBuf>): void => {
  b.ran = true
  // The bytes of a disposed `computedStr` are another's as soon as one is made.
  if (b.ref.live()) {
    b.node.showBytes(b.ref.get())
  }
}

/** One tree's state. `makeUi` makes it. */
export class Ui {
  /** The graph its bindings are on. */
  readonly rt: Rt
  /** What the next frame redoes, and the hook that asks for one. */
  readonly dirty: Dirty = new Dirty()
  /** @internal */
  readonly i32s: Store<Binding<i32>>
  /** @internal */
  readonly f64s: Store<Binding<f64>>
  /** @internal */
  readonly bools: Store<Binding<boolean>>
  /** @internal */
  readonly texts: Store<Binding<TextBuf>>

  /** @internal */
  before: Ui | null

  /** @internal */
  constructor(rt: Rt, before: Ui | null) {
    this.rt = rt
    this.before = before
    this.i32s = new Store<Binding<i32>>(rt, rt.addStore(updateI32s))
    this.f64s = new Store<Binding<f64>>(rt, rt.addStore(updateF64s))
    this.bools = new Store<Binding<boolean>>(rt, rt.addStore(updateBools))
    this.texts = new Store<Binding<TextBuf>>(rt, rt.addStore(updateTexts))
  }

  /**
   * Makes a node whose children are side by side.
   *
   * @returns the node, which is in no tree yet.
   */
  row(): UiNode {
    return this.make(true)
  }

  /**
   * Makes a node whose children are one below the other.
   *
   * @returns the node, which is in no tree yet.
   */
  column(): UiNode {
    return this.make(false)
  }

  /**
   * Makes a node that shows a text.
   *
   * @param s - the text. Pass `""` when `bindText` follows.
   * @returns the node, which is in no tree yet.
   */
  text(s: string): UiNode {
    return this.make(true).text(s)
  }

  // Marked from the start, or a node that keeps every default would never be laid out.
  private make(isRow: boolean): UiNode {
    const n = new UiNode(this, isRow)
    this.dirty.content(n)
    return n
  }
}

// A bridge is a function without a context, so it finds its `Ui` here by the
// graph that calls it. One graph has one `Ui`, and each points at the next one to
// look at. The one that was found goes first: a closed graph stays in the list, and
// each run of a binding would otherwise pass every one closed since.
const LAST = new Array<Ui | null>(1)

const onGraph = (rt: Rt): Ui | null => {
  const first = LAST[0]
  let at = first
  let passed: Ui | null = null
  while (at !== null && at.rt !== rt) {
    passed = at
    at = at.before
  }
  if (at !== null && passed !== null) {
    passed.before = at.before
    at.before = first
    LAST[0] = at
  }
  return at
}

const updateI32s = (rt: Rt, n: i32): boolean => {
  const ui = onGraph(rt)
  return ui !== null && ui.i32s.update(n)
}

const updateF64s = (rt: Rt, n: i32): boolean => {
  const ui = onGraph(rt)
  return ui !== null && ui.f64s.update(n)
}

const updateBools = (rt: Rt, n: i32): boolean => {
  const ui = onGraph(rt)
  return ui !== null && ui.bools.update(n)
}

const updateTexts = (rt: Rt, n: i32): boolean => {
  const ui = onGraph(rt)
  return ui !== null && ui.texts.update(n)
}

/**
 * The `Ui` of a graph, made at the first call.
 *
 * @param rt - the graph its bindings go on.
 * @returns the `Ui`: a second call with one graph answers the same.
 */
export const makeUi = (rt: Rt): Ui => {
  const made = onGraph(rt)
  if (made !== null) {
    return made
  }
  const ui = new Ui(rt, LAST[0])
  LAST[0] = ui
  return ui
}
