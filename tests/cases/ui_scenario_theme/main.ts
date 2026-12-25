// A theme swapped while the app runs: one Signal<Theme>, a computed for each token, and
// one write. A token that is the same in both themes stops there, so only what uses a
// token that changed is marked.
import { Ref, Rt, Signal, signal, Store } from 'nish/signals'
import { Suite } from 'nish/testing'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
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

const inkOf = (t: Signal<Theme>): i32 => t.get().ink

const accentOf = (t: Signal<Theme>): i32 => t.get().accent

const fontOf = (t: Signal<Theme>): i32 => t.get().font

class App {
  ui: Ui
  theme: Signal<Theme>
  tokens: Store<Signal<Theme>>
  ink: Ref<i32>
  accent: Ref<i32>
  font: Ref<i32>

  constructor(rt: Rt, id: i32, first: Theme) {
    this.ui = makeUi(rt)
    this.theme = signal(rt, first)
    this.tokens = new Store<Signal<Theme>>(rt, id)
    this.ink = this.tokens.computedI32(this.theme, inkOf)
    this.accent = this.tokens.computedI32(this.theme, accentOf)
    this.font = this.tokens.computedI32(this.theme, fontOf)
  }
}

const APP = new Array<App | null>(1)

const updateTokens = (_rt: Rt, n: i32): boolean => {
  const a = APP[0]
  return a !== null && a.tokens.update(n)
}

const line = (a: App, s: string): UiNode => a.ui.text(s).bindColor(a.ink).bindFontSize(a.font)

export const main = (): i32 => {
  const t = new Suite('ui_scenario_theme')
  SUITE[0] = t
  const rt = new Rt()
  const light = new Theme(1, 7, 16)
  const a = new App(rt, rt.addStore(updateTokens), light)
  APP[0] = a
  const tree = new Named(a.ui)
  const page = tree.as('page', a.ui.column())
  page.child(tree.as('one', line(a, 'one'))).child(tree.as('two', line(a, 'two')))
  page.child(tree.as('ok', a.ui.text('ok').selfStart().bindColor(a.accent)))
  same('the first frame lays out everything', tree.frame(), 'layout page one two ok, paint')

  a.theme.set(light)
  same('the same theme marks nothing', tree.marked(), '')
  a.theme.set(new Theme(1, 7, 16))
  same('nor does another with the same tokens', tree.marked(), '')
  a.theme.set(new Theme(2, 7, 16))
  same('a new ink marks the two lines for paint, not the button', tree.marked(), 'one:paint two:paint')
  same('and lays nothing out', tree.frame(), 'layout, paint one two')
  a.theme.set(new Theme(2, 7, 32))
  same('a new font marks the lines and what holds them', tree.marked(), 'page:layout one:layout two:layout')
  same('and the button moves down and is not laid out', tree.frame(), 'layout page one two, paint ok')
  a.theme.set(new Theme(3, 8, 24))
  same('a swap of all three', tree.marked(), 'page:layout one:layout two:layout ok:paint')
  same('lays out and paints in one frame', tree.frame(), 'layout page one two, paint ok')
  return t.done()
}
