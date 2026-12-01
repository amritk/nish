// A private method of an exported class leaves exit facts too (#2223). Its
// sig is marked exported, since a host may call its symbol, but what its
// returns leave does not depend on who called it, and only `Window`'s own
// methods call it by name. So `at`'s `this.xs[i]` after `if (this.fits(i))`
// needs no bounds check, though `at` is public and enters knowing nothing.
// Without the rule that lets a private method of an exported class count,
// the read keeps its check.
export class Window {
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

  at(i: i32): i32 {
    if (this.fits(i)) {
      return this.xs[i]
    }
    return -1
  }
}

export const main = (): number => {
  const w = new Window()
  console.log(`${w.at(0)} ${w.at(1)} ${w.at(2)} ${w.at(-1)}`)
  return 0
}
