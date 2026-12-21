// JSON pointers (std/json-pointer.ts) under an instruction count, called as
// `nish schema` (src/tools/schema/emit.ts) calls them: one schema document
// with `$defs`, `components/schemas` and keys that need `~0` and `~1`, and `n`
// rounds that build each member's pointer with jsonPointerEscape, split each
// `$ref` with jsonPointerParse and find its schema with jsonPointerResolve. A
// later rewrite of the module shows here as a count that holds or falls. It
// prints a sum over what it resolved.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDocument } from "nish/json-value"
import { jsonPointerEscape, jsonPointerParse, jsonPointerResolve } from "nish/json-pointer"

const schema = (): string => {
  const defs: string[] = []
  for (let i: i32 = 0; i < 24; i++) {
    defs.push(
      `"Item${i}":{"type":"object","properties":{"id":{"type":"integer"},"a/b~${i}":{"type":"string"}}}`
    )
  }
  return `{"$defs":{${defs.join(",")}},"components":{"schemas":{"Pet":{"type":"object"},"x~y/z":{"type":"array","items":[1,2,3]}}}}`
}

export const main = (): i32 => {
  const n: i32 = 1000 // bench:n
  const doc = new JsonDocument(new JsonLimits())
  const root = doc.parseText(schema())
  if (root < 0) {
    console.log(`failed ${doc.failed}`)
    return 1
  }
  const refs: string[] = [
    "/components/schemas/Pet",
    "/components/schemas/x~0y~1z/items/2",
    "/nothing/here",
    "/$defs/Item99",
  ]
  for (let i: i32 = 0; i < 24; i++) {
    refs.push(`/$defs/Item${i}/properties/${jsonPointerEscape(`a/b~${i}`)}`)
  }
  let sum: u64 = 0
  for (let round: i32 = 0; round < n; round++) {
    for (const ref of refs) {
      const parts = jsonPointerParse(ref)
      if (parts === null) {
        console.log(`not a pointer: ${ref}`)
        return 1
      }
      const target = jsonPointerResolve(doc, root, ref)
      sum += toU64(parts.length) + (target < 0 ? 0 : toU64(target))
      for (const part of parts) {
        sum += toU64(jsonPointerEscape(part).length)
      }
    }
  }
  console.log(`${sum}`)
  return 0
}
