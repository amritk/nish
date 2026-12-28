// The branch where `includes` found a NUL is the one that must not call C.
declare function strlen(s: string): i64

export const measure = (s: string): i64 => {
  if (s.includes("\u0000")) {
    return strlen(s)
  }
  return -1
}

export const main = (): i32 => {
  return toI32(measure("abc"))
}
