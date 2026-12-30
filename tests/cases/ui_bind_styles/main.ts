// nish/ui/node: what each layout setter marks, and that each bind setter lays out what
// its value setter does. Every pair below is two trees that differ in nothing but which
// setter was called, so a binding that wrote another property would move another box.
import { Ref, Rt, signal } from 'nish/signals'
import { Suite } from 'nish/testing'
import {
  ALIGN_AUTO, ALIGN_BASELINE, ALIGN_CENTER, ALIGN_END, ALIGN_START, ALIGN_STRETCH,
  FLOW_COL, FLOW_COL_REVERSE, FLOW_ROW, FLOW_ROW_REVERSE,
  PACK_AROUND, PACK_BETWEEN, PACK_CENTER, PACK_END, PACK_EVENLY, PACK_START, PACK_STRETCH,
  WRAP_LINES, WRAP_NONE, WRAP_REVERSE
} from 'nish/ui/layout'
import { makeUi, Ui, UiError, UiNode } from 'nish/ui/node'
import { Named } from '../ui_bind_setters/named'

const SUITE = new Array<Suite | null>(1)

const expect = (name: string, ok: boolean): void => {
  const t = SUITE[0]
  if (t !== null) {
    t.ok(name, ok)
  }
}

// A failure shows what it got.
const same = (name: string, got: string, want: string): void => {
  expect(got === want ? name : `${name}: got '${got}', want '${want}'`, got === want)
}

const INSIDE: string = 'n:layout'
const AROUND: string = 'n:layout page:layout'

// Two calls of one setter with one value: the first marks `first`, the second nothing.
const twice = (tree: Named, name: string, set: (n: UiNode) => void, n: UiNode, first: string): void => {
  set(n)
  same(`${name} marks`, tree.marked(), first)
  tree.frame()
  set(n)
  same(`${name} again marks nothing`, tree.marked(), '')
}

