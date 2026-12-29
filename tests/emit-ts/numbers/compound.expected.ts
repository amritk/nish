// Compound assignments whose right side is an unparenthesised expression of
// lower precedence than the operator. `x op= e` groups `e` as a whole, so
// writing it as `x = x op e` has to add parentheses the source does not have,
// except where `e` is an argument of a helper call. Every operator runs over
// each numeric type, then over a field, an element and what an arrow captures.
// Only a row whose operator is joined to `e` in the emitted text can catch the
// missing parentheses. The rest (all of f64, and the operators that stay `op=`
// or become a helper call) hold those paths to the same answers.

// The rows of the report: 3, 9 and 8.
import { checkedMul, idiv, irem, shlI64, ashrI64, lshrI64, shlU64, lshrU64, setIdx, updIdx, idx } from "nish/runtime"
import type { i32, u32, i64, u64, u8, u16, f32, f64 } from "nish/runtime"
const reported = (): void => {
  let p: i32 = 5
  let w: i32 = 2
  p = ((p - (w > 0 ? w : 1)) | 0)
  console.log(`reported ${p}`)
  p = 10
  w = 3
  p = ((p - (w & 1)) | 0)
  console.log(`reported ${p}`)
  let c: u32 = 10
  c = ((c - (1 === 1 ? 2 : 3)) >>> 0)
  console.log(`reported ${c}`)
}

const i32Rows = (): void => {
  const w: i32 = 3
  let a: i32 = 90
  a = ((a + (w > 0 ? w : 1)) | 0)
  console.log(`i32 += ${a}`)
  a = 90
  a = ((a + (w & 1)) | 0)
  console.log(`i32 += ${a}`)
  let b: i32 = 90
  b = ((b - (w > 0 ? w : 1)) | 0)
  console.log(`i32 -= ${b}`)
  b = 90
  b = ((b - (w & 1)) | 0)
  console.log(`i32 -= ${b}`)
  let c: i32 = 90
  c = Math.imul(c, w > 0 ? w : 1)
  console.log(`i32 *= ${c}`)
  c = 90
  c = checkedMul(c, w | 4)
  console.log(`i32 *= ${c}`)
  let d: i32 = 90
  d = idiv(d, w > 0 ? w : 1)
  console.log(`i32 /= ${d}`)
  d = 90
  d = idiv(d, w | 4)
  console.log(`i32 /= ${d}`)
  let e: i32 = 90
  e = irem(e, w > 0 ? w : 1)
  console.log(`i32 %= ${e}`)
  e = 90
  e = irem(e, w | 4)
  console.log(`i32 %= ${e}`)
  let f: i32 = 90
  f <<= w > 0 ? w : 1
  console.log(`i32 <<= ${f}`)
  f = 90
  f <<= w | 4
  console.log(`i32 <<= ${f}`)
  let g: i32 = 90
  g >>= w > 0 ? w : 1
  console.log(`i32 >>= ${g}`)
  g = 90
  g >>= w | 4
  console.log(`i32 >>= ${g}`)
  let h: i32 = 90
  h = ((h >>> (w > 0 ? w : 1)) | 0)
  console.log(`i32 >>>= ${h}`)
  h = 90
  h = ((h >>> (w | 4)) | 0)
  console.log(`i32 >>>= ${h}`)
  let i: i32 = 90
  i &= w > 0 ? w : 1
  console.log(`i32 &= ${i}`)
  i = 90
  i &= w | 4
  console.log(`i32 &= ${i}`)
  let j: i32 = 90
  j |= w > 0 ? w : 1
  console.log(`i32 |= ${j}`)
  j = 90
  j |= w === 1 ? 1 : 4
  console.log(`i32 |= ${j}`)
  let k: i32 = 90
  k ^= w > 0 ? w : 1
  console.log(`i32 ^= ${k}`)
  k = 90
  k ^= w | 4
  console.log(`i32 ^= ${k}`)
}

