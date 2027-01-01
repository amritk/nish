// WP34 K4 under the N6 assembly check: X25519's field arithmetic, its
// conditional swap, its ladder and its encodings, held by tests/run.js to "no
// branch, no call it cannot follow, no secret-indexed access". Secret is the
// scalar bit (`swap`, `bit`) and every limb. The multiply, the swap and one
// ladder step compile to straight-line code (the module writes the multiply's
// ten rows out, so `clang -O2` unrolls each), and are read with no branch at
// all. The `loops` checks read the rolled loops whole, back edge included: the
// 255-step ladder (`ladderLoopScratch`), the inversion's square chains and the
// two encodings, on the ten-limb field and on the five-limb one (the names
// ending in 51) a target with a native wide multiply takes. Each loop's condition must be public, and nothing secret may
// index a load on any pass.
// ct-check: fieldMul secret=contents
// ct-check: fieldSquare secret=contents
// ct-check: fieldMulA24 secret=contents
// ct-check: fieldAdd secret=contents
// ct-check: fieldSub secret=contents
// ct-check: condSwap secret=bit,contents
// ct-check: ladderStepScratch secret=swap,contents
// ct-check: indexAfterMul secret=contents expect=load
// ct-check: fieldSquareTimes secret=contents loops
// ct-check: fieldPow250 secret=contents loops
// ct-check: fieldInvert secret=contents loops
// ct-check: fieldDecodeInto secret=contents loops
// ct-check: fieldEncodeInto secret=contents loops
// ct-check: ladderLoopScratch secret=contents loops
// ct-check: ladderLoopToTopBit secret=contents loops expect=branch
// ct-check: decodeThroughTable secret=bytes loops expect=load
// ct-check: fieldMul51 secret=contents
// ct-check: fieldSquare51 secret=contents
// ct-check: fieldMulSmall51 secret=contents
// ct-check: fieldAdd51 secret=contents
// ct-check: fieldSub51 secret=contents
// ct-check: fieldSwap51 secret=bit,contents
// ct-check: fieldDecode51 secret=contents
// ct-check: fieldEncode51 secret=contents
// ct-check: fieldLadderStep51Scratch secret=swap,contents
// ct-check: indexAfterMul51 secret=contents expect=load
// ct-check: fieldSquareTimes51 secret=contents loops
// ct-check: fieldInvert51Scratch secret=contents loops
// ct-check: fieldLadderLoop51Scratch secret=contents loops
// ct-check: fieldAddUnrolled secret=contents loops expect=noloop
//
// **These are copies, not imports.** A case compiles to one module, so the
// functions of `std/crypto/x25519.ts` are copied here, each under the name of
// the function it mirrors (`f25519X` as `fieldX`, `f25519Swap` as
// `condSwap`, `x25519LadderX` as `ladderX`), the ten-limb field first and the
// five-limb one after it. tests/suite/crypto.js holds every copy to the module's text:
// it renames the module's functions so, drops the early `return` on a short
// array (it guards a public length, but it is a branch), drops comments and
// blank lines, writes `a[i]` as the `uncheckedGet` or `uncheckedSet` of
// `nish:unsafe` (a bounds check is a branch too), and requires the result. A
// module edit the copies miss fails there, not here.
//
// `main` runs the whole of X25519 on the copies of each field, on RFC 7748's
// vectors, and ct_asm_x25519.out requires every answer.

import { uncheckedGet, uncheckedSet, wrappingAdd, wrappingMul, wrappingSub } from "nish:unsafe";

// ---- The copies ---------------------------------------------------------------

/** `f25519Add64`, `f25519Sub64` and `f25519Mul64`: limb arithmetic through `nish:unsafe`'s wrapping calls. */
const fieldAdd64 = (a: i64, b: i64): i64 => wrappingAdd(a, b)
const fieldSub64 = (a: i64, b: i64): i64 => wrappingSub(a, b)
const fieldMul64 = (a: i64, b: i64): i64 => wrappingMul(a, b)

/** `f25519Width`: 26 bits for an even limb, 25 for an odd one. */
const fieldWidth = (i: i32): i64 => {
  const odd: i64 = toI64(i & 1)
  return 26 - odd
}

/** `f25519LimbMask`. */
const fieldLimbMask = (i: i32): i64 => fieldSub64(toI64(1) << fieldWidth(i), toI64(1))

/** `f25519Copy`. */
const fieldCopy = (out: i64[], f: i64[]): void => {
  for (let i: i32 = 0; i < 10; i++) {
    uncheckedSet(out, i, uncheckedGet(f, i));
  }
}

/** `f25519CarryChain`. */
const fieldCarryChain = (h: i64[]): void => {
  for (let i: i32 = 0; i < 9; i++) {
    const c: i64 = uncheckedGet(h, i) >> fieldWidth(i)
    uncheckedSet(h, i, uncheckedGet(h, i) & fieldLimbMask(i));
    uncheckedSet(h, i + 1, fieldAdd64(uncheckedGet(h, i + 1), c));
  }
}

/** `f25519Carry`. */
const fieldCarry = (h: i64[]): void => {
  fieldCarryChain(h)
  const top: i64 = uncheckedGet(h, 9) >> toI64(25)
  uncheckedSet(h, 9, uncheckedGet(h, 9) & fieldLimbMask(9));
  uncheckedSet(h, 0, fieldAdd64(uncheckedGet(h, 0), fieldMul64(top, toI64(19))));
  const c0: i64 = uncheckedGet(h, 0) >> toI64(26)
  uncheckedSet(h, 0, uncheckedGet(h, 0) & fieldLimbMask(0));
  uncheckedSet(h, 1, fieldAdd64(uncheckedGet(h, 1), c0));
}

/** `f25519Add`. */
export const fieldAdd = (out: i64[], f: i64[], g: i64[]): void => {
  for (let i: i32 = 0; i < 10; i++) {
    uncheckedSet(out, i, fieldAdd64(uncheckedGet(f, i), uncheckedGet(g, i)));
  }
}

/** `f25519Sub`. */
export const fieldSub = (out: i64[], f: i64[], g: i64[]): void => {
  for (let i: i32 = 0; i < 10; i++) {
    uncheckedSet(out, i, fieldSub64(uncheckedGet(f, i), uncheckedGet(g, i)));
  }
}

