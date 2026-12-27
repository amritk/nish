// Bodies in the shape of HttpArena's `/json/<count>` answers, for `run.mjs
// --bodies items`: made here from a seed, not the benchmark's own data set.

const FIRST = "Alpha Core Edge Flex Mega Nano Nova Prime Pro Quantum Smart Swift Turbo Ultra Zen".split(" ")
const SECOND =
  "Adapter Cable Driver Filter Gadget Gear Link Motor Panel Relay Sensor Switch Valve Widget".split(" ")
const CATEGORIES = "books clothing electronics garden home sports tools toys".split(" ")
const TAGS = "eco fast heavy-duty limited new popular premium sale wireless".split(" ")

/** An answer of `count` items, the same text every call. */
export const itemsJson = (count) => {
  let seed = 12345
  const below = (n) => {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff
    return Math.floor((seed / 0x80000000) * n)
  }
  const pick = (from) => from[below(from.length)]
  const items = Array.from({ length: count }, (_, i) => {
    const price = 1 + below(500)
    const quantity = 1 + below(100)
    const tags = new Set()
    for (let wanted = 1 + below(4); tags.size < wanted; ) {
      tags.add(pick(TAGS))
    }
    return {
      id: i + 1,
      name: `${pick(FIRST)} ${pick(SECOND)}`,
      category: pick(CATEGORIES),
      price,
      quantity,
      active: below(2) === 1,
      tags: [...tags],
      rating: { score: 1 + below(50), count: 1 + below(500) },
      total: price * quantity * 4,
    }
  })
  return JSON.stringify({ items, count })
}
