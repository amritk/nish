// repro.ts beside a host module, whose loader builds its import object apart
// from the other two kinds.
import { counted } from "./host"

/** How many different numbers `xs` holds, counted by their text and told to the page. */
export const distinct = (xs: i32[]): i32 => {
  const seen = new Set<string>()
  for (const x of xs) {
    seen.add(`${x}`)
  }
  counted(seen.size)
  return seen.size
}
