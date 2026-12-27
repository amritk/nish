// nish/ui/paint: which part of the window each kind of change is damage in.
import { Rt } from 'nish/signals'
import { Suite } from 'nish/testing'
import { Measured } from 'nish/ui/layout'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { Paint } from 'nish/ui/paint'
import { CpuPainter } from 'nish/ui/paint-cpu'

const WIDE: i32 = 100
const HIGH: i32 = 60

// The damage of one frame, as `left,top,right,bottom` for each rectangle.
const frame = (paint: Paint): string => {
  paint.ui.dirty.frame()
  paint.update(WIDE, HIGH)
  const parts: string[] = []
  for (let i: i32 = 0; i < paint.damageCount; i++) {
    parts.push(`${paint.damageLeft(i)},${paint.damageTop(i)},${paint.damageRight(i)},${paint.damageBottom(i)}`)
  }
  return parts.join(' ')
}

const at = (ui: Ui, x: i32, y: i32, side: i32): UiNode =>
  ui.row().absolute().left(x).top(y).width(side).height(side).background(0x203040)

const LINE: string = 'the quick brown fox jumps over the lazy dog, and then it does so again, and again'

const isEqual = (a: CpuPainter, b: CpuPainter): boolean => {
  for (let y: i32 = 0; y < HIGH; y++) {
    for (let x: i32 = 0; x < WIDE; x++) {
      if (a.pixel(x, y) !== b.pixel(x, y)) {
        return false
      }
    }
  }
  return true
}

const changes = (t: Suite): void => {
  const ui = makeUi(new Rt())
  const board = ui.row().width(WIDE).height(HIGH)
  const dot = at(ui, 10, 10, 8)
  const inner = at(ui, 20, 0, 4)
  board.child(dot.child(inner))
  const paint = new Paint(ui)
  t.eqStr('the first frame is the whole window', frame(paint), '0,0,100,60')
  t.eqStr('a frame that changed nothing has no damage', frame(paint), '')
  dot.background(0xff0000)
  t.eqStr('a colour is damage in its own box', frame(paint), '10,10,18,18')
  paint.update(WIDE, HIGH)
  t.eqI32('and a second update finds none', paint.damageCount, 0)
  dot.color(0x00ff00)
  t.eqStr('a colour that shows nowhere is no damage', frame(paint), '')
  dot.left(50)
  t.eqStr('a move is damage where it was and where it is, children too', frame(paint), '10,10,18,18 50,10,58,18 30,10,34,14 70,10,74,14')
  dot.left(50).top(12)
  t.eqStr('rectangles that meet are one', frame(paint), '50,10,58,20 70,10,74,16')
  dot.opacity(0.5)
  t.eqStr('opacity is damage in what the node holds', frame(paint), '50,12,58,20 70,12,74,16')
  dot.background(-1)
  t.eqStr('a background taken away is damage where it was', frame(paint), '50,12,58,20')
  dot.borderBottom(1)
  t.eqStr('a border is damage in the box', frame(paint), '50,12,58,20')
  inner.text('hi').fontSize(8)
  t.eqStr('text is damage past the box it does not fit', frame(paint), '70,12,82,20')
  const late = at(ui, 90, 50, 20)
  board.child(late)
  t.eqStr('a node made later is damage, cut to the window', frame(paint), '90,50,100,60')
  late.left(200)
  frame(paint)
  late.left(300)
  t.eqStr('one that moves outside the window is none', frame(paint), '')
  late.left(0).top(0).opacity(0.5)
  const loose = ui.row().width(6).height(6).background(0x203040)
  frame(paint)
  late.child(loose)
  t.eqStr('a node put in another is damage, for what it is drawn after and under', frame(paint), '0,0,6,6')
}

const windows = (t: Suite): void => {
  const ui = makeUi(new Rt())
  const dot = at(ui, 1, 1, 2)
  ui.row().width(WIDE).height(HIGH).child(dot)
  const paint = new Paint(ui)
  frame(paint)
  paint.backdrop = 0x101010
  t.eqStr('a new backdrop is the whole window', frame(paint), '0,0,100,60')
  dot.background(0xff0000)
  ui.dirty.frame()
  t.eqStr('and so is a frame that was missed', frame(paint), '0,0,100,60')
  paint.update(WIDE, 30)
  t.ok('and a new size', paint.damageCount === 1 && paint.damageBottom(0) === 30)
  frame(paint)
  ui.viewport(50, 30, 2)
  t.eqStr('and a new scale', frame(paint), '0,0,100,60')
  dot.background(0x00ff00)
  t.eqStr('which damage is measured in', frame(paint), '2,2,6,6')
  t.ok('a rectangle that is not there has no size', paint.damageRight(1) === 0 && paint.damageRight(-1) === 0)
  const small = new Paint(makeUi(new Rt()))
  small.backdrop = 0
  small.ui.dirty.frame()
  small.update(0, 0)
  t.eqI32('the first update makes the list, even of an empty black window', small.list.length, 1)
}

