// A call that breaks a contract is refused even where it cannot run
// (docs/LANGUAGE.md, "Contracts a call must meet"). Both calls of `take(12)`
// sit under a condition that is constant false, so neither runs, but the
// rule looks at the call, not at whether it is reached: each is an error.
// Delete the call, or pass a value the compiler does not fold to a constant.
const take = (count: i32): i32 => {
  if (count > 9) {
    panic("take: the count is above 9")
  }
  return count
}

const DEBUG: boolean = false

export const main = (): i32 => {
  if (DEBUG) {
    return take(12)
  }
  if (false) {
    return take(12)
  }
  return 0
}
