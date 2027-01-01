// A theme swapped while the app runs: one `Signal<Theme>`, a derivation a
// token, and one `set`. A token whose value is the same in both themes is
// cut off, so what the swap redoes follows from what it changed.

import { expect } from './lib/expect'
import { Rt } from './lib/graph'
import { Ref, Signal, signal, Store } from './lib/signals'
import { makeUi, Ui, UiNode } from './lib/ui'

class Theme {
  ink: i32
  accent: i32
  font: i32
  constructor(ink: i32, accent: i32, font: i32) {
    this.ink = ink
    this.accent = accent
    this.font = font
  }
}

class App {
  ui: Ui
  theme: Signal<Theme>
  tokens: Store<Signal<Theme>>
  ink: Ref<i32>
  accent: Ref<i32>
  font: Ref<i32>
  constructor(rt: Rt, id: i32, light: Theme) {
    this.ui = makeUi(rt)
    this.theme = signal(rt, light)
    this.tokens = new Store<Signal<Theme>>(rt, id)
    this.ink = this.tokens.computedI32(this.theme, inkOf)
    this.accent = this.tokens.computedI32(this.theme, accentOf)
    this.font = this.tokens.computedI32(this.theme, fontOf)
  }
}

const inkOf = (t: Signal<Theme>): i32 => t.get().ink
const accentOf = (t: Signal<Theme>): i32 => t.get().accent
const fontOf = (t: Signal<Theme>): i32 => t.get().font

const APP = new Array<App | null>(1)

const updateTokens = (_rt: Rt, n: i32): boolean => {
  const a = APP[0]
  return a === null ? false : a.tokens.update(n)
}

const line = (a: App, s: string): UiNode => a.ui.text(s).bindColor(a.ink).bindFontSize(a.font)

export const main = (): void => {
  const rt = new Rt()
  const light = new Theme(1, 7, 16)
  const dark = new Theme(2, 7, 16)
  const large = new Theme(2, 7, 32)
  const a = new App(rt, rt.addStore(updateTokens), light)
  APP[0] = a
  const button = a.ui.text('ok').bindColor(a.accent)
  const root = a.ui.column().child(line(a, 'one')).child(line(a, 'two')).child(button)
  a.ui.frame()

  a.theme.set(dark)
  expect('two bound lines ask for one frame', a.ui.redraws === 2)
  a.ui.frame()
  expect('a colour swap measures nothing', a.ui.measured === 0)
  expect('and paints the two lines, not the button', a.ui.painted === 2)

  a.theme.set(large)
  a.ui.frame()
  expect('a font swap measures the lines and what holds them', a.ui.measured === 3)
  expect('and the column grows', root.h === 32 + 32 + 16)
}
