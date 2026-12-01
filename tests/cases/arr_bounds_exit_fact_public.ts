// A negative of arr_bounds_exit_fact: the same callees, but `fits` is a
// public method and `inRange` is exported. A host or another module may call
// either, and an exit fact never crosses a public or exported function, so
// `this.xs[i]` and `xs[i]` keep their bounds checks. Without the rule that
// only a private method or a module-local function leaves exit facts, both
// are wrongly proven.
class Window {
  xs: i32[]

  constructor() {
    this.xs = [10, 20]
  }

  fits(i: i32): boolean {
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

export const inRange = (xs: i32[], i: i32): boolean => i >= 0 && i < xs.length

const pick = (xs: i32[], i: i32): i32 => {
  if (inRange(xs, i)) {
    return xs[i]
  }
  return 0
}

export const main = (): number => {
  const w = new Window()
  console.log(`${w.at(1)} ${w.at(2)} ${w.at(-1)} ${w.fits(0)}`)
  const ys: i32[] = [7, 8, 9]
  console.log(`${pick(ys, 2)} ${pick(ys, 3)}`)
  return 0
}
