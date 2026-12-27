// A generic body is checked once per instantiation, so the same `find` and
// `reduce` are written once and called with another template each time: the one
// for a scalar, for a string, and for records stored inline. A body that takes
// a function is checked once per function it is handed, the same way.
interface P {
  x: i32
}

const first = <T>(xs: T[], none: T): T => xs.find((x, i) => i === 1) ?? none

const has = <T>(xs: T[]): boolean => {
  const hit = xs.find((x) => true)
  return hit !== undefined
}

// Neither fold does arithmetic on a `T`: TypeScript has no operator for one, so
// the TypeScript output of a sum or a maximum would not type-check.
const last = <T>(xs: T[], start: T): T => xs.reduce((a, v) => v, start)

const count = <T>(xs: T[], start: i32): i32 => xs.reduce((n, x) => n + 1, start)

const search = (ps: readonly P[], pred: (p: P) => boolean): i32 => {
  const hit = ps.find(pred)
  return hit === undefined ? -1 : hit.x
}

const fold = (xs: i32[], step: (a: i32, x: i32) => i32): i32 => xs.reduce(step, 1)

const isTwo = (p: P): boolean => p.x === 2

export const main = (): number => {
  const ints: i32[] = [1, 2, 3]
  const floats: f64[] = [1.5, 2.25]
  const words: string[] = ["a", "b"]
  const ps: P[] = [{ x: 1 }, { x: 2 }, { x: 3 }]
  // One record per call: the TypeScript output refuses a record handed to a
  // generic beside an array and then used again, whatever the body does.
  const none: P = { x: -7 }
  const other: P = { x: -7 }
  const empty: P[] = []
  console.log(`${first(ints, 0)} ${first(floats, 0)} ${first(words, "")}`)
  console.log(`${first(ps, none).x} ${first(empty, other).x}`)
  console.log(`${has(ints)} ${has(floats)} ${has(words)} ${has(ps)} ${has(empty)}`)
  console.log(`${last(ints, 0)} ${last(floats, 0)}`)
  console.log(`${count(ints, 0)} ${count(floats, 0)} ${count(words, 0)} ${count(ps, 0)} ${count(empty, 0)}`)
  const want: i32 = 3
  console.log(`${search(ps, isTwo)} ${search(ps, (p) => p.x === want)} ${search(empty, isTwo)}`)
  console.log(`${fold(ints, (a, x) => a * x)} ${fold(ints, (a, x) => a - x)}`)
  return 0
}
