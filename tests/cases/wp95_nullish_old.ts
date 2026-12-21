// WP95 S1 pair: `a !== null ? a : d` read into a `const` first, the spelling
// `??` replaces (wp95_nullish_new.ts). Four places: a local, a field, a call's
// result and a default nested in a call's argument. Both files print the same
// line; docs/wp95-adoption.md (S1) compares their code at --profile speed.
class Box {
  label: string | null
  next: Box | null
  constructor(label: string | null, next: Box | null) {
    this.label = label
    this.next = next
  }
}

const pickNext = (b: Box, k: i32): Box | null => (k % 3 === 0 ? null : b.next)

const local = (s: string | null): string => {
  const v = s
  return v !== null ? v : "none"
}

const field = (b: Box): string => {
  const l = b.label
  return l !== null ? l : "?"
}

const callResult = (b: Box, k: i32): Box => {
  const n = pickNext(b, k)
  return n !== null ? n : b
}

const nested = (b: Box): i32 => {
  const l = b.label
  return local(l !== null ? l : "").length
}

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
