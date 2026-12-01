// Recursion qualifies for exit facts, from a start of nothing known. `fits`
// tests `0 <= i < xs.length` before it calls itself, so every return of its
// `true` answer, the recursive one included, already holds the bound, and
// `pick`'s `xs[i]` needs no check. `deep` leaves the bound only through its
// base case: its recursive return rests on its own exits, which start at
// nothing known, so the meet drops the bound and `reach`'s `xs[i]` keeps
// its check.
const fits = (xs: i32[], i: i32, depth: i32): boolean => {
  if (i < 0 || i >= xs.length) {
    return false
  }
  if (depth > 0) {
    return fits(xs, i, depth - 1)
  }
  return true
}

const pick = (xs: i32[], i: i32, depth: i32): i32 => {
  if (fits(xs, i, depth)) {
    return xs[i]
  }
  return 0
}

const deep = (xs: i32[], i: i32, depth: i32): boolean => {
  if (depth > 0) {
    return deep(xs, i, depth - 1)
  }
  return i >= 0 && i < xs.length
}

const reach = (xs: i32[], i: i32, depth: i32): i32 => {
  if (deep(xs, i, depth)) {
    return xs[i]
  }
  return 0
}

export const main = (): number => {
  const ys: i32[] = [7, 8, 9]
  console.log(`${pick(ys, 2, 3)} ${pick(ys, 3, 2)} ${pick(ys, -1, 0)}`)
  console.log(`${reach(ys, 1, 3)} ${reach(ys, 3, 2)} ${reach(ys, -1, 0)}`)
  return 0
}
