// WP51 #3361: under --deny-panics, a member of a reference set that may panic
// is refused at its own site, though `apply`'s one instance for the set calls
// it only through the set's dispatcher: sharing the instance hides no member.
type F = (x: i32) => i32
const half = (x: i32): i32 => x / 2
const third = (x: i32): i32 => x / 3
const grow = (x: i32): i32 => x * 2

const apply = (f: (x: i32) => i32, x: i32): i32 => f(x)

export const main = (): void => {
  const n: i32 = toI32(process.argv.length)
  let r: F = half
  if (n > 5) {
    r = third
  }
  let s: F = third
  if (n > 6) {
    s = grow
  }
  console.log(`${apply(r, 10)} ${apply(s, 10)}`)
}
