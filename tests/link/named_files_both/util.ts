// Named on the command line beside `main.ts`, so a host gets its exports too.
/** Exported by a file the command names, so the header declares its methods. */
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
