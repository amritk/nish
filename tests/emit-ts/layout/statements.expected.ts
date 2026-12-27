// Statements that end at their line, with no semicolon. A rewrite can start a
// statement with `(` or `[`, which JavaScript reads as more of the line before
// it, and can turn `u++`, which ends there, into an assignment that does not.
// `--emit-ts` writes a `;` before such a statement in every list of statements
// (a type alias before it has its own rule), and none before a body that has no
// braces, which a `;` would empty.
import { Result, irem, Ok, idiv, Err } from "nish/runtime"
import type { i32, u32, f32 } from "nish/runtime"
interface Pair {
  a: i32
  b: i32
}

const say = (n: u32): boolean => {
  console.log(`say ${n}`)
  return true
}

const half = (n: i32): Result<i32, string> => (irem(n, 2) === 0 ? Ok(idiv(n, 2)) : Err(`${n} is odd`))

class Counter {
  hits: u32 = 3
  last: u32
  constructor(n: u32) {
    let u = n
    this.last = u
    ;(((u = ((u + 1) >>> 0)) - 1) >>> 0) > 3 && say(u)
  }
}

const each = <T>(x: T, n: u32): T => {
  let u = n
  say(u)
  ;(((u = ((u + 1) >>> 0)) - 1) >>> 0) > 3 && say(u)
  return x
}

const starts = (n: u32, r: f32): void => {
  let u = n
  let x = r
  say(u)
  ;(((u = ((u + 1) >>> 0)) - 1) >>> 0) > 3 && say(u)
  // A comment between the two joins them no less.
  ;(u = ((u + 1) >>> 0)) > 3 && say(u)
  ;[x, x = Math.fround(x + 1)][0] > 3 ? say(1) : say(2)
  ;(((u = ((u - 1) >>> 0)) + 1) >>> 0) > 3 && say(u); (((u = ((u - 1) >>> 0)) + 1) >>> 0) > 3 && say(u)
  ;(((u = ((u + 1) >>> 0)) - 1) >>> 0) > 3 && say(u)
}

const steps = (n: u32): void => {
  let u = n
  u = ((u + 1) >>> 0)
  ;(say(u)) && say(((u + 1) >>> 0))
  u = ((u + 1) >>> 0)
  ;(say(u)) && say(((u + 1) >>> 0))
  if (u > 3) u = ((u + 1) >>> 0)
  ;(say(u)) && say(((u + 1) >>> 0))
}

const cases = (n: i32): void => {
  let u = ((n) >>> 0)
  switch (n) {
    case 1:
      say(u)
      ;(((u = ((u + 1) >>> 0)) - 1) >>> 0) > 0 && say(u)
      break
    default:
      (((u = ((u + 1) >>> 0)) - 1) >>> 0) > 0 && say(u)
      ;(u = ((u + 1) >>> 0)) > 0 && say(u)
  }
}

const bodies = (n: u32, ps: Pair[]): void => {
  let u = n
  if (n > 1)
    (((u = ((u + 1) >>> 0)) - 1) >>> 0) > 0 && say(u)
  else
    (((u = ((u - 1) >>> 0)) + 1) >>> 0) > 0 && say(u)
  while (u < 9)
    (((u = ((u + 1) >>> 0)) - 1) >>> 0) > 0 && say(u)
  for (const { a, b } of ps)
    (((u = ((u + 1) >>> 0)) - 1) >>> 0) > ((((a) >>> 0) + ((b) >>> 0)) >>> 0) && say(u)
  if (n > 1) {
    say(n)
  }
  ;(((u = ((u + 1) >>> 0)) - 1) >>> 0) > 0 && say(u)
  const later = (): void => {
    say(99)
  }
  ;(((u = ((u + 1) >>> 0)) - 1) >>> 0) > 0 && say(u)
  later()
}

const hoisted = (n: i32): Result<i32, string> => {
  let u = ((n) >>> 0)
  const __t0 = half(n);
  if (__t0.isErr()) return Err(__t0.error);
  const h = __t0.value
  ;(((u = ((u + 1) >>> 0)) - 1) >>> 0) > 0 && say(u)
  const __t1 = half(h);
  if (__t1.isErr()) return Err(__t1.error);
  __t1.value
  ;(((u = ((u + 1) >>> 0)) - 1) >>> 0) > 0 && say(u)
  return Ok(h)
}

let top: u32 = 4
say(top)
;(((top = ((top + 1) >>> 0)) - 1) >>> 0) > 3 && say(top)
// Node erases an alias together with the first `;` after it: one that ends by
// its line gets none, and one that has its `;` gets a second.
type Total = u32
(((top = ((top + 1) >>> 0)) - 1) >>> 0) > 3 && say(top)
const total: Total = top
say(total)
type Again = Total; ;(((top = ((top + 1) >>> 0)) - 1) >>> 0) > 3 && say(top)
const again: Again = top
say(again)
const counter = new Counter(5)
say(((counter.last + counter.hits) >>> 0))
console.log(each("s", 6))
say(((each(1, 7)) >>> 0))
starts(4, (Math.fround(3.5)))
steps(1)
cases(1)
cases(2)
bodies(2, [{ a: 1, b: 2 }])
bodies(1, [])
console.log(hoisted(4).isOk() ? "ok" : "err")