const u32Rows = (): void => {
  const w: u32 = 3
  let a: u32 = 90
  a = ((a + (w > 0 ? w : 1)) >>> 0)
  console.log(`u32 += ${a}`)
  a = 90
  a = ((a + (((w & 1) >>> 0))) >>> 0)
  console.log(`u32 += ${a}`)
  let b: u32 = 90
  b = ((b - (w > 0 ? w : 1)) >>> 0)
  console.log(`u32 -= ${b}`)
  b = 90
  b = ((b - (((w & 1) >>> 0))) >>> 0)
  console.log(`u32 -= ${b}`)
  let c: u32 = 90
  c = (Math.imul(c, w > 0 ? w : 1) >>> 0)
  console.log(`u32 *= ${c}`)
  c = 90
  c = (Math.imul(c, ((w | 4) >>> 0)) >>> 0)
  console.log(`u32 *= ${c}`)
  let d: u32 = 90
  d = idiv(d, w > 0 ? w : 1)
  console.log(`u32 /= ${d}`)
  d = 90
  d = idiv(d, ((w | 4) >>> 0))
  console.log(`u32 /= ${d}`)
  let e: u32 = 90
  e = irem(e, w > 0 ? w : 1)
  console.log(`u32 %= ${e}`)
  e = 90
  e = irem(e, ((w | 4) >>> 0))
  console.log(`u32 %= ${e}`)
  let f: u32 = 90
  f = ((f << (w > 0 ? w : 1)) >>> 0)
  console.log(`u32 <<= ${f}`)
  f = 90
  f = ((f << (((w | 4) >>> 0))) >>> 0)
  console.log(`u32 <<= ${f}`)
  let g: u32 = 90
  g = (g >>> (w > 0 ? w : 1))
  console.log(`u32 >>= ${g}`)
  g = 90
  g = (g >>> (((w | 4) >>> 0)))
  console.log(`u32 >>= ${g}`)
  let h: u32 = 90
  h = (h >>> (w > 0 ? w : 1))
  console.log(`u32 >>>= ${h}`)
  h = 90
  h = (h >>> (((w | 4) >>> 0)))
  console.log(`u32 >>>= ${h}`)
  let i: u32 = 90
  i = ((i & (w > 0 ? w : 1)) >>> 0)
  console.log(`u32 &= ${i}`)
  i = 90
  i = ((i & (((w | 4) >>> 0))) >>> 0)
  console.log(`u32 &= ${i}`)
  let j: u32 = 90
  j = ((j | (w > 0 ? w : 1)) >>> 0)
  console.log(`u32 |= ${j}`)
  j = 90
  j = ((j | (w === 1 ? 1 : 4)) >>> 0)
  console.log(`u32 |= ${j}`)
  let k: u32 = 90
  k = ((k ^ (w > 0 ? w : 1)) >>> 0)
  console.log(`u32 ^= ${k}`)
  k = 90
  k = ((k ^ (((w | 4) >>> 0))) >>> 0)
  console.log(`u32 ^= ${k}`)
}

