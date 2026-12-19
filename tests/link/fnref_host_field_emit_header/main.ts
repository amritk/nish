// WP93 S3: a `--emit-header` build still refuses a function-typed field of a class a
// host-visible signature reaches. `run` is exported, so the header hands
// `Outer` to C, and through its `inner` field `Inner`: C could
// store a tag in `Inner.op` that no dispatcher's set holds. NL2733 names the
// field, though only `Outer` is in the signature.
type Step = (x: f64) => f64

const double = (x: f64): f64 => x * 2

class Inner {
  op: Step
  constructor(op: Step) {
    this.op = op
  }
}

export class Outer {
  inner: Inner
  constructor(inner: Inner) {
    this.inner = inner
  }
}

/** Runs the inner stage's function on `x`. */
export const run = (o: Outer, x: f64): f64 => o.inner.op(x)

export const main = (): void => {
  console.log(`${run(new Outer(new Inner(double)), 21)}`)
}
