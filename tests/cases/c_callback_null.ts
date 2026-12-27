// WP99 S25: a callback parameter declared `| null` takes a function's name or
// the literal `null`, and `null` crosses as C's NULL. The registration around
// a call that passes a function is the one every callback has; a call that
// passes `null` lends C nothing.
declare function cb_visit(n: i32, f: ((i: i32) => void) | null): i32
declare function cb_pair(first: ((i: i32) => i32) | null, second: ((i: i32) => i32) | null): i32

const show = (i: i32): void => {
  console.log(`visit ${i}`)
}

const double = (i: i32): i32 => i * 2

const onlyNull = (): i32 => cb_visit(3, null)

export const run = (): i32 => {
  console.log(`called ${cb_visit(2, show)}`)
  console.log(`called ${onlyNull()}`)
  console.log(`${cb_pair(double, null)} ${cb_pair(null, double)} ${cb_pair(null, null)} ${cb_pair(double, double)}`)
  return 0
}
