// A template's parts are read before any of them is appended, left to right, as
// they are for a string made first: a hole that reads or appends to the same
// builder sees it as it was before this append.
import { Builder, builder } from "nish:string"

const mark = (b: Builder, name: string): string => {
  b.append(`<${name}>`)
  return name
}

const holes = (b: Builder, big: i64, wide: u64, x: f64, flag: boolean): void => {
  b.append(`${big}|${wide}|${x}|${flag}|${`in ${flag ? "ner" : "side"}`}|${toU8(200)}`)
}

export const main = (): i32 => {
  const b = builder()
  b.append(`${mark(b, "one")} ${b.length} ${mark(b, "two")} ${b.length}`)
  console.log(b.toString())
  b.clear()
  holes(b, -toI64(9), toU64(18), toF64(5) / 2, false)
  b.append(``)
  console.log(b.toString())
  return 0
}
