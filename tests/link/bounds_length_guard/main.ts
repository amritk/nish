// A bound that is another holder's length, guarded against the sliced one:
// `p.length <= s.length` records `FactKind.AtMost(p, s)` between two strings and
// `provesWithin` (`src/analysis/bounds.ts`) reads it, so `s.slice(p.length)` is proven.
// That guard is the one the diagnostic for an unproven `slice` suggests
// (`sliceAdvice` in `src/analysis/panics.ts`), in its plain and its negated
// early-return form, for one bound and for two, between two arrays, and an
// array's length into a string with no call between the guard and the slice.
// `--deny-panics` (`args`) refuses the build when the rule is gone.
// `bounds_length_guard_refused` holds the shapes it must not prove.
// `done.ts` is only the cross-module call every linked case makes.
import { done } from "./done"

const tail = (s: string, p: string): string => {
  if (p.length >= 0 && p.length <= s.length) {
    return s.slice(p.length)
  }
  return ""
}

const tailEarly = (s: string, p: string): string => {
  if (!(p.length >= 0 && p.length <= s.length)) {
    return ""
  }
  return s.slice(p.length)
}

const middle = (s: string, p: string, q: string): string => {
  if (p.length >= 0 && p.length <= q.length && q.length <= s.length) {
    return s.slice(p.length, q.length)
  }
  return ""
}

const rest = (xs: i32[], ys: i32[]): i32[] => {
  if (ys.length >= 0 && ys.length <= xs.length) {
    return xs.slice(ys.length)
  }
  return []
}

const after = (s: string, xs: i32[]): string => {
  if (xs.length <= s.length) {
    return s.slice(xs.length)
  }
  return ""
}

export const main = (): i32 => {
  console.log(tail("#/components/schemas/Pet", "#/components/schemas/"))
  console.log(tailEarly("#/components/schemas/Pet", "#/components/"))
  console.log(tail("ab", "abc").length)
  console.log(middle("abcdefgh", "ab", "abcde"))
  console.log(rest([1, 2, 3, 4], [9]).length)
  console.log(after("abc", [1, 2]))
  console.log(done())
  return 0
}
