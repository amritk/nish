// `toUpperCase` and `toLowerCase` (std/case.ts) under an instruction count:
// `n` rounds of both over four texts. The first is ASCII, which the loop for
// it answers; the second is Greek and Cyrillic, which the runs of the tables
// answer; the third has characters that become several, which grow the buffer;
// the fourth is Greek words that end in a capital sigma, each of which reads
// the characters beside it. It prints the sum of the answers' lengths for each
// text.
import { wrappingAdd } from "nish:unsafe"

/** `word` a thousand times, each with a number that keeps the words apart. */
const generate = (word: string): string => {
  const parts: string[] = []
  for (let i: i32 = 0; i < 1000; i++) {
    parts.push(`${word} ${i}`)
  }
  return parts.join(", ")
}

/** The lengths of both answers for `text`. */
const lengths = (text: string): i64 => toI64(text.toUpperCase().length) + toI64(text.toLowerCase().length)

export const main = (): i32 => {
  const n: i32 = 20 // bench:n
  const ascii = generate("The Quick Brown Fox")
  const mapped = generate("Γειά Сборка Ελλάδα Привет")
  const special = generate("Straße ŉ ﬃ İ")
  const sigmas = generate("ΟΔΟΣ ΣΟΦΟΣ")
  let first: i64 = 0
  let second: i64 = 0
  let third: i64 = 0
  let fourth: i64 = 0
  for (let round: i32 = 0; round < n; round++) {
    first = wrappingAdd(first, lengths(ascii))
    second = wrappingAdd(second, lengths(mapped))
    third = wrappingAdd(third, lengths(special))
    fourth = wrappingAdd(fourth, lengths(sigmas))
  }
  console.log(`${first} ${second} ${third} ${fourth}`)
  return 0
}
