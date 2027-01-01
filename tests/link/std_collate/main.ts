// `nish/collate` as a program meets it: `collateCompare` as a sort's
// comparator, and one pair for each rule its guide section states. The order
// itself is held against CLDR and Node by the `collate` section of
// tests/run.js. This program names no panic, and links with none allowed.
import { collateCompare } from "nish/collate"

/** `a < b`, `a = b` or `a > b`, as the order has them. */
const relation = (a: string, b: string): string => {
  const order: i32 = collateCompare(a, b)
  return `${a} ${order < 0 ? "<" : order > 0 ? ">" : "="} ${b}`
}

export const main = (): i32 => {
  const tags: string[] = ["zebra", "Pets", "\u00e9clair", "store", "pets", "eclair", "2 users", "_internal", "Eclipse"]
  tags.sort(collateCompare)
  console.log(tags.join(", "))
  // Lowercase first, and only when the letters and the accents are the same.
  console.log(relation("a", "B"))
  console.log(relation("pets", "Pets"))
  console.log(relation("Pets", "petstore"))
  // An accent counts before case does.
  console.log(relation("R\u00e9sum\u00e9", "resume"))
  // However the accent is spelt.
  console.log(relation("caf\u00e9", "cafe\u0301"))
  // Marks out of canonical order, which the reordering path sorts.
  console.log(relation("a\u0301\u0323", "a\u0323\u0301"))
  // Spaces and punctuation count, and digits are read one at a time.
  console.log(relation("pet store", "petstore"))
  console.log(relation("item 10", "item 9"))
  return 0
}
