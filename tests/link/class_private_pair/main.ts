// WP57 S3d: `a.ts` and `b.ts` each keep a private class `Node`, a private
// generic `Box<T>` and a private interface `Shape`, with different fields. Each
// is its own type under a symbol qualified by its module: `%struct.a$.Node` and
// `%struct.b$.Node`, `%struct.a$.Box$i32` and `%struct.b$.Box$i32`. This module
// holds a value of each `Node` without naming either, so both layouts meet here.
import { fromA, listed } from "./a"
import { fromB, labelled } from "./b"

export const main = (): i32 => {
  const list = listed()
  const label = labelled()
  console.log(`${list.sum()} ${label.text()} ${list.value} ${label.weight}`)
  console.log(`${fromA()} ${fromB()}`)
  return 0
}