const i64Rows = (): void => {
  const w: i64 = 3n
  let a: i64 = 90n
  a = BigInt.asIntN(64, a + (w > 0n ? w : 1n))
  console.log(`i64 += ${a}`)
  a = 90n
  a = BigInt.asIntN(64, a + (w & 1n))
  console.log(`i64 += ${a}`)
  let b: i64 = 90n
  b = BigInt.asIntN(64, b - (w > 0n ? w : 1n))
  console.log(`i64 -= ${b}`)
  b = 90n
  b = BigInt.asIntN(64, b - (w & 1n))
  console.log(`i64 -= ${b}`)
  let c: i64 = 90n
  c = BigInt.asIntN(64, c * (w > 0n ? w : 1n))
  console.log(`i64 *= ${c}`)
  c = 90n
  c = checkedMul(c, w | 4n)
  console.log(`i64 *= ${c}`)
  let d: i64 = 90n
  d = idiv(d, w > 0n ? w : 1n)
  console.log(`i64 /= ${d}`)
  d = 90n
  d = idiv(d, w | 4n)
  console.log(`i64 /= ${d}`)
  let e: i64 = 90n
  e = irem(e, w > 0n ? w : 1n)
  console.log(`i64 %= ${e}`)
  e = 90n
  e = irem(e, w | 4n)
  console.log(`i64 %= ${e}`)
  let f: i64 = 90n
  f = shlI64(f, w > 0n ? w : 1n)
  console.log(`i64 <<= ${f}`)
  f = 90n
  f = shlI64(f, w | 4n)
  console.log(`i64 <<= ${f}`)
  let g: i64 = 90n
  g = ashrI64(g, w > 0n ? w : 1n)
  console.log(`i64 >>= ${g}`)
  g = 90n
  g = ashrI64(g, w | 4n)
  console.log(`i64 >>= ${g}`)
  let h: i64 = 90n
  h = lshrI64(h, w > 0n ? w : 1n)
  console.log(`i64 >>>= ${h}`)
  h = 90n
  h = lshrI64(h, w | 4n)
  console.log(`i64 >>>= ${h}`)
  let i: i64 = 90n
  i &= w > 0n ? w : 1n
  console.log(`i64 &= ${i}`)
  i = 90n
  i &= w | 4n
  console.log(`i64 &= ${i}`)
  let j: i64 = 90n
  j |= w > 0n ? w : 1n
  console.log(`i64 |= ${j}`)
  j = 90n
  j |= w === 1n ? 1n : 4n
  console.log(`i64 |= ${j}`)
  let k: i64 = 90n
  k ^= w > 0n ? w : 1n
  console.log(`i64 ^= ${k}`)
  k = 90n
  k ^= w | 4n
  console.log(`i64 ^= ${k}`)
}

const u64Rows = (): void => {
  const w: u64 = 3n
  let a: u64 = 90n
  a = BigInt.asUintN(64, a + (w > 0n ? w : 1n))
  console.log(`u64 += ${a}`)
  a = 90n
  a = BigInt.asUintN(64, a + (w & 1n))
  console.log(`u64 += ${a}`)
  let b: u64 = 90n
  b = BigInt.asUintN(64, b - (w > 0n ? w : 1n))
  console.log(`u64 -= ${b}`)
  b = 90n
  b = BigInt.asUintN(64, b - (w & 1n))
  console.log(`u64 -= ${b}`)
  let c: u64 = 90n
  c = BigInt.asUintN(64, c * (w > 0n ? w : 1n))
  console.log(`u64 *= ${c}`)
  c = 90n
  c = BigInt.asUintN(64, c * (w | 4n))
  console.log(`u64 *= ${c}`)
  let d: u64 = 90n
  d = idiv(d, w > 0n ? w : 1n)
  console.log(`u64 /= ${d}`)
  d = 90n
  d = idiv(d, w | 4n)
  console.log(`u64 /= ${d}`)
  let e: u64 = 90n
  e = irem(e, w > 0n ? w : 1n)
  console.log(`u64 %= ${e}`)
  e = 90n
  e = irem(e, w | 4n)
  console.log(`u64 %= ${e}`)
  let f: u64 = 90n
  f = shlU64(f, w > 0n ? w : 1n)
  console.log(`u64 <<= ${f}`)
  f = 90n
  f = shlU64(f, w | 4n)
  console.log(`u64 <<= ${f}`)
  let g: u64 = 90n
  g = lshrU64(g, w > 0n ? w : 1n)
  console.log(`u64 >>= ${g}`)
  g = 90n
  g = lshrU64(g, w | 4n)
  console.log(`u64 >>= ${g}`)
  let h: u64 = 90n
  h = lshrU64(h, w > 0n ? w : 1n)
  console.log(`u64 >>>= ${h}`)
  h = 90n
  h = lshrU64(h, w | 4n)
  console.log(`u64 >>>= ${h}`)
  let i: u64 = 90n
  i &= w > 0n ? w : 1n
  console.log(`u64 &= ${i}`)
  i = 90n
  i &= w | 4n
  console.log(`u64 &= ${i}`)
  let j: u64 = 90n
  j |= w > 0n ? w : 1n
  console.log(`u64 |= ${j}`)
  j = 90n
  j |= w === 1n ? 1n : 4n
  console.log(`u64 |= ${j}`)
  let k: u64 = 90n
  k ^= w > 0n ? w : 1n
  console.log(`u64 ^= ${k}`)
  k = 90n
  k ^= w | 4n
  console.log(`u64 ^= ${k}`)
}

