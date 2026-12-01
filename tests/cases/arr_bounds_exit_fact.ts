// A private method's exit facts (#2223): every return of `fits` that answers
// true leaves `0 <= i < this.xs.length`, so `at`'s `this.xs[i]` after
// `if (this.fits(i))` needs no bounds check; every return of `grow` leaves
// `this.xs.length >= 4`, so `third`'s `this.xs[3]` after `this.grow()` needs
// none either; and `clamp`, a module-local function, leaves its result below
// `xs.length`. Without exit facts, all three keep their checks.
class Window {
  xs: i32[]

  constructor() {
    this.xs = [10, 20]
  }

  private fits(i: i32): boolean {
    if (i < 0 || i >= this.xs.length) {
      return false
    }
    return true
  }

  private grow(): void {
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

  third(): i32 {
    this.grow()
    return this.xs[3]
  }
}

const inRange = (xs: i32[], i: i32): boolean => i >= 0 && i < xs.length

const pick = (xs: i32[], i: i32): i32 => {
  if (inRange(xs, i)) {
    return xs[i]
  }
  return 0
}

export const main = (): number => {
  const w = new Window()
  console.log(`${w.at(1)} ${w.at(2)} ${w.at(-1)}`)
  console.log(`${w.third()} ${w.at(2)}`)
  const ys: i32[] = [7, 8, 9]
  console.log(`${pick(ys, 2)} ${pick(ys, 3)}`)
  return 0
}
