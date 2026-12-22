// A game HUD: `hp.set(x)` every tick. An unchanged value is free, a changed one
// measures its own label and what holds it, and the arena stays where it was.
// `hud.ts <ticks>` runs more ticks.

import { expect } from './lib/expect'
import { Rt } from './lib/graph'
import { Signal, signal, Store } from './lib/signals'
import { TextBuf } from './lib/text'
import { makeUi, Ui, UiNode } from './lib/ui'

class Game {
  ui: Ui
  hp: Signal<i32>
  score: Signal<i32>
  labels: Store<Game>
  constructor(rt: Rt, id: i32) {
    this.ui = makeUi(rt)
    this.hp = signal(rt, 100)
    this.score = signal(rt, 0)
    this.labels = new Store<Game>(rt, id)
  }
}

const GAME = new Array<Game | null>(1)

const updateLabels = (_rt: Rt, n: i32): boolean => {
  const g = GAME[0]
  return g === null ? false : g.labels.update(n)
}

const hpText = (g: Game, out: TextBuf): void => {
  out.str('hp ')
  out.i32(g.hp.get())
}
const scoreText = (g: Game, out: TextBuf): void => {
  out.str('score ')
  out.i32(g.score.get())
}

const hud = (g: Game): UiNode =>
  g.ui
    .row()
    .gap(8)
    .child(g.ui.text('').bindText(g.labels.computedStr(g, hpText)))
    .child(g.ui.text('').bindText(g.labels.computedStr(g, scoreText)))

const play = (g: Game, ticks: i32): void => {
  for (let i = 0; i < ticks; i++) {
    g.hp.set(i % 100)
    g.ui.frame()
  }
}

export const main = (): void => {
  const rt = new Rt()
  const g = new Game(rt, rt.addStore(updateLabels))
  GAME[0] = g
  const root = hud(g)
  g.ui.frame()
  const redraws = g.ui.redraws

  g.hp.set(100)
  expect('an unchanged value asks for no frame', g.ui.redraws === redraws)
  g.hp.set(99)
  g.ui.frame()
  expect('a changed one measures its label and the row, not the score', g.ui.measured === 2)
  expect('and the row is narrower', root.w === 40 + 8 + 56)

  // The buffers have reached their size after one pass over the values.
  play(g, 200)
  const used = Arena.used()
  const args = process.argv
  play(g, args.length > 1 ? parseInt(args[1]) : 100000)
  expect('the arena has not moved', Arena.used() === used)
}
