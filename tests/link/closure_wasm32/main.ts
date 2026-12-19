// WP93 S4: a capturing arrow stored as a value, built for wasm32: the closure's slots travel in the reference on that target too.
type Op = (x: i32) => i32

const make = (k: i32): Op => (x: i32): i32 => x * k

const shift = (by: f64): ((x: f64) => f64) => (x: f64): f64 => x + by

export const main = (): void => {
  const triple = make(3)
  const ops: Op[] = [make(2), triple]
  let sum = 0
  for (const op of ops) {
    sum = sum + op(7)
  }
  console.log(`${sum}`)
  console.log(`${shift(0.5)(2.0)}`)
}
