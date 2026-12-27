// nish/ui/app: a node that a measure function marks while `UiApp.draw` lays the tree out
// asks the loop for the next frame. A loop that waits for events would never draw it.
import { gfxTakeRedraw } from 'nish/gfx/clock'
import { Rt } from 'nish/signals'
import { Suite } from 'nish/testing'
import { UiApp } from 'nish/ui/app'
import { Mark } from 'nish/ui/dirty'
import { Measured } from 'nish/ui/layout'
import { makeUi, UiNode } from 'nish/ui/node'

// A measure function is a function, so what it writes to is in a root.
const OTHER = new Array<UiNode | null>(1)

// Both write only once, because `own` has no width until its first frame is over.
const paintsOther = (n: UiNode, _room: f64, out: Measured): void => {
  out.w = 30
  out.h = 10
  const other = OTHER[0]
  if (other !== null && n.w() === 0) {
    other.background(4)
  }
}

const sizesOther = (n: UiNode, _room: f64, out: Measured): void => {
  out.w = 30
  out.h = 10
  const other = OTHER[0]
  if (other !== null && n.w() === 0) {
    other.width(50)
  }
}

const marks = (t: Suite, what: string, isLayout: boolean): void => {
  const ui = makeUi(new Rt())
  const app = new UiApp(ui)
  const own = ui.row()
  const other = ui.row().width(5).height(5)
  ui.column().itemsStart().child(other)
  app.draw()
  gfxTakeRedraw()
  OTHER[0] = other
  ui.layout.measure = isLayout ? sizesOther : paintsOther
  ui.column().itemsStart().child(own)
  t.ok(`${what}: the new node asks for a frame`, gfxTakeRedraw())
  t.ok(`${what}: which is drawn`, app.draw() && own.w() === 30)
  t.ok(`${what}: and leaves the mark`, other.mark === (isLayout ? Mark.Layout : Mark.Paint))
  t.ok(`${what}: which asks for another`, gfxTakeRedraw())
  app.draw()
  t.ok(`${what}: that clears it`, other.mark === Mark.None && !ui.dirty.waiting)
  t.ok(`${what}: and asks for no more`, !gfxTakeRedraw())
}

export const main = (): i32 => {
  const t = new Suite('ui_app_measure')
  marks(t, 'a paint mark', false)
  marks(t, 'a layout mark', true)
  return t.done()
}
