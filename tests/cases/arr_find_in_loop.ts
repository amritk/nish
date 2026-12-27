// Each pass builds the array it searches, so an element kept past the pass has
// to outlive the pass's own allocations. One that is only read does not.
class Item {
  id: i32
  label: string
  constructor(id: i32, label: string) {
    this.id = id
    this.label = label
  }
}

const build = (n: i32): Item[] => {
  const items: Item[] = []
  for (let i: i32 = 0; i < 4; i++) {
    items.push(new Item(n + i, `item ${n + i}`))
  }
  return items
}

/** The element is kept through the `const` its maybe is bound to. */
const lastBound = (passes: i32): Item => {
  let kept = new Item(-1, "none")
  for (let n: i32 = 0; n < passes; n++) {
    const items = build(n)
    const hit = items.find((item) => item.id % 3 === 2)
    kept = hit ?? kept
  }
  return kept
}

/** The element is kept straight from the call. */
const lastDirect = (passes: i32): Item => {
  let kept = new Item(-1, "none")
  for (let n: i32 = 0; n < passes; n++) {
    kept = build(n).find((item, i) => item.id % 5 === 4 && i > 0) ?? kept
  }
  return kept
}

/** The maybe is tested, and the narrowed element kept. */
const lastNarrowed = (passes: i32): Item => {
  let kept = new Item(-1, "none")
  for (let n: i32 = 0; n < passes; n++) {
    const items = build(n)
    const hit = items.find((item) => item.id % 7 === 6)
    if (hit !== undefined) {
      kept = hit
    }
  }
  return kept
}

/** Nothing outlives the pass: a scalar comes back by value. */
const sumOfHits = (passes: i32): i64 => {
  let sum: i64 = 0
  for (let n: i32 = 0; n < passes; n++) {
    const wide: i64[] = [toI64(n), toI64(n) + 1, toI64(n) + 2]
    const narrow: i32[] = [n, n + 1, n + 2]
    const w = wide.find((x) => x % 3 === 0)
    if (w !== undefined) {
      sum += w
    }
    sum += toI64(narrow.find((x) => x > 50) ?? 0)
  }
  return sum
}

export const main = (): i32 => {
  const bound = lastBound(200)
  const direct = lastDirect(200)
  const narrowed = lastNarrowed(200)
  // Reuses whatever a pass gave back, so a kept element that was freed shows.
  const over = build(1000)
  console.log(`${bound.id} ${bound.label}`)
  console.log(`${direct.id} ${direct.label}`)
  console.log(`${narrowed.id} ${narrowed.label}`)
  console.log(`${over[0].label} ${sumOfHits(100)}`)
  return 0
}
