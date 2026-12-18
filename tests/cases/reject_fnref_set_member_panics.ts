// WP51 #3361: under --deny-panics, two calls that pass `apply` the same
// reference set share its one instance. The set's member `grow` may panic, so
// does `apply`'s own multiply, and each is refused once at its own site: the
// instance kept for the set hides no member and no site of the one merged into
// it. A tests/run.js check counts the reports (the seed, one instance per
// call, reported `apply`'s site twice).
type F = (x: i32) => i32
const half = (x: i32): i32 => x / 2
const grow = (x: i32): i32 => x * 2

const apply = (f: (x: i32) => i32, x: i32): i32 => f(x) * x

export const main = (): void => {
  const n: i32 = toI32(process.argv.length)
  let r: F = half
  if (n > 5) {
    r = grow
  }
  console.log(`${apply(r, 10)} ${apply(r, 3)}`)
}
