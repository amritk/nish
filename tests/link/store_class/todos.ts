// The store class of the WP97 plan, and nothing that is there for the page: the
// store_class section builds it for wasm32, drives it through its loader in Node
// (todos.drive.mjs) and pins the bridge module Nish generates for it
// (todos.store.ll). Its wasm is the row of `WASM_HOST_SIZE_BUDGETS`.
import { ListSignal, Ref, Rt, Store } from "nish/signals"

class Todo {
  readonly id: i32
  readonly text: string
  readonly done: boolean
  constructor(id: i32, text: string, done: boolean) {
    this.id = id
    this.text = text
    this.done = done
  }
}
const countLeft = (list: ListSignal<Todo>): i32 => {
  let n: i32 = 0
  for (let i: i32 = 0; i < list.length() && i < 1000000; i = i + 1) {
    const t = list.at(i)
    if (t !== null && !t.done && n < 1000000) n = n + 1
  }
  return n
}
export class Todos {
  readonly items: ListSignal<Todo>
  readonly left: Ref<i32>
  private next: i32
  constructor(rt: Rt, lists: Store<ListSignal<Todo>>) {
    this.items = new ListSignal<Todo>(rt)
    this.left = lists.computedI32(this.items, countLeft)
    this.next = 1
  }
  add(text: string): void {
    this.items.push(new Todo(this.next, text, false))
    const n = this.next
    if (n < 1000000) this.next = n + 1
  }
  toggle(id: i32): void {
    for (let i: i32 = 0; i < this.items.length() && i < 1000000; i = i + 1) {
      const t = this.items.at(i)
      if (t !== null && t.id === id) this.items.set(i, new Todo(t.id, t.text, !t.done))
    }
  }
  rename(id: i32, text: string): void {
    for (let i: i32 = 0; i < this.items.length() && i < 1000000; i = i + 1) {
      const t = this.items.at(i)
      if (t !== null && t.id === id) this.items.set(i, new Todo(t.id, text, t.done))
    }
  }
}