const marks = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const nodes = toI32(rt.flags.length)
  const n = tree.as('n', ui.row()).width(100).height(80)
  tree.as('page', ui.column()).child(n)
  tree.frame()
  twice(tree, 'flexCol()', (n: UiNode): void => { n.flexCol() }, n, INSIDE)
  twice(tree, 'flexRowReverse()', (n: UiNode): void => { n.flexRowReverse() }, n, INSIDE)
  twice(tree, 'flexColReverse()', (n: UiNode): void => { n.flexColReverse() }, n, INSIDE)
  twice(tree, 'flexRow()', (n: UiNode): void => { n.flexRow() }, n, INSIDE)
  twice(tree, 'flexWrap()', (n: UiNode): void => { n.flexWrap() }, n, INSIDE)
  twice(tree, 'flexWrapReverse()', (n: UiNode): void => { n.flexWrapReverse() }, n, INSIDE)
  twice(tree, 'flexNowrap()', (n: UiNode): void => { n.flexNowrap() }, n, INSIDE)
  twice(tree, 'justifyEnd()', (n: UiNode): void => { n.justifyEnd() }, n, INSIDE)
  twice(tree, 'justifyCenter()', (n: UiNode): void => { n.justifyCenter() }, n, INSIDE)
  twice(tree, 'justifyBetween()', (n: UiNode): void => { n.justifyBetween() }, n, INSIDE)
  twice(tree, 'justifyAround()', (n: UiNode): void => { n.justifyAround() }, n, INSIDE)
  twice(tree, 'justifyEvenly()', (n: UiNode): void => { n.justifyEvenly() }, n, INSIDE)
  twice(tree, 'justifyStart()', (n: UiNode): void => { n.justifyStart() }, n, INSIDE)
  twice(tree, 'itemsStart()', (n: UiNode): void => { n.itemsStart() }, n, INSIDE)
  twice(tree, 'itemsEnd()', (n: UiNode): void => { n.itemsEnd() }, n, INSIDE)
  twice(tree, 'itemsCenter()', (n: UiNode): void => { n.itemsCenter() }, n, INSIDE)
  twice(tree, 'itemsBaseline()', (n: UiNode): void => { n.itemsBaseline() }, n, INSIDE)
  twice(tree, 'itemsStretch()', (n: UiNode): void => { n.itemsStretch() }, n, INSIDE)
  twice(tree, 'contentStart()', (n: UiNode): void => { n.contentStart() }, n, INSIDE)
  twice(tree, 'contentEnd()', (n: UiNode): void => { n.contentEnd() }, n, INSIDE)
  twice(tree, 'contentCenter()', (n: UiNode): void => { n.contentCenter() }, n, INSIDE)
  twice(tree, 'contentBetween()', (n: UiNode): void => { n.contentBetween() }, n, INSIDE)
  twice(tree, 'contentAround()', (n: UiNode): void => { n.contentAround() }, n, INSIDE)
  twice(tree, 'contentEvenly()', (n: UiNode): void => { n.contentEvenly() }, n, INSIDE)
  twice(tree, 'contentStretch()', (n: UiNode): void => { n.contentStretch() }, n, INSIDE)
  twice(tree, 'gapX(3)', (n: UiNode): void => { n.gapX(3) }, n, INSIDE)
  twice(tree, 'gapY(4)', (n: UiNode): void => { n.gapY(4) }, n, INSIDE)
  twice(tree, 'paddingLeft(3)', (n: UiNode): void => { n.paddingLeft(3) }, n, AROUND)
  twice(tree, 'paddingTop(3)', (n: UiNode): void => { n.paddingTop(3) }, n, AROUND)
  twice(tree, 'paddingRight(3)', (n: UiNode): void => { n.paddingRight(3) }, n, AROUND)
  twice(tree, 'paddingBottom(3)', (n: UiNode): void => { n.paddingBottom(3) }, n, AROUND)
  twice(tree, 'border(2)', (n: UiNode): void => { n.border(2) }, n, AROUND)
  twice(tree, 'borderLeft(3)', (n: UiNode): void => { n.borderLeft(3) }, n, AROUND)
  twice(tree, 'borderTop(3)', (n: UiNode): void => { n.borderTop(3) }, n, AROUND)
  twice(tree, 'borderRight(3)', (n: UiNode): void => { n.borderRight(3) }, n, AROUND)
  twice(tree, 'borderBottom(3)', (n: UiNode): void => { n.borderBottom(3) }, n, AROUND)
  twice(tree, 'selfStart()', (n: UiNode): void => { n.selfStart() }, n, AROUND)
  twice(tree, 'selfEnd()', (n: UiNode): void => { n.selfEnd() }, n, AROUND)
  twice(tree, 'selfCenter()', (n: UiNode): void => { n.selfCenter() }, n, AROUND)
  twice(tree, 'selfBaseline()', (n: UiNode): void => { n.selfBaseline() }, n, AROUND)
  twice(tree, 'selfStretch()', (n: UiNode): void => { n.selfStretch() }, n, AROUND)
  twice(tree, 'selfAuto()', (n: UiNode): void => { n.selfAuto() }, n, AROUND)
  twice(tree, 'margin(2)', (n: UiNode): void => { n.margin(2) }, n, AROUND)
  twice(tree, 'marginLeft(3)', (n: UiNode): void => { n.marginLeft(3) }, n, AROUND)
  twice(tree, 'marginTop(3)', (n: UiNode): void => { n.marginTop(3) }, n, AROUND)
  twice(tree, 'marginRight(3)', (n: UiNode): void => { n.marginRight(3) }, n, AROUND)
  twice(tree, 'marginBottom(3)', (n: UiNode): void => { n.marginBottom(3) }, n, AROUND)
  twice(tree, 'marginLeftAuto()', (n: UiNode): void => { n.marginLeftAuto() }, n, AROUND)
  twice(tree, 'marginTopAuto()', (n: UiNode): void => { n.marginTopAuto() }, n, AROUND)
  twice(tree, 'marginRightAuto()', (n: UiNode): void => { n.marginRightAuto() }, n, AROUND)
  twice(tree, 'marginBottomAuto()', (n: UiNode): void => { n.marginBottomAuto() }, n, AROUND)
  twice(tree, 'margin(1)', (n: UiNode): void => { n.margin(1) }, n, AROUND)
  twice(tree, 'marginAuto()', (n: UiNode): void => { n.marginAuto() }, n, AROUND)
  twice(tree, 'minWidth(5)', (n: UiNode): void => { n.minWidth(5) }, n, AROUND)
  twice(tree, 'minWidthPct(5)', (n: UiNode): void => { n.minWidthPct(5.0) }, n, AROUND)
  twice(tree, 'minWidthAuto()', (n: UiNode): void => { n.minWidthAuto() }, n, AROUND)
  twice(tree, 'minHeight(5)', (n: UiNode): void => { n.minHeight(5) }, n, AROUND)
  twice(tree, 'minHeightPct(5)', (n: UiNode): void => { n.minHeightPct(5.0) }, n, AROUND)
  twice(tree, 'minHeightAuto()', (n: UiNode): void => { n.minHeightAuto() }, n, AROUND)
  twice(tree, 'maxWidth(500)', (n: UiNode): void => { n.maxWidth(500) }, n, AROUND)
  twice(tree, 'maxWidthPct(90)', (n: UiNode): void => { n.maxWidthPct(90.0) }, n, AROUND)
  twice(tree, 'maxWidthNone()', (n: UiNode): void => { n.maxWidthNone() }, n, AROUND)
  twice(tree, 'maxHeight(500)', (n: UiNode): void => { n.maxHeight(500) }, n, AROUND)
  twice(tree, 'maxHeightPct(90)', (n: UiNode): void => { n.maxHeightPct(90.0) }, n, AROUND)
  twice(tree, 'maxHeightNone()', (n: UiNode): void => { n.maxHeightNone() }, n, AROUND)
  twice(tree, 'aspectRatio(2)', (n: UiNode): void => { n.aspectRatio(2.0) }, n, AROUND)
  twice(tree, 'absolute()', (n: UiNode): void => { n.absolute() }, n, AROUND)
  twice(tree, 'left(1)', (n: UiNode): void => { n.left(1) }, n, AROUND)
  // With an inset on each axis the node is apart: nothing around it depends on where it is.
  twice(tree, 'top(1)', (n: UiNode): void => { n.top(1) }, n, INSIDE)
  twice(tree, 'right(1)', (n: UiNode): void => { n.right(1) }, n, INSIDE)
  twice(tree, 'bottom(1)', (n: UiNode): void => { n.bottom(1) }, n, INSIDE)
  twice(tree, 'leftAuto()', (n: UiNode): void => { n.leftAuto() }, n, INSIDE)
  twice(tree, 'topAuto()', (n: UiNode): void => { n.topAuto() }, n, INSIDE)
  twice(tree, 'rightAuto()', (n: UiNode): void => { n.rightAuto() }, n, AROUND)
  twice(tree, 'bottomAuto()', (n: UiNode): void => { n.bottomAuto() }, n, AROUND)
  twice(tree, 'relative()', (n: UiNode): void => { n.relative() }, n, AROUND)
  twice(tree, 'shrink(0)', (n: UiNode): void => { n.shrink(0.0) }, n, AROUND)
  twice(tree, 'widthPct(50)', (n: UiNode): void => { n.widthPct(50.0) }, n, AROUND)
  twice(tree, 'widthAuto()', (n: UiNode): void => { n.widthAuto() }, n, AROUND)
  twice(tree, 'heightPct(50)', (n: UiNode): void => { n.heightPct(50.0) }, n, AROUND)
  twice(tree, 'heightAuto()', (n: UiNode): void => { n.heightAuto() }, n, AROUND)
  twice(tree, 'basis(9)', (n: UiNode): void => { n.basis(9) }, n, AROUND)
  twice(tree, 'basisPct(9)', (n: UiNode): void => { n.basisPct(9.0) }, n, AROUND)
  twice(tree, 'basisAuto()', (n: UiNode): void => { n.basisAuto() }, n, AROUND)
  expect('none of them made a graph node', toI32(rt.flags.length) === nodes)
}

