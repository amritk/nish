// WP51 #3362: a field holding a function reference, passed for a function
// parameter, is read once at its place among the arguments, as JavaScript
// reads it: `swapThen` stores `dbl` into the field and still calls the `inc`
// it was given, and a later argument that stores into the field changes
// nothing the call already read. The instance's slot holds the field's set,
// `{inc, dbl, neg}`, so `f(x)` calls that set's dispatcher.
type F = (x: i32) => i32

const inc = (x: i32): i32 => x + 1
const dbl = (x: i32): i32 => x * 2
const neg = (x: i32): i32 => 0 - x

class Box {
  op: F
  constructor(op: F) {
    this.op = op
  }

  run(x: i32): i32 {
    return apply(this.op, x)
  }
}

class Outer {
  inner: Box
  constructor(inner: Box) {
    this.inner = inner
  }
}

const apply = (f: (x: i32) => i32, x: i32): i32 => f(x)

const swapThen = (b: Box, f: (x: i32) => i32, x: i32): i32 => {
  b.op = dbl
  return f(x)
}

const store = (b: Box, g: F): i32 => {
  b.op = g
  return 5
}

export const main = (): void => {
  const b = new Box(inc)
  console.log(`${swapThen(b, b.op, 3)} ${b.run(3)}`)
  console.log(`${apply(b.op, store(b, neg))} ${b.run(5)}`)
  const o = new Outer(b)
  console.log(`${apply(o.inner.op, 7)}`)
}
