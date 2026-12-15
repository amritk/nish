// The refused twin of `bounds_length_guard`: `xs.length <= s.length` is
// recorded, and a call may `push` onto `xs` after the guard, so
// `forgetArrayLengths` drops the fact at `grow(xs)` and at `xs.push(1)` while a
// string's facts outlive both. Each `s.slice(xs.length)` stays unproven and
// `--deny-panics` (`args`) refuses it. A rule that kept a fact with an array
// below a string across a call would build this.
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

const cutPushed = (s: string, xs: i32[]): string => {
  if (xs.length <= s.length) {
    xs.push(1)
    return s.slice(xs.length)
  }
  return ""
}

export const main = (): i32 => (cut("a", [1]) === cutPushed("a", [1]) ? 0 : 1)