/** `f25519MulRow`: one row of the product. */
const fieldMulRow = (wide: i64[], f: i64[], doubled: i64[], g: i64[], i: i32): void => {
  for (let j: i32 = 0; j < 10; j++) {
    const k: i32 = i + j
    const fi: i64 = (i & j & 1) === 1 ? uncheckedGet(doubled, i) : uncheckedGet(f, i)
    if (k >= 0 && k < 19) {
      uncheckedSet(wide, k, fieldAdd64(uncheckedGet(wide, k), fieldMul64(fi, uncheckedGet(g, j))));
    }
  }
}

/** `f25519Mul`. */
export const fieldMul = (out: i64[], f: i64[], g: i64[]): void => {
  const doubled: i64[] = new Array<i64>(10)
  for (let i: i32 = 0; i < 10; i++) {
    uncheckedSet(doubled, i, fieldMul64(uncheckedGet(f, i), toI64((i & 1) + 1)));
  }
  const wide: i64[] = new Array<i64>(19)
  fieldMulRow(wide, f, doubled, g, 0)
  fieldMulRow(wide, f, doubled, g, 1)
  fieldMulRow(wide, f, doubled, g, 2)
  fieldMulRow(wide, f, doubled, g, 3)
  fieldMulRow(wide, f, doubled, g, 4)
  fieldMulRow(wide, f, doubled, g, 5)
  fieldMulRow(wide, f, doubled, g, 6)
  fieldMulRow(wide, f, doubled, g, 7)
  fieldMulRow(wide, f, doubled, g, 8)
  fieldMulRow(wide, f, doubled, g, 9)
  const h: i64[] = new Array<i64>(10)
  for (let k: i32 = 0; k < 9; k++) {
    uncheckedSet(h, k, fieldAdd64(uncheckedGet(wide, k), fieldMul64(uncheckedGet(wide, k + 10), toI64(19))));
  }
  uncheckedSet(h, 9, uncheckedGet(wide, 9));
  fieldCarry(h)
  fieldCopy(out, h)
}

/** `f25519Square`. */
export const fieldSquare = (out: i64[], f: i64[]): void => {
  fieldMul(out, f, f)
}

/** `f25519SquareTimes`. */
export const fieldSquareTimes = (out: i64[], f: i64[], n: i32): void => {
  fieldSquare(out, f)
  for (let i: i32 = 1; i < n; i++) {
    fieldSquare(out, out)
  }
}

/** `f25519MulA24`, with a24 = 121665. */
export const fieldMulA24 = (out: i64[], f: i64[]): void => {
  for (let i: i32 = 0; i < 10; i++) {
    uncheckedSet(out, i, fieldMul64(uncheckedGet(f, i), toI64(121665)));
  }
  fieldCarry(out)
}

/** `f25519Pow250`: z^(2^250 - 1) and z^11. */
export const fieldPow250 = (out: i64[], z11: i64[], z: i64[]): void => {
  const z2: i64[] = new Array<i64>(10)
  const e2: i64[] = new Array<i64>(10)
  const e5: i64[] = new Array<i64>(10)
  const e10: i64[] = new Array<i64>(10)
  const e50: i64[] = new Array<i64>(10)
  const t: i64[] = new Array<i64>(10)
  fieldSquare(z2, z)
  fieldMul(e2, z2, z)
  fieldSquareTimes(t, z2, 2)
  fieldMul(z11, t, e2)
  fieldSquareTimes(t, e2, 2)
  fieldMul(t, t, e2)
  fieldSquare(t, t)
  fieldMul(e5, t, z)
  fieldSquareTimes(t, e5, 5)
  fieldMul(e10, t, e5)
  fieldSquareTimes(t, e10, 10)
  fieldMul(out, t, e10)
  fieldSquareTimes(t, out, 20)
  fieldMul(out, t, out)
  fieldSquareTimes(t, out, 10)
  fieldMul(e50, t, e10)
  fieldSquareTimes(t, e50, 50)
  fieldMul(out, t, e50)
  fieldSquareTimes(t, out, 100)
  fieldMul(out, t, out)
  fieldSquareTimes(t, out, 50)
  fieldMul(out, t, e50)
}

/** `f25519Invert`: z^(p - 2). */
export const fieldInvert = (out: i64[], z: i64[]): void => {
  const z11: i64[] = new Array<i64>(10)
  const acc: i64[] = new Array<i64>(10)
  const t: i64[] = new Array<i64>(10)
  fieldPow250(acc, z11, z)
  fieldSquareTimes(t, acc, 5)
  fieldMul(out, t, z11)
}

/** `f25519Swap`: the masked xor, the same instructions for either bit. */
export const condSwap = (f: i64[], g: i64[], bit: i64): void => {
  const mask: i64 = toI64(ctSelect(toU64(fieldSub64(toI64(0), bit)), 0xffffffffffffffff, 0))
  for (let i: i32 = 0; i < 10; i++) {
    const t: i64 = mask & (uncheckedGet(f, i) ^ uncheckedGet(g, i))
    uncheckedSet(f, i, uncheckedGet(f, i) ^ t);
    uncheckedSet(g, i, uncheckedGet(g, i) ^ t);
  }
}

/** `f25519DecodeInto`: the decode's loop. */
export const fieldDecodeInto = (f: i64[], bytes: u8[]): void => {
  let acc: i64 = 0
  let bits: i64 = 0
  let limb: i32 = 0
  for (let i: i32 = 0; i < 32; i++) {
    let b: i64 = toI64(uncheckedGet(bytes, i))
    if (i === 31) {
      b = b & toI64(0x7f)
    }
    acc = acc | (b << bits)
    bits = (bits & toI64(0x3f)) + toI64(8)
    if (limb >= 0 && limb < 10) {
      const width: i64 = fieldWidth(limb)
      if (bits >= width) {
        uncheckedSet(f, limb, acc & fieldLimbMask(limb));
        acc = acc >> width
        bits = (bits & toI64(0x3f)) - (width & toI64(0x1f))
        limb = limb + 1
      }
    }
  }
}

/** `f25519Decode`. */
const fieldDecode = (bytes: u8[]): i64[] => {
  const f: i64[] = new Array<i64>(10)
  fieldDecodeInto(f, bytes)
  return f
}

