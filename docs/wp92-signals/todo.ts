// The plan's to-do row: one store, one bridge, one root slot, and chained
// setters on a node that binds refs.

import { expect } from './lib/expect'
import { Rt } from './lib/graph'
import { Ref, Signal, signal, Store } from './lib/signals'
import { TextBuf } from './lib/text'
import { makeUi, Ui, UiNode } from './lib/ui'

class Todo {
  title: Signal<string>
  done: Signal<boolean>
  constructor(rt: Rt, title: string) {
    this.title = signal(rt, title)
    this.done = signal(rt, false)
  }
}

class App {
  ui: Ui
  perTodo: Store<Todo>
  constructor(rt: Rt, id: i32) {
    this.ui = makeUi(rt)
    this.perTodo = new Store<Todo>(rt, id)
  }
}

const APP = new Array<App | null>(1)

const updateTodo = (_rt: Rt, n: i32): boolean => {
  const a = APP[0]
  if (a === null) {
    return false
  }
  return a.perTodo.update(n)
}

const rowLabel = (t: Todo, out: TextBuf): void => {
  out.str(t.done.get() ? '[x] ' : '[ ] ')
  out.str(t.title.get())
}

const toggle = (t: Todo): void => {
  t.done.set(!t.done.peek())
}

const todoRow = (a: App, t: Todo): UiNode =>
  a.ui
    .row()
    .gap(8)
    .padding(4)
    .child(a.ui.text('').bindChecked(t.done.ref))
    .child(a.ui.text('').bindText(a.perTodo.computedStr(t, rowLabel)))
    .child(a.ui.text('x').onClick(a.perTodo.handler(t, toggle)))

const click = (n: UiNode): boolean => {
  const h = n.click
  return h !== null && h.fire()
}

export const main = (): void => {
  const rt = new Rt()
  const app = new App(rt, rt.addStore(updateTodo))
  APP[0] = app
  const t = new Todo(rt, 'milk')
  const row = todoRow(app, t)
  app.ui.frame()
  const box = row.children
  if (box.length < 3) {
    expect('the row has its three children', false)
    return
  }
  const tick = box[0]
  const label = box[1]
  const button = box[2]
  expect('the label shows the title', label.shown() === '[ ] milk' && row.w === 96)
  const nodes = rt.flags.length
  expect('a click reaches the handler', click(button))
  expect('the bound label and box follow', label.shown() === '[x] milk' && tick.isChecked)
  expect('for one redraw', app.ui.redraws === 2)
  app.ui.frame()
  row.gap(12).padding(6)
  app.ui.frame()
  expect('a constant style makes no graph node', rt.flags.length === nodes && row.w === 108)
}
