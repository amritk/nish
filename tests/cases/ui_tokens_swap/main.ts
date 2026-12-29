// A theme of a token file swapped in while controls are up: one `set`, and each control is
// marked for what the new tokens change of it. A colour or a radius paints, a font size or a
// space lays out, and a token no control reads does nothing.
import { Rt, Scope, signal, Store } from 'nish/signals'
import { Suite } from 'nish/testing'
import { makeControls } from 'nish/ui/controls'
import { Input } from 'nish/ui/events'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { darkTheme, lightTheme, Theme } from 'nish/ui/theme'
import { themeFromTokens } from 'nish/ui/tokens'
import { Named } from '../ui_bind_setters/named'

// The theme of a file, which is the light one where the file says nothing.
const themeOf = (t: Suite, json: string): Theme => {
  const theme = themeFromTokens(json)
  if (theme.isErr()) {
    t.ok(theme.error.message, false)
    return lightTheme()
  }
  return theme.value
}

const swap = (t: Suite, ui: Ui, json: string): void => {
  ui.theme().set(themeOf(t, json))
}

const colorFile = (name: string, hex: string): string =>
  `{ "color": { "${name}": { "$type": "color", "$value": "${hex}" } } }`

const part = (n: UiNode, i: i32): UiNode => (i >= 0 && i < toI32(n.children.length) ? n.children[i] : n)

class Page {
  ui: Ui

  constructor(ui: Ui) {
    this.ui = ui
  }
}

const PAGES = new Array<Store<Page> | null>(1)

const updatePage = (_rt: Rt, n: i32): boolean => {
  const store = PAGES[0]
  return store !== null && store.update(n)
}

const paper = (p: Page): i32 => p.ui.theme().get().surface

// A tree with no control: what first asks for its theme is a computed, which can make no signal.
const checkOwnNode = (t: Suite): void => {
  const rt = new Rt()
  const store = new Store<Page>(rt, rt.addStore(updatePage))
  PAGES[0] = store
  const ui = makeUi(rt)
  const root = ui.column().bindBackground(store.computedI32(new Page(ui), paper))
  t.ok('a computed is the first to read the theme', root.fill === lightTheme().surface)
  ui.theme().set(darkTheme())
  t.ok('and follows the next one', root.fill === darkTheme().surface)
  rt.close()
}

// The ring of the focus has the colour of the theme and the corner of its node.
const checkRing = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  const input = new Input(ui)
  const root = ui.column().width(100).height(100)
  const node = ui.column().width(40).height(20).tabIndex(0)
  root.child(node)
  ui.dirty.frame()
  input.focus.focus(node)
  const ring = input.focus.ring
  if (ring === null) {
    t.ok('a focused node has a ring', false)
    return
  }
  t.ok('the ring is drawn', ring.alpha > 0)
  t.ok('and is square around a square node', ring.cornerPx === 0)
  t.ok('and stays where it is', !input.focus.place())
  t.ok('it has the colour of the theme', ring.ink === lightTheme().focus)
  ui.theme().set(darkTheme())
  t.ok('and of the next one', ring.ink === darkTheme().focus)
  node.rounded(6)
  t.ok('a new corner alone moves the ring', input.focus.place())
  t.ok('which is rounder than the node', ring.cornerPx > 6)
  rt.close()
}

// What the controls share outlives the scope that was first to ask for it, and the theme outlives the scope of
// the `makeUi` that made it.
const checkOwners = (t: Suite): void => {
  const rt = new Rt()
  const first = new Scope(rt)
  first.enter()
  const ui = makeUi(rt)
  first.leave()
  const make = makeControls(ui)
  const second = new Scope(rt)
  second.enter()
  make.text('in the scope')
  second.leave()
  const words = make.text('outside it')
  second.dispose()
  ui.theme().set(darkTheme())
  t.ok('a control follows the theme after the scope of the first control', words.ink === darkTheme().onSurface)
  first.dispose()
  ui.theme().set(lightTheme())
  t.ok('and after the scope that made the ui', words.ink === lightTheme().onSurface)
  rt.close()
}

