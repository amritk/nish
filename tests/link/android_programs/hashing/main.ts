// A `Map` over string and integer keys, a `Set`, and a map walked in insertion
// order after deletes. Each table's hash is seeded from the kernel's
// randomness before `main`.
export const main = (): i32 => {
  const counts = new Map<string, i32>()
  const words = ["the", "quick", "fox", "and", "the", "lazy", "dog", "and", "the", "end"]
  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1)
  }
  counts.delete("lazy")
  for (const word of counts.keys()) {
    console.log(`${word} ${counts.get(word) ?? 0}`)
  }
  const squares = new Map<i32, i64>()
  for (let i: i32 = 0; i < 5000; i++) {
    squares.set(i, toI64(i) * toI64(i))
  }
  let total: i64 = 0
  for (const square of squares.values()) {
    total = total + square
  }
  const seen = new Set<string>()
  for (let i: i32 = 0; i < 1000; i++) {
    seen.add(`k${i % 37}`)
  }
  console.log(`${squares.size} ${total} ${seen.size}`)
  return 0
}