/** `f25519EncodeInto`: the encode's reduction and packing. */
export const fieldEncodeInto = (out: u8[], f: i64[]): void => {
  const h: i64[] = new Array<i64>(10)
  fieldCopy(h, f)
  fieldCarry(h)
  fieldCarry(h)
  let q: i64 = fieldAdd64(uncheckedGet(h, 0), toI64(19)) >> toI64(26)
  for (let i: i32 = 1; i < 10; i++) {
    q = fieldAdd64(uncheckedGet(h, i), q) >> fieldWidth(i)
  }
  uncheckedSet(h, 0, fieldAdd64(uncheckedGet(h, 0), fieldMul64(q, toI64(19))));
  fieldCarryChain(h)
  uncheckedSet(h, 9, uncheckedGet(h, 9) & fieldLimbMask(9));
  let acc: i64 = 0
  let bits: i64 = 0
  let at: i32 = 0
  for (let i: i32 = 0; i < 10; i++) {
    acc = acc | (uncheckedGet(h, i) << bits)
    bits = (bits & toI64(0x3f)) + (fieldWidth(i) & toI64(0x1f))
    while (bits >= toI64(8) && at >= 0 && at < 32) {
      uncheckedSet(out, at, toU8(acc & toI64(0xff)));
      acc = acc >> toI64(8)
      bits = (bits & toI64(0x3f)) - toI64(8)
      at = at + 1
    }
  }
  if (at >= 0 && at < 32) {
    uncheckedSet(out, at, toU8(acc & toI64(0xff)));
  }
}

/** `f25519Encode`. */
const fieldEncode = (f: i64[]): u8[] => {
  const out: u8[] = new Array<u8>(32)
  fieldEncodeInto(out, f)
  return out
}

/** `x25519LadderStep`: one step, from its two swaps on. */
const ladderStep = (
  x2: i64[],
  z2: i64[],
  x3: i64[],
  z3: i64[],
  u: i64[],
  swap: i64,
  a: i64[],
  aa: i64[],
  b: i64[],
  bb: i64[],
  e: i64[],
  c: i64[],
  d: i64[],
  da: i64[],
  cb: i64[],
  t: i64[]
): void => {
  condSwap(x2, x3, swap)
  condSwap(z2, z3, swap)
  fieldAdd(a, x2, z2)
  fieldSquare(aa, a)
  fieldSub(b, x2, z2)
  fieldSquare(bb, b)
  fieldSub(e, aa, bb)
  fieldAdd(c, x3, z3)
  fieldSub(d, x3, z3)
  fieldMul(da, d, a)
  fieldMul(cb, c, b)
  fieldAdd(t, da, cb)
  fieldSquare(x3, t)
  fieldSub(t, da, cb)
  fieldSquare(t, t)
  fieldMul(z3, u, t)
  fieldMul(x2, aa, bb)
  fieldMulA24(t, e)
  fieldAdd(t, aa, t)
  fieldMul(z2, e, t)
}

/** `x25519LadderLoop`: the 255 steps and the two swaps after them. */
const ladderLoop = (
  x2: i64[],
  z2: i64[],
  x3: i64[],
  z3: i64[],
  u: i64[],
  k: u8[],
  a: i64[],
  aa: i64[],
  b: i64[],
  bb: i64[],
  e: i64[],
  c: i64[],
  d: i64[],
  da: i64[],
  cb: i64[],
  t: i64[]
): void => {
  let swap: i64 = 0
  for (let byte: i32 = 31; byte >= 0; byte--) {
    for (let shift: i32 = 7; shift >= 0; shift--) {
      if (byte === 31 && shift === 7) {
        continue
      }
      const bit: i64 = toI64(uncheckedGet(k, byte) >> toU8(shift)) & toI64(1)
      swap = swap ^ bit
      ladderStep(x2, z2, x3, z3, u, swap, a, aa, b, bb, e, c, d, da, cb, t)
      swap = bit
    }
  }
  condSwap(x2, x3, swap)
  condSwap(z2, z3, swap)
}

// ---- The copies on five limbs ---------------------------------------------------
// The field `x25519` runs where `mulHigh` is one instruction, x86-64 and
// AArch64 both, so what the check reads here is what a native build runs. Its
// products are `mulq`, `mulx` or `umulh` on secret limbs, and it reads no carry
// back from a comparison.

const F25519_MASK51: u64 = 0x7ffffffffffff

/** `f25519Fold51`. */
const fieldFold51 = (out: u64[], r0: u64, r1: u64, r2: u64, r3: u64, r4: u64): void => {
  const s1: u64 = r1 + (r0 >> 51)
  const s2: u64 = r2 + (s1 >> 51)
  const s3: u64 = r3 + (s2 >> 51)
  const s4: u64 = r4 + (s3 >> 51)
  const s0: u64 = (r0 & F25519_MASK51) + (s4 >> 51) * 19
  uncheckedSet(out, 0, s0 & F25519_MASK51);
  uncheckedSet(out, 1, (s1 & F25519_MASK51) + (s0 >> 51));
  uncheckedSet(out, 2, s2 & F25519_MASK51);
  uncheckedSet(out, 3, s3 & F25519_MASK51);
  uncheckedSet(out, 4, s4 & F25519_MASK51);
}

