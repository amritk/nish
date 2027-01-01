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

import { Effect, Handler, Ref, Rt, Scope, Signal, signal, Store, TextBuf } from "../signals"
import { Dirty, empty, Mark } from "./dirty"
import { Picture, Shape } from "./display-list"
import { holds, isNode, NodeInput, NodeStates, Routing, UiEvent } from "./events"
import {
  ABSOLUTE,
  ALIGN_AUTO,
  ALIGN_BASELINE,
  ALIGN_CENTER,
  ALIGN_END,
  ALIGN_START,
  ALIGN_STRETCH,
  AUTO,
  BASIS,
  BORDER,
  CONTENT,
  FLOW,
  FLOW_COL,
  FLOW_COL_REVERSE,
  FLOW_ROW,
  FLOW_ROW_REVERSE,
  GAP,
  GROW,
  INSET,
  ITEMS,
  JUSTIFY,
  Layout,
  MARGIN,
  MAX,
  MIN,
  PACK_AROUND,
  PACK_BETWEEN,
  PACK_CENTER,
  PACK_END,
  PACK_EVENLY,
  PACK_START,
  PACK_STRETCH,
  PAD,
  PCT,
  RATIO,
  SELF,
  SHRINK,
  SIZE,
  WRAP,
  WRAP_LINES,
  WRAP_NONE,
  WRAP_REVERSE,
  slot,
} from "./layout"
import { Face, TextLines } from "./text"
import { lightTheme, Theme } from "./theme"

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
  /** A bound choice was not one of the numbers it can be. */
  BadChoice = 4,
  /** `states` was first asked for while a computed was running, which can make none, or its graph was closed. */
  NoStates = 5,
}

/** What an image does in a node of another shape. */
export enum Fit {
  /** It is stretched to the shape of the node. */
  Fill = 0,
  /** It keeps its shape and is as large as fits in the node, in the middle. */
  Contain = 1,
  /** It keeps its shape and fills the node, in the middle. What is outside the node is cut off. */
  Cover = 2,
}

// Which property a binding sets.
enum Prop {
  Flow,
  Wrap,
  Justify,
  Items,
  Content,
  Self,
  Grow,
  Shrink,
  Basis,
  Width,
  Height,
  MinWidth,
  MinHeight,
  MaxWidth,
  MaxHeight,
  AspectRatio,
  Gap,
  GapX,
  GapY,
  Padding,
  PaddingLeft,
  PaddingTop,
  PaddingRight,
  PaddingBottom,
  Border,
  BorderLeft,
  BorderTop,
  BorderRight,
  BorderBottom,
  Margin,
  MarginLeft,
  MarginTop,
  MarginRight,
  MarginBottom,
  Absolute,
  Left,
  Top,
  Right,
  Bottom,
  FontSize,
  Color,
  Rounded,
  Background,
  Opacity,
  Checked,
  Pressed,
  Text,
}

const NONE: f64 = 0
const FULL: f64 = 1

// The most a share or a percentage can be, so that no sum of them overflows.
const HUGE: f64 = 1e9

const atLeast = (low: i32, v: i32): i32 => (v > low ? v : low)

const orAuto = (v: i32): f64 => (v < 0 ? AUTO : toF64(v))

// NaN, which `AUTO` is too, is not above 0 either.
const amount = (v: f64): f64 => (v > 0 ? Math.min(v, HUGE) : 0)

// How far a node is moved. Further than this, no box is.
const far = (v: f64): f64 => {
  if (v >= -1e12) {
    return Math.min(v, 1e12)
  }
  // Not a number is no move.
  return v < 0 ? -1e12 : NONE
}

