// nish/ui/scroll: a view shows a part of its child, and the wheel, the keys, the thumb and
// the signals say which. What is out of range has an answer, and what a view has no use for
// goes to the view around it.
import { Rt, Scope, signal } from 'nish/signals'
import {
  ACTION_PRESS,
  ACTION_RELEASE,
  KEY_DOWN,
  KEY_END,
  KEY_HOME,
  KEY_LEFT,
  KEY_PAGE_DOWN,
  KEY_PAGE_UP,
  KEY_RIGHT,
  KEY_TAB,
  KEY_UP,
  MOD_CTRL,
} from 'nish/term'
import { Suite } from 'nish/testing'
import { makeControls } from 'nish/ui/controls'
import { holds, Input, isNode } from 'nish/ui/events'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { Scroll, scrollView } from 'nish/ui/scroll'

const NAN: f64 = 0 / 0
const HUGE: f64 = 1e300

// A column of `n` rows, 20 high each.
const rows = (ui: Ui, n: i32): UiNode => {
  const page = ui.column()
  for (let i: i32 = 0; i < n; i++) {
    page.child(ui.row().height(20))
  }
  return page
}

const press = (input: Input, key: i32): void => {
  input.key(key, 0, 0, ACTION_PRESS)
  input.ui.dirty.frame()
}

const at = (s: Scroll): string => `${s.x.peek()},${s.y.peek()}`

// The wheel moves the child, lays out nothing, and stops at the ends.
const wheels = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 100, 1)
  const page = rows(ui, 20)
  const s = scrollView(ui, page)
  s.view.height(100)
  const input = new Input(ui)
  ui.dirty.frame()
  t.eqStr('it goes as far as the child is higher than the view', `${s.endX()},${s.endY()}`, '0,300')
  t.ok('the child is as wide as the view', page.w() === 200)
  input.move(10, 10)
  input.wheel(0, 50)
  ui.dirty.frame()
  t.eqStr('the wheel scrolls', at(s), '0,50')
  t.ok('the child is where the wheel moved it', page.y() === -50)
  t.eqI32('and nothing was laid out', toI32(ui.dirty.laidOut.length), 0)
  input.wheel(0, -1000)
  t.eqStr('it stops at the start', at(s), '0,0')
  ui.dirty.frame()
  ui.dirty.waiting = false
  input.wheel(0, -10)
  t.ok('a wheel at the start asks for no frame', !ui.dirty.waiting)
  input.wheel(0, HUGE)
  t.eqStr('one that is too large goes to the end', at(s), '0,300')
  ui.dirty.frame()
  ui.dirty.waiting = false
  input.wheel(0, 10)
  t.ok('and one at the end asks for no frame either', !ui.dirty.waiting)
  input.wheel(NAN, NAN)
  t.eqStr('a wheel that is no number does nothing', at(s), '0,300')
  t.ok('by says whether it moved', s.by(0, -100) && !s.by(5, 0) && s.y.peek() === 200)
}

// A write of a signal is held to the range by the next frame.
const writes = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 100, 1)
  const page = rows(ui, 20)
  const s = scrollView(ui, page)
  s.view.height(100)
  s.y.set(120)
  ui.dirty.frame()
  t.ok('a place written before the first frame is kept', s.y.peek() === 120 && page.y() === -120)
  s.y.set(HUGE)
  ui.dirty.frame()
  t.ok('one past the end becomes the end', s.y.peek() === 300 && page.y() === -300)
  s.y.set(NAN)
  ui.dirty.frame()
  t.ok('one that is no number becomes the start', s.y.peek() === 0 && page.y() === 0)
  s.x.set(-5)
  ui.dirty.frame()
  t.ok('one before the start becomes the start', s.x.peek() === 0 && page.x() === 0)
  // The end moves in the frame that also has the write.
  s.y.set(500)
  page.child(ui.row().height(400))
  ui.dirty.frame()
  t.ok('the range is the one of the frame that shows it', s.y.peek() === 500 && s.endY() === 700)
  s.y.set(700)
  ui.dirty.frame()
  page.height(150)
  ui.dirty.frame()
  t.ok('a child that shrinks takes the end with it', s.y.peek() === 50 && page.y() === -50)
  s.view.height(0)
  ui.dirty.frame()
  t.ok('a view with no height shows nothing, and goes nowhere', s.endY() === 0 && !s.by(0, 10))
  s.view.height(100)
  ui.dirty.frame()
  t.ok('and has its place when it is back', s.y.peek() === 50 && s.endY() === 50)
  page.height(80)
  ui.dirty.frame()
  t.ok('a child that fits does not scroll', s.y.peek() === 0 && s.down.thumb.alpha === 0)
}

