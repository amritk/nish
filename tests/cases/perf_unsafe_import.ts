// NL9032's shapes: one warning per `import` statement, naming each memory
// function it takes once and by its exported name, renamed or not, called or
// not. The wrapping functions beside them are not named, and the statement that
// takes only those is silent. The four functions that copy C memory have no
// definition under Node, where this program also runs, so `tests/suite/cases.js`
// compiles their import from a program of its own.
import { uncheckedGet as at, wrappingAdd, uncheckedSet } from "nish:unsafe"
import { wrappingMul } from "nish:unsafe"
import { uncheckedGet as first, uncheckedGet as second } from "nish:unsafe"

export const main = (): number => {
  const xs: i32[] = [1, 2]
  uncheckedSet(xs, 0, 3)
  console.log(wrappingMul(wrappingAdd(at(xs, 0), 1), 2))
  console.log(first(xs, 0))
  console.log(second(xs, 1))
  return 0
}
