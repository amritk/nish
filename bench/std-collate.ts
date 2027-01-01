// Unicode collation (std/collate.ts) under an instruction count: `n` rounds of
// `collateCompare` over neighbours in four lists of 2,000 generated names. The
// first is ASCII, which the loop in `collateCompare` answers; the second holds
// accented Latin and Han, which the walk over the tables answers; the third
// holds combining marks out of canonical order and the fourth contractions,
// which the reordering path answers. It prints the sum of the answers
// for each list.
import { collateCompare } from "nish/collate"
import { wrappingAdd } from "nish:unsafe"

const NAMES: i32 = 2000

/** A list of names that share the word `stem` and end in `tail`. */
const generate = (stem: string, tail: string): string[] => {
  const names: string[] = []
  for (let i: i32 = 0; i < NAMES; i++) {
    names.push(`${stem} ${(i * 7919) % 10007} ${i % 3 === 0 ? "Request" : "request"} ${tail}`)
  }
  return names
}

/** The sum of the answers for each name and the one after it. */
const sumOf = (names: string[]): i64 => {
  let sum: i64 = 0
  let last: string = ""
  for (const name of names) {
    sum = wrappingAdd(sum, toI64(collateCompare(last, name)))
    last = name
  }
  return sum
}

export const main = (): i32 => {
  const n: i32 = 20 // bench:n
  const ascii = generate("list store orders", "body")
  const accented = generate("liste d\u00e9taill\u00e9e \u6f22\u5b57", "\u00e9t\u00e9")
  const unordered = generate("a\u0301\u0323 o\u0302\u0323", "u\u0308\u0331")
  const contracted = generate("\u0438\u0306 \u0fb2\u0f71\u0f80", "\u0418\u0306")
  let first: i64 = 0
  let second: i64 = 0
  let third: i64 = 0
  let fourth: i64 = 0
  for (let round: i32 = 0; round < n; round++) {
    first = wrappingAdd(first, sumOf(ascii))
    second = wrappingAdd(second, sumOf(accented))
    third = wrappingAdd(third, sumOf(unordered))
    fourth = wrappingAdd(fourth, sumOf(contracted))
  }
  console.log(`${first} ${second} ${third} ${fourth}`)
  return 0
}
