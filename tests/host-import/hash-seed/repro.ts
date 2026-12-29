// The program of #3693: one `Set<string>` in an exported function, linked for a
// page with nothing beside runtime-wasm.c. Its integer twin fills the other key.

/** How many different numbers `xs` holds, counted by their text. */
export const distinct = (xs: i32[]): i32 => {
  const seen = new Set<string>()
  for (const x of xs) {
    seen.add(`${x}`)
  }
  return seen.size
}

/** How many different numbers `xs` holds, counted as `i64` keys. */
export const distinctNumbers = (xs: i32[]): i32 => {
  const seen = new Map<i64, i32>()
  for (const x of xs) {
    seen.set(toI64(x), x)
  }
  return seen.size
}
