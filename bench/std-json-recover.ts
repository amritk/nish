// The recovering JSON reader (std/json-recover.ts) under an instruction count,
// called as a linter calls it: `parseTextRanged` refuses the text, and
// `JsonRecoverReader.read` reads it again into the same document. The text is
// 4,000 members of one object, seven in sixty-four with a mistake (a missing
// comma, a trailing comma, a bad escape, a missing value, a cut number, an
// unknown word or a repeated key) and one in eight with a comment, and it stops inside its
// last string. Each of `n` rounds has a fresh document and a fresh reader, so
// it pays their growth from empty. A later rewrite of the scanner or of the
// sort that finds repeated keys shows here as a count that holds or falls. It
// prints the text's length and the sum of the errors, their starts and the
// roots' member counts.
import { JsonRecoverReader } from "nish/json-recover"
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDocument } from "nish/json-value"

const MEMBERS: i32 = 4000

/** Member `i`'s value and what follows it: broken when `i % 64` is one of seven multiples of eight. */
const member = (i: i32): string => {
  const key = `"op${i}"`
  switch (i % 64) {
    case 0:
      return `${key}:{"operationId":"get${i}"} `
    case 8:
      return `${key}:{"operationId":"get${i}",},`
    case 16:
      return `${key}:"a bad \\q escape",`
    case 24:
      return `${key}:,`
    case 32:
      return `${key}:1.,`
    case 40:
      return `${key}:undefined,`
    case 48:
      return `"op${i - 1}":"again",`
    default:
      return i % 8 === 1
        ? `${key}:{"tags":["t${i % 7}"], /* a comment */ "n":${i}},`
        : `${key}:{"operationId":"get${i}","tags":["t${i % 7}","\\u00e9"],"n":${i}.5e1},`
  }
}

const generate = (): string => {
  const parts: string[] = []
  parts.push("{")
  for (let i: i32 = 0; i < MEMBERS; i++) {
    parts.push(member(i))
  }
  parts.push(`"last":"cut sho`)
  return parts.join("")
}

export const main = (): i32 => {
  const n: i32 = 1 // bench:n
  const text = generate()
  let sum: u64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const doc = new JsonDocument(new JsonLimits())
    if (doc.parseTextRanged(text) >= 0) {
      console.log("the strict parser accepted the text")
      return 1
    }
    const reader = new JsonRecoverReader()
    const root = reader.read(text, doc)
    if (root < 0) {
      console.log(`failed ${reader.failed}`)
      return 1
    }
    const errors = reader.errorCount()
    for (let i: i32 = 0; i < errors; i++) {
      sum += toU64(reader.errorStart(i))
    }
    sum += toU64(errors) + toU64(doc.length(root))
  }
  console.log(`${text.length} ${sum}`)
  return 0
}
