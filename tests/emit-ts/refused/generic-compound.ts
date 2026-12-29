// WP33 R4: the compound assignment `--emit-ts` refuses for reading its target
// twice (NL4012) is refused in a generic when one instance needs it, whichever
// is walked first: `+=` is written as it stands at `f64` and rounded at `f32`,
// and here the `f32` instance is called first.
class Cell<T> {
  n: T

  constructor(n: T) {
    this.n = n
  }
}

const same = <T>(c: Cell<T>): Cell<T> => c

const add = <T>(c: Cell<T>, y: T): T => {
  same(c).n += y
  return c.n
}

export const main = (): i32 => {
  const single: f32 = 1.5
  console.log(add(new Cell<f32>(single), single))
  const double: f64 = 2.5
  console.log(add(new Cell<f64>(double), double))
  return 0
}