// The highest number of each choice.
const lastOf = (what: i32): i32 => {
  if (what === FLOW) {
    return FLOW_COL_REVERSE
  }
  if (what === WRAP) {
    return WRAP_REVERSE
  }
  if (what === JUSTIFY) {
    return PACK_EVENLY
  }
  if (what === ITEMS) {
    return ALIGN_BASELINE
  }
  return what === SELF ? ALIGN_AUTO : PACK_STRETCH
}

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
  /** What else the node does with events. `null` until a setter for that is called. @internal */
  input: NodeInput | null = null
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
  /**
   * The font of the text. With `null`, which is how a node of a `Ui` without a font
   * starts, the text is on one line in `nish/raster`'s font.
   */
  face: Face | null = null
  /** What an image shows, or `null` for one that only has a size. @internal */
  picture: Picture | null = null
  /** What `gap` was last given. */
  gapPx: i32 = 0
  /** What `padding` was last given. */
  paddingPx: i32 = 0
  /** The width that was set, or -1 when it is a percentage or as wide as the content. */
  widthPx: i32 = -1
  /** The height that was set, or -1 when it is a percentage or as high as the content. */
  heightPx: i32 = -1
  /** The font size. */
  fontPx: i32 = 16
  /** What `maxLines` was last given: 0 for as many lines as the text takes. */
  lineLimit: i32 = 0
  /** The colour of the text. */
  ink: i32 = 0
  /** The colour behind the content. Below 0, what is under the node shows there. */
  fill: i32 = -1
  /** The radius of the corners. */
  cornerPx: i32 = 0
  /** How far `shift` moves the node to the right. */
  shiftX: f64 = 0
  /** How far `shift` moves the node down. */
  shiftY: f64 = 0
  /** @internal */
  readonly id: i32
  /** @internal */
  naturalW: i32 = 0
  /** @internal */
  naturalH: i32 = 0
  /** @internal */
  fits: Fit = Fit.Fill
  /** Whether the children are side by side. Otherwise they are one below the other. */
  isRow: boolean
  /** @internal */
  isImage: boolean = false
  /** Whether the node looks checked. */
  isChecked: boolean = false
  /** Whether the node looks pressed. */
  isPressed: boolean = false
  /** Whether what is in the node is cut off at its edges. `clip` sets it. */
  isClip: boolean = false
  /** Whether the next frame moves the node to another shift. @internal */
  isShifted: boolean = false

  /** @internal */
  constructor(ui: Ui, isRow: boolean) {
    this.ui = ui
    this.isRow = isRow
    this.id = ui.layout.add(isRow ? FLOW_ROW : FLOW_COL)
  }

  /**
   * Puts the children side by side, from left to right.
   *
   * @returns the node.
   */
  flexRow(): UiNode {
    return this.take(FLOW, FLOW_ROW)
  }

  /**
   * Puts the children one below the other, from the top down.
   *
   * @returns the node.
   */
  flexCol(): UiNode {
    return this.take(FLOW, FLOW_COL)
  }

  /**
   * Puts the children side by side, from right to left.
   *
   * @returns the node.
   */
  flexRowReverse(): UiNode {
    return this.take(FLOW, FLOW_ROW_REVERSE)
  }

  /**
   * Puts the children one above the other, from the bottom up.
   *
   * @returns the node.
   */
  flexColReverse(): UiNode {
    return this.take(FLOW, FLOW_COL_REVERSE)
  }

  /**
   * Starts a new line of children where the next one does not fit.
   *
   * @returns the node.
   */
  flexWrap(): UiNode {
    return this.take(WRAP, WRAP_LINES)
  }

  /**
   * Keeps the children on one line. This is how a node starts.
   *
   * @returns the node.
   */
  flexNowrap(): UiNode {
    return this.take(WRAP, WRAP_NONE)
  }

  /**
   * As `flexWrap`, with each new line before the last one.
   *
   * @returns the node.
   */
  flexWrapReverse(): UiNode {
    return this.take(WRAP, WRAP_REVERSE)
  }

  /**
   * Puts the children at the start of their line. This is how a node starts.
   *
   * @returns the node.
   */
  justifyStart(): UiNode {
    return this.take(JUSTIFY, PACK_START)
  }

  /**
   * Puts the children at the end of their line.
   *
   * @returns the node.
   */
  justifyEnd(): UiNode {
    return this.take(JUSTIFY, PACK_END)
  }

  /**
   * Puts the children in the middle of their line.
   *
   * @returns the node.
   */
  justifyCenter(): UiNode {
    return this.take(JUSTIFY, PACK_CENTER)
  }

  /**
   * Shares the spare room of a line between its children, with none at the ends.
   *
   * @returns the node.
   */
  justifyBetween(): UiNode {
    return this.take(JUSTIFY, PACK_BETWEEN)
  }

  /**
   * Shares the spare room of a line around its children, with half as much at the ends.
   *
   * @returns the node.
   */
  justifyAround(): UiNode {
    return this.take(JUSTIFY, PACK_AROUND)
  }

  /**
   * Shares the spare room of a line between its children and the ends alike.
   *
   * @returns the node.
   */
  justifyEvenly(): UiNode {
    return this.take(JUSTIFY, PACK_EVENLY)
  }

  /**
   * Makes the children as high as their line, or as wide in a column. This is how a node starts.
   *
   * @returns the node.
   */
  itemsStretch(): UiNode {
    return this.take(ITEMS, ALIGN_STRETCH)
  }

  /**
   * Puts the children at the start of the line, across it.
   *
   * @returns the node.
   */
  itemsStart(): UiNode {
    return this.take(ITEMS, ALIGN_START)
  }

  /**
   * Puts the children at the end of the line, across it.
   *
   * @returns the node.
   */
  itemsEnd(): UiNode {
    return this.take(ITEMS, ALIGN_END)
  }

  /**
   * Puts the children in the middle of the line, across it.
   *
   * @returns the node.
   */
  itemsCenter(): UiNode {
    return this.take(ITEMS, ALIGN_CENTER)
  }

  /**
   * Lines up the first text of each child. In a column it is as `itemsStart`.
   *
   * @returns the node.
   */
  itemsBaseline(): UiNode {
    return this.take(ITEMS, ALIGN_BASELINE)
  }

  /**
   * Shares the spare room among the lines of a node that wraps. This is how a node starts.
   *
   * @returns the node.
   */
  contentStretch(): UiNode {
    return this.take(CONTENT, PACK_STRETCH)
  }

  /**
   * Puts the lines at the start.
   *
   * @returns the node.
   */
  contentStart(): UiNode {
    return this.take(CONTENT, PACK_START)
  }

  /**
   * Puts the lines at the end.
   *
   * @returns the node.
   */
  contentEnd(): UiNode {
    return this.take(CONTENT, PACK_END)
  }

  /**
   * Puts the lines in the middle.
   *
   * @returns the node.
   */
  contentCenter(): UiNode {
    return this.take(CONTENT, PACK_CENTER)
  }

  /**
   * Shares the spare room between the lines, with none at the ends.
   *
   * @returns the node.
   */
  contentBetween(): UiNode {
    return this.take(CONTENT, PACK_BETWEEN)
  }

  /**
   * Shares the spare room around the lines, with half as much at the ends.
   *
   * @returns the node.
   */
  contentAround(): UiNode {
    return this.take(CONTENT, PACK_AROUND)
  }

  /**
   * Shares the spare room between the lines and the ends alike.
   *
   * @returns the node.
   */
  contentEvenly(): UiNode {
    return this.take(CONTENT, PACK_EVENLY)
  }

  /**
   * Places the node as its parent's `items` setter says. This is how a node starts.
   *
   * @returns the node.
   */
  selfAuto(): UiNode {
    return this.take(SELF, ALIGN_AUTO)
  }

  /**
   * As the parent's `itemsStretch`, for this node alone.
   *
   * @returns the node.
   */
  selfStretch(): UiNode {
    return this.take(SELF, ALIGN_STRETCH)
  }

  /**
   * As the parent's `itemsStart`, for this node alone.
   *
   * @returns the node.
   */
  selfStart(): UiNode {
    return this.take(SELF, ALIGN_START)
  }

  /**
   * As the parent's `itemsEnd`, for this node alone.
   *
   * @returns the node.
   */
  selfEnd(): UiNode {
    return this.take(SELF, ALIGN_END)
  }

  /**
   * As the parent's `itemsCenter`, for this node alone.
   *
   * @returns the node.
   */
  selfCenter(): UiNode {
    return this.take(SELF, ALIGN_CENTER)
  }

  /**
   * As the parent's `itemsBaseline`, for this node alone.
   *
   * @returns the node.
   */
  selfBaseline(): UiNode {
    return this.take(SELF, ALIGN_BASELINE)
  }

  /**
   * Sets the share of the spare room of its line that the node takes.
   *
   * @param v - the share, against those of its siblings. A negative value or NaN counts as 0, which is none.
   * @returns the node.
   */
  grow(v: f64): UiNode {
    return this.own(GROW, amount(v))
  }

  /**
   * Sets how much of what a line lacks the node gives up. A node starts with 1.
   *
   * @param v - the share, which counts times the size the node has before. A negative value or NaN counts as 0, which is none.
   * @returns the node.
   */
  shrink(v: f64): UiNode {
    return this.own(SHRINK, amount(v))
  }

  /**
   * Sets the size along the line that `grow` and `shrink` start from.
   *
   * @param v - the pixels. A negative value is as `basisAuto`.
   * @returns the node.
   */
  basis(v: i32): UiNode {
    return this.either(BASIS, orAuto(v), AUTO)
  }

  /**
   * Sets the size along the line that `grow` and `shrink` start from as a share of the parent's content.
   *
   * @param p - the percentage, where 100 is all of it. A negative value or NaN counts as 0. In a parent whose own size depends on its content it is as `basisAuto`, until the width of a row is known, and then a share of it.
   * @returns the node.
   */
  basisPct(p: f64): UiNode {
    return this.either(BASIS, AUTO, amount(p))
  }

  /**
   * Starts from the width, or from the height in a column. This is how a node starts.
   *
   * @returns the node.
   */
  basisAuto(): UiNode {
    return this.either(BASIS, AUTO, AUTO)
  }

  /**
   * Sets the width, with the padding and the border.
   *
   * @param v - the pixels. A negative value is as `widthAuto`.
   * @returns the node.
   */
  width(v: i32): UiNode {
    this.widthPx = atLeast(-1, v)
    return this.either(SIZE, orAuto(v), AUTO)
  }

  /**
   * Sets the width, with the padding and the border as a share of the parent's content.
   *
   * @param p - the percentage, where 100 is all of it. A negative value or NaN counts as 0. In a parent whose own width depends on its content it is as `widthAuto` until that width is known, and then a share of it.
   * @returns the node.
   */
  widthPct(p: f64): UiNode {
    this.widthPx = -1
    return this.either(SIZE, AUTO, amount(p))
  }

  /**
   * Makes the node as wide as its content. This is how a node starts.
   *
   * @returns the node.
   */
  widthAuto(): UiNode {
    this.widthPx = -1
    return this.either(SIZE, AUTO, AUTO)
  }

  /**
   * Sets the height, with the padding and the border.
   *
   * @param v - the pixels. A negative value is as `heightAuto`.
   * @returns the node.
   */
  height(v: i32): UiNode {
    this.heightPx = atLeast(-1, v)
    return this.either(SIZE + 1, orAuto(v), AUTO)
  }

  /**
   * Sets the height, with the padding and the border as a share of the parent's content.
   *
   * @param p - the percentage, where 100 is all of it. A negative value or NaN counts as 0. It is as `heightAuto` in a parent whose own size depends on its content.
   * @returns the node.
   */
  heightPct(p: f64): UiNode {
    this.heightPx = -1
    return this.either(SIZE + 1, AUTO, amount(p))
  }

  /**
   * Makes the node as high as its content. This is how a node starts.
   *
   * @returns the node.
   */
  heightAuto(): UiNode {
    this.heightPx = -1
    return this.either(SIZE + 1, AUTO, AUTO)
  }

  /**
   * Sets the least width.
   *
   * @param v - the pixels. A negative value is as `minWidthAuto`.
   * @returns the node.
   */
  minWidth(v: i32): UiNode {
    return this.either(MIN, orAuto(v), AUTO)
  }

  /**
   * Sets the least width as a share of the parent's content.
   *
   * @param p - the percentage, where 100 is all of it. A negative value or NaN counts as 0. In a parent whose own width depends on its content it is as `minWidthAuto` until that width is known, and then a share of it.
   * @returns the node.
   */
  minWidthPct(p: f64): UiNode {
    return this.either(MIN, AUTO, amount(p))
  }

  /**
   * Lets the node shrink to the narrowest its content can be, and no more. This is how a node starts.
   *
   * @returns the node.
   */
  minWidthAuto(): UiNode {
    return this.either(MIN, AUTO, AUTO)
  }

  /**
   * Sets the least height.
   *
   * @param v - the pixels. A negative value is as `minHeightAuto`.
   * @returns the node.
   */
  minHeight(v: i32): UiNode {
    return this.either(MIN + 1, orAuto(v), AUTO)
  }

  /**
   * Sets the least height as a share of the parent's content.
   *
   * @param p - the percentage, where 100 is all of it. A negative value or NaN counts as 0. It is as `minHeightAuto` in a parent whose own size depends on its content.
   * @returns the node.
   */
  minHeightPct(p: f64): UiNode {
    return this.either(MIN + 1, AUTO, amount(p))
  }

  /**
   * Lets the node shrink to the height of its content, and no more. This is how a node starts.
   *
   * @returns the node.
   */
  minHeightAuto(): UiNode {
    return this.either(MIN + 1, AUTO, AUTO)
  }

  /**
   * Sets the most width.
   *
   * @param v - the pixels. A negative value is as `maxWidthNone`.
   * @returns the node.
   */
  maxWidth(v: i32): UiNode {
    return this.either(MAX, orAuto(v), AUTO)
  }

  /**
   * Sets the most width as a share of the parent's content.
   *
   * @param p - the percentage, where 100 is all of it. A negative value or NaN counts as 0. In a parent whose own width depends on its content it is as `maxWidthNone` until that width is known, and then a share of it.
   * @returns the node.
   */
  maxWidthPct(p: f64): UiNode {
    return this.either(MAX, AUTO, amount(p))
  }

  /**
   * Sets no limit to the width. This is how a node starts.
   *
   * @returns the node.
   */
  maxWidthNone(): UiNode {
    return this.either(MAX, AUTO, AUTO)
  }

  /**
   * Sets the most height.
   *
   * @param v - the pixels. A negative value is as `maxHeightNone`.
   * @returns the node.
   */
  maxHeight(v: i32): UiNode {
    return this.either(MAX + 1, orAuto(v), AUTO)
  }

  /**
   * Sets the most height as a share of the parent's content.
   *
   * @param p - the percentage, where 100 is all of it. A negative value or NaN counts as 0. It is as `maxHeightNone` in a parent whose own size depends on its content.
   * @returns the node.
   */
  maxHeightPct(p: f64): UiNode {
    return this.either(MAX + 1, AUTO, amount(p))
  }

  /**
   * Sets no limit to the height. This is how a node starts.
   *
   * @returns the node.
   */
  maxHeightNone(): UiNode {
    return this.either(MAX + 1, AUTO, AUTO)
  }

  /**
   * Sets the width for each pixel of height, for when only one of the two is known.
   *
   * @param v - the ratio, such as `16 / 9`. 0, a negative value and NaN are none, which is how a node starts.
   * @returns the node.
   */
  aspectRatio(v: f64): UiNode {
    // Its reciprocal is used as well, which is to be a number too.
    return this.own(RATIO, v > 0 ? Math.max(amount(v), 1 / HUGE) : 0)
  }

  /**
   * Sets the space between two children, along the line and across it.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  gap(v: i32): UiNode {
    const to = toF64(atLeast(0, v))
    this.gapPx = atLeast(0, v)
    const across = this.put(GAP, to)
    const down = this.put(GAP + 1, to)
    if (across || down) {
      this.ui.dirty.content(this)
    }
    return this
  }

  /**
   * Sets the space between two children that are side by side.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  gapX(v: i32): UiNode {
    if (this.put(GAP, toF64(atLeast(0, v)))) {
      this.ui.dirty.content(this)
    }
    return this
  }

  /**
   * Sets the space between two children that are one below the other.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  gapY(v: i32): UiNode {
    if (this.put(GAP + 1, toF64(atLeast(0, v)))) {
      this.ui.dirty.content(this)
    }
    return this
  }

  /**
   * Sets the space around the children, on each side.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  padding(v: i32): UiNode {
    this.paddingPx = atLeast(0, v)
    return this.inner(PAD, 4, v)
  }

  /**
   * Sets the space between the left edge and the children.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  paddingLeft(v: i32): UiNode {
    return this.inner(PAD, 1, v)
  }

  /**
   * Sets the space between the top edge and the children.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  paddingTop(v: i32): UiNode {
    return this.inner(PAD + 1, 1, v)
  }

  /**
   * Sets the space between the right edge and the children.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  paddingRight(v: i32): UiNode {
    return this.inner(PAD + 2, 1, v)
  }

  /**
   * Sets the space between the bottom edge and the children.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  paddingBottom(v: i32): UiNode {
    return this.inner(PAD + 3, 1, v)
  }

  /**
   * Sets the width of the border, on each side. It is around the padding.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  border(v: i32): UiNode {
    return this.inner(BORDER, 4, v)
  }

  /**
   * Sets the width of the left border.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  borderLeft(v: i32): UiNode {
    return this.inner(BORDER, 1, v)
  }

  /**
   * Sets the width of the top border.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  borderTop(v: i32): UiNode {
    return this.inner(BORDER + 1, 1, v)
  }

  /**
   * Sets the width of the right border.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  borderRight(v: i32): UiNode {
    return this.inner(BORDER + 2, 1, v)
  }

  /**
   * Sets the width of the bottom border.
   *
   * @param v - the pixels. A negative value counts as 0.
   * @returns the node.
   */
  borderBottom(v: i32): UiNode {
    return this.inner(BORDER + 3, 1, v)
  }

  /**
   * Sets the space the node keeps around itself, on each side.
   *
   * @param v - the pixels. A negative value pulls the neighbours closer.
   * @returns the node.
   */
  margin(v: i32): UiNode {
    return this.outer(MARGIN, 4, toF64(v))
  }

  /**
   * Shares the spare room of the parent between the four sides.
   *
   * @returns the node.
   */
  marginAuto(): UiNode {
    return this.outer(MARGIN, 4, AUTO)
  }

  /**
   * Sets the space the node keeps on its left.
   *
   * @param v - the pixels. A negative value pulls the neighbour closer.
   * @returns the node.
   */
  marginLeft(v: i32): UiNode {
    return this.outer(MARGIN, 1, toF64(v))
  }

  /**
   * Gives the left margin the spare room of the parent, shared with the other `auto` margins.
   *
   * @returns the node.
   */
  marginLeftAuto(): UiNode {
    return this.outer(MARGIN, 1, AUTO)
  }

  /**
   * Sets the space the node keeps above itself.
   *
   * @param v - the pixels. A negative value pulls the neighbour closer.
   * @returns the node.
   */
  marginTop(v: i32): UiNode {
    return this.outer(MARGIN + 1, 1, toF64(v))
  }

  /**
   * Gives the top margin the spare room of the parent, shared with the other `auto` margins.
   *
   * @returns the node.
   */
  marginTopAuto(): UiNode {
    return this.outer(MARGIN + 1, 1, AUTO)
  }

  /**
   * Sets the space the node keeps on its right.
   *
   * @param v - the pixels. A negative value pulls the neighbour closer.
   * @returns the node.
   */
  marginRight(v: i32): UiNode {
    return this.outer(MARGIN + 2, 1, toF64(v))
  }

  /**
   * Gives the right margin the spare room of the parent, shared with the other `auto` margins.
   *
   * @returns the node.
   */
  marginRightAuto(): UiNode {
    return this.outer(MARGIN + 2, 1, AUTO)
  }

  /**
   * Sets the space the node keeps below itself.
   *
   * @param v - the pixels. A negative value pulls the neighbour closer.
   * @returns the node.
   */
  marginBottom(v: i32): UiNode {
    return this.outer(MARGIN + 3, 1, toF64(v))
  }

  /**
   * Gives the bottom margin the spare room of the parent, shared with the other `auto` margins.
   *
   * @returns the node.
   */
  marginBottomAuto(): UiNode {
    return this.outer(MARGIN + 3, 1, AUTO)
  }

  /**
   * Takes the node out of its line. Its siblings do as if it were not there, and
   * `left`, `top`, `right` and `bottom` place it from the edges of the parent.
   *
   * @returns the node.
   */
  absolute(): UiNode {
    return this.isAbsolute(true)
  }

  /**
   * Puts the node back in its line. This is how a node starts.
   *
   * @returns the node.
   */
  relative(): UiNode {
    return this.isAbsolute(false)
  }

  /**
   * Sets how far an `absolute` node is from the left edge of its parent, inside the border.
   * A node in the flow ignores it.
   *
   * @param v - the pixels. A negative value is outside.
   * @returns the node.
   */
  left(v: i32): UiNode {
    return this.own(INSET, toF64(v))
  }

  /**
   * Leaves the left edge of an `absolute` node to its size and the other edges. This is how a node starts.
   *
   * @returns the node.
   */
  leftAuto(): UiNode {
    return this.own(INSET, AUTO)
  }

  /**
   * Sets how far an `absolute` node is from the top edge of its parent, inside the border.
   * A node in the flow ignores it.
   *
   * @param v - the pixels. A negative value is outside.
   * @returns the node.
   */
  top(v: i32): UiNode {
    return this.own(INSET + 1, toF64(v))
  }

  /**
   * Leaves the top edge of an `absolute` node to its size and the other edges. This is how a node starts.
   *
   * @returns the node.
   */
  topAuto(): UiNode {
    return this.own(INSET + 1, AUTO)
  }

  /**
   * Sets how far an `absolute` node is from the right edge of its parent, inside the border.
   * A node in the flow ignores it.
   *
   * @param v - the pixels. A negative value is outside.
   * @returns the node.
   */
  right(v: i32): UiNode {
    return this.own(INSET + 2, toF64(v))
  }

  /**
   * Leaves the right edge of an `absolute` node to its size and the other edges. This is how a node starts.
   *
   * @returns the node.
   */
  rightAuto(): UiNode {
    return this.own(INSET + 2, AUTO)
  }

  /**
   * Sets how far an `absolute` node is from the bottom edge of its parent, inside the border.
   * A node in the flow ignores it.
   *
   * @param v - the pixels. A negative value is outside.
   * @returns the node.
   */
  bottom(v: i32): UiNode {
    return this.own(INSET + 3, toF64(v))
  }

  /**
   * Leaves the bottom edge of an `absolute` node to its size and the other edges. This is how a node starts.
   *
   * @returns the node.
   */
  bottomAuto(): UiNode {
    return this.own(INSET + 3, AUTO)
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
   * Sets the font of the text, which then breaks into lines where the node ends. Each
   * node of a tree can have its own.
   *
   * @param face - the font. `Ui.font` sets it for every text that is made after.
   * @returns the node.
   */
  font(face: Face): UiNode {
    const now = this.face
    if (now === null || now !== face) {
      this.face = face
      this.ui.dirty.content(this)
    }
    return this
  }

  /**
   * Limits how many lines a text has. One that needs more ends in an ellipsis. It
   * changes nothing for a node without a font, whose text is on one line.
   *
   * @param v - the lines. 0 is as many as it takes, which is how a node starts, and a
   *   negative value counts as 0.
   * @returns the node.
   */
  maxLines(v: i32): UiNode {
    const to = atLeast(0, v)
    if (to !== this.lineLimit) {
      this.lineLimit = to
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
   * Sets the colour behind the content, padding and border.
   *
   * @param v - the colour, or a negative value for none, as at the start.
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
   * Rounds the corners of the background, the border and the image. The text and the
   * children are not cut off.
   *
   * @param v - the radius in pixels. A negative value counts as 0. One that does not fit
   *   the node counts as the largest that does, so half the height gives a round end.
   * @returns the node.
   */
  rounded(v: i32): UiNode {
    const to = atLeast(0, v)
    if (to !== this.cornerPx) {
      this.cornerPx = to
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
   * Moves the node, with all that is in it, from where the layout put it. Nothing is laid
   * out for it, and nothing makes room: a frame draws the node, and the pointer finds it,
   * in the new place. It is what a scrolled view does to its content.
   *
   * @param x - the pixels to the right. NaN counts as 0, and none is further than 1e12.
   * @param y - the pixels down, in the same way.
   * @returns the node.
   */
  shift(x: f64, y: f64): UiNode {
    const toX = far(x)
    const toY = far(y)
    if (toX !== this.shiftX || toY !== this.shiftY) {
      this.shiftX = toX
      this.shiftY = toY
      this.ui.dirty.shift(this)
    }
    return this
  }

  /**
   * Cuts what is in the node off at its edges: the part outside is not drawn, and the
   * pointer does not find it. The corners cut nothing off, however round they are. The
   * node's size does not change, so give it one, or `minHeight(0)` in a column that is to
   * shrink it.
   *
   * @param v - `false` to show what is outside again. This is how a node starts.
   * @returns the node.
   */
  clip(v: boolean): UiNode {
    if (v !== this.isClip) {
      this.isClip = v
      this.ui.hasClip = true
      this.ui.dirty.paint(this)
    }
    return this
  }

  /**
   * Sets what the image of the node does when the node has another shape. It is
   * `Fit.Fill` until this is called.
   *
   * @param v - what it does.
   * @returns the node.
   */
  fit(v: Fit): UiNode {
    if (v !== this.fits) {
      this.fits = v
      this.ui.dirty.paint(this)
    }
    return this
  }

  /**
   * Works out where the image goes: inside the border and the padding, as `fit` says.
   * With `Fit.Cover` that is larger than the node's own box. Empty without an image.
   *
   * @internal
   */
  imageBox(out: Shape): Shape {
    const { picture } = this
    if (picture === null) {
      return out.place(0, 0, 0, 0)
    }
    const left = this.inset(0)
    const top = this.inset(1)
    const right = this.inset(2)
    const bottom = this.inset(3)
    const w = amount(this.w() - left - right)
    const h = amount(this.h() - top - bottom)
    const x = this.x() + left
    const y = this.y() + top
    const wide = toF64(picture.width)
    const high = toF64(picture.height)
    if (this.fits === Fit.Fill || !(wide > 0) || !(high > 0)) {
      return out.place(x, y, w, h)
    }
    const byWidth = w / wide
    const byHeight = h / high
    const isByWidth = this.fits === Fit.Cover ? byWidth > byHeight : byWidth < byHeight
    const ratio = isByWidth ? byWidth : byHeight
    const imageW = wide * ratio
    const imageH = high * ratio
    return out.place(x + (w - imageW) / 2, y + (h - imageH) / 2, imageW, imageH)
  }

  /**
   * How far the content is in from one side: 0 is the left, then clockwise.
   *
   * @internal
   */
  inset(side: i32): f64 {
    return this.edge(side) + amount(this.ui.layout.length(this.id, slot(PAD, side)))
  }

  /** How thick the border is on one side: 0 is the left, then the top, the right and the bottom. @internal */
  edge(side: i32): f64 {
    return amount(this.ui.layout.length(this.id, slot(BORDER, side)))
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
    if (n.ui !== this.ui || n.parent !== null || this.topmost() === n) {
      return this.refuse(UiError.BadChild)
    }
    n.parent = this
    this.children.push(n)
    // A frame may have laid out the child as the top of a tree, in another size.
    this.ui.dirty.size(n)
    this.ui.dirty.content(this)
    return this
  }

  // A node without a parent holds this one only when it is the top of its tree.
  private topmost(): UiNode {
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
   * marks nothing. With it, the node takes the focus, and Enter and Space click it.
   *
   * @param h - the handler. One that was disposed is kept too, and its `fire` answers `false`.
   * @returns the node.
   */
  onClick(h: Handler): UiNode {
    this.ui.routing.isUsed = true
    this.click = h
    return this
  }

  /**
   * Keeps the handler that a mouse button going down on the node fires. It reads
   * the button and the place from `Ui.event`.
   *
   * @param h - the handler, in place of any before.
   * @returns the node.
   */
  onPointerDown(h: Handler): UiNode {
    this.inputs().down = h
    return this
  }

  /**
   * Keeps the handler that a mouse button coming up fires. For the left button it is
   * that of the node that took the press, wherever the pointer is by then. A window that
   * loses the focus ends the press without it.
   *
   * @param h - the handler, in place of any before.
   * @returns the node.
   */
  onPointerUp(h: Handler): UiNode {
    this.inputs().up = h
    return this
  }

  /**
   * Keeps the handler that the pointer fires as it moves over the node, or anywhere
   * from a press of the left button on the node until that button comes up.
   *
   * @param h - the handler, in place of any before.
   * @returns the node.
   */
  onPointerMove(h: Handler): UiNode {
    this.inputs().move = h
    return this
  }

  /**
   * Keeps the handler that a key fires while the node, or one in it, has the focus.
   * It is called for a press and for each repeat. With it, the node takes the focus. For a
   * key it has no use for, the handler calls `UiEvent.pass`: a scroll the node is in may
   * have one.
   *
   * @param h - the handler, in place of any before.
   * @returns the node.
   */
  onKey(h: Handler): UiNode {
    this.inputs().key = h
    return this
  }

  /**
   * Keeps the handler that the wheel fires over the node. One that does nothing with the
   * event calls `UiEvent.pass`, so that a scroll the node is in gets it.
   *
   * @param h - the handler, in place of any before.
   * @returns the node.
   */
  onWheel(h: Handler): UiNode {
    this.inputs().wheel = h
    return this
  }

  /**
   * Keeps the handler that a finger fires when it lands on the node, or in it, and moves
   * away. `UiEvent.dragX` and `dragY` say how far. The `action` is `ACTION_PRESS` for the
   * first event: the handler calls `UiEvent.pass` when it does not want this drag, and a
   * node further out may then take it. Once it did not, it gets `ACTION_MOVE` for each move
   * and `ACTION_RELEASE` as the finger lifts, unless the window loses the focus before that.
   *
   * @param h - the handler, in place of any before.
   * @returns the node.
   */
  onDrag(h: Handler): UiNode {
    this.inputs().drag = h
    return this
  }

  /** Keeps the handler that brings `Routing.shown` into view. @internal */
  onReveal(h: Handler): UiNode {
    this.inputs().reveal = h
    return this
  }

  /** Keeps the handler that edits a field's text with a key. @internal */
  onText(h: Handler): UiNode {
    this.inputs().text = h
    return this
  }

  /**
   * Says whether the pointer finds the node and what is in it. It starts as `true`.
   *
   * @param v - `false` to have the pointer find what is under them instead.
   * @returns the node.
   */
  pointerEvents(v: boolean): UiNode {
    // Hears nothing, so it must not have the app take the events a game reads itself.
    this.slots().isThrough = !v
    return this
  }

  /**
   * Lets the node take the focus without a click or key handler, and says when Tab reaches it.
   *
   * @param n - 0 for its place in the tree. The nodes above 0 come before those, the
   *   lowest first. Tab passes over one below 0, which a press and `Focus.focus` still reach.
   * @returns the node.
   */
  tabIndex(n: i32): UiNode {
    const input = this.inputs()
    input.hasTab = true
    input.tab = n
    return this
  }

  /**
   * Answers what the pointer and the keyboard do to the node, as signals to bind to.
   * They are made by the first call, so a node nobody asks has none, and they live until
   * `Rt.close`: no effect or scope that asks owns them, nor what `makeUi` ran in. A
   * computed cannot make them. When the first call is in one, or after `Rt.close`, `error`
   * is `NoStates` and the signals never change, so ask once outside it. A node that has
   * them takes a press, so `pressed` tells of one without a handler, unless a node around
   * it has a click or pointer handler: the press is then that node's.
   *
   * @returns the node's states, the same object each time while its signals live.
   */
  states(): NodeStates {
    const input = this.inputs()
    const had = input.states
    if (had !== null && had.focused.ref.live()) {
      return had
    }
    const { routing, rt } = this.ui
    if (!rt.canChange()) {
      this.refuse(UiError.NoStates)
    }
    const owner = this.ui.enterOwner()
    const made = new NodeStates(
      rt,
      holds(this, routing.over),
      holds(this, routing.held),
      isNode(routing.focused, this)
    )
    if (owner !== null) {
      owner.leave()
    }
    input.states = made
    return made
  }

  private inputs(): NodeInput {
    this.ui.routing.isUsed = true
    return this.slots()
  }

  private slots(): NodeInput {
    const had = this.input
    if (had !== null) {
      return had
    }
    const made = new NodeInput()
    this.input = made
    return made
  }

  /**
   * As `flexRow` and the ones like it, from a signal or a computed that holds one of the
   * `FLOW_` numbers of `nish/ui/layout`. Another number is refused as
   * `UiError.BadChoice` and changes nothing.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindFlow(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Flow, r)
  }

  /**
   * As `flexWrap` and the ones like it, from a signal or a computed that holds one of the
   * `WRAP_` numbers of `nish/ui/layout`. Another number is refused as
   * `UiError.BadChoice` and changes nothing.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindWrap(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Wrap, r)
  }

  /**
   * As `justifyStart` and the ones like it, from a signal or a computed that holds one of the
   * `PACK_` numbers of `nish/ui/layout`. Another number is refused as
   * `UiError.BadChoice` and changes nothing.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindJustify(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Justify, r)
  }

  /**
   * As `itemsStretch` and the ones like it, from a signal or a computed that holds one of the
   * `ALIGN_` numbers of `nish/ui/layout`. Another number is refused as
   * `UiError.BadChoice` and changes nothing.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindItems(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Items, r)
  }

  /**
   * As `contentStretch` and the ones like it, from a signal or a computed that holds one of the
   * `PACK_` numbers of `nish/ui/layout`. Another number is refused as
   * `UiError.BadChoice` and changes nothing.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindContent(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Content, r)
  }

  /**
   * As `selfAuto` and the ones like it, from a signal or a computed that holds one of the
   * `ALIGN_` numbers of `nish/ui/layout`. Another number is refused as
   * `UiError.BadChoice` and changes nothing.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindSelf(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Self, r)
  }

  /**
   * As `grow`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindGrow(r: Ref<f64>): UiNode {
    return this.bindF64(Prop.Grow, r)
  }

  /**
   * As `shrink`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindShrink(r: Ref<f64>): UiNode {
    return this.bindF64(Prop.Shrink, r)
  }

  /**
   * As `basis`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindBasis(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Basis, r)
  }

  /**
   * As `basisPct`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindBasisPct(r: Ref<f64>): UiNode {
    return this.bindF64(Prop.Basis, r)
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
   * As `widthPct`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindWidthPct(r: Ref<f64>): UiNode {
    return this.bindF64(Prop.Width, r)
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
   * As `heightPct`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindHeightPct(r: Ref<f64>): UiNode {
    return this.bindF64(Prop.Height, r)
  }

  /**
   * As `minWidth`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindMinWidth(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.MinWidth, r)
  }

  /**
   * As `minWidthPct`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindMinWidthPct(r: Ref<f64>): UiNode {
    return this.bindF64(Prop.MinWidth, r)
  }

  /**
   * As `minHeight`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindMinHeight(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.MinHeight, r)
  }

  /**
   * As `minHeightPct`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindMinHeightPct(r: Ref<f64>): UiNode {
    return this.bindF64(Prop.MinHeight, r)
  }

  /**
   * As `maxWidth`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindMaxWidth(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.MaxWidth, r)
  }

  /**
   * As `maxWidthPct`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindMaxWidthPct(r: Ref<f64>): UiNode {
    return this.bindF64(Prop.MaxWidth, r)
  }

  /**
   * As `maxHeight`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindMaxHeight(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.MaxHeight, r)
  }

  /**
   * As `maxHeightPct`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindMaxHeightPct(r: Ref<f64>): UiNode {
    return this.bindF64(Prop.MaxHeight, r)
  }

  /**
   * As `aspectRatio`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindAspectRatio(r: Ref<f64>): UiNode {
    return this.bindF64(Prop.AspectRatio, r)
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
   * As `gapX`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindGapX(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.GapX, r)
  }

  /**
   * As `gapY`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindGapY(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.GapY, r)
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
   * As `paddingLeft`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindPaddingLeft(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.PaddingLeft, r)
  }

  /**
   * As `paddingTop`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindPaddingTop(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.PaddingTop, r)
  }

  /**
   * As `paddingRight`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindPaddingRight(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.PaddingRight, r)
  }

  /**
   * As `paddingBottom`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindPaddingBottom(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.PaddingBottom, r)
  }

  /**
   * As `border`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindBorder(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Border, r)
  }

  /**
   * As `borderLeft`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindBorderLeft(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.BorderLeft, r)
  }

  /**
   * As `borderTop`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindBorderTop(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.BorderTop, r)
  }

  /**
   * As `borderRight`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindBorderRight(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.BorderRight, r)
  }

  /**
   * As `borderBottom`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindBorderBottom(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.BorderBottom, r)
  }

  /**
   * As `margin`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindMargin(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Margin, r)
  }

  /**
   * As `marginLeft`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindMarginLeft(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.MarginLeft, r)
  }

  /**
   * As `marginTop`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindMarginTop(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.MarginTop, r)
  }

  /**
   * As `marginRight`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindMarginRight(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.MarginRight, r)
  }

  /**
   * As `marginBottom`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindMarginBottom(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.MarginBottom, r)
  }

  /**
   * As `absolute` for `true` and `relative` for `false`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindAbsolute(r: Ref<boolean>): UiNode {
    return this.bindBool(Prop.Absolute, r)
  }

  /**
   * As `left`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindLeft(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Left, r)
  }

  /**
   * As `top`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindTop(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Top, r)
  }

  /**
   * As `right`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindRight(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Right, r)
  }

  /**
   * As `bottom`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindBottom(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Bottom, r)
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
   * As `rounded`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindRounded(r: Ref<i32>): UiNode {
    return this.bindI32(Prop.Rounded, r)
  }

  /**
   * As `opacity`, from a signal or a computed.
   *
   * @param r - what to follow.
   * @returns the node.
   */
  bindOpacity(r: Ref<f64>): UiNode {
    return this.bindF64(Prop.Opacity, r)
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

  private bindF64(prop: Prop, r: Ref<f64>): UiNode {
    if (this.follows(r.rt, r.live())) {
      const b = new Binding<f64>(this, prop, r)
      this.hold(prop, this.ui.f64s.effect(b, putF64), b.ran)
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

  /**
   * Makes a choice by its number.
   *
   * @internal
   */
  take(what: i32, v: i32): UiNode {
    if (v < 0 || v > lastOf(what)) {
      return this.refuse(UiError.BadChoice)
    }
    if (this.ui.layout.choose(this.id, what, v)) {
      if (what === SELF) {
        this.ui.dirty.size(this)
      } else {
        this.ui.dirty.content(this)
      }
      if (what === FLOW) {
        this.isRow = v === FLOW_ROW || v === FLOW_ROW_REVERSE
      }
    }
    return this
  }

  /** @internal */
  isAbsolute(v: boolean): UiNode {
    if (this.ui.layout.choose(this.id, ABSOLUTE, v ? 1 : 0)) {
      const { parent } = this
      const { dirty } = this.ui
      dirty.size(this)
      // The line it leaves closes, also when nothing it does from now on moves its parent.
      if (parent !== null) {
        dirty.content(parent)
      }
    }
    return this
  }

  private put(what: i32, v: f64): boolean {
    return this.ui.layout.put(this.id, what, v)
  }

  // A length the parent places the node by.
  private own(what: i32, v: f64): UiNode {
    if (this.put(what, v)) {
      this.ui.dirty.size(this)
    }
    return this
  }

  // As `own`, for a length that is pixels or a percentage, and never both.
  private either(what: i32, px: f64, share: f64): UiNode {
    const isOther = this.put(what, px)
    if (this.put(slot(what, PCT), share) || isOther) {
      this.ui.dirty.size(this)
    }
    return this
  }

  private outer(from: i32, sides: i32, v: f64): UiNode {
    let isOther = false
    for (let i: i32 = 0; i < sides && i < 4; i++) {
      isOther = this.put(slot(from, i), v) || isOther
    }
    if (isOther) {
      this.ui.dirty.size(this)
    }
    return this
  }

  // The padding and the border. The parent is marked too, even around a fixed box:
  // how far an item shrinks and the least it can be depend on both.
  private inner(from: i32, sides: i32, v: i32): UiNode {
    return this.outer(from, sides, toF64(atLeast(0, v)))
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
   * Whether the node is a fixed box: a width and a height in pixels that hold its
   * padding and border, no `grow` and no `basis`. It is not one while the layout of
   * its parent also looks at what is inside for how small it can shrink, or a row
   * above, its parent or one further up, takes its baseline through it.
   *
   * @returns `true` when nothing inside it can change its size or its place.
   */
  isFixed(): boolean {
    return this.ui.layout.isFixed(this.id)
  }

  /**
   * Where the node is, from the left edge of the window.
   *
   * @returns the pixels, as the last frame laid it out: 0 before the first.
   */
  x(): f64 {
    return this.ui.layout.box(this.id, 0)
  }

  /**
   * Where the node is, from the top edge of the window.
   *
   * @returns the pixels, as the last frame laid it out: 0 before the first.
   */
  y(): f64 {
    return this.ui.layout.box(this.id, 1)
  }

  /**
   * How wide the node is, with its padding and border.
   *
   * @returns the pixels, as the last frame laid it out: 0 before the first.
   */
  w(): f64 {
    return this.ui.layout.box(this.id, 2)
  }

  /**
   * How high the node is, with its padding and border.
   *
   * @returns the pixels, as the last frame laid it out: 0 before the first.
   */
  h(): f64 {
    return this.ui.layout.box(this.id, 3)
  }

  // How many bytes the text has. `nish/raster` draws one glyph for each.
  /** @internal */
  glyphs(): i32 {
    const bytes = this.bytes
    return bytes === null ? toI32(this.label.length) : bytes.length
  }

  /** @internal */
  glyph(i: i32): u8 {
    const { label, bytes } = this
    if (bytes !== null) {
      return bytes.byte(i)
    }
    return i >= 0 && i < toI32(label.length) ? toU8(label.charCodeAt(i)) : 0
  }

  // The text in lines, or `null` for a node without a font. The next node that is asked
  // takes the place of the answer.
  /** @internal */
  lines(room: f64): TextLines | null {
    const { face } = this
    if (face === null) {
      return null
    }
    const lines = this.ui.lines
    const count = this.glyphs()
    // Layout asks for one text at several widths, and the glyphs are the same at each.
    let isHeld = lines.isFor(face, count)
    for (let i: i32 = 0; isHeld && i < count; i++) {
      isHeld = lines.held(i) === this.glyph(i)
    }
    if (!isHeld) {
      lines.open(face)
      for (let i: i32 = 0; i < count; i++) {
        lines.byte(toI32(this.glyph(i)))
      }
      lines.close()
    }
    lines.fit(toF64(this.fontPx), room, this.lineLimit)
    return lines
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

// Gives the focus ring the colour of the theme.
const inkRing = (b: Binding<boolean>): void => {
  b.node.color(b.node.ui.theme().get().focus)
}

const putI32 = (b: Binding<i32>): void => {
  b.ran = true
  const n = b.node
  const v = b.ref.get()
  switch (b.prop) {
    case Prop.Flow:
      n.take(FLOW, v)
      break
    case Prop.Wrap:
      n.take(WRAP, v)
      break
    case Prop.Justify:
      n.take(JUSTIFY, v)
      break
    case Prop.Items:
      n.take(ITEMS, v)
      break
    case Prop.Content:
      n.take(CONTENT, v)
      break
    case Prop.Self:
      n.take(SELF, v)
      break
    case Prop.Basis:
      n.basis(v)
      break
    case Prop.Width:
      n.width(v)
      break
    case Prop.Height:
      n.height(v)
      break
    case Prop.MinWidth:
      n.minWidth(v)
      break
    case Prop.MinHeight:
      n.minHeight(v)
      break
    case Prop.MaxWidth:
      n.maxWidth(v)
      break
    case Prop.MaxHeight:
      n.maxHeight(v)
      break
    case Prop.Gap:
      n.gap(v)
      break
    case Prop.GapX:
      n.gapX(v)
      break
    case Prop.GapY:
      n.gapY(v)
      break
    case Prop.Padding:
      n.padding(v)
      break
    case Prop.PaddingLeft:
      n.paddingLeft(v)
      break
    case Prop.PaddingTop:
      n.paddingTop(v)
      break
    case Prop.PaddingRight:
      n.paddingRight(v)
      break
    case Prop.PaddingBottom:
      n.paddingBottom(v)
      break
    case Prop.Border:
      n.border(v)
      break
    case Prop.BorderLeft:
      n.borderLeft(v)
      break
    case Prop.BorderTop:
      n.borderTop(v)
      break
    case Prop.BorderRight:
      n.borderRight(v)
      break
    case Prop.BorderBottom:
      n.borderBottom(v)
      break
    case Prop.Margin:
      n.margin(v)
      break
    case Prop.MarginLeft:
      n.marginLeft(v)
      break
    case Prop.MarginTop:
      n.marginTop(v)
      break
    case Prop.MarginRight:
      n.marginRight(v)
      break
    case Prop.MarginBottom:
      n.marginBottom(v)
      break
    case Prop.Left:
      n.left(v)
      break
    case Prop.Top:
      n.top(v)
      break
    case Prop.Right:
      n.right(v)
      break
    case Prop.Bottom:
      n.bottom(v)
      break
    case Prop.FontSize:
      n.fontSize(v)
      break
    case Prop.Color:
      n.color(v)
      break
    case Prop.Rounded:
      n.rounded(v)
      break
    default:
      n.background(v)
  }
}

const putF64 = (b: Binding<f64>): void => {
  b.ran = true
  const n = b.node
  const v = b.ref.get()
  switch (b.prop) {
    case Prop.Grow:
      n.grow(v)
      break
    case Prop.Shrink:
      n.shrink(v)
      break
    case Prop.Basis:
      n.basisPct(v)
      break
    case Prop.Width:
      n.widthPct(v)
      break
    case Prop.Height:
      n.heightPct(v)
      break
    case Prop.MinWidth:
      n.minWidthPct(v)
      break
    case Prop.MinHeight:
      n.minHeightPct(v)
      break
    case Prop.MaxWidth:
      n.maxWidthPct(v)
      break
    case Prop.MaxHeight:
      n.maxHeightPct(v)
      break
    case Prop.AspectRatio:
      n.aspectRatio(v)
      break
    default:
      n.opacity(v)
  }
}

const putBool = (b: Binding<boolean>): void => {
  b.ran = true
  const n = b.node
  const v = b.ref.get()
  switch (b.prop) {
    case Prop.Absolute:
      n.isAbsolute(v)
      break
    case Prop.Checked:
      n.checked(v)
      break
    default:
      n.pressed(v)
  }
}

const putText = (b: Binding<TextBuf>): void => {
  b.ran = true
  // The bytes of a disposed `computedStr` are another's as soon as one is made.
  if (b.ref.live()) {
    b.node.showBytes(b.ref.get())
  }
}

// Runs as an effect. Node 0 owns what is made outside every scope and effect, and only
// `Rt.close` frees it.
const makeOwner = (b: Binding<boolean>): void => {
  const { ui } = b.node
  if (ui.rt.enterScope(0)) {
    ui.owner = new Scope(ui.rt)
  }
}

/** One tree's state. `makeUi` makes it. */
export class Ui {
  /** The graph its bindings are on. */
  readonly rt: Rt
  /** What the next frame redoes, and the hook that asks for one. */
  readonly dirty: Dirty
  /** Where each node is, and what measures a node without children. */
  readonly layout: Layout = new Layout()
  /** @internal */
  readonly i32s: Store<Binding<i32>>
  /** @internal */
  readonly f64s: Store<Binding<f64>>
  /** @internal */
  readonly bools: Store<Binding<boolean>>
  /** @internal */
  readonly texts: Store<Binding<TextBuf>>
  /** Every node, in the order they were made. @internal */
  readonly nodes: UiNode[] = []
  // What `viewport` was last given. A size is negative when there is no limit.
  /** @internal */
  windowW: i32 = -1
  /** @internal */
  windowH: i32 = -1
  /** @internal */
  scale: f64 = 1
  // Whether a node ever cut off what is in it. The pointer looks for one only then.
  /** @internal */
  hasClip: boolean = false
  /** The event a handler was called for. The next one overwrites it, so copy out what you keep. */
  readonly event: UiEvent = new UiEvent()
  /** @internal */
  readonly routing: Routing = new Routing()
  // The font of the texts that are made from here on.
  private face: Face | null = null
  // Lent to one text after another, to break it into lines.
  /** @internal */
  readonly lines: TextLines = new TextLines()
  // Lent to `Layout.resize` for the tops it finds, and empty between two calls.
  private readonly stale: UiNode[] = []

  // Owns what the tree makes for itself when something first asks: the states of the nodes
  // and the signal of the focus. It is the graph's own, so it ends with nothing before that.
  /** @internal */
  owner: Scope | null = null
  // The signal of `Focus.current`, one for each tree, as `routing.focused` is.
  private focus: Signal<i32> | null = null
  // The signal `theme` gives, which `makeUi` makes.
  private look: Signal<Theme> | null = null

  /** @internal */
  before: Ui | null

  /** @internal */
  constructor(rt: Rt, before: Ui | null) {
    this.rt = rt
    this.before = before
    this.dirty = new Dirty(this.layout)
    this.i32s = new Store<Binding<i32>>(rt, rt.addStore(updateI32s))
    this.f64s = new Store<Binding<f64>>(rt, rt.addStore(updateF64s))
    this.bools = new Store<Binding<boolean>>(rt, rt.addStore(updateBools))
    this.texts = new Store<Binding<TextBuf>>(rt, rt.addStore(updateTexts))
  }

  /**
   * Enters the scope of what the tree makes for itself, whatever scope or effect is current.
   *
   * @returns the scope to leave, or `null` when the graph can make nothing now.
   * @internal
   */
  enterOwner(): Scope | null {
    if (this.owner === null && this.rt.canChange()) {
      // An effect gives the current owner back as it ends, whatever its body entered. It is on
      // a store there is: with one more, a program has fewer of its own before the compiler
      // stops calling each update directly.
      const { bools, rt } = this
      const none = signal(rt, false)
      // The node is in no list, so nothing draws it or finds it.
      const b = new Binding<boolean>(new UiNode(this, true), Prop.Checked, none.ref)
      bools.effect(b, makeOwner).dispose()
      none.dispose()
    }
    const { owner } = this
    return owner !== null && owner.enter() ? owner : null
  }

  /**
   * Scrolls the views a node is in, no further than it takes to show the node. A view it
   * does not fit in shows its start. It goes by the last frame, so a node that no frame has
   * laid out yet moves nothing. `Focus.focus` and Tab call it.
   *
   * @param n - the node.
   */
  reveal(n: UiNode): void {
    if (!this.hasClip || !(n.w() > 0) || !(n.h() > 0)) {
      return
    }
    this.routing.shown.box(n)
    let at = n.parent
    while (at !== null) {
      const { input } = at
      if (input !== null) {
        const { reveal } = input
        if (reveal !== null) {
          reveal.fire()
        }
      }
      at = at.parent
    }
  }

  /**
   * The signal with the `UiNode.id` of the node with the focus, or -1.
   *
   * @internal
   */
  focusSignal(): Signal<i32> {
    const had = this.focus
    if (had !== null && had.ref.live()) {
      return had
    }
    const owner = this.enterOwner()
    const made = signal(this.rt, this.routing.focused?.id ?? toI32(-1))
    if (owner !== null) {
      owner.leave()
    }
    this.focus = made
    return made
  }

  /**
   * The theme of the tree, which `nish/ui/controls` and the focus ring follow. It is
   * `lightTheme()` until it is set. One `set` changes every control in the next frame:
   *
   *     ui.theme().set(darkTheme())
   *
   * Give it a new `Theme`: a change to a field of the one it has tells no node, though one
   * may show it later. A node of the program follows it with a computed that reads it.
   *
   * @returns the signal, which is the same one each time and is in no scope.
   */
  theme(): Signal<Theme> {
    const had = this.look
    if (had !== null && had.ref.live()) {
      return had
    }
    const owner = this.enterOwner()
    const made = signal(this.rt, lightTheme())
    if (owner !== null) {
      owner.leave()
    }
    this.look = made
    return made
  }

  /**
   * Has the colour of the focus ring follow the theme.
   *
   * @param ring - the node of the ring.
   * @internal
   */
  followFocus(ring: UiNode): void {
    const theme = this.theme()
    const owner = this.enterOwner()
    if (owner !== null) {
      // An effect and not a computed: in a program with no computed of its own, this
      // would be the first, and each of its updates would then test for one.
      const none = signal(this.rt, false)
      this.bools.effect(new Binding<boolean>(ring, Prop.Color, none.ref), inkRing)
      none.dispose()
      owner.leave()
    }
    ring.color(theme.peek().focus)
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
    const n = this.make(true)
    n.face = this.face
    return n.text(s)
  }

  /**
   * Sets the font of each text that `text` makes from here on. The nodes there are
   * keep theirs.
   *
   * @param face - the font.
   */
  font(face: Face): void {
    this.face = face
  }

  /**
   * Makes a node that shows an image. Unless its size is set, it is as large as the image.
   * With only one of the two set, or limited, the other follows, so it keeps its shape.
   *
   * @param w - the width of the image in pixels. A negative value counts as 0.
   * @param h - the height of the image in pixels. A negative value counts as 0.
   * @returns the node, which is in no tree yet.
   */
  image(w: i32, h: i32): UiNode {
    const n = this.make(true)
    n.isImage = true
    n.naturalW = atLeast(0, w)
    n.naturalH = atLeast(0, h)
    return n
  }

  /**
   * Sets the size of the window, which the top of each tree fills, and lays out
   * each tree again. Until it is called, a tree is as large as its content.
   *
   * @param w - the width in pixels, or a negative value for no limit.
   * @param h - the height in pixels, or a negative value for no limit. It is what a
   *   percentage of the top's height is of.
   * @param scale - the device pixels for each pixel. Edges are rounded to device
   *   pixels. A value that is not above 0, or is above 1000, counts as 1.
   */
  viewport(w: i32, h: i32, scale: f64): void {
    const { stale } = this
    this.windowW = w
    this.windowH = h
    this.scale = scale > 0 && scale <= 1000 ? scale : 1
    this.layout.resize(w, h, scale, stale)
    for (const n of stale) {
      this.dirty.content(n)
    }
    empty(stale)
  }

  // Marked from the start, or a node that keeps every default would never be laid out.
  private make(isRow: boolean): UiNode {
    const n = new UiNode(this, isRow)
    this.nodes.push(n)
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
  // Made here: a computed that is the first to ask for it could not make a signal.
  ui.theme()
  return ui
}