/** `f25519Mul51`. */
export const fieldMul51 = (out: u64[], f: u64[], g: u64[]): void => {
  const a0: u64 = uncheckedGet(f, 0) << 7
  const a1: u64 = uncheckedGet(f, 1) << 7
  const a2: u64 = uncheckedGet(f, 2) << 7
  const a3: u64 = uncheckedGet(f, 3) << 7
  const a4: u64 = uncheckedGet(f, 4) << 7
  const b0: u64 = uncheckedGet(g, 0) << 6
  const b1: u64 = uncheckedGet(g, 1) << 6
  const b2: u64 = uncheckedGet(g, 2) << 6
  const b3: u64 = uncheckedGet(g, 3) << 6
  const b4: u64 = uncheckedGet(g, 4) << 6
  const w1: u64 = b1 * 19
  const w2: u64 = b2 * 19
  const w3: u64 = b3 * 19
  const w4: u64 = b4 * 19
  const h0: u64 = mulHigh(a0, b0) + mulHigh(a1, w4) + mulHigh(a2, w3) + mulHigh(a3, w2) + mulHigh(a4, w1)
  const l0: u64 =
    ((a0 * b0) >> 13) + ((a1 * w4) >> 13) + ((a2 * w3) >> 13) + ((a3 * w2) >> 13) + ((a4 * w1) >> 13)
  const h1: u64 = mulHigh(a0, b1) + mulHigh(a1, b0) + mulHigh(a2, w4) + mulHigh(a3, w3) + mulHigh(a4, w2)
  const l1: u64 =
    ((a0 * b1) >> 13) + ((a1 * b0) >> 13) + ((a2 * w4) >> 13) + ((a3 * w3) >> 13) + ((a4 * w2) >> 13)
  const h2: u64 = mulHigh(a0, b2) + mulHigh(a1, b1) + mulHigh(a2, b0) + mulHigh(a3, w4) + mulHigh(a4, w3)
  const l2: u64 =
    ((a0 * b2) >> 13) + ((a1 * b1) >> 13) + ((a2 * b0) >> 13) + ((a3 * w4) >> 13) + ((a4 * w3) >> 13)
  const h3: u64 = mulHigh(a0, b3) + mulHigh(a1, b2) + mulHigh(a2, b1) + mulHigh(a3, b0) + mulHigh(a4, w4)
  const l3: u64 =
    ((a0 * b3) >> 13) + ((a1 * b2) >> 13) + ((a2 * b1) >> 13) + ((a3 * b0) >> 13) + ((a4 * w4) >> 13)
  const h4: u64 = mulHigh(a0, b4) + mulHigh(a1, b3) + mulHigh(a2, b2) + mulHigh(a3, b1) + mulHigh(a4, b0)
  const l4: u64 =
    ((a0 * b4) >> 13) + ((a1 * b3) >> 13) + ((a2 * b2) >> 13) + ((a3 * b1) >> 13) + ((a4 * b0) >> 13)
  fieldFold51(out, l0 + h4 * 19, l1 + h0, l2 + h1, l3 + h2, l4 + h3)
}

/** `f25519Square51`. */
export const fieldSquare51 = (out: u64[], f: u64[]): void => {
  const a0: u64 = uncheckedGet(f, 0) << 7
  const a1: u64 = uncheckedGet(f, 1) << 7
  const a2: u64 = uncheckedGet(f, 2) << 7
  const a3: u64 = uncheckedGet(f, 3) << 7
  const a4: u64 = uncheckedGet(f, 4) << 7
  const d0: u64 = a0 << 1
  const d1: u64 = a1 << 1
  const d2: u64 = a2 << 1
  const d3: u64 = a3 << 1
  const b0: u64 = uncheckedGet(f, 0) << 6
  const b1: u64 = uncheckedGet(f, 1) << 6
  const b2: u64 = uncheckedGet(f, 2) << 6
  const b3: u64 = uncheckedGet(f, 3) << 6
  const b4: u64 = uncheckedGet(f, 4) << 6
  const w3: u64 = b3 * 19
  const w4: u64 = b4 * 19
  const h0: u64 = mulHigh(a0, b0) + mulHigh(d1, w4) + mulHigh(d2, w3)
  const l0: u64 = ((a0 * b0) >> 13) + ((d1 * w4) >> 13) + ((d2 * w3) >> 13)
  const h1: u64 = mulHigh(d0, b1) + mulHigh(d2, w4) + mulHigh(a3, w3)
  const l1: u64 = ((d0 * b1) >> 13) + ((d2 * w4) >> 13) + ((a3 * w3) >> 13)
  const h2: u64 = mulHigh(d0, b2) + mulHigh(a1, b1) + mulHigh(d3, w4)
  const l2: u64 = ((d0 * b2) >> 13) + ((a1 * b1) >> 13) + ((d3 * w4) >> 13)
  const h3: u64 = mulHigh(d0, b3) + mulHigh(d1, b2) + mulHigh(a4, w4)
  const l3: u64 = ((d0 * b3) >> 13) + ((d1 * b2) >> 13) + ((a4 * w4) >> 13)
  const h4: u64 = mulHigh(d0, b4) + mulHigh(d1, b3) + mulHigh(a2, b2)
  const l4: u64 = ((d0 * b4) >> 13) + ((d1 * b3) >> 13) + ((a2 * b2) >> 13)
  fieldFold51(out, l0 + h4 * 19, l1 + h0, l2 + h1, l3 + h2, l4 + h3)
}

/** `f25519SquareTimes51`. */
export const fieldSquareTimes51 = (out: u64[], f: u64[], n: i32): void => {
  fieldSquare51(out, f)
  for (let i: i32 = 1; i < n; i++) {
    fieldSquare51(out, out)
  }
}

/** `f25519MulSmall51`. */
export const fieldMulSmall51 = (out: u64[], f: u64[]): void => {
  const by: u64 = 486660
  const a0: u64 = uncheckedGet(f, 0) << 11
  const a1: u64 = uncheckedGet(f, 1) << 11
  const a2: u64 = uncheckedGet(f, 2) << 11
  const a3: u64 = uncheckedGet(f, 3) << 11
  const a4: u64 = uncheckedGet(f, 4) << 11
  const h0: u64 = mulHigh(a0, by)
  const l0: u64 = (a0 * by) >> 13
  const h1: u64 = mulHigh(a1, by)
  const l1: u64 = (a1 * by) >> 13
  const h2: u64 = mulHigh(a2, by)
  const l2: u64 = (a2 * by) >> 13
  const h3: u64 = mulHigh(a3, by)
  const l3: u64 = (a3 * by) >> 13
  const h4: u64 = mulHigh(a4, by)
  const l4: u64 = (a4 * by) >> 13
  fieldFold51(out, l0 + h4 * 19, l1 + h0, l2 + h1, l3 + h2, l4 + h3)
}

/** `f25519Add51`. */
export const fieldAdd51 = (out: u64[], f: u64[], g: u64[]): void => {
  for (let i: i32 = 0; i < 5; i++) {
    uncheckedSet(out, i, uncheckedGet(f, i) + uncheckedGet(g, i));
  }
}

/** `f25519Sub51`. */
export const fieldSub51 = (out: u64[], f: u64[], g: u64[]): void => {
  uncheckedSet(out, 0, uncheckedGet(f, 0) + 0xfffffffffffda - uncheckedGet(g, 0));
  for (let i: i32 = 1; i < 5; i++) {
    uncheckedSet(out, i, uncheckedGet(f, i) + 0xffffffffffffe - uncheckedGet(g, i));
  }
}

