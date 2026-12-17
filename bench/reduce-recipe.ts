// WP38 S17: the loop recipe, measured. Each row is one job written two or
// three ways; bench/reduce-recipe.mjs times the forms of a row against each
// other and against a byte-identical copy of the first, and reads which
// forms' optimised IR holds a vector body (docs/wp38-simd.md §7, "S17").
//
//   reduce-recipe <row> <form>
//
//   sum-f64  one | four | f64x2   a sum of 4,096 doubles: one accumulator,
//                                 four, and two f64x2 accumulators (four lanes,
//                                 the four accumulators' order)
//   sum-f32  one | four | f32x4   the same over 4,096 floats, with one f32x4
//                                 accumulator for the vector form
//   add      checked | guard | chunk
//                                 out[i] = a[i] + b[i] over 2,048 doubles: no
//                                 guard, one length guard before the loop, and
//                                 one guard per 64-element chunk
//   reverse  checked | guard      out[i] = a[i] * 2, i counting down: no
//                                 guard, and one before the loop
//   stencil  plus | minus         out[i] = a[i - 1] + a[i] + a[i + 1], the
//                                 bound written `i + 1 < n` and `i < n - 1`
//
// Every value is a small integer, so each order of additions gives the same
// exact sum and every form of a row prints the same checksum. One element
// moves before every call, so no call repeats the one before it. The lengths
// are 4,096 and 2,048 plus `process.argv.length - 3`, which is 0 when the
// program is run as above: the optimiser cannot fold a length it cannot see,
// so an unguarded access keeps the check it would keep in a real caller.
import { add, loadF32x4, loadF64x2, splatF32x4, splatF64x2, sum } from "nish:simd"

const SUM_ROUNDS: i32 = 200000
const ELEMENT_ROUNDS: i32 = 200000
const CHUNK: i32 = 64

// ---- sum-f64 ---------------------------------------------------------------------------------

const sumOne = (xs: f64[]): f64 => {
  let acc: f64 = 0
  for (let i: i32 = 0; i < toI32(xs.length); i++) {
    acc = acc + xs[i]
  }
  return acc
}

const sumFour = (xs: f64[]): f64 => {
  const n = toI32(xs.length)
  let s0: f64 = 0
  let s1: f64 = 0
  let s2: f64 = 0
  let s3: f64 = 0
  let i: i32 = 0
  for (; i + 3 < n; i = i + 4) {
    s0 = s0 + xs[i]
    s1 = s1 + xs[i + 1]
    s2 = s2 + xs[i + 2]
    s3 = s3 + xs[i + 3]
  }
  let acc = s0 + s1 + (s2 + s3)
  for (; i < n; i++) {
    acc = acc + xs[i]
  }
  return acc
}

const sumF64x2 = (xs: f64[]): f64 => {
  const n = toI32(xs.length)
  let v0 = splatF64x2(0)
  let v1 = splatF64x2(0)
  let i: i32 = 0
  for (; i + 3 < n; i = i + 4) {
    v0 = add(v0, loadF64x2(xs, i))
    v1 = add(v1, loadF64x2(xs, i + 2))
  }
  let acc = sum(add(v0, v1))
  for (; i < n; i++) {
    acc = acc + xs[i]
  }
  return acc
}

// ---- sum-f32 ---------------------------------------------------------------------------------

const sumOneF32 = (xs: f32[]): f32 => {
  let acc: f32 = 0
  for (let i: i32 = 0; i < toI32(xs.length); i++) {
    acc = acc + xs[i]
  }
  return acc
}

const sumFourF32 = (xs: f32[]): f32 => {
  const n = toI32(xs.length)
  let s0: f32 = 0
  let s1: f32 = 0
  let s2: f32 = 0
  let s3: f32 = 0
  let i: i32 = 0
  for (; i + 3 < n; i = i + 4) {
    s0 = s0 + xs[i]
    s1 = s1 + xs[i + 1]
    s2 = s2 + xs[i + 2]
    s3 = s3 + xs[i + 3]
  }
  let acc = s0 + s1 + (s2 + s3)
  for (; i < n; i++) {
    acc = acc + xs[i]
  }
  return acc
}

const sumF32x4 = (xs: f32[]): f32 => {
  const n = toI32(xs.length)
  let v = splatF32x4(0)
  let i: i32 = 0
  for (; i + 3 < n; i = i + 4) {
    v = add(v, loadF32x4(xs, i))
  }
  let acc = sum(v)
  for (; i < n; i++) {
    acc = acc + xs[i]
  }
  return acc
}

// ---- add -------------------------------------------------------------------------------------

const addChecked = (out: f64[], a: f64[], b: f64[]): void => {
  for (let i: i32 = 0; i < toI32(a.length); i++) {
    out[i] = a[i] + b[i]
  }
}

const addGuard = (out: f64[], a: f64[], b: f64[]): void => {
  const n = toI32(a.length)
  if (toI32(b.length) < n || toI32(out.length) < n) {
    return
  }
  for (let i: i32 = 0; i < n; i++) {
    out[i] = a[i] + b[i]
  }
}

const addChunk = (out: f64[], a: f64[], b: f64[]): void => {
  const n = toI32(a.length)
  let c: i32 = 0
  for (; c + CHUNK <= n; c = c + CHUNK) {
    const end = c + CHUNK
    if (end > toI32(b.length) || end > toI32(out.length)) {
      return
    }
    for (let i: i32 = c; i < end; i++) {
      out[i] = a[i] + b[i]
    }
  }
  for (let i: i32 = c; i < n; i++) {
    out[i] = a[i] + b[i]
  }
}

