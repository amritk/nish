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

const sum = <T>(xs: T[]): T => xs.reduce((a, v) => a + v, 0)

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
  const none: P = { x: -7 }
  const empty: P[] = []
  console.log(`${first(ints, 0)} ${first(floats, 0)} ${first(words, "")}`)
  console.log(`${first(ps, none).x} ${first(empty, none).x}`)
  console.log(`${has(ints)} ${has(floats)} ${has(words)} ${has(ps)} ${has(empty)}`)
  console.log(`${sum(ints)} ${sum(floats)}`)
  const want: i32 = 3
  console.log(`${search(ps, isTwo)} ${search(ps, (p) => p.x === want)} ${search(empty, isTwo)}`)
  console.log(`${fold(ints, (a, x) => a * x)} ${fold(ints, (a, x) => a - x)}`)
  return 0
}
