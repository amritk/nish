// The counter of nish/counter.ts as a page uses it.
import { createStore } from "../../../runtime/store.mjs"
import { Counter } from "../nish/counter.ts"

const counter = createStore(Counter)

export const increment = counter.increment
export const listen = (told) => counter.count.subscribe(told)
