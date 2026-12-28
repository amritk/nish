// `s.includes("\u0000")` is the same check for NUL as `s.indexOf("\u0000")`, so
// `--deny-panics` accepts both calls: past the early return, and in the
// branch where it is false.
declare function strlen(s: string): i64

export const measure = (s: string): i64 => {
  if (s.includes("\u0000")) {
    return -1
  }
  return strlen(s)
}

export const measureInside = (s: string): i64 => {
  if (!s.includes("\u0000")) {
    return strlen(s)
  }
  return -1
}