const u8Rows = (): void => {
  const w: u8 = 10
  let a: u8 = 90
  a = ((a + (w > 0 ? w : 1)) & 0xff)
  console.log(`u8 += ${a}`)
  a = 90
  a = ((a + (w & 1)) & 0xff)
  console.log(`u8 += ${a}`)
  let b: u8 = 90
  b = ((b - (w > 0 ? w : 1)) & 0xff)
  console.log(`u8 -= ${b}`)
  b = 90
  b = ((b - (w & 1)) & 0xff)
  console.log(`u8 -= ${b}`)
  let c: u8 = 90
  c = ((c * (w > 0 ? w : 1)) & 0xff)
  console.log(`u8 *= ${c}`)
  c = 90
  c = ((c * (w | 4)) & 0xff)
  console.log(`u8 *= ${c}`)
  let d: u8 = 90
  d = idiv(d, w > 0 ? w : 1)
  console.log(`u8 /= ${d}`)
  d = 90
  d = idiv(d, w | 4)
  console.log(`u8 /= ${d}`)
  let e: u8 = 90
  e = irem(e, w > 0 ? w : 1)
  console.log(`u8 %= ${e}`)
  e = 90
  e = irem(e, w | 4)
  console.log(`u8 %= ${e}`)
  let f: u8 = 90
  f = ((f << ((w > 0 ? w : 1) & 7)) & 0xff)
  console.log(`u8 <<= ${f}`)
  f = 90
  f = ((f << ((w | 4) & 7)) & 0xff)
  console.log(`u8 <<= ${f}`)
  let g: u8 = 90
  g = (g >>> ((w > 0 ? w : 1) & 7))
  console.log(`u8 >>= ${g}`)
  g = 90
  g = (g >>> ((w | 4) & 7))
  console.log(`u8 >>= ${g}`)
  let h: u8 = 90
  h = (h >>> ((w > 0 ? w : 1) & 7))
  console.log(`u8 >>>= ${h}`)
  h = 90
  h = (h >>> ((w | 4) & 7))
  console.log(`u8 >>>= ${h}`)
  let i: u8 = 90
  i &= w > 0 ? w : 1
  console.log(`u8 &= ${i}`)
  i = 90
  i &= w | 4
  console.log(`u8 &= ${i}`)
  let j: u8 = 90
  j |= w > 0 ? w : 1
  console.log(`u8 |= ${j}`)
  j = 90
  j |= w === 1 ? 1 : 4
  console.log(`u8 |= ${j}`)
  let k: u8 = 90
  k ^= w > 0 ? w : 1
  console.log(`u8 ^= ${k}`)
  k = 90
  k ^= w | 4
  console.log(`u8 ^= ${k}`)
}