/** `f25519Swap51`. */
export const fieldSwap51 = (f: u64[], g: u64[], bit: u64): void => {
  const zero: u64 = 0
  const mask: u64 = ctSelect(zero - bit, 0xffffffffffffffff, 0)
  for (let i: i32 = 0; i < 5; i++) {
    const x: u64 = mask & (uncheckedGet(f, i) ^ uncheckedGet(g, i))
    uncheckedSet(f, i, uncheckedGet(f, i) ^ x);
    uncheckedSet(g, i, uncheckedGet(g, i) ^ x);
  }
}

/** `f25519Load64`. */
const fieldLoad64 = (bytes: u8[], at: i32): u64 => {
  let word: u64 = 0
  for (let i: i32 = 0; i < 8; i++) {
    word = word | (toU64(uncheckedGet(bytes, at + i)) << toU64(8 * i))
  }
  return word
}

/** `f25519Decode51`. */
export const fieldDecode51 = (f: u64[], bytes: u8[]): void => {
  const w0: u64 = fieldLoad64(bytes, 0)
  const w1: u64 = fieldLoad64(bytes, 8)
  const w2: u64 = fieldLoad64(bytes, 16)
  const w3: u64 = fieldLoad64(bytes, 24)
  uncheckedSet(f, 0, w0 & F25519_MASK51);
  uncheckedSet(f, 1, ((w0 >> 51) | (w1 << 13)) & F25519_MASK51);
  uncheckedSet(f, 2, ((w1 >> 38) | (w2 << 26)) & F25519_MASK51);
  uncheckedSet(f, 3, ((w2 >> 25) | (w3 << 39)) & F25519_MASK51);
  uncheckedSet(f, 4, (w3 >> 12) & F25519_MASK51);
}

/** `f25519Store64`. */
const fieldStore64 = (out: u8[], at: i32, word: u64): void => {
  for (let i: i32 = 0; i < 8; i++) {
    uncheckedSet(out, at + i, toU8((word >> toU64(8 * i)) & 0xff));
  }
}

/** `f25519Encode51`. */
export const fieldEncode51 = (out: u8[], f: u64[]): void => {
  let q: u64 = (uncheckedGet(f, 0) + 19) >> 51
  q = (uncheckedGet(f, 1) + q) >> 51
  q = (uncheckedGet(f, 2) + q) >> 51
  q = (uncheckedGet(f, 3) + q) >> 51
  q = (uncheckedGet(f, 4) + q) >> 51
  const s0: u64 = uncheckedGet(f, 0) + q * 19
  const s1: u64 = uncheckedGet(f, 1) + (s0 >> 51)
  const s2: u64 = uncheckedGet(f, 2) + (s1 >> 51)
  const s3: u64 = uncheckedGet(f, 3) + (s2 >> 51)
  const s4: u64 = uncheckedGet(f, 4) + (s3 >> 51)
  const h0: u64 = s0 & F25519_MASK51
  const h1: u64 = s1 & F25519_MASK51
  const h2: u64 = s2 & F25519_MASK51
  const h3: u64 = s3 & F25519_MASK51
  const h4: u64 = s4 & F25519_MASK51
  fieldStore64(out, 0, h0 | (h1 << 51))
  fieldStore64(out, 8, (h1 >> 13) | (h2 << 38))
  fieldStore64(out, 16, (h2 >> 26) | (h3 << 25))
  fieldStore64(out, 24, (h3 >> 39) | (h4 << 12))
}

/** `f25519Invert51`. */
const fieldInvert51 = (
  out: u64[],
  z: u64[],
  z11: u64[],
  e2: u64[],
  e5: u64[],
  e10: u64[],
  e50: u64[],
  t: u64[]
): void => {
  fieldSquare51(out, z)
  fieldMul51(e2, out, z)
  fieldSquareTimes51(t, out, 2)
  fieldMul51(z11, t, e2)
  fieldSquareTimes51(t, e2, 2)
  fieldMul51(t, t, e2)
  fieldSquare51(t, t)
  fieldMul51(e5, t, z)
  fieldSquareTimes51(t, e5, 5)
  fieldMul51(e10, t, e5)
  fieldSquareTimes51(t, e10, 10)
  fieldMul51(out, t, e10)
  fieldSquareTimes51(t, out, 20)
  fieldMul51(out, t, out)
  fieldSquareTimes51(t, out, 10)
  fieldMul51(e50, t, e10)
  fieldSquareTimes51(t, e50, 50)
  fieldMul51(out, t, e50)
  fieldSquareTimes51(t, out, 100)
  fieldMul51(out, t, out)
  fieldSquareTimes51(t, out, 50)
  fieldMul51(out, t, e50)
  fieldSquareTimes51(t, out, 5)
  fieldMul51(out, t, z11)
}

/** `f25519LadderStep51`. */
const fieldLadderStep51 = (
  x2: u64[],
  z2: u64[],
  x3: u64[],
  z3: u64[],
  u: u64[],
  swap: u64,
  a: u64[],
  aa: u64[],
  b: u64[],
  bb: u64[],
  e: u64[],
  c: u64[],
  d: u64[],
  da: u64[],
  cb: u64[],
  t: u64[]
): void => {
  fieldSwap51(x2, x3, swap)
  fieldSwap51(z2, z3, swap)
  fieldAdd51(a, x2, z2)
  fieldSquare51(aa, a)
  fieldSub51(b, x2, z2)
  fieldSquare51(bb, b)
  fieldSub51(e, aa, bb)
  fieldAdd51(c, x3, z3)
  fieldSub51(d, x3, z3)
  fieldMul51(da, d, a)
  fieldMul51(cb, c, b)
  fieldAdd51(t, da, cb)
  fieldSquare51(x3, t)
  fieldSub51(t, da, cb)
  fieldSquare51(t, t)
  fieldMul51(z3, u, t)
  fieldMul51(x2, aa, bb)
  fieldMulSmall51(t, e)
  fieldAdd51(t, aa, t)
  fieldMul51(z2, e, t)
}