// A page of 300 by 200 with the node under test, which has two children, and one after it.
class Stage {
  readonly ui: Ui
  readonly page: UiNode
  readonly n: UiNode
  readonly a: UiNode
  readonly b: UiNode
  readonly next: UiNode

  constructor(ui: Ui) {
    this.ui = ui
    this.a = ui.text('ab cd')
    this.b = ui.row().width(20).height(10)
    this.n = ui.row().width(120).height(90).child(this.a).child(this.b)
    this.next = ui.text('next')
    this.page = ui.column().width(300).height(200).child(this.n).child(this.next)
  }

  /** Every box after a frame. */
  boxes(): string {
    this.ui.dirty.frame()
    const parts: string[] = []
    for (const n of [this.page, this.n, this.a, this.b, this.next]) {
      parts.push(`${n.x()} ${n.y()} ${n.w()} ${n.h()}`)
    }
    return parts.join(', ')
  }
}

// What a property needs around it before it shows.
const plain = (_s: Stage): void => {}
const stacked = (s: Stage): void => {
  s.n.flexCol()
}
const packedEnd = (s: Stage): void => {
  s.n.justifyEnd().itemsEnd()
}
const atEnd = (s: Stage): void => {
  s.n.selfEnd()
}
const lifted = (s: Stage): void => {
  s.n.absolute()
}
const tooTall = (s: Stage): void => {
  s.n.height(400)
}
const anyHeight = (s: Stage): void => {
  s.n.heightAuto()
}
const twoLines = (s: Stage): void => {
  s.n.flexWrap()
  s.a.width(80)
  s.b.width(80).heightAuto()
}
const tooWide = (s: Stage): void => {
  s.a.width(80)
  s.b.width(80)
}
const twoFonts = (s: Stage): void => {
  s.a.fontSize(32)
  s.b.heightAuto().child(s.ui.text('b'))
}
const inRow = (s: Stage): void => {
  s.page.flexRow()
  s.n.heightAuto()
  s.next.fontSize(40).selfBaseline()
}

