// WP51 stage 2: a local assigned a function is read as an argument, an
// initialiser or a return, so both places hold it and each call through them
// dispatches over it.
type F = (x: i32) => i32

const sq = (x: i32): i32 => x * x
const plus1 = (x: i32): i32 => x + 1
const dbl = (x: i32): i32 => x * 2
const k = (f: F): i32 => f(1)

const pick = (n: i32): F => {
  let r: F = sq
  if (n > 0) {
    r = dbl
    return r
  }
  return r
}

export const main = (): void => {
  let r: F = sq
  r = plus1
  const x = k(r)
  r = dbl
  const h: F = r
  console.log(`${x} ${r(3)} ${h(5)} ${pick(1)(7)} ${pick(0)(7)}`)
}
