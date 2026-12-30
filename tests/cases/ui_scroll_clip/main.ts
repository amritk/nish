// What a scroll view asks of the rest of `nish/ui`: a node with `clip(true)` cuts what is in it,
// for the painter, for the damage and for the focus ring, a shift moves a node with no layout,
// and what `afterLayout` marks is laid out in the same frame.
import { Rt, signal, Store } from 'nish/signals'
import { ACTION_PRESS, KEY_CHAR, KEY_LEFT } from 'nish/term'
import { Suite } from 'nish/testing'
import { makeControls } from 'nish/ui/controls'
import { Input } from 'nish/ui/events'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { Paint } from 'nish/ui/paint'
import { CpuPainter } from 'nish/ui/paint-cpu'

const NAN: f64 = 0 / 0
const WIDE: i32 = 100
const HIGH: i32 = 60
const RED: i32 = 0xff0000

/** What the handlers below count. */
class Tally {
  readonly node: UiNode
  calls: i32 = 0

  constructor(node: UiNode) {
    this.node = node
  }
}

const TALLY = new Array<Store<Tally> | null>(1)

const update = (_rt: Rt, n: i32): boolean => TALLY[0]?.update(n) ?? false

const count = (t: Tally): void => {
  t.calls += 1
}

// Content with the height the node has at the eleventh time.
const taller = (t: Tally): void => {
  t.calls += 1
  t.node.height(Math.min(t.calls, 10))
}

const storeOf = (rt: Rt): Store<Tally> => {
  const store = new Store<Tally>(rt, rt.addStore(update))
  TALLY[0] = store
  return store
}

const at = (ui: Ui, x: i32, y: i32, w: i32, h: i32): UiNode => ui.row().absolute().left(x).top(y).width(w).height(h)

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

const paints = (t: Suite): void => {
  const ui = makeUi(new Rt())
  const child = at(ui, 0, -10, 20, 50).background(RED)
  const box = at(ui, 10, 20, 20, 20).child(child)
  const board = ui.row().width(WIDE).height(HIGH).background(0x000000).child(box)
  const paint = new Paint(ui)
  t.eqStr('the first frame is the whole window', frame(paint), '0,0,100,60')
  box.clip(true)
  t.eqStr('a node that starts to clip is damage where its child showed', frame(paint), '10,10,30,60')
  const cpu = new CpuPainter()
  t.ok('there is a picture', cpu.resize(WIDE, HIGH))
  cpu.repaint(paint)
  const inside = cpu.pixel(15, 25)
  const outside = cpu.pixel(50, 5)
  t.ok('the child shows in it', inside !== outside && cpu.pixel(15, 20) === inside && cpu.pixel(15, 39) === inside)
  t.ok('and not above or below it', cpu.pixel(15, 19) === outside && cpu.pixel(15, 40) === outside)
  child.background(0x00ff00)
  t.eqStr('a colour is damage where the child shows', frame(paint), '10,20,30,40')
  child.shift(0, -100)
  t.eqStr('and one that is moved out of it where it showed', frame(paint), '10,20,30,40')
  child.background(RED)
  t.eqStr('what is cut off is no damage', frame(paint), '')
  board.child(at(ui, 60, 0, 20, 20).background(RED))
  t.eqStr('a node somewhere else is damage there', frame(paint), '60,0,80,20')
  paint.walk(0)
  let isWalked = false
  for (let k: i32 = 0; k < paint.spanCount; k++) {
    isWalked = isWalked || (paint.spanStart(k) <= 1 && paint.spanStart(k) + paint.spanLength(k) > 1)
  }
  t.ok('and a node that clips is not walked for it', paint.spanCount > 0 && !isWalked)
  box.clip(false)
  child.shift(0, 0)
  t.eqStr('a node that no longer clips shows all of its child', frame(paint), '10,10,30,60')
  t.ok('the board is under all of it', board.w() === 100)
}