// ---- reverse ---------------------------------------------------------------------------------

const reverseChecked = (out: f64[], a: f64[]): void => {
  for (let i: i32 = toI32(a.length) - 1; i >= 0; i--) {
    out[i] = a[i] * 2
  }
}

const reverseGuard = (out: f64[], a: f64[]): void => {
  const n = toI32(a.length)
  if (toI32(out.length) < n) {
    return
  }
  for (let i: i32 = n - 1; i >= 0; i--) {
    out[i] = a[i] * 2
  }
}

// ---- stencil ---------------------------------------------------------------------------------

const stencilPlus = (out: f64[], a: f64[]): void => {
  const n = toI32(a.length)
  if (toI32(out.length) < n) {
    return
  }
  for (let i: i32 = 1; i + 1 < n; i++) {
    out[i] = a[i - 1] + a[i] + a[i + 1]
  }
}

const stencilMinus = (out: f64[], a: f64[]): void => {
  const n = toI32(a.length)
  if (toI32(out.length) < n) {
    return
  }
  for (let i: i32 = 1; i < n - 1; i++) {
    out[i] = a[i - 1] + a[i] + a[i + 1]
  }
}

// ---- driver ----------------------------------------------------------------------------------

const fold = (checksum: i64, x: f64): i64 => (checksum * 31 + toI64(x)) % 1000003

const runSumF64 = (form: string, n: i32): i64 => {
  const xs = new Array<f64>(n)
  for (let i: i32 = 0; i < toI32(xs.length); i++) {
    xs[i] = toF64(i % 16)
  }
  let checksum: i64 = 0
  for (let r: i32 = 0; r < SUM_ROUNDS; r++) {
    const k = r % toI32(xs.length)
    xs[k] = xs[k] + 1
    let total: f64 = 0
    if (form === "one") {
      total = sumOne(xs)
    } else if (form === "four") {
      total = sumFour(xs)
    } else {
      total = sumF64x2(xs)
    }
    checksum = fold(checksum, total)
  }
  return checksum
}

const runSumF32 = (form: string, n: i32): i64 => {
  const xs = new Array<f32>(n)
  for (let i: i32 = 0; i < toI32(xs.length); i++) {
    xs[i] = toF32(i % 16)
  }
  let checksum: i64 = 0
  for (let r: i32 = 0; r < SUM_ROUNDS; r++) {
    const k = r % toI32(xs.length)
    xs[k] = xs[k] + 1
    let total: f32 = 0
    if (form === "one") {
      total = sumOneF32(xs)
    } else if (form === "four") {
      total = sumFourF32(xs)
    } else {
      total = sumF32x4(xs)
    }
    checksum = fold(checksum, toF64(total))
  }
  return checksum
}

const runElements = (row: string, form: string, n: i32): i64 => {
  const a = new Array<f64>(n)
  const b = new Array<f64>(n)
  const out = new Array<f64>(n)
  for (let i: i32 = 0; i < toI32(a.length); i++) {
    a[i] = toF64(i % 16)
  }
  for (let i: i32 = 0; i < toI32(b.length); i++) {
    b[i] = toF64(i % 7)
  }
  for (let i: i32 = 0; i < toI32(out.length); i++) {
    out[i] = 0
  }
  let checksum: i64 = 0
  for (let r: i32 = 0; r < ELEMENT_ROUNDS; r++) {
    const k = r % toI32(a.length)
    a[k] = a[k] + 1
    if (row === "add") {
      if (form === "checked") {
        addChecked(out, a, b)
      } else if (form === "guard") {
        addGuard(out, a, b)
      } else {
        addChunk(out, a, b)
      }
    } else if (row === "reverse") {
      if (form === "checked") {
        reverseChecked(out, a)
      } else {
        reverseGuard(out, a)
      }
    } else if (form === "plus") {
      stencilPlus(out, a)
    } else {
      stencilMinus(out, a)
    }
    checksum = fold(checksum, out[(r * 7) % toI32(out.length)])
  }
  return checksum
}

export const main = (): i32 => {
  if (process.argv.length < 3) {
    console.log("usage: reduce-recipe <row> <form>")
    return 2
  }
  const row = process.argv[1]
  const form = process.argv[2]
  const extra = toI32(process.argv.length) - 3
  let checksum: i64 = 0
  if (row === "sum-f64" && (form === "one" || form === "four" || form === "f64x2")) {
    checksum = runSumF64(form, 4096 + extra)
  } else if (row === "sum-f32" && (form === "one" || form === "four" || form === "f32x4")) {
    checksum = runSumF32(form, 4096 + extra)
  } else if (row === "add" && (form === "checked" || form === "guard" || form === "chunk")) {
    checksum = runElements(row, form, 2048 + extra)
  } else if (row === "reverse" && (form === "checked" || form === "guard")) {
    checksum = runElements(row, form, 2048 + extra)
  } else if (row === "stencil" && (form === "plus" || form === "minus")) {
    checksum = runElements(row, form, 2048 + extra)
  } else {
    console.log(`reduce-recipe: no form ${form} of row ${row}`)
    return 2
  }
  console.log(checksum)
  return 0
}
