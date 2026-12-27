// WP99 S25: a call that lends C no function runs none, so `null` alone brings
// no panic with it: the `strict` file builds this under the no-panic default,
// which refuses a call that passes a function to the same parameter.
declare function visit_all(n: i32, f: ((i: i32) => void) | null): i32

const onlyNull = (): i32 => visit_all(3, null)

export const main = (): i32 => {
  console.log(`visited ${onlyNull()}`)
  return 0
}
