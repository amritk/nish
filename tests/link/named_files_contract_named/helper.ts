// Named on the command line, so a host may call it with any number.
export const positive = (n: i32): i32 => {
  if (n < 0) {
    panic("negative")
  }
  return n
}
