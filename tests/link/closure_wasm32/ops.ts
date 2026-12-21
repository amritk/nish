// WP93 S4: closures made and called inside one module, compiled for wasm32; on that
// target an export may not hand a reference out (NL2733), so only numbers
// cross to the importer.
type Op = (x: i32) => i32

const make = (k: i32): Op => (x: i32): i32 => x * k

const shift = (by: f64): ((x: f64) => f64) => (x: f64): f64 => x + by

export const sumOps = (x: i32): i32 => {
  const triple = make(3)
  const ops: Op[] = [make(2), triple]
  let sum = 0
  for (const op of ops) {
    sum = sum + op(x)
  }
  return sum
}

export const shifted = (by: f64, x: f64): f64 => shift(by)(x)

// WP93 S8: a capturing closure stored as a Map value, read back and called,
// built for wasm32; a key with no entry answers -1.
export const fromMap = (key: string, k: i32, x: i32): i32 => {
  const byName = new Map<string, Op>()
  byName.set("scale", make(k))
  const got = byName.get(key)
  if (got !== undefined) {
    return got(x)
  }
  return -1
}
