// WP95 S1 pair: `??` in the four places wp95_nullish_old.ts spells it as
// `a !== null ? a : d`: a local, a field, a call's result and a default nested
// in a call's argument. Both files print the same line; docs/wp95-adoption.md
// (S1) compares their code at --profile speed.
class Box {
  label: string | null
  next: Box | null
  constructor(label: string | null, next: Box | null) {
    this.label = label
    this.next = next
  }
}

const pickNext = (b: Box, k: i32): Box | null => (k % 3 === 0 ? null : b.next)

const local = (s: string | null): string => s ?? "none"

const field = (b: Box): string => b.label ?? "?"

const callResult = (b: Box, k: i32): Box => pickNext(b, k) ?? b

const nested = (b: Box): i32 => local(b.label ?? "").length

export const main = (): i32 => {
  const tail = new Box(null, null)
  const head = new Box("head", tail)
  let total: i32 = 0
  for (let k: i32 = 0; k < 2000; k++) {
    const b = k % 2 === 0 ? head : tail
    total += local(k % 5 === 0 ? null : "abc").length
    total += field(b).length
    total += field(callResult(b, k)).length
    total += nested(b)
  }
  console.log(`${total}`)
  return 0
}