// What was drawn before it came into a node that clips is gone from where it was.
const moves = (t: Suite): void => {
  const ui = makeUi(new Rt())
  const box = at(ui, 40, 30, 20, 20).clip(true)
  const board = ui.row().width(WIDE).height(HIGH).background(0x000000).child(box)
  const child = at(ui, 0, 0, 10, 10).background(0x00ff00)
  const top = at(ui, 0, 0, 10, 10).child(child)
  const paint = new Paint(ui)
  const cpu = new CpuPainter()
  t.ok('there is a second picture', cpu.resize(WIDE, HIGH) && board.id !== top.id)
  frame(paint)
  cpu.repaint(paint)
  const green = cpu.pixel(5, 5)
  const black = cpu.pixel(90, 50)
  t.ok('a tree of its own shows its child', green !== black && cpu.pixel(45, 35) === black)
  box.child(top)
  frame(paint)
  cpu.repaint(paint)
  t.ok('in a node that clips it shows there', cpu.pixel(45, 35) === green)
  t.ok('and no more where it was', cpu.pixel(5, 5) === black)
}

// The clip is inside the border, with straight corners whatever the node's own are.
const edges = (t: Suite): void => {
  const ui = makeUi(new Rt())
  const child = at(ui, -10, -10, 80, 80).background(0x00ff00)
  const box = at(ui, 10, 10, 40, 40).border(4).color(RED).clip(true).child(child)
  const board = ui.row().width(WIDE).height(HIGH).background(0x000000).child(box)
  const paint = new Paint(ui)
  const cpu = new CpuPainter()
  t.ok('there is a third picture', cpu.resize(WIDE, HIGH) && board.id !== box.id)
  frame(paint)
  cpu.repaint(paint)
  const green = cpu.pixel(30, 30)
  const red = cpu.pixel(12, 30)
  t.ok('a border is not drawn over', green !== red && cpu.pixel(30, 12) === red && cpu.pixel(47, 30) === red)
  t.ok('and the child begins inside it', cpu.pixel(14, 30) === green && cpu.pixel(45, 45) === green)
  box.border(0).rounded(20)
  frame(paint)
  cpu.repaint(paint)
  t.ok('round corners do not curve what is in the node', cpu.pixel(11, 11) === green && cpu.pixel(48, 48) === green)
}

// After a node that clips, `walk` is back to all of the damage, or to the clip around it.
const resets = (t: Suite): void => {
  const ui = makeUi(new Rt())
  const inner = at(ui, 0, 0, 10, 10).clip(true).child(at(ui, 0, 0, 10, 10).background(RED))
  const after = at(ui, 20, 0, 10, 10).background(0x00ff00)
  const outer = at(ui, 0, 0, 40, 40).clip(true).child(inner).child(after)
  const last = at(ui, 60, 40, 10, 10).background(0x0000ff)
  const board = ui.row().width(WIDE).height(HIGH).background(0x000000).child(outer).child(last)
  const paint = new Paint(ui)
  const cpu = new CpuPainter()
  t.ok('there is a fourth picture', cpu.resize(WIDE, HIGH) && board.id !== outer.id)
  frame(paint)
  cpu.repaint(paint)
  const black = cpu.pixel(90, 5)
  t.ok('what comes after a node that clips shows', cpu.pixel(25, 5) !== black)
  t.ok('and so does what comes after both', cpu.pixel(65, 45) !== black)
}

