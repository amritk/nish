// Not named on the command line, and offered all the same: `--no-strict-exports`.
/** A class the program uses and no host is told about. */
export class Counter {
  total: f64

  constructor(start: f64) {
    this.total = start
  }

  add(n: f64): f64 {
    this.total += n
    return this.total
  }
}

export const twice = (n: f64): f64 => n + n
