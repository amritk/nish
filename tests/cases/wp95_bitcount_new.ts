// WP95 S1 pair: `Math.clz64` and `Math.ctz64` where wp95_bitcount_old.ts
// counts by hand from `Math.clz32` on each half. Inputs: zero, one bit in each half, all
// ones. Both files print the same line; docs/wp95-adoption.md (S1) compares
// their code at --profile speed.
const clz64 = (v: u64): i32 => Math.clz64(v)

const ctz64 = (x: u64): i32 => Math.ctz64(x)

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