// Each key, on a view with room both ways.
const keys = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 100, 1)
  const page = rows(ui, 20).width(500)
  const s = scrollView(ui, page)
  s.view.height(100)
  const input = new Input(ui)
  ui.dirty.frame()
  input.focus.focus(s.view)
  press(input, KEY_DOWN)
  press(input, KEY_RIGHT)
  t.eqStr('the arrows go a line', at(s), '40,40')
  press(input, KEY_UP)
  press(input, KEY_LEFT)
  t.eqStr('and back', at(s), '0,0')
  press(input, KEY_PAGE_DOWN)
  t.eqStr('Page Down goes most of a view', at(s), '0,87.5')
  press(input, KEY_PAGE_UP)
  t.eqStr('and Page Up as far back', at(s), '0,0')
  press(input, KEY_END)
  t.eqStr('End goes to the end', at(s), '0,300')
  press(input, KEY_HOME)
  t.eqStr('and Home to the start', at(s), '0,0')
  input.key(KEY_DOWN, 0, MOD_CTRL, ACTION_PRESS)
  t.eqStr('a key with Ctrl is not for the view', at(s), '0,0')
  page.height(100)
  ui.dirty.frame()
  press(input, KEY_PAGE_DOWN)
  t.eqStr('a view that only goes sideways pages sideways', at(s), '175,0')
}

// The thumb is where the child is, and takes the child with it.
const thumbs = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 100, 1)
  const s = scrollView(ui, rows(ui, 20))
  s.view.height(100)
  const input = new Input(ui)
  ui.dirty.frame()
  const { thumb } = s.down
  t.eqStr('the thumb is as long as the part in view', `${thumb.y()} ${thumb.h()}`, '0 25')
  t.eqStr('and at the right edge', `${thumb.x()} ${thumb.w()}`, '192 6')
  t.ok('there is none for the side that fits', s.across.thumb.alpha === 0)
  s.y.set(300)
  ui.dirty.frame()
  t.ok('it is at the end when the child is', thumb.y() === 75)
  input.move(195, 80)
  input.press(195, 80)
  input.move(195, 55)
  ui.dirty.frame()
  t.ok('the child follows it', s.y.peek() === 200 && thumb.y() === 50)
  input.move(50, -500)
  ui.dirty.frame()
  t.ok('as far as there is', s.y.peek() === 0 && thumb.y() === 0)
  input.release(50, -500)
  input.move(195, 90)
  t.ok('and no more once it is let go', s.y.peek() === 0)
  // So much to scroll that the thumb would be too short to take.
  s.body.height(1000000)
  ui.dirty.frame()
  t.ok('a thumb is never shorter than what a pointer can take', thumb.h() === 24)
}

// What the inner view cannot use is for the outer one.
const nested = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 100, 1)
  const inner = scrollView(ui, rows(ui, 5))
  inner.view.height(60)
  const page = ui.column().child(inner.view).child(ui.row().height(200))
  const outer = scrollView(ui, page)
  outer.view.height(100)
  const input = new Input(ui)
  ui.dirty.frame()
  input.move(10, 10)
  input.wheel(0, 30)
  t.eqStr('the wheel turns the view under it', `${inner.y.peek()} ${outer.y.peek()}`, '30 0')
  input.wheel(0, 30)
  t.eqStr('up to its end', `${inner.y.peek()} ${outer.y.peek()}`, '40 0')
  input.wheel(0, 30)
  t.eqStr('and then the one around it', `${inner.y.peek()} ${outer.y.peek()}`, '40 30')
  input.wheel(0, -30)
  t.eqStr('but starts again with the inner one', `${inner.y.peek()} ${outer.y.peek()}`, '10 30')
  outer.y.set(0)
  ui.dirty.frame()
  input.focus.focus(inner.view)
  press(input, KEY_END)
  t.eqStr('so does a key', `${inner.y.peek()} ${outer.y.peek()}`, '40 0')
  press(input, KEY_END)
  t.eqStr('at the end of the inner one', `${inner.y.peek()} ${outer.y.peek()}`, '40 160')
}