const whole = (
  name: string, prep: (s: Stage) => void, set: (n: UiNode, v: i32) => void,
  bind: (n: UiNode, r: Ref<i32>) => void, from: i32, to: i32
): void => {
  const byHand = new Stage(makeUi(new Rt()))
  prep(byHand)
  set(byHand.n, from)
  const before = byHand.boxes()
  set(byHand.n, to)
  const after = byHand.boxes()
  const rt = new Rt()
  const bound = new Stage(makeUi(rt))
  prep(bound)
  const v = signal(rt, from)
  bind(bound.n, v.ref)
  same(`${name}: a binding starts at ${from}`, bound.boxes(), before)
  v.set(to)
  same(`${name}: and follows to ${to}`, bound.boxes(), after)
  expect(`${name}: which is somewhere else`, before !== after)
}

const share = (
  name: string, prep: (s: Stage) => void, set: (n: UiNode, v: f64) => void,
  bind: (n: UiNode, r: Ref<f64>) => void, from: f64, to: f64
): void => {
  const byHand = new Stage(makeUi(new Rt()))
  prep(byHand)
  set(byHand.n, from)
  const before = byHand.boxes()
  set(byHand.n, to)
  const after = byHand.boxes()
  const rt = new Rt()
  const bound = new Stage(makeUi(rt))
  prep(bound)
  const v = signal(rt, from)
  bind(bound.n, v.ref)
  same(`${name}: a binding starts at ${from}`, bound.boxes(), before)
  v.set(to)
  same(`${name}: and follows to ${to}`, bound.boxes(), after)
  expect(`${name}: which is somewhere else`, before !== after)
}

