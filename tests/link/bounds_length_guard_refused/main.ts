// The refused twin of `bounds_length_guard`: an array's length below a
// string's is not recorded, because a call may `push` onto the array after
// the guard while the string's facts outlive the call, so `s.slice(xs.length)`
// stays unproven after `grow(xs)` and `--deny-panics` (`args`) refuses it. A
// rule that kept the array-below-string fact across a call would build this.
const grow = (xs: i32[]): void => {
  xs.push(1)
}

const cut = (s: string, xs: i32[]): string => {
  if (xs.length <= s.length) {
    grow(xs)
    return s.slice(xs.length)
  }
  return ""
}

export const main = (): i32 => (cut("a", [1]).length === 0 ? 0 : 1)
