// Ed25519's masked copies and its reduction mod L under the assembly check in
// tests/run.js: std/crypto/ed25519.ts picks the signing scalar's table entry by
// blending under a mask, and keeps or drops each subtraction of L the same way.
// A golden case compiles to one module, so it cannot import the library: the
// loops are copied here, with every index an `uncheckedGet` or `uncheckedSet`
// from `nish:unsafe`, since a bounds check is a branch, and with the length
// tests, which read only public lengths, left out. tests/suite/crypto.js
// compares each mask line with the module's, so a copy that drifts fails there.
//
// Every mask and every element is secret; the blend unrolls and the reduction
// loops on public counts.
// ct-check: ed25519Blend secret=mask,contents
// ct-check: ed25519Reduce secret=contents loops

import { uncheckedGet, uncheckedSet } from "nish:unsafe";

// `ed25519Blend`: the ten limbs of `src` where `mask` is all ones, else `dst`.
export const ed25519Blend = (dst: i64[], src: i64[], mask: i64): void => {
  const hidden: i64 = toI64(ctSelect(toU64(mask), 0xffffffffffffffff, 0))
  for (let j: i32 = 0; j < 10; j++) {
    const kept: i64 = uncheckedGet(dst, j)
    uncheckedSet(dst, j, kept ^ (hidden & (kept ^ uncheckedGet(src, j))));
  }
}

// `ed25519Reduce`'s loop: `acc = x mod l`, a bit of `x` at a time, with its
// limbs handed in, since an allocation is a call.
export const ed25519Reduce = (acc: u64[], diff: u64[], l: u64[], x: u8[]): void => {
  const low: u64 = 0xffffffff
  for (let i: i32 = 511; i >= 0; i--) {
    const byte: i32 = i >> 3
    let carry: u64 = toU64(uncheckedGet(x, byte) >> toU8(i & 7)) & toU64(1)
    for (let j: i32 = 0; j < 8; j++) {
      const v: u64 = (uncheckedGet(acc, j) << toU64(1)) | carry
      uncheckedSet(acc, j, v & low);
      carry = v >> toU64(32)
    }
    let borrow: u64 = 0
    for (let j: i32 = 0; j < 8; j++) {
      const v: u64 = uncheckedGet(acc, j) - uncheckedGet(l, j) - borrow
      uncheckedSet(diff, j, v & low);
      borrow = v >> toU64(63)
    }
    const keep: u64 = borrow - toU64(1)
    for (let j: i32 = 0; j < 8; j++) {
      uncheckedSet(acc, j, ctSelect(keep, uncheckedGet(diff, j), uncheckedGet(acc, j)));
    }
  }
}
