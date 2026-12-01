// A negative of arr_bounds_exit_fact: a callee that only looks private, and a
// call that does not name its callee. `fits` is public, with `private` only in
// a comment before its name, so it leaves no exit fact and `this.xs[i]` keeps
// its check. `inRange` is module-local, but `pick` calls it through `test`, a
// function reference: the call names no callee, so no exit fact reaches it
// and `xs[i]` keeps its check too. Without either rule, both are proven.
class Window {
  xs: i32[]

  constructor() {
    this.xs = [10, 20]
  }

  public /* private */ fits(i: i32): boolean {
    if (i < 0 || i >= this.xs.length) {
      return false
    }
    return true
  }

  at(i: i32): i32 {
    if (this.fits(i)) {
      return this.xs[i]
    }
    return -1
  }
}

const inRange = (xs: i32[], i: i32): boolean => i >= 0 && i < xs.length

const pick = (xs: i32[], i: i32, test: (xs: i32[], i: i32) => boolean): i32 => {
  if (test(xs, i)) {
    return xs[i]
  }
  return 0
}

export const main = (): number => {
  const w = new Window()
  console.log(`${w.at(1)} ${w.at(2)} ${w.at(-1)}`)
  const ys: i32[] = [7, 8, 9]
  console.log(`${pick(ys, 2, inRange)} ${pick(ys, 3, inRange)} ${inRange(ys, 0)}`)
  return 0
}