const shifts = (t: Suite): void => {
  const ui = makeUi(new Rt())
  ui.viewport(200, 200, 1)
  const slot = at(ui, 0, 0, 50, 20)
  const inner = ui.row().grow(1)
  const page = ui.column().child(slot.child(inner)).child(ui.row().height(30))
  ui.dirty.frame()
  slot.shift(3, 40)
  t.ok('a shift asks for a frame', ui.dirty.waiting)
  ui.dirty.frame()
  t.ok('which moves the node and what is in it', slot.y() === 40 && inner.y() === 40 && inner.x() === 3)
  t.ok('and lays out nothing', ui.dirty.laidOut.length === 0 && page.y() === 0)
  ui.dirty.waiting = false
  slot.shift(3, 40)
  t.ok('the same shift again asks for none', !ui.dirty.waiting)
  slot.shift(1e300, -1e300)
  t.ok('a shift has a most', slot.shiftX === 1e12 && slot.shiftY === -1e12)
  slot.shift(NAN, NAN)
  t.ok('and NaN is none', slot.shiftX === 0 && slot.shiftY === 0)
  ui.dirty.frame()
  const auto = ui.row().absolute().left(0).right(0).top(0)
  page.child(auto)
  ui.dirty.frame()
  auto.child(ui.row().height(10))
  ui.dirty.frame()
  let isAlone = auto.h() === 10
  for (const n of ui.dirty.laidOut) {
    if (n.id === page.id) {
      isAlone = false
    }
  }
  t.ok('a node with an inset on each axis changes without its parent', isAlone)
}

// A handler that is not done has its rounds, then the frame ends, and the next one goes on.
const rounds = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 200, 1)
  const box = ui.row().width(10)
  const tally = new Tally(box)
  ui.dirty.afterLayout(storeOf(rt).handler(tally, taller))
  ui.dirty.frame()
  t.eqI32('what a handler marks is laid out in the same frame, so many times', tally.calls, 8)
  t.ok('and the last of it is in its place', box.h() === 8)
  t.ok('a frame that ends before the handler is done asks for another', ui.dirty.waiting)
  ui.dirty.frame()
  t.ok('which goes on until it is', tally.calls === 11 && box.h() === 10 && !ui.dirty.waiting)
  ui.dirty.frame()
  t.eqI32('a frame with nothing to lay out asks no handler', tally.calls, 11)
}

const rings = (t: Suite): void => {
  const ui = makeUi(new Rt())
  ui.viewport(200, 200, 1)
  const child = at(ui, 0, 10, 50, 40).tabIndex(0)
  const box = at(ui, 20, 20, 60, 30).clip(true).child(child)
  const input = new Input(ui)
  ui.dirty.frame()
  input.focus.focus(child)
  input.focus.place()
  ui.dirty.frame()
  const ring = input.focus.ring
  t.ok('the focus has a ring', ring !== null)
  if (ring === null) {
    return
  }
  const y = ring.y()
  const h = ring.h()
  child.top(0).height(30)
  ui.dirty.frame()
  input.focus.place()
  ui.dirty.frame()
  t.ok('which is around what shows of the node', ring.h() === h + 10 && ring.y() === y - 10)
  child.shift(0, 100)
  ui.dirty.frame()
  input.focus.place()
  t.ok('and around nothing when none of it does', ring.alpha === 0 && box.h() === 30)
}

const sliders = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 100, 1)
  const half: f64 = 0.5
  const volume = signal(rt, half)
  const slider = makeControls(ui).slider(volume, 0, 1, 0.1)
  const page = ui.column().child(slider)
  const tally = new Tally(page)
  page.onKey(storeOf(rt).handler(tally, count))
  const input = new Input(ui)
  ui.dirty.frame()
  input.focus.focus(slider)
  input.key(KEY_LEFT, 0, 0, ACTION_PRESS)
  t.ok('a slider keeps a key that moves it', volume.peek() < half && tally.calls === 0)
  input.key(KEY_CHAR, 97, 0, ACTION_PRESS)
  t.eqI32('and passes on one it has no use for', tally.calls, 1)
}

export const main = (): i32 => {
  const t = new Suite('ui_scroll_clip')
  paints(t)
  moves(t)
  edges(t)
  resets(t)
  shifts(t)
  rounds(t)
  rings(t)
  sliders(t)
  return t.done()
}