/** `f25519LadderLoop51`. */
const fieldLadderLoop51 = (
  x2: u64[],
  z2: u64[],
  x3: u64[],
  z3: u64[],
  u: u64[],
  k: u8[],
  a: u64[],
  aa: u64[],
  b: u64[],
  bb: u64[],
  e: u64[],
  c: u64[],
  d: u64[],
  da: u64[],
  cb: u64[],
  t: u64[]
): void => {
  let swap: u64 = 0
  for (let byte: i32 = 31; byte >= 0; byte--) {
    for (let shift: i32 = 7; shift >= 0; shift--) {
      if (byte === 31 && shift === 7) {
        continue
      }
      const bit: u64 = toU64(uncheckedGet(k, byte) >> toU8(shift)) & 1
      swap = swap ^ bit
      fieldLadderStep51(x2, z2, x3, z3, u, swap, a, aa, b, bb, e, c, d, da, cb, t)
      swap = bit
    }
  }
  fieldSwap51(x2, x3, swap)
  fieldSwap51(z2, z3, swap)
}

// ---- The checked ladder ---------------------------------------------------------
// The ladder's step and loop, and the five-limb inversion, take their scratch as
// more arrays, past the six parameters the check can place in registers, so
// these call them on scratch of their own stack, as `x25519Ladder` and
// `f25519Ladder51` do. The check follows the call.

export const ladderStepScratch = (x2: i64[], z2: i64[], x3: i64[], z3: i64[], u: i64[], swap: i64): void => {
  const a: i64[] = new Array<i64>(10)
  const aa: i64[] = new Array<i64>(10)
  const b: i64[] = new Array<i64>(10)
  const bb: i64[] = new Array<i64>(10)
  const e: i64[] = new Array<i64>(10)
  const c: i64[] = new Array<i64>(10)
  const d: i64[] = new Array<i64>(10)
  const da: i64[] = new Array<i64>(10)
  const cb: i64[] = new Array<i64>(10)
  const t: i64[] = new Array<i64>(10)
  ladderStep(x2, z2, x3, z3, u, swap, a, aa, b, bb, e, c, d, da, cb, t)
}

export const ladderLoopScratch = (x2: i64[], z2: i64[], x3: i64[], z3: i64[], u: i64[], k: u8[]): void => {
  const a: i64[] = new Array<i64>(10)
  const aa: i64[] = new Array<i64>(10)
  const b: i64[] = new Array<i64>(10)
  const bb: i64[] = new Array<i64>(10)
  const e: i64[] = new Array<i64>(10)
  const c: i64[] = new Array<i64>(10)
  const d: i64[] = new Array<i64>(10)
  const da: i64[] = new Array<i64>(10)
  const cb: i64[] = new Array<i64>(10)
  const t: i64[] = new Array<i64>(10)
  ladderLoop(x2, z2, x3, z3, u, k, a, aa, b, bb, e, c, d, da, cb, t)
}

export const fieldLadderStep51Scratch = (
  x2: u64[],
  z2: u64[],
  x3: u64[],
  z3: u64[],
  u: u64[],
  swap: u64
): void => {
  const a: u64[] = new Array<u64>(5)
  const aa: u64[] = new Array<u64>(5)
  const b: u64[] = new Array<u64>(5)
  const bb: u64[] = new Array<u64>(5)
  const e: u64[] = new Array<u64>(5)
  const c: u64[] = new Array<u64>(5)
  const d: u64[] = new Array<u64>(5)
  const da: u64[] = new Array<u64>(5)
  const cb: u64[] = new Array<u64>(5)
  const t: u64[] = new Array<u64>(5)
  fieldLadderStep51(x2, z2, x3, z3, u, swap, a, aa, b, bb, e, c, d, da, cb, t)
}

export const fieldLadderLoop51Scratch = (
  x2: u64[],
  z2: u64[],
  x3: u64[],
  z3: u64[],
  u: u64[],
  k: u8[]
): void => {
  const a: u64[] = new Array<u64>(5)
  const aa: u64[] = new Array<u64>(5)
  const b: u64[] = new Array<u64>(5)
  const bb: u64[] = new Array<u64>(5)
  const e: u64[] = new Array<u64>(5)
  const c: u64[] = new Array<u64>(5)
  const d: u64[] = new Array<u64>(5)
  const da: u64[] = new Array<u64>(5)
  const cb: u64[] = new Array<u64>(5)
  const t: u64[] = new Array<u64>(5)
  fieldLadderLoop51(x2, z2, x3, z3, u, k, a, aa, b, bb, e, c, d, da, cb, t)
}

export const fieldInvert51Scratch = (out: u64[], z: u64[]): void => {
  const z11: u64[] = new Array<u64>(5)
  const e2: u64[] = new Array<u64>(5)
  const e5: u64[] = new Array<u64>(5)
  const e10: u64[] = new Array<u64>(5)
  const e50: u64[] = new Array<u64>(5)
  const t: u64[] = new Array<u64>(5)
  fieldInvert51(out, z, z11, e2, e5, e10, e50, t)
}

// ---- Written to fail --------------------------------------------------------

// A multiply into an array on this function's own stack, then a table read at
// a limb of the product. The check follows the call into `fieldMul`, and must
// know afterwards that the limb it wrote is secret.
export const indexAfterMul = (f: i64[], g: i64[], table: i64[]): i64 => {
  const h: i64[] = new Array<i64>(10)
  fieldMul(h, f, g)
  return uncheckedGet(table, toI32(uncheckedGet(h, 0) & toI64(7)))
}

// The same after a five-limb multiply: the table is read at a limb that a high
// product and a fold made.
export const indexAfterMul51 = (f: u64[], g: u64[], table: u64[]): u64 => {
  const h: u64[] = new Array<u64>(5)
  fieldMul51(h, f, g)
  return uncheckedGet(table, toI32(uncheckedGet(h, 1) & 7))
}