const u16Rows = (): void => {
  const w: u16 = 18
  let a: u16 = 90
  a = ((a + (w > 0 ? w : 1)) & 0xffff)
  console.log(`u16 += ${a}`)
  a = 90
  a = ((a + (w & 1)) & 0xffff)
  console.log(`u16 += ${a}`)
  let b: u16 = 90
  b = ((b - (w > 0 ? w : 1)) & 0xffff)
  console.log(`u16 -= ${b}`)
  b = 90
  b = ((b - (w & 1)) & 0xffff)
  console.log(`u16 -= ${b}`)
  let c: u16 = 90
  c = ((c * (w > 0 ? w : 1)) & 0xffff)
  console.log(`u16 *= ${c}`)
  c = 90
  c = ((c * (w | 4)) & 0xffff)
  console.log(`u16 *= ${c}`)
  let d: u16 = 90
  d = idiv(d, w > 0 ? w : 1)
  console.log(`u16 /= ${d}`)
  d = 90
  d = idiv(d, w | 4)
  console.log(`u16 /= ${d}`)
  let e: u16 = 90
  e = irem(e, w > 0 ? w : 1)
  console.log(`u16 %= ${e}`)
  e = 90
  e = irem(e, w | 4)
  console.log(`u16 %= ${e}`)
  let f: u16 = 90
  f = ((f << ((w > 0 ? w : 1) & 15)) & 0xffff)
  console.log(`u16 <<= ${f}`)
  f = 90
  f = ((f << ((w | 4) & 15)) & 0xffff)
  console.log(`u16 <<= ${f}`)
  let g: u16 = 90
  g = (g >>> ((w > 0 ? w : 1) & 15))
  console.log(`u16 >>= ${g}`)
  g = 90
  g = (g >>> ((w | 4) & 15))
  console.log(`u16 >>= ${g}`)
  let h: u16 = 90
  h = (h >>> ((w > 0 ? w : 1) & 15))
  console.log(`u16 >>>= ${h}`)
  h = 90
  h = (h >>> ((w | 4) & 15))
  console.log(`u16 >>>= ${h}`)
  let i: u16 = 90
  i &= w > 0 ? w : 1
  console.log(`u16 &= ${i}`)
  i = 90
  i &= w | 4
  console.log(`u16 &= ${i}`)
  let j: u16 = 90
  j |= w > 0 ? w : 1
  console.log(`u16 |= ${j}`)
  j = 90
  j |= w === 1 ? 1 : 4
  console.log(`u16 |= ${j}`)
  let k: u16 = 90
  k ^= w > 0 ? w : 1
  console.log(`u16 ^= ${k}`)
  k = 90
  k ^= w | 4
  console.log(`u16 ^= ${k}`)
}

const f32Rows = (): void => {
  const w: f32 = Math.fround(2.5)
  let a: f32 = Math.fround(90.5)
  a = Math.fround(a + (w > 0 ? w : 1))
  console.log(`f32 += ${a}`)
  a = Math.fround(90.5)
  a = Math.fround(a + (Math.fround(w - 1)))
  console.log(`f32 += ${a}`)
  let b: f32 = Math.fround(90.5)
  b = Math.fround(b - (w > 0 ? w : 1))
  console.log(`f32 -= ${b}`)
  b = Math.fround(90.5)
  b = Math.fround(b - (Math.fround(w - 1)))
  console.log(`f32 -= ${b}`)
  let c: f32 = Math.fround(90.5)
  c = Math.fround(c * (w > 0 ? w : 1))
  console.log(`f32 *= ${c}`)
  c = Math.fround(90.5)
  c = Math.fround(c * (Math.fround(w - 1)))
  console.log(`f32 *= ${c}`)
  let d: f32 = Math.fround(90.5)
  d = Math.fround(d / (w > 0 ? w : 1))
  console.log(`f32 /= ${d}`)
  d = Math.fround(90.5)
  d = Math.fround(d / (Math.fround(w - 1)))
  console.log(`f32 /= ${d}`)
  let e: f32 = Math.fround(90.5)
  e = Math.fround(e % (w > 0 ? w : 1))
  console.log(`f32 %= ${e}`)
  e = Math.fround(90.5)
  e = Math.fround(e % (Math.fround(w - 1)))
  console.log(`f32 %= ${e}`)
}

