// A call in a generic function is reported once (docs/LANGUAGE.md, "Contracts
// a call must meet"). `wrap` is checked for both `i32` and `string`, and its
// call `take(12)` breaks the contract `count > 9` in each, but it is one call
// in the source, so the compile reports one error for it.
const take = (count: i32): i32 => {
  if (count > 9) {
    panic("take: the count is above 9")
  }
  return count
}

const wrap = <T>(value: T): T => {
  take(12)
  return value
}

export const main = (): i32 => {
  const n: i32 = wrap(1)
  const s: string = wrap("a")
  return n + s.length > 0 ? 0 : 1
}