// Tab scrolls to what it reaches, through each view around it.
const reveals = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 100, 1)
  const far = ui.row().height(20).tabIndex(0)
  const inner = scrollView(ui, ui.column().child(ui.row().height(100)).child(far))
  inner.view.height(60).tabIndex(-1)
  const page = ui.column().child(ui.row().height(150)).child(inner.view).child(ui.row().height(200))
  const outer = scrollView(ui, page)
  outer.view.height(100).tabIndex(-1)
  const input = new Input(ui)
  ui.dirty.frame()
  press(input, KEY_TAB)
  t.ok('Tab reaches a node that no view shows', isNode(input.focus.node(), far))
  t.eqStr('and both views scroll to it', `${inner.y.peek()} ${outer.y.peek()}`, '60 110')
  t.eqStr('no further than it takes', `${far.y()} ${far.h()}`, '80 20')
  ui.dirty.waiting = false
  ui.reveal(far)
  t.ok('one that is in view moves nothing', !ui.dirty.waiting)
  outer.show(0, 0, 200, 1000)
  t.ok('nor does a part that fills the view', outer.y.peek() === 110)
  outer.show(0, 20, 200, 200)
  t.ok('and one that is larger than the view', outer.y.peek() === 110)
  outer.show(0, 300, 200, 200)
  t.ok('has its start in view', outer.y.peek() === 300)
  inner.y.set(0)
  ui.dirty.frame()
  ui.reveal(far)
  t.eqStr('a node above goes to the top of the outer view', `${inner.y.peek()} ${outer.y.peek()}`, '60 190')
}

// The focus and `Ui.reveal` scroll sideways as they do down.
const sideways = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 100, 1)
  const far = ui.row().width(50).height(20).tabIndex(0)
  const page = ui.row().width(600).child(ui.row().width(400).height(20)).child(far)
  const s = scrollView(ui, page)
  s.view.height(100).tabIndex(-1)
  const input = new Input(ui)
  ui.dirty.frame()
  t.ok('a node can be given the focus', input.focus.focus(far))
  t.eqStr('and the view goes sideways to it', at(s), '250,0')
  s.x.set(0)
  ui.dirty.frame()
  ui.reveal(far)
  t.eqStr('and so it does for reveal', at(s), '250,0')
}

// A view whose scope is gone while its nodes are not leaves the wheel to the one around it.
const disposals = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 100, 1)
  const scope = new Scope(rt)
  scope.enter()
  const inner = scrollView(ui, rows(ui, 20))
  scope.leave()
  scope.dispose()
  inner.view.height(60)
  const outer = scrollView(ui, ui.column().child(inner.view).child(ui.row().height(200)))
  outer.view.height(100)
  const input = new Input(ui)
  ui.dirty.frame()
  input.move(10, 10)
  input.wheel(0, 30)
  t.eqStr('a view that is disposed of does not keep the wheel', `${inner.y.peek()} ${outer.y.peek()}`, '0 30')
}

const fractions = (t: Suite): void => {
  const ui = makeUi(new Rt())
  ui.viewport(200, 200, 1)
  const s = scrollView(ui, ui.row())
  s.view.height(100)
  ui.dirty.frame()
  s.tall(100.3)
  ui.dirty.frame()
  t.ok('less than half a pixel is nothing to scroll', s.down.end === 0)
  s.tall(101)
  ui.dirty.frame()
  t.ok('and a whole one is', s.down.end === 1)
}

// A control in the view has its own keys first.
const controls = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 100, 1)
  const half: f64 = 0.5
  const volume = signal(rt, half)
  const slider = makeControls(ui).slider(volume, 0, 1, 0.1)
  const s = scrollView(ui, ui.column().child(slider).child(ui.row().height(500)))
  s.view.height(100)
  const input = new Input(ui)
  ui.dirty.frame()
  input.focus.focus(slider)
  press(input, KEY_END)
  t.ok('End is for the slider with the focus', volume.peek() === 1 && s.y.peek() === 0)
  press(input, KEY_PAGE_DOWN)
  t.ok('and so is Page Down', volume.peek() < 1 && s.y.peek() === 0)
  volume.set(0)
  press(input, KEY_PAGE_DOWN)
  t.ok('even where the slider goes no further', volume.peek() === 0 && s.y.peek() === 0)
}

// What the view cuts off takes no pointer.
const cuts = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 200, 1)
  const page = rows(ui, 20).tabIndex(0)
  const s = scrollView(ui, page)
  s.view.height(100)
  ui.column().height(200).child(s.view)
  const input = new Input(ui)
  ui.dirty.frame()
  t.ok('the child has the pointer where it shows', holds(page, input.hit(10, 99)))
  t.ok('and not where the view cuts it off', !holds(s.view, input.hit(10, 101)))
}

export const main = (): i32 => {
  const t = new Suite('ui_scroll_view')
  wheels(t)
  writes(t)
  keys(t)
  thumbs(t)
  nested(t)
  reveals(t)
  sideways(t)
  disposals(t)
  fractions(t)
  controls(t)
  cuts(t)
  return t.done()
}
