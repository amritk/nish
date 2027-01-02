// No command line names this file, so its exports are the program's alone.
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
