// Statements that end at their line, with no semicolon. A rewrite can start a
// statement with `(` or `[`, which JavaScript reads as more of the line before
// it, and can turn `u++`, which ends there, into an assignment that does not:
// `u + 1 > 3`, on a `u32`, is written `(u + 1) >>> 0 > 3`.
// `--emit-ts` writes a `;` before such a statement in every list of statements
// (a type alias before it has its own rule), and none before a body that has no
// braces, which a `;` would empty.
interface Pair {
  a: i32
  b: i32
}

const say = (n: u32): boolean => {
  console.log(`say ${n}`)
  return true
}

const half = (n: i32): Result<i32, string> => (n % 2 === 0 ? Ok(n / 2) : Err(`${n} is odd`))

class Counter {
  hits: u32 = 3
  last: u32
  constructor(n: u32) {
    let u = n
    this.last = u
    u + 1 > 3 && say(u)
  }
}

const each = <T>(x: T, n: u32): T => {
  let u = n
  say(u)
  u + 1 > 3 && say(u)
  return x
}

const starts = (n: u32, r: f32): void => {
  let u = n
  let x = r
  say(u)
  u + 1 > 3 && say(u)
  // A comment between the two joins them no less.
  u + 2 > 3 && say(u)
  x + 1 > 3 ? say(1) : say(2)
  u - 1 > 3 && say(u); u - 1 > 3 && say(u)
  u + 1 > 3 && say(u)
}

const steps = (n: u32): void => {
  let u = n
  u++
  ;(say(u)) && say(u + 1)
  u++
  (say(u)) && say(u + 1)
  if (u > 3) u++
  (say(u)) && say(u + 1)
}

const cases = (n: i32): void => {
  let u = toU32(n)
  switch (n) {
    case 1:
      say(u)
      u + 1 > 0 && say(u)
      break
    default:
      u + 1 > 0 && say(u)
      u + 2 > 0 && say(u)
  }
}

const bodies = (n: u32, ps: Pair[]): void => {
  let u = n
  if (n > 1)
    u + 1 > 0 && say(u)
  else
    u - 1 > 0 && say(u)
  for (; u < 9; u++)
    u + 1 > 0 && say(u)
  for (const { a, b } of ps)
    u + 1 > toU32(a) + toU32(b) && say(u)
  if (n > 1) {
    say(n)
  }
  u + 1 > 0 && say(u)
  const later = (): void => {
    say(99)
  }
  u + 1 > 0 && say(u)
  later()
}

const hoisted = (n: i32): Result<i32, string> => {
  let u = toU32(n)
  const h = half(n).orReturn()
  u + 1 > 0 && say(u)
  half(h).orReturn()
  u + 1 > 0 && say(u)
  return Ok(h)
}

let top: u32 = 4
say(top)
top + 1 > 3 && say(top)
// Node erases an alias together with the first `;` after it: one that ends by
// its line gets none, and one that has its `;` gets a second.
type Total = u32
top + 1 > 3 && say(top)
const total: Total = top
say(total)
type Again = Total; top + 1 > 3 && say(top)
const again: Again = top
say(again)
const counter = new Counter(5)
say(counter.last + counter.hits)
console.log(each("s", 6))
say(toU32(each(1, 7)))
starts(4, toF32(3.5))
steps(1)
cases(1)
cases(2)
bodies(2, [{ a: 1, b: 2 }])
bodies(1, [])
console.log(hoisted(4).isOk() ? "ok" : "err")
