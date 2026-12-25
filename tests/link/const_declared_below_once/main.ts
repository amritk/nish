// Each declaration is reported once, against the highest line that reaches it:
// `BASE` against `TOTAL`, which stands above the top-level code that also
// reaches it, and `HIGH`, `wide` and `WIDE` each against that code, which
// stands above `TWICE`. The code reaches `WIDE` only through `wide`, which is
// itself declared too low.
import { FIRST } from "./order"
const TOTAL: i32 = BASE + 1
const total = (): i32 => TOTAL + HIGH + wide() + FIRST
console.log(`${total()}`)
export const TWICE: i32 = HIGH * WIDE
export const LOW: i32 = 0, HIGH: i32 = 3, WIDE: i32 = 2
const BASE: i32 = 1
const wide = (): i32 => WIDE
