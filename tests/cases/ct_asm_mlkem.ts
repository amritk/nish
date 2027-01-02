// PQ S3: `nish/crypto/mlkem`'s constant-time core under the assembly check in
// tests/run.js. The coefficient arithmetic (the masked subtraction, Barrett
// reduction and the products, sums and differences mod q built on them),
// Compress and Decompress, ByteEncode and ByteDecode over secret coefficients
// and bytes, Encrypt's step that adds the message bits, and Decaps's last step, which compares the re-encryption with the
// ciphertext and picks K' or K-bar by a mask. The arithmetic is straight-line;
// the loops branch on public counters and lengths only, which `loops` allows.
//
// A golden case compiles to one module and so cannot import the library, so
// every function below but the last is a copy of the one of the same name in
// std/crypto/mlkem.ts, comments aside; tests/run.js compares each copy with the
// module's text, so an edit to one and not the other fails there.
// `mlkemSelectKeyBranching` is the compare the module does not write: it stops
// at the first differing byte and branches on the outcome, and the check must
// refuse it.
// ct-check: mlkemCsub secret=r
// ct-check: mlkemReduce secret=x
// ct-check: mlkemMul secret=a,b
// ct-check: mlkemAdd secret=a,b
// ct-check: mlkemSub secret=a,b
// ct-check: mlkemCompress secret=x
// ct-check: mlkemDecompress secret=y
// ct-check: mlkemEncode secret=contents loops
// ct-check: mlkemDecode secret=contents loops
// ct-check: addMessage secret=contents loops
// ct-check: mlkemSelectKey secret=contents loops
// ct-check: mlkemSelectKeyBranching secret=contents loops expect=branch

export const mlkemCsub = (r: u32): u32 => {
  const s: u32 = r - 3329
  return s + ctSelect(toU32(0) - (s >> 31), 3329, 0)
}

export const mlkemReduce = (x: u32): u32 => {
  const t: u32 = toU32((toU64(x) * toU64(5039)) >> toU64(24))
  return mlkemCsub(x - t * 3329)
}

export const mlkemMul = (a: u32, b: u32): u32 => mlkemReduce(a * b)

export const mlkemAdd = (a: u32, b: u32): u32 => mlkemCsub(a + b)

export const mlkemSub = (a: u32, b: u32): u32 => mlkemCsub(a - b + 3329)

export const mlkemCompress = (x: u32, d: u32): u32 => {
  const v: u32 = (x << d) + 1664
  const t: u32 = toU32((toU64(v) * toU64(5039)) >> toU64(24))
  const r: u32 = v - t * 3329
  const below: u32 = toU32(0) - ((r - 3329) >> 31)
  return ctSelect(below, t, t + 1) & ((toU32(1) << d) - 1)
}

export const mlkemDecompress = (y: u32, d: u32): u32 => (y * 3329 + (toU32(1) << (d - 1))) >> d

export const mlkemEncode = (f: u32[], fo: i32, d: u32, out: u8[], oo: i32): void => {
  if (fo < 0 || fo > toI32(f.length) - 256) {
    return
  }
  let acc: u32 = 0
  let bits: u32 = 0
  let p: i32 = oo
  let q: i32 = fo
  for (let i: i32 = 0; i < 256 && q >= 0 && q < toI32(f.length); i++) {
    acc = acc | (f[q] << bits)
    q++
    bits += d
    while (bits >= 8 && p >= 0 && p < toI32(out.length)) {
      out[p] = toU8(acc & 255)
      p++
      acc = acc >> 8
      bits -= 8
    }
  }
}

export const mlkemDecode = (input: u8[], io: i32, d: u32, f: u32[], fo: i32): void => {
  if (fo < 0 || fo > toI32(f.length) - 256) {
    return
  }
  let acc: u32 = 0
  let bits: u32 = 0
  let p: i32 = io
  const mask: u32 = (toU32(1) << d) - 1
  let q: i32 = fo
  for (let i: i32 = 0; i < 256 && q >= 0 && q < toI32(f.length); i++) {
    while (bits < d && p >= 0 && p < toI32(input.length)) {
      acc = acc | (toU32(input[p]) << bits)
      p++
      bits += 8
    }
    f[q] = acc & mask
    q++
    acc = acc >> d
    bits -= d
  }
}

export const addMessage = (v: u32[], e2: u32[], m: u8[]): void => {
  let q: i32 = 0
  for (let b: i32 = 0; b < 32 && b < toI32(m.length); b++) {
    const byte: u32 = toU32(m[b])
    for (let c: u32 = 0; c < 8 && q < toI32(v.length) && q < toI32(e2.length); c++) {
      const bit: u32 = (byte >> c) & 1
      v[q] = mlkemAdd(mlkemAdd(v[q], e2[q]), ctSelect(toU32(0) - bit, 1665, 0))
      q++
    }
  }
}

export const mlkemSelectKey = (out: u8[], kr: u8[], kbar: u8[], ct: u8[], again: u8[]): void => {
  let acc: u32 = 0
  for (let i: i32 = 0; i < 1088 && i < toI32(ct.length) && i < toI32(again.length); i++) {
    acc = acc | toU32(ct[i] ^ again[i])
  }
  const same: u32 = ctEq(acc, 0)
  for (
    let i: i32 = 0;
    i < 32 && i < toI32(out.length) && i < toI32(kr.length) && i < toI32(kbar.length);
    i++
  ) {
    out[i] = toU8(ctSelect(same, toU32(kr[i]), toU32(kbar[i])))
  }
}

export const mlkemSelectKeyBranching = (out: u8[], kr: u8[], kbar: u8[], ct: u8[], again: u8[]): void => {
  let same: boolean = true
  for (let i: i32 = 0; i < 1088 && i < toI32(ct.length) && i < toI32(again.length); i++) {
    if (ct[i] !== again[i]) {
      same = false
      break
    }
  }
  for (let i: i32 = 0; i < 32 && i < toI32(out.length) && i < toI32(kr.length) && i < toI32(kbar.length); i++) {
    out[i] = same ? kr[i] : kbar[i]
  }
}
