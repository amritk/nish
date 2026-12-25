// A game HUD: a write every tick. An unchanged value is free, a changed one marks its own
// label and the row around it, and the arena stays where it was. That last check is what
// pins "a binding that runs again allocates nothing".
import { Rt, Signal, signal, Store, TextBuf } from 'nish/signals'
import { Suite } from 'nish/testing'
import { makeUi, Ui } from 'nish/ui/node'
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

class Game {
  ui: Ui
  hp: Signal<i32>
  score: Signal<i32>
  alpha: Signal<f64>
  low: Signal<boolean>
  labels: Store<Game>

  constructor(rt: Rt, id: i32) {
    this.ui = makeUi(rt)
    this.hp = signal(rt, toI32(100))
    this.score = signal(rt, toI32(0))
    this.alpha = signal(rt, toF64(1))
    this.low = signal(rt, false)
    this.labels = new Store<Game>(rt, id)
  }
}

const GAME = new Array<Game | null>(1)

const updateLabels = (_rt: Rt, n: i32): boolean => {
  const g = GAME[0]
  return g !== null && g.labels.update(n)
}

const hpText = (g: Game, out: TextBuf): void => {
  out.str('hp ')
  out.i32(g.hp.get())
}

const scoreText = (g: Game, out: TextBuf): void => {
  out.str('score ')
  out.i32(g.score.get())
}

const play = (g: Game, ticks: i32): void => {
  for (let i: i32 = 0; i < ticks; i++) {
    const hp = i % 100
    g.hp.set(hp)
    g.low.set(hp < 20)
    g.alpha.set(toF64(hp) / 100)
    g.ui.dirty.frame()
  }
}

export const main = (): i32 => {
  const t = new Suite('ui_scenario_hud')
  SUITE[0] = t
  const rt = new Rt()
  const g = new Game(rt, rt.addStore(updateLabels))
  GAME[0] = g
  const tree = new Named(g.ui)
  const hp = tree.as('hp', g.ui.text('').bindText(g.labels.computedStr(g, hpText)))
  hp.bindFontSize(g.hp.ref).bindChecked(g.low.ref).bindOpacity(g.alpha.ref)
  const score = tree.as('score', g.ui.text('').bindText(g.labels.computedStr(g, scoreText)))
  tree.as('hud', g.ui.row().itemsStart().gap(8)).child(hp).child(score)
  tree.frame()

  g.hp.set(100)
  same('an unchanged value marks nothing', tree.marked(), '')
  g.hp.set(99)
  same('a changed one marks its label and the row, not the score', tree.marked(), 'hp:layout hud:layout')
  expect('and is shown', hp.shown() === 'hp 99' && score.shown() === 'score 0')
  same('and one frame redoes them', tree.frame(), 'layout hud hp, paint score')

  // The buffers have reached their size after one pass over the values.
  play(g, 200)
  const used = Arena.used()
  play(g, 20000)
  expect('the arena has not moved', Arena.used() === used)
  return t.done()
}
