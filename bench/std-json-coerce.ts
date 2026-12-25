// Typed JSON's `coerce` option (std/json-typed.ts) under an instruction
// count: an array of records of numbers, booleans and strings, decoded `n`
// times by one `JsonCoerceDecoder`. Every second record spells its numbers
// and booleans as strings, which the decoder converts, and every fourth
// leaves two keys out, which take their defaults. It prints the sum of the
// decoded values and a fold of the repairs, so a value converted wrongly or a
// repair logged at another offset moves the output.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonCoerceDecoder, jsonDecodeCoerce } from "nish/json-typed"

export class Reading {
  static readonly json = { coerce: true }
  stamp: i64 = 0
  level: f64 = 0.0
  name: string = ""
  id: i32 = 0
  serial: u32 = 0
  retries: i32 = 3
  active: boolean = false
  checked: boolean = true
}

export class Batch {
  static readonly json = { coerce: true }
  source: string = ""
  readings: Reading[] = []
}

const RECORDS: i32 = 32

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length))
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i++) {
    out[i] = toU8(s.charCodeAt(i))
  }
  return out
}

/** Record `i`: quoted scalars when it is odd, no `checked` or `retries` when `i % 4` is 0. */
const record = (i: i32): string => {
  const q = i % 2 !== 0 ? '"' : ""
  const on = i % 3 === 0 ? "true" : "false"
  const retries = i % 4 === 0 ? "" : `"retries":${q}${i % 7}${q},`
  const checked = i % 4 === 0 ? "" : `,"checked":${q}false${q}`
  const numbers = `"stamp":${q}-${i * 1000003}${q},"level":${q}${i}.25${q},"name":"reading ${i}","id":${q}${i}${q}`
  return `{${numbers},"serial":${q}${4000000000 + toF64(i)}${q},${retries}"active":${q}${on}${q}${checked}}`
}

const document = (): string => {
  const records = new Array<i32>(RECORDS).map((_, i) => record(i))
  return `{"source":"bench","readings":[${records.join(",")}]}`
}

export const main = (): i32 => {
  const n: i32 = 500 // bench:n
  const src = bytes(document())
  const c = new JsonCoerceDecoder(src, 0, toI32(src.length), new JsonLimits())
  c.maxRepairs = 256
  let sum: f64 = 0.0
  let repairs: i64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const batch = new Batch()
    c.reset(src, 0, toI32(src.length))
    jsonDecodeCoerce(c, batch)
    if (c.stopped !== 0 || batch.readings.length !== RECORDS) {
      console.log(`stopped ${c.stopped} at ${c.errorAt} after ${batch.readings.length} records`)
      return 1
    }
    for (const r of batch.readings) {
      sum +=
        toF64(r.id) + toF64(r.serial) + toF64(r.stamp) + r.level + toF64(r.retries) + toF64(r.name.length)
      sum += toF64(r.active ? 1 : 0) + toF64(r.checked ? 2 : 0)
    }
    let fold: i64 = toI64(c.repairCount)
    for (let i: i32 = 0; i < c.repairCount; i++) {
      fold = (fold * 31 + toI64(c.repairAt(i)) * 4 + toI64(c.repairAction(i))) % 1000000007
    }
    repairs += fold
  }
  console.log(`${sum} ${repairs}`)
  return 0
}
