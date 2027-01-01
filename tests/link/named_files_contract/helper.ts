// Not named on the command line, so its callers are all in this program.
export const positive = (n: i32): i32 => {
  if (n < 0) {
    panic("negative")
  }
  return n
}
