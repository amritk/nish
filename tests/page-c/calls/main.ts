// WP115 S2: a page module that calls C, lends it a struct and lends it numbers.
declare function add_gain(n: i32): i32
declare function starts(): i32
declare function fits(mebibytes: i32): i32

declare class Point {
  x: f32
  hits: i32
}
declare function hit(p: Point): void

// A C `size_t` is 32 bits in a page, so the count is a `u32`.
declare function amplify(v: CountedBy<Float32Array, "n">, n: u32, by: f32): f32

/** Module storage, so the module has a second memory where the build allows one. */
export const totals = new Float32Array(2)

export const addGain = (n: i32): i32 => add_gain(n)

export const constructed = (): i32 => starts()

/** Whether C's malloc has this many MiB left: 1, or 0. */
export const heapFits = (mebibytes: i32): i32 => fits(mebibytes)

export const hitPoint = (x: f32): f64 => {
  const p = new Point()
  p.x = x
  p.hits = 41
  hit(p)
  return toF64(p.x) + toF64(p.hits)
}

/** C multiplies the page's own array in place, and answers its sum. */
export const amplifyLent = (v: Float32Array, by: f32): f32 => {
  totals[1] = amplify(v, toU32(v.length), by)
  return totals[1]
}

/** The same for an array this module made and reads after the call. */
export const amplifyOwn = (by: f32): f32 => {
  const v = new Float32Array(3)
  v[0] = 1
  v[1] = 2
  v[2] = 3.5
  const sum = amplify(v, toU32(v.length), by)
  let read: f32 = 0
  for (const x of v) read += x
  return read === sum ? read : -1
}