export const main = (): i32 => {
  const t = new Suite('ui tokens swap')
  const rt = new Rt()
  const ui = makeUi(rt)
  const make = makeControls(ui)
  const tree = new Named(ui)
  const on = signal(rt, true)
  const half: f64 = 0.5
  const low: f64 = 0.0
  const high: f64 = 1.0
  const step: f64 = 0.1
  const volume = signal(rt, half)
  const page = tree.as('page', ui.column())
  page.child(tree.as('text', make.text('Mail')))
  page.child(tree.as('button', make.button('Send')))
  const check = tree.as('check', make.checkbox(on))
  tree.as('tick', part(check, 0))
  page.child(check)
  const toggle = tree.as('toggle', make.toggle(on))
  tree.as('knob', part(toggle, 0))
  page.child(toggle)
  const slider = tree.as('slider', make.slider(volume, low, high, step))
  tree.as('line', part(slider, 0))
  tree.as('grip', part(slider, 1))
  tree.as('rest', part(slider, 2))
  page.child(slider)
  page.child(tree.as('plain', ui.text('no control')))
  tree.frame()

  swap(t, ui, '{}')
  t.eqStr('an empty file is the light theme, which marks nothing', tree.marked(), '')
  swap(t, ui, colorFile('danger', '#ff0000'))
  t.eqStr('nor does a colour no control reads', tree.marked(), '')
  swap(t, ui, '{ "shadow": { "md": { "$type": "shadow", "$value": { "color": "#000", "offsetX": "1px", "offsetY": "1px", "blur": "0px", "spread": "0px" } } } }')
  t.eqStr('nor a shadow', tree.marked(), '')

  swap(t, ui, colorFile('primary', '#ff0000'))
  t.eqStr('the accent paints what is filled with it', tree.marked(), 'button:paint check:paint toggle:paint line:paint grip:paint')
  t.eqStr('and lays nothing out', tree.frame(), 'layout, paint button check toggle line grip')
  t.eqStr('and it is the colour of the file', `${part(slider, 0).fill}`, `${0xff0000}`)
  swap(t, ui, '{}')
  tree.frame()
  swap(t, ui, colorFile('on-surface', '#ff0000'))
  t.eqStr('the ink paints the text', tree.marked(), 'text:paint')
  t.eqStr('and lays nothing out', tree.frame(), 'layout, paint text')

  swap(t, ui, '{}')
  tree.frame()
  swap(t, ui, '{ "radius": { "$type": "dimension", "md": { "$value": "12px" }, "sm": { "$value": "0px" } } }')
  t.eqStr('a radius paints', tree.marked(), 'button:paint check:paint')
  t.eqStr('and lays nothing out', tree.frame(), 'layout, paint button check')

  swap(t, ui, '{}')
  tree.frame()
  swap(t, ui, '{ "font": { "size": { "md": { "$type": "dimension", "$value": "1.5rem" } } } }')
  t.eqStr('a font size lays out the text of controls and what holds it', tree.marked(), 'page:layout text:layout button:layout')
  t.eqStr('and it is the size of the file', `${part(page, 0).fontPx}`, '24')
  tree.frame()
  swap(t, ui, '{}')
  tree.frame()
  swap(t, ui, '{ "font": { "size": { "lg": { "$type": "dimension", "$value": "40px" } } } }')
  t.eqStr('but not one that no control reads', tree.marked(), '')

  swap(t, ui, '{ "space": { "$type": "dimension", "3": { "$value": "21px" } } }')
  t.eqStr('a space lays out the button that is padded by it', tree.marked(), 'page:layout button:layout')
  tree.frame()
  swap(t, ui, '{}')
  tree.frame()
  swap(t, ui, '{ "space": { "$type": "dimension", "5": { "$value": "21px" } } }')
  t.eqStr('on either side', tree.marked(), 'page:layout button:layout')
  tree.frame()
  swap(t, ui, '{}')
  tree.frame()

  ui.theme().set(darkTheme())
  t.ok('the dark theme lays nothing out', !tree.marked().includes('layout'))
  tree.frame()
  ui.theme().set(darkTheme())
  t.eqStr('and nothing is marked by the same theme made again', tree.marked(), '')
  checkOwnNode(t)
  checkRing(t)
  checkOwners(t)
  return t.done()
}
