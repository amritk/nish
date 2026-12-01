// A negative of arr_bounds_exit_fact: one return of each callee breaks the
// fact the others leave. `fits` answers true for 99 without testing it
// against `this.xs.length`, `grow` may return before it grows, and `inRange`
// answers true for any `i` below 0 or past the end when `wide` is set. The
// meet over every return keeps nothing, so `this.xs[i]`, `this.xs[3]` and
// `xs[i]` all keep their bounds checks. Without the meet over every return,
// all three are wrongly proven.
class Window {
  xs: i32[]

  constructor() {
    this.xs = [10, 20]
  }

  private fits(i: i32): boolean {
    if (i < 0) {
      return false
    }
    if (i === 99) {
      return true
    }
    return i < this.xs.length
  }

  private grow(skip: boolean): void {
    if (skip) {
      return
    }
    if (this.xs.length < 4) {
      this.xs = [10, 20, 30, 40]
    }
  }

  at(i: i32): i32 {
    if (this.fits(i)) {
      return this.xs[i]
    }
    return -1
  }

  third(skip: boolean): i32 {
    this.grow(skip)
    if (skip) {
      return 0
    }
    return this.xs[3]
  }
}

const inRange = (xs: i32[], i: i32, wide: boolean): boolean => wide || (i >= 0 && i < xs.length)

const pick = (xs: i32[], i: i32, wide: boolean): i32 => {
  if (inRange(xs, i, wide)) {
    return xs[i]
  }
  return 0
}

export const main = (): number => {
  const w = new Window()
  console.log(`${w.at(1)} ${w.at(2)} ${w.at(-1)}`)
  console.log(`${w.third(true)} ${w.third(false)}`)
  const ys: i32[] = [7, 8, 9]
  console.log(`${pick(ys, 2, false)} ${pick(ys, 3, false)}`)
  return 0
}
