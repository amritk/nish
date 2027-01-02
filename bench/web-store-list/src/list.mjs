// The todo list of tests/link/store_class/todos.ts, which a page makes with `createStore`.
import { createStore } from "../../../runtime/store.mjs"
import { Todos } from "../../../tests/link/store_class/todos.ts"

export const listOf = (size) => {
  const todos = createStore(Todos)
  for (let i = 1; i <= size; i++) {
    todos.add(`item ${i}`)
  }
  return todos
}
