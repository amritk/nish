// WP95 S1 pair: 64-bit leading and trailing zero counts by hand, from
// `Math.clz32` on each half, the spelling `Math.clz64` and `Math.ctz64` replace
// (wp95_bitcount_new.ts). The halves are std/math.ts's `clz64` and
// std/compress/deflate.ts's `deflateCtz64`, with a zero case added so a zero
// answers 64 as the builtin does. Inputs: zero, one bit in each half, all
// ones. Both files print the same line; docs/wp95-adoption.md (S1) compares
// their code at --profile speed.
const clz64 = (v: u64): i32 => {
  const h: u32 = toU32(v >> toU64(32))
  if (h !== toU32(0)) {
    return Math.clz32(h)
  }
  return Math.clz32(toU32(v)) + 32
}

const ctz64 = (x: u64): i32 => {
  const lo: u32 = toU32(x)
  const hi: u32 = toU32(x >> toU64(32))
  if (lo !== toU32(0)) {
    return toI32(31) - Math.clz32(lo & (toU32(0) - lo))
  }
  if (hi !== toU32(0)) {
    return toI32(63) - Math.clz32(hi & (toU32(0) - hi))
  }
  return 64
}

export const main = (): i32 => {
  const top: u64 = toU64(1) << toU64(63)
  const ins: u64[] = [toU64(0), toU64(1), toU64(1) << toU64(40), top, top | (top - toU64(1))]
  const parts: string[] = []
  for (const v of ins) {
    parts.push(`${clz64(v)}/${ctz64(v)}`)
  }
  let total: i32 = 0
  for (let k: i32 = 0; k < 2000; k++) {
    const v = ins[k % 5]
    total += clz64(v) + ctz64(v)
  }
  console.log(`${parts.join(" ")} ${total}`)
  return 0
}