const many = (t: Suite): void => {
  const ui = makeUi(new Rt())
  const board = ui.row().width(WIDE).height(HIGH)
  const dots: UiNode[] = []
  for (let i: i32 = 0; i < 9; i++) {
    const dot = at(ui, i * 10, 0, 5)
    dots.push(dot)
    board.child(dot)
  }
  const paint = new Paint(ui)
  frame(paint)
  let seen: i32 = 0
  for (const dot of dots) {
    if (seen < 8) {
      seen++
      dot.background(0xff0000)
    }
  }
  frame(paint)
  t.eqI32('eight rectangles are kept apart', paint.damageCount, 8)
  for (const dot of dots) {
    dot.background(0x00ff00)
  }
  t.eqStr('nine are the whole window', frame(paint), '0,0,100,60')
  t.ok('and the eight of the frame before are gone', paint.damageRight(1) === 0 && paint.damageBottom(1) === 0)
}

const joins = (t: Suite): void => {
  const ui = makeUi(new Rt())
  const one = at(ui, 0, 0, 10)
  const two = at(ui, 20, 0, 10)
  const three = at(ui, 40, 0, 10)
  const bar = ui.row().absolute().top(4).width(60).height(2)
  ui.row().width(WIDE).height(HIGH).child(one).child(two).child(three).child(bar)
  const paint = new Paint(ui)
  frame(paint)
  one.background(1)
  two.background(1)
  three.background(1)
  bar.background(1)
  t.eqStr('one across three others takes them all in', frame(paint), '0,0,60,10')
  paint.walk(0)
  t.ok('all that was drawn there is walked', paint.spanCount > 0 && paint.spanLength(0) > 0)
  t.ok('a span that is not there is empty', paint.spanLength(-1) === 0 && paint.spanLength(paint.spanCount) === 0)
  one.opacity(0)
  frame(paint)
  paint.walk(0)
  let ops: i32 = 0
  for (let k: i32 = 0; k < paint.spanCount; k++) {
    const length = paint.spanLength(k)
    if (ops < 1000 && length > 0 && length < 1000) {
      ops += length
    }
  }
  t.eqI32('nothing of a node with no opacity is walked', ops, 1)
  t.ok('the one op walked is past the first of the list', paint.spanStart(0) > 0)
  paint.walk(7)
  t.ok('a walk of no rectangle finds nothing, and nothing of the walk before', paint.spanCount === 0 && paint.spanStart(0) === 0 && paint.spanLength(0) === 0)
}

// Nodes that need more ops, and text that needs more bytes, move to the end of
// the list. What they leave behind is taken out, and nothing is drawn wrong.
const grows = (t: Suite): void => {
  const ui = makeUi(new Rt())
  const board = ui.row().width(WIDE).height(HIGH)
  const dots: UiNode[] = []
  for (let i: i32 = 0; i < 40; i++) {
    const dot = at(ui, i * 2, i, 6)
    dots.push(dot)
    board.child(dot)
  }
  const line = ui.text('').absolute().fontSize(8)
  board.child(line)
  const paint = new Paint(ui)
  const kept = new CpuPainter()
  const fresh = new CpuPainter()
  if (!kept.resize(WIDE, HIGH) || !fresh.resize(WIDE, HIGH)) {
    return
  }
  let ops: i32 = 0
  let bytes: i32 = 0
  let isRight = true
  for (let step: i32 = 0; step < 80; step++) {
    if (step === 1) {
      for (const dot of dots) {
        dot.border(1)
      }
    } else if (step === 2) {
      for (const dot of dots) {
        dot.opacity(0.5)
      }
    } else if (step === 3) {
      for (const dot of dots) {
        dot.text('x').color(0xff0000)
      }
    }
    line.text(LINE.substring(0, step))
    ui.dirty.frame()
    paint.update(WIDE, HIGH)
    kept.repaint(paint)
    const all = new Paint(ui)
    all.update(WIDE, HIGH)
    fresh.repaint(all)
    isRight = isRight && isEqual(kept, fresh)
    ops = Math.max(ops, paint.list.length)
    bytes = Math.max(bytes, paint.list.byteLength)
  }
  t.ok('ops that nothing uses are taken out', ops > 200 && ops < 400)
  t.ok('and so are bytes', bytes > 1000 && bytes < 1500)
  t.ok('and the picture stays right', isRight)
}

const LATE = new Array<UiNode | null>(1)

const recolours = (_n: UiNode, _room: f64, out: Measured): void => {
  const n = LATE[0]
  if (n !== null) {
    n.background(0xff0000)
  }
  out.w = 4
  out.h = 4
}

const late = (t: Suite): void => {
  const ui = makeUi(new Rt())
  const dot = at(ui, 40, 40, 4)
  const leaf = ui.row().absolute()
  ui.row().width(WIDE).height(HIGH).child(dot)
  const paint = new Paint(ui)
  const painter = new CpuPainter()
  if (!painter.resize(WIDE, HIGH)) {
    return
  }
  frame(paint)
  painter.repaint(paint)
  ui.layout.measure = recolours
  LATE[0] = dot
  leaf.fontSize(20)
  frame(paint)
  painter.repaint(paint)
  t.eqI32('a colour set while a frame is laid out is not drawn in it', painter.pixel(41, 41), 0x203040)
  t.eqStr('but in the next one', frame(paint), '40,40,44,44')
  painter.repaint(paint)
  t.eqI32('where it shows', painter.pixel(41, 41), 0xff0000)
  painter.clear(0x00ff00)
  t.eqI32('and what is drawn after that has the whole picture', painter.pixel(0, 0), 0x00ff00)
}

export const main = (): i32 => {
  const t = new Suite('ui_paint_damage')
  changes(t)
  windows(t)
  many(t)
  joins(t)
  grows(t)
  late(t)
  return t.done()
}
