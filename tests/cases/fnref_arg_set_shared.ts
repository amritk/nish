// WP51 #3361: `apply` is instantiated once per reference set, not once per
// call. `r` and `s` hold the set {double, triple} and share
// `apply$fn.ref.0`; `t` and `u` hold {inc, dec} and share the second
// instance; each instance's slot takes the reference and calls through its
// set's dispatcher.
type F = (x: i32) => i32
const double = (x: i32): i32 => x * 2
const triple = (x: i32): i32 => x * 3
const inc = (x: i32): i32 => x + 1
const dec = (x: i32): i32 => x - 1

const apply = (f: (x: i32) => i32, x: i32): i32 => f(x)

export const main = (): void => {
  const n: i32 = toI32(process.argv.length)
  let r: F = double
  if (n > 5) {
    r = triple
  }
  let s: F = triple
  if (n > 6) {
    s = double
  }
  let t: F = inc
  if (n > 7) {
    t = dec
  }
  let u: F = dec
  if (n > 8) {
    u = inc
  }
  console.log(`${apply(r, 10)} ${apply(s, 10)} ${apply(t, 10)} ${apply(u, 10)}`)
}
