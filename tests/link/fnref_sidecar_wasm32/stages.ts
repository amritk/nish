// WP93 S3: a class with a function-typed field that no exported signature
// reaches. `pipeline` hands the host only numbers, so `Stage` is never handed
// to or by a host and its field holds only tags this program wrote. NL2733
// refuses the field only where a host-visible signature reaches the class
// (`refuseHostReferences`, `src/features/fnrefs/fnrefs.ts`), in a plain wasm32 build and a
// sidecar build alike.
type Step = (x: f64) => f64

const double = (x: f64): f64 => x * 2
const negate = (x: f64): f64 => 0 - x

class Stage {
  op: Step
  next: Stage | null
  constructor(op: Step, next: Stage | null) {
    this.op = op
    this.next = next
  }
}

const runAll = (s: Stage, x: f64): f64 => {
  let v = x
  let at: Stage | null = s
  while (at !== null) {
    v = at.op(v)
    at = at.next
  }
  return v
}

/** Doubles `x`, then negates it, through two stages. */
export const pipeline = (x: f64): f64 => runAll(new Stage(double, new Stage(negate, null)), x)

/** Swaps one stage's function after it is built. */
export const swapped = (x: f64): f64 => {
  const s = new Stage(negate, null)
  s.op = double
  return runAll(s, x)
}
