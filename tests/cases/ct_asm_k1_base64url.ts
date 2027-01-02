// Crypto K1: `nish/crypto/base64url`'s character maps under the assembly check
// in tests/run.js. The module encodes keys, nonces and tags, and it maps a
// sextet to a character and back by arithmetic on range masks rather than a
// table, so that no load is ever addressed by a secret. That promise is about
// the machine code — LLVM turns a `switch` or a chain of compares into a
// lookup table when it likes — so the maps are copied here verbatim from
// std/crypto/base64url.ts, `export` and the indexing aside, and read after
// `clang -O2`.
//
// A golden case compiles to one module, so it cannot import the library.
// Beside the maps, one group each way: `base64urlEncodeGroup` is the encoder's
// accumulator run over three bytes, and `base64urlDecodeGroup` the decoder's
// loop body over four characters, each as the module writes it. What they
// leave out is public or is not arithmetic: the decoder's store guard (on `j`
// and the length), the encoder's `String.fromCharCode` and `push`, which copy
// a character into a fresh string (a call this check refuses by rule; the
// byte is stored, never used as an address). The decoder's short final group
// is the same word built from two or three sextets, and the choice between
// them is on the length, which is public. Here a character is a byte of a
// `u8[]`, since a `string` does not arrive in a register.
//
// Every value below is secret. Every index is an `uncheckedGet` or
// `uncheckedSet` from `nish:unsafe`, since a bounds check is a branch. tests/link/crypto_base64url_k1_copies holds
// each function to the module on every sextet, every byte and generated groups,
// so a copy that drifts from std/crypto/base64url.ts fails there.
// ct-check: base64urlCharOf secret=v
// ct-check: base64urlSextetOf secret=code
// ct-check: base64urlEncodeGroup secret=contents
// ct-check: base64urlDecodeGroup secret=contents

import { uncheckedGet, uncheckedSet, wrappingAdd } from "nish:unsafe";

// Verbatim: `base64urlRangeMask`.
const base64urlRangeMask = (c: i32, lo: integer<0, 255>, hi: integer<0, 255>): i32 => {
  const d: i32 = c & 0xffff
  // Through `ctSelect`, which hides the mask from the optimizer: one it can
  // see is a sign bit is one it may turn into a branch.
  return toI32(ctSelect(toU32(((lo - 1 - d) & (d - hi - 1)) >> 31), 0xffffffff, 0))
}

// Verbatim: `base64urlCharOf`.
export const base64urlCharOf = (v: i32): i32 => {
  const s: i32 = v & 63
  return (
    s +
    65 +
    (base64urlRangeMask(s, 26, 63) & 6) -
    (base64urlRangeMask(s, 52, 63) & 75) -
    (base64urlRangeMask(s, 62, 63) & 13) +
    (base64urlRangeMask(s, 63, 63) & 49)
  )
}

// Verbatim: `base64urlSextetOf`.
export const base64urlSextetOf = (code: i32): i32 => {
  // A character code is 16 bits: the mask proves each sum below in range.
  const c: i32 = code & 0xffff
  const upper: i32 = base64urlRangeMask(c, 65, 90)
  const lower: i32 = base64urlRangeMask(c, 97, 122)
  const digit: i32 = base64urlRangeMask(c, 48, 57)
  const dash: i32 = base64urlRangeMask(c, 45, 45)
  const underscore: i32 = base64urlRangeMask(c, 95, 95)
  const value: i32 =
    (upper & (c - 65)) |
    (lower & (c - 71)) |
    (digit & (c + 4)) |
    (dash & 62) |
    (underscore & 63)
  return value | ~(upper | lower | digit | dash | underscore)
}

// `base64urlEncode`'s loop over one whole group: `data[0 .. 3)` to the four
// characters `out[0 .. 4)`.
export const base64urlEncodeGroup = (data: u8[], out: u8[]): void => {
  let acc: i32 = 0
  let bits: u32 = 0
  let j: i32 = 0
  for (let k: i32 = 0; k < 3; k++) {
    acc = ((acc << 8) | toI32(uncheckedGet(data, k))) & 0xfff
    bits += 8
    while (bits >= 6) {
      bits -= 6
      uncheckedSet(out, j, toU8(base64urlCharOf((acc >> toI32(bits)) & 63)));
      j = wrappingAdd(j, 1)
    }
  }
}

// `base64urlDecode`'s loop body over one whole group: the four characters
// `text[0 .. 4)` to `out[0 .. 3)`, its steps the module's verbatim — four
// independent sextets, one 24-bit word, three bytes. Answers the module's
// `bad`: non-zero when a character is outside the alphabet.
export const base64urlDecodeGroup = (text: u8[], out: u8[]): i32 => {
  let bad: i32 = 0
  const s0: i32 = base64urlSextetOf(toI32(uncheckedGet(text, 0)))
  const s1: i32 = base64urlSextetOf(toI32(uncheckedGet(text, 1)))
  const s2: i32 = base64urlSextetOf(toI32(uncheckedGet(text, 2)))
  const s3: i32 = base64urlSextetOf(toI32(uncheckedGet(text, 3)))
  bad = bad | ((s0 | s1 | s2 | s3) >> 31)
  const word: i32 = ((s0 & 63) << 18) | ((s1 & 63) << 12) | ((s2 & 63) << 6) | (s3 & 63)
  uncheckedSet(out, 0, toU8(word >> 16));
  uncheckedSet(out, 1, toU8((word >> 8) & 255));
  uncheckedSet(out, 2, toU8(word & 255));
  return bad
}