// A ladder whose loop stops at the scalar's highest set bit: the loop runs a
// secret number of times, and its back edge tests a secret.
export const ladderLoopToTopBit = (x2: i64[], z2: i64[], x3: i64[], z3: i64[], u: i64[], k: u8[]): void => {
  const a: i64[] = new Array<i64>(10)
  const aa: i64[] = new Array<i64>(10)
  const b: i64[] = new Array<i64>(10)
  const bb: i64[] = new Array<i64>(10)
  const e: i64[] = new Array<i64>(10)
  const c: i64[] = new Array<i64>(10)
  const d: i64[] = new Array<i64>(10)
  const da: i64[] = new Array<i64>(10)
  const cb: i64[] = new Array<i64>(10)
  const t: i64[] = new Array<i64>(10)
  let top: i32 = 254
  while (top > 0 && ((uncheckedGet(k, top >> 3) >> toU8(top & 7)) & toU8(1)) === toU8(0)) {
    top = top - 1
  }
  let swap: i64 = 0
  for (let at: i32 = top; at >= 0; at--) {
    const bit: i64 = toI64(uncheckedGet(k, at >> 3) >> toU8(at & 7)) & toI64(1)
    swap = swap ^ bit
    ladderStep(x2, z2, x3, z3, u, swap, a, aa, b, bb, e, c, d, da, cb, t)
    swap = bit
  }
}

// A decode that carries a secret round its loop and then reads a table at it:
// a single walk in order reads the index at the loop's head as the public zero
// it starts as, and only the back edge brings the byte round.
export const decodeThroughTable = (f: i64[], bytes: u8[], table: i64[]): void => {
  let acc: i64 = 0
  for (let i: i32 = 0; i < 10; i++) {
    uncheckedSet(f, i, uncheckedGet(table, toI32(acc & toI64(7))));
    acc = toI64(uncheckedGet(bytes, i))
  }
}

// A field add checked as a loop: clang unrolls its ten limbs, so there is no
// loop left to read, and a `loops` check of it must say so rather than pass.
export const fieldAddUnrolled = (out: i64[], f: i64[], g: i64[]): void => {
  fieldAdd(out, f, g)
}

// ---- X25519 on the copies, for main ---------------------------------------------

/** `x25519` and `x25519Ladder`: clamp a copy, then `ladderLoop`, as the module does. */
const ladder = (scalar: u8[], uBytes: u8[]): u8[] => {
  const k: u8[] = new Array<u8>(32)
  for (let i: i32 = 0; i < 32; i++) {
    uncheckedSet(k, i, uncheckedGet(scalar, i));
  }
  uncheckedSet(k, 0, uncheckedGet(k, 0) & toU8(248));
  uncheckedSet(k, 31, (uncheckedGet(k, 31) & toU8(127)) | toU8(64));
  const u: i64[] = fieldDecode(uBytes)
  const x2: i64[] = new Array<i64>(10)
  uncheckedSet(x2, 0, toI64(1));
  const z2: i64[] = new Array<i64>(10)
  const x3: i64[] = new Array<i64>(10)
  fieldCopy(x3, u)
  const z3: i64[] = new Array<i64>(10)
  uncheckedSet(z3, 0, toI64(1));
  const a: i64[] = new Array<i64>(10)
  const aa: i64[] = new Array<i64>(10)
  const b: i64[] = new Array<i64>(10)
  const bb: i64[] = new Array<i64>(10)
  const e: i64[] = new Array<i64>(10)
  const c: i64[] = new Array<i64>(10)
  const d: i64[] = new Array<i64>(10)
  const da: i64[] = new Array<i64>(10)
  const cb: i64[] = new Array<i64>(10)
  const t: i64[] = new Array<i64>(10)
  ladderLoop(x2, z2, x3, z3, u, k, a, aa, b, bb, e, c, d, da, cb, t)
  fieldInvert(t, z2)
  fieldMul(x2, x2, t)
  return fieldEncode(x2)
}

/** `f25519Ladder51`, on the clamped copy `x25519` makes. */
const ladder51 = (scalar: u8[], uBytes: u8[]): u8[] => {
  const k: u8[] = new Array<u8>(32)
  for (let i: i32 = 0; i < 32; i++) {
    uncheckedSet(k, i, uncheckedGet(scalar, i));
  }
  uncheckedSet(k, 0, uncheckedGet(k, 0) & toU8(248));
  uncheckedSet(k, 31, (uncheckedGet(k, 31) & toU8(127)) | toU8(64));
  const u: u64[] = new Array<u64>(5)
  const x2: u64[] = new Array<u64>(5)
  const z2: u64[] = new Array<u64>(5)
  const x3: u64[] = new Array<u64>(5)
  const z3: u64[] = new Array<u64>(5)
  const inverse: u64[] = new Array<u64>(5)
  fieldDecode51(u, uBytes)
  fieldDecode51(x3, uBytes)
  uncheckedSet(x2, 0, 1);
  uncheckedSet(z3, 0, 1);
  fieldLadderLoop51Scratch(x2, z2, x3, z3, u, k)
  fieldInvert51Scratch(inverse, z2)
  fieldMul51(x2, x2, inverse)
  const out: u8[] = new Array<u8>(32)
  fieldEncode51(out, x2)
  return out
}

const HEX_DIGITS: string = "0123456789abcdef"

const hexNibble = (code: i32): i32 => (code <= 57 ? code - 48 : code - 87)

const fromHex = (text: string): u8[] => {
  const out: u8[] = new Array<u8>(32)
  for (let i: i32 = 0; i < 32; i++) {
    const high: i32 = hexNibble(toI32(text.charCodeAt(2 * i)))
    const low: i32 = hexNibble(toI32(text.charCodeAt(2 * i + 1)))
    uncheckedSet(out, i, toU8(high * 16 + low));
  }
  return out
}

const toHex = (bytes: u8[] | null): string => {
  if (bytes === null) {
    return "null"
  }
  const digits: string[] = []
  for (let i: i32 = 0; i < 32; i++) {
    const v: i32 = toI32(uncheckedGet(bytes, i))
    digits.push(HEX_DIGITS.substring(v >> 4, (v >> 4) + 1))
    digits.push(HEX_DIGITS.substring(v & 15, (v & 15) + 1))
  }
  return digits.join("")
}

/** One RFC vector on the copies: prints `ok` or what they answered instead. */
const check = (label: string, got: string, want: string): i32 => {
  if (got === want) {
    console.log(`ok    ${label}`)
    return 0
  }
  console.log(`FAIL  ${label}: ${got}`)
  return 1
}