const lengths = (): void => {
  whole('basis', plain, (n: UiNode, v: i32): void => { n.basis(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindBasis(r) }, 20, 60)
  whole('width', plain, (n: UiNode, v: i32): void => { n.width(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindWidth(r) }, 50, 70)
  whole('height', plain, (n: UiNode, v: i32): void => { n.height(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindHeight(r) }, 50, 70)
  whole('minWidth', plain, (n: UiNode, v: i32): void => { n.minWidth(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindMinWidth(r) }, 10, 200)
  whole('minHeight', plain, (n: UiNode, v: i32): void => { n.minHeight(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindMinHeight(r) }, 10, 150)
  whole('maxWidth', plain, (n: UiNode, v: i32): void => { n.maxWidth(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindMaxWidth(r) }, 200, 50)
  whole('maxHeight', plain, (n: UiNode, v: i32): void => { n.maxHeight(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindMaxHeight(r) }, 150, 50)
  whole('gap', plain, (n: UiNode, v: i32): void => { n.gap(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindGap(r) }, 2, 8)
  whole('gapX', plain, (n: UiNode, v: i32): void => { n.gapX(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindGapX(r) }, 2, 8)
  whole('gapY', stacked, (n: UiNode, v: i32): void => { n.gapY(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindGapY(r) }, 2, 8)
  whole('padding', plain, (n: UiNode, v: i32): void => { n.padding(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindPadding(r) }, 1, 9)
  whole('paddingLeft', plain, (n: UiNode, v: i32): void => { n.paddingLeft(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindPaddingLeft(r) }, 1, 9)
  whole('paddingTop', plain, (n: UiNode, v: i32): void => { n.paddingTop(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindPaddingTop(r) }, 1, 9)
  whole('paddingRight', packedEnd, (n: UiNode, v: i32): void => { n.paddingRight(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindPaddingRight(r) }, 1, 9)
  whole('paddingBottom', packedEnd, (n: UiNode, v: i32): void => { n.paddingBottom(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindPaddingBottom(r) }, 1, 9)
  whole('border', plain, (n: UiNode, v: i32): void => { n.border(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindBorder(r) }, 1, 9)
  whole('borderLeft', plain, (n: UiNode, v: i32): void => { n.borderLeft(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindBorderLeft(r) }, 1, 9)
  whole('borderTop', plain, (n: UiNode, v: i32): void => { n.borderTop(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindBorderTop(r) }, 1, 9)
  whole('borderRight', packedEnd, (n: UiNode, v: i32): void => { n.borderRight(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindBorderRight(r) }, 1, 9)
  whole('borderBottom', packedEnd, (n: UiNode, v: i32): void => { n.borderBottom(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindBorderBottom(r) }, 1, 9)
  whole('margin', plain, (n: UiNode, v: i32): void => { n.margin(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindMargin(r) }, 1, 9)
  whole('marginLeft', plain, (n: UiNode, v: i32): void => { n.marginLeft(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindMarginLeft(r) }, 1, 9)
  whole('marginTop', plain, (n: UiNode, v: i32): void => { n.marginTop(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindMarginTop(r) }, 1, 9)
  whole('marginRight', atEnd, (n: UiNode, v: i32): void => { n.marginRight(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindMarginRight(r) }, 1, 9)
  whole('marginBottom', plain, (n: UiNode, v: i32): void => { n.marginBottom(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindMarginBottom(r) }, 1, 9)
  whole('left', lifted, (n: UiNode, v: i32): void => { n.left(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindLeft(r) }, 5, 30)
  whole('top', lifted, (n: UiNode, v: i32): void => { n.top(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindTop(r) }, 5, 30)
  whole('right', lifted, (n: UiNode, v: i32): void => { n.right(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindRight(r) }, 5, 30)
  whole('bottom', lifted, (n: UiNode, v: i32): void => { n.bottom(v) }, (n: UiNode, r: Ref<i32>): void => { n.bindBottom(r) }, 5, 30)
  share('grow', plain, (n: UiNode, v: f64): void => { n.grow(v) }, (n: UiNode, r: Ref<f64>): void => { n.bindGrow(r) }, 0.0, 1.0)
  share('shrink', tooTall, (n: UiNode, v: f64): void => { n.shrink(v) }, (n: UiNode, r: Ref<f64>): void => { n.bindShrink(r) }, 1.0, 0.0)
  share('basisPct', plain, (n: UiNode, v: f64): void => { n.basisPct(v) }, (n: UiNode, r: Ref<f64>): void => { n.bindBasisPct(r) }, 10.0, 50.0)
  share('widthPct', plain, (n: UiNode, v: f64): void => { n.widthPct(v) }, (n: UiNode, r: Ref<f64>): void => { n.bindWidthPct(r) }, 10.0, 50.0)
  share('heightPct', plain, (n: UiNode, v: f64): void => { n.heightPct(v) }, (n: UiNode, r: Ref<f64>): void => { n.bindHeightPct(r) }, 10.0, 50.0)
  share('minWidthPct', plain, (n: UiNode, v: f64): void => { n.minWidthPct(v) }, (n: UiNode, r: Ref<f64>): void => { n.bindMinWidthPct(r) }, 10.0, 90.0)
  share('minHeightPct', plain, (n: UiNode, v: f64): void => { n.minHeightPct(v) }, (n: UiNode, r: Ref<f64>): void => { n.bindMinHeightPct(r) }, 10.0, 90.0)
  share('maxWidthPct', plain, (n: UiNode, v: f64): void => { n.maxWidthPct(v) }, (n: UiNode, r: Ref<f64>): void => { n.bindMaxWidthPct(r) }, 90.0, 10.0)
  share('maxHeightPct', plain, (n: UiNode, v: f64): void => { n.maxHeightPct(v) }, (n: UiNode, r: Ref<f64>): void => { n.bindMaxHeightPct(r) }, 90.0, 10.0)
  share('aspectRatio', anyHeight, (n: UiNode, v: f64): void => { n.aspectRatio(v) }, (n: UiNode, r: Ref<f64>): void => { n.bindAspectRatio(r) }, 1.0, 2.0)
}

const flow = (n: UiNode, v: i32): void => {
  if (v === FLOW_ROW) {
    n.flexRow()
  } else if (v === FLOW_COL) {
    n.flexCol()
  } else if (v === FLOW_ROW_REVERSE) {
    n.flexRowReverse()
  } else if (v === FLOW_COL_REVERSE) {
    n.flexColReverse()
  }
}

const wrap = (n: UiNode, v: i32): void => {
  if (v === WRAP_NONE) {
    n.flexNowrap()
  } else if (v === WRAP_LINES) {
    n.flexWrap()
  } else if (v === WRAP_REVERSE) {
    n.flexWrapReverse()
  }
}

const justify = (n: UiNode, v: i32): void => {
  if (v === PACK_START) {
    n.justifyStart()
  } else if (v === PACK_END) {
    n.justifyEnd()
  } else if (v === PACK_CENTER) {
    n.justifyCenter()
  } else if (v === PACK_BETWEEN) {
    n.justifyBetween()
  } else if (v === PACK_AROUND) {
    n.justifyAround()
  } else if (v === PACK_EVENLY) {
    n.justifyEvenly()
  }
}

const items = (n: UiNode, v: i32): void => {
  if (v === ALIGN_STRETCH) {
    n.itemsStretch()
  } else if (v === ALIGN_START) {
    n.itemsStart()
  } else if (v === ALIGN_END) {
    n.itemsEnd()
  } else if (v === ALIGN_CENTER) {
    n.itemsCenter()
  } else if (v === ALIGN_BASELINE) {
    n.itemsBaseline()
  }
}

const content = (n: UiNode, v: i32): void => {
  if (v === PACK_START) {
    n.contentStart()
  } else if (v === PACK_END) {
    n.contentEnd()
  } else if (v === PACK_CENTER) {
    n.contentCenter()
  } else if (v === PACK_BETWEEN) {
    n.contentBetween()
  } else if (v === PACK_AROUND) {
    n.contentAround()
  } else if (v === PACK_EVENLY) {
    n.contentEvenly()
  } else if (v === PACK_STRETCH) {
    n.contentStretch()
  }
}

const self = (n: UiNode, v: i32): void => {
  if (v === ALIGN_STRETCH) {
    n.selfStretch()
  } else if (v === ALIGN_START) {
    n.selfStart()
  } else if (v === ALIGN_END) {
    n.selfEnd()
  } else if (v === ALIGN_CENTER) {
    n.selfCenter()
  } else if (v === ALIGN_BASELINE) {
    n.selfBaseline()
  } else if (v === ALIGN_AUTO) {
    n.selfAuto()
  }
}

// Each keyword of a choice from 0 up, then a number on either side of them.
const choice = (
  name: string, prep: (s: Stage) => void, set: (n: UiNode, v: i32) => void,
  bind: (n: UiNode, r: Ref<i32>) => void, count: i32
): void => {
  const rt = new Rt()
  const v = signal(rt, toI32(0))
  const bound = new Stage(makeUi(rt))
  prep(bound)
  bind(bound.n, v.ref)
  const byHand = new Stage(makeUi(new Rt()))
  prep(byHand)
  let last = ''
  for (let i: i32 = 0; i < count; i++) {
    v.set(i)
    set(byHand.n, i)
    const now = byHand.boxes()
    same(`${name}: ${i} is its keyword`, bound.boxes(), now)
    expect(`${name}: ${i} is not the one before`, now !== last)
    last = now
  }
  expect(`${name}: none was refused`, bound.n.error === UiError.None)
  v.set(count)
  expect(`${name}: ${count} is refused`, bound.n.error === UiError.BadChoice && !bound.ui.dirty.waiting)
  v.set(-1)
  expect(`${name}: so is -1`, !bound.ui.dirty.waiting)
  same(`${name}: and both leave it as it was`, bound.boxes(), last)
}

const choices = (): void => {
  choice('flow', plain, flow, (n: UiNode, r: Ref<i32>): void => { n.bindFlow(r) }, 4)
  choice('wrap', tooWide, wrap, (n: UiNode, r: Ref<i32>): void => { n.bindWrap(r) }, 3)
  choice('justify', plain, justify, (n: UiNode, r: Ref<i32>): void => { n.bindJustify(r) }, 6)
  choice('items', twoFonts, items, (n: UiNode, r: Ref<i32>): void => { n.bindItems(r) }, 5)
  choice('content', twoLines, content, (n: UiNode, r: Ref<i32>): void => { n.bindContent(r) }, 7)
  choice('self', inRow, self, (n: UiNode, r: Ref<i32>): void => { n.bindSelf(r) }, 6)
}

const lifting = (rt: Rt): void => {
  const s = new Stage(makeUi(rt))
  const on = signal(rt, false)
  s.n.bindAbsolute(on.ref)
  s.boxes()
  expect('absolute: the next node is below it', s.next.y() === 90)
  on.set(true)
  s.boxes()
  expect('absolute: then it takes no room', s.next.y() === 0)
  on.set(false)
  s.boxes()
  expect('absolute: and takes it again', s.next.y() === 90)
}

// A width in pixels and one in percent are one property.
const units = (rt: Rt): void => {
  const s = new Stage(makeUi(rt))
  const px = signal(rt, toI32(50))
  const pct = signal(rt, toF64(50))
  s.n.bindWidth(px.ref).bindWidthPct(pct.ref)
  s.boxes()
  expect('the percentage replaces the pixels', s.n.w() === 150)
  px.set(60)
  s.boxes()
  expect('and ended their binding', s.n.w() === 150)
  pct.set(10)
  s.boxes()
  expect('its own goes on', s.n.w() === 30)
  s.n.width(70)
  s.boxes()
  expect('pixels by hand replace the percentage', s.n.w() === 70)
}

// A value outside what a property can be is the nearest one that is.
const limits = (rt: Rt): void => {
  const s = new Stage(makeUi(rt))
  const start = s.boxes()
  s.n.gapX(-1).gapY(-1).border(-1).paddingLeft(-1).paddingBottom(-1)
  s.n.grow(-1).shrink(1).basis(-1).minWidth(-1).minHeight(-1).maxWidth(-1).maxHeight(-1).aspectRatio(-1)
  expect('a length below 0 is none', !s.ui.dirty.waiting)
  same('and moves nothing', s.boxes(), start)
  const nan = toF64(0) / toF64(0)
  s.n.grow(nan).aspectRatio(nan)
  expect('nor does what is not a number', !s.ui.dirty.waiting)
  s.n.grow(1e308)
  s.next.grow(1e308)
  s.boxes()
  expect('a grow without end still shares', s.n.h() + s.next.h() === 200)
}

export const main = (): i32 => {
  const t = new Suite('ui_bind_styles')
  SUITE[0] = t
  marks(new Rt())
  lengths()
  choices()
  lifting(new Rt())
  units(new Rt())
  limits(new Rt())
  return t.done()
}
