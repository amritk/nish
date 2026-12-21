// The plan's to-do row: one store, one bridge, one root slot, and chained
// setters on a node that binds refs.

import { Rt } from './lib/graph'
import { Ref, Signal, signal, Store } from './lib/signals'
import { TextBuf } from './lib/text'

class Todo {
  title: Signal<string>
  done: Signal<boolean>
  constructor(rt: Rt, title: string) {
    this.title = signal(rt, title)
    this.done = signal(rt, false)
  }
}

class App {
  rt: Rt
  perTodo: Store<Todo>
  constructor(rt: Rt, id: i32) {
    this.rt = rt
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

export const main = (): void => {
  const rt = new Rt()
  const app = new App(rt, rt.addStore(updateTodo))
  APP[0] = app
  const t = new Todo(rt, 'milk')
  const label: Ref<TextBuf> = app.perTodo.computedStr(t, rowLabel)
  console.log(label.get().toStr())
  const click = app.perTodo.handler(t, toggle)
  click.fire()
  console.log(label.get().toStr())
}