const f64Rows = (): void => {
  const w: f64 = 2.5
  let a: f64 = 90.5
  a += w > 0 ? w : 1
  console.log(`f64 += ${a}`)
  a = 90.5
  a += w - 1
  console.log(`f64 += ${a}`)
  let b: f64 = 90.5
  b -= w > 0 ? w : 1
  console.log(`f64 -= ${b}`)
  b = 90.5
  b -= w - 1
  console.log(`f64 -= ${b}`)
  let c: f64 = 90.5
  c *= w > 0 ? w : 1
  console.log(`f64 *= ${c}`)
  c = 90.5
  c *= w - 1
  console.log(`f64 *= ${c}`)
  let d: f64 = 90.5
  d /= w > 0 ? w : 1
  console.log(`f64 /= ${d}`)
  d = 90.5
  d /= w - 1
  console.log(`f64 /= ${d}`)
  let e: f64 = 90.5
  e %= w > 0 ? w : 1
  console.log(`f64 %= ${e}`)
  e = 90.5
  e %= w - 1
  console.log(`f64 %= ${e}`)
}

class Cell {
  n: i32 = 90
  u: u32 = 90
  f: f32 = Math.fround(90.5)
}

const fields = (w: i32): void => {
  const c = new Cell()
  c.n = ((c.n >>> (w > 0 ? w : 1)) | 0)
  c.u = ((c.u - (w > 0 ? 3 : 1)) >>> 0)
  c.f = Math.fround(c.f * (w > 0 ? Math.fround(2.5) : 1))
  console.log(`fields ${c.n} ${c.u} ${c.f}`)
}

const elements = (at: i32, w: i32): void => {
  const n: i32[] = [90, 91]
  const u: u32[] = [90, 91]
  const f: f32[] = [Math.fround(90.5), Math.fround(91.5)]
  const d: f64[] = [90.5, 91.5]
  setIdx(n, at, ((n[at] >>> (w > 0 ? w : 1)) | 0))
  setIdx(u, at, ((u[at] - (w > 0 ? 3 : 1)) >>> 0))
  setIdx(f, at, Math.fround(f[at] * (w > 0 ? Math.fround(2.5) : 1)))
  updIdx(d, at, (old) => old * (w > 0 ? 2.5 : 1))
  updIdx(n, 1, (old) => old ^ (w > 0 ? w : 1))
  setIdx(u, 1, ((u[1] ^ (w > 0 ? 3 : 1)) >>> 0))
  setIdx(f, 1, Math.fround(f[1] - (w > 0 ? Math.fround(2.5) : 1)))
  updIdx(d, 1, (old) => old - (w > 0 ? 2.5 : 1))
  console.log(`elements ${n[0]} ${n[1]} ${u[0]} ${u[1]} ${f[0]} ${f[1]} ${d[0]} ${d[1]}`)
}

// An arrow may not write a local it captures, only a field or element of one.
const captured = (w: i32): void => {
  const c = new Cell()
  const u: u32[] = [90]
  const each = (x: i32): void => {
    c.u = ((c.u - (x < w ? 3 : 1)) >>> 0)
    setIdx(u, 0, ((idx(u, 0) - (x < w ? 3 : 1)) >>> 0))
  }
  each(1)
  each(2)
  console.log(`captured ${c.u} ${idx(u, 0)}`)
}

// The right side is a conditional, a name, or already closed.
const shapes = (w: u32): void => {
  let a: u32 = 90
  let b: u32 = 10
  b = ((b - (w > 0 ? 3 : 1)) >>> 0)
  a = ((a - b) >>> 0)
  console.log(`nested ${a} ${b}`)
  a = ((a - (((w | 4) >>> 0))) >>> 0)
  a = ((a - w) >>> 0)
  a = ((a - Math.min(a, w)) >>> 0)
  console.log(`closed ${a}`)
}

export const main = (): i32 => {
  reported()
  i32Rows()
  u32Rows()
  i64Rows()
  u64Rows()
  u8Rows()
  u16Rows()
  f32Rows()
  f64Rows()
  fields(3)
  elements(0, 3)
  captured(2)
  shapes(3)
  return 0
}
