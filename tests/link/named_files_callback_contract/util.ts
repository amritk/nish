const fault = (n: i32): string => {
  if (n < 0) {
    return "negative"
  }
  return ""
}

// Not named on the command line. A caller in the program has to prove this
// guard, and C is no such caller.
export const guard = (n: i32): void => {
  const found: string = fault(n)
  if (found.length > 0) {
    panic(found)
  }
}
