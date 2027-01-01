// What a write marks: a constant, a binding, a dead ref, a fixed box, and a
// binding whose scope is gone.

import { expect } from './lib/expect'
import { Rt } from './lib/graph'
import { Scope, signal } from './lib/signals'
import { makeUi, UiError } from './lib/ui'

export const main = (): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  const gap = signal(rt, 8)
  const ink = signal(rt, 1)

  const before = rt.flags.length
  const inner = ui.row().gap(8).child(ui.text('a')).child(ui.text('b'))
  const box = ui.column().width(200).height(100).child(inner)
  const root = ui.column().child(box).child(ui.text('below'))
  expect('a constant style makes no graph node', rt.flags.length === before)

  const scope = new Scope(rt)
  scope.enter()
  inner.bindGap(gap.ref).bindColor(ink.ref)
  scope.leave()
  ui.frame()

  gap.set(8)
  expect('an unchanged write marks nothing', !ui.awake)

  ui.redraws = 0
  gap.set(20)
  gap.set(24)
  ink.set(2)
  expect('three writes ask for one frame', ui.redraws === 1)
  expect('the mark stops at the fixed box', root.dirty === 0 && box.dirty !== 0)
  ui.frame()
  expect('which measures itself and the row', ui.measured === 2 && inner.gapPx === 24)

  box.width(300)
  expect('its own width also marks what is around it', root.dirty !== 0)
  ui.frame()

  ink.set(3)
  ui.frame()
  expect('a colour paints and measures nothing', ui.measured === 0 && ui.painted === 1)

  expect('disposing the scope', scope.dispose())
  gap.set(40)
  ink.set(4)
  expect('ends its bindings', !ui.awake && inner.gapPx === 24)

  const nodes = rt.flags.length
  const other = signal(new Rt(), 5)
  const theirs = ui.row().bindGap(other.ref)
  expect('another runtime’s ref is not bound', theirs.error === UiError.DeadRef && theirs.gapPx === 0)
  gap.dispose()
  const dead = ui.row().bindGap(gap.ref).gap(3)
  expect('nor is a disposed one, and the chain goes on', dead.error === UiError.DeadRef && dead.gapPx === 3)
  expect('and neither made a node', rt.flags.length === nodes)
}
