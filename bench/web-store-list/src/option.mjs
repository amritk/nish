// The counter of nish/counter-exports.ts as a page uses it.
import { count, increment as add, subscribe } from "../nish/counter-exports.ts"

export const increment = add
export const listen = (told) => subscribe(() => told(count()))