/** RFC 7748 §5.2's iterated vector on the copies: k = u = 9, then (k, u) = (X25519(k, u), k). */
const iterate = (times: i32, five: boolean): string => {
  let k: u8[] = new Array<u8>(32)
  uncheckedSet(k, 0, toU8(9));
  let u: u8[] = new Array<u8>(32)
  uncheckedSet(u, 0, toU8(9));
  for (let i: i32 = 0; i < times; i++) {
    const next: u8[] = five ? ladder51(k, u) : ladder(k, u)
    u = k
    k = next
  }
  return toHex(k)
}

/** What `fieldEncode51` writes for the element of these five limbs, in hex. */
const encodeLimbs = (f0: u64, f1: u64, f2: u64, f3: u64, f4: u64): string => {
  const f: u64[] = [f0, f1, f2, f3, f4]
  const out: u8[] = new Array<u8>(32)
  fieldEncode51(out, f)
  return toHex(out)
}

/**
 * The canonical form at the edges a ladder's answer all but never meets: the
 * values at and around p, each limb one short of the carry that makes a value
 * reach p, and limb 1 at exactly 2^51, the one limb the fold can leave there.
 */
const checkEncode51 = (): i32 => {
  const top: u64 = F25519_MASK51
  const less: u64 = 0x7fffffffffffe
  const over: u64 = 0x8000000000000
  let failed: i32 = 0
  failed =
    failed +
    check("five limbs: p - 1 is itself", encodeLimbs(0x7ffffffffffec, top, top, top, top), "ecffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f")
  failed =
    failed +
    check("five limbs: p is 0", encodeLimbs(0x7ffffffffffed, top, top, top, top), "0000000000000000000000000000000000000000000000000000000000000000")
  failed =
    failed +
    check("five limbs: 2^255 - 1 is 18", encodeLimbs(top, top, top, top, top), "1200000000000000000000000000000000000000000000000000000000000000")
  failed =
    failed +
    check("five limbs: limb 1 below the carry", encodeLimbs(top, less, top, top, top), "fffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffff7f")
  failed =
    failed +
    check("five limbs: limb 2 below the carry", encodeLimbs(top, top, less, top, top), "ffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffff7f")
  failed =
    failed +
    check("five limbs: limb 3 below the carry", encodeLimbs(top, top, top, less, top), "fffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffff7f")
  failed =
    failed +
    check("five limbs: limb 4 below the carry", encodeLimbs(top, top, top, top, less), "ffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffff7f")
  failed =
    failed +
    check("five limbs: limb 1 at 2^51 carries to limb 4", encodeLimbs(0, over, top, top, 0), "0000000000000000000000000000000000000000000000000010000000000000")
  failed =
    failed +
    check("five limbs: 2^255 + 5 is 24", encodeLimbs(5, over, top, top, top), "1800000000000000000000000000000000000000000000000000000000000000")
  return failed
}

export const main = (): i32 => {
  let failed: i32 = 0
  failed =
    failed +
    check(
      "RFC 7748 §5.2 first vector",
      toHex(
        ladder(
          fromHex("a546e36bf0527c9d3b16154b82465edd62144c0ac1fc5a18506a2244ba449ac4"),
          fromHex("e6db6867583030db3594c1a424b15f7c726624ec26b3353b10a903a6d0ab1c4c")
        )
      ),
      "c3da55379de9c6908e94ea4df28d084f32eccf03491c71f754b4075577a28552"
    )
  failed =
    failed +
    check(
      "RFC 7748 §5.2 second vector",
      toHex(
        ladder(
          fromHex("4b66e9d4d1b4673c5ad22691957d6af5c11b6421e0ea01d42ca4169e7918ba0d"),
          fromHex("e5210f12786811d3f4b7959d0538ae2c31dbe7106fc03c3efc4cd549c715a493")
        )
      ),
      "95cbde9476e8907d7aade45cb4b873f88b595a68799fa152e6f8f7647aac7957"
    )
  failed =
    failed +
    check(
      "RFC 7748 §6.1 Alice's public key",
      toHex(
        ladder(
          fromHex("77076d0a7318a57d3c16c17251b26645df4c2f87ebc0992ab177fba51db92c2a"),
          fromHex("0900000000000000000000000000000000000000000000000000000000000000")
        )
      ),
      "8520f0098930a754748b7ddcb43ef75a0dbf3a0d26381af4eba4a98eaa9b4e6a"
    )
  failed =
    failed +
    check(
      "RFC 7748 §5.2 iterated 1,000 times",
      iterate(1000, false),
      "684cf59ba83309552800ef566f2f4d3c1c3887c49360e3875f2eb94d99532c51"
    )
  failed =
    failed +
    check(
      "five limbs: RFC 7748 §5.2 first vector",
      toHex(
        ladder51(
          fromHex("a546e36bf0527c9d3b16154b82465edd62144c0ac1fc5a18506a2244ba449ac4"),
          fromHex("e6db6867583030db3594c1a424b15f7c726624ec26b3353b10a903a6d0ab1c4c")
        )
      ),
      "c3da55379de9c6908e94ea4df28d084f32eccf03491c71f754b4075577a28552"
    )
  failed =
    failed +
    check(
      "five limbs: RFC 7748 §5.2 second vector",
      toHex(
        ladder51(
          fromHex("4b66e9d4d1b4673c5ad22691957d6af5c11b6421e0ea01d42ca4169e7918ba0d"),
          fromHex("e5210f12786811d3f4b7959d0538ae2c31dbe7106fc03c3efc4cd549c715a493")
        )
      ),
      "95cbde9476e8907d7aade45cb4b873f88b595a68799fa152e6f8f7647aac7957"
    )
  failed =
    failed +
    check(
      "five limbs: RFC 7748 §6.1 Alice's public key",
      toHex(
        ladder51(
          fromHex("77076d0a7318a57d3c16c17251b26645df4c2f87ebc0992ab177fba51db92c2a"),
          fromHex("0900000000000000000000000000000000000000000000000000000000000000")
        )
      ),
      "8520f0098930a754748b7ddcb43ef75a0dbf3a0d26381af4eba4a98eaa9b4e6a"
    )
  failed =
    failed +
    check(
      "five limbs: RFC 7748 §5.2 iterated 1,000 times",
      iterate(1000, true),
      "684cf59ba83309552800ef566f2f4d3c1c3887c49360e3875f2eb94d99532c51"
    )
  return failed + checkEncode51()
}
