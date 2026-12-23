// What the repair log of a `coerce: true` decode costs, on the two documents
// docs/wp61-json-typed-checks.md §5.6 gates it on: `citm`, 2,000 small objects
// of three integers and a string, and `json-api`, 500 resources that each nest
// a coerce attributes object beside an `i32[]`. A `dirty` document writes one
// integer of every fifth object as a string, so that object is repaired once.
//
//   repair-log <citm|json-api> <clean|dirty> <decodes>
//
// It prints a checksum of what it decoded, the repairs of one decode and the
// time of the decode loop alone; bench/json-typed/repair-log.mjs builds it
// with the log and without, and compares the two.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonCoerceDecoder, jsonDecodeCoerce } from "nish/json-typed"
import { monotonicNanos } from "nish:process"

export class Performance {
  static readonly json = { coerce: true }
  id: i32 = 0
  eventId: i32 = 0
  start: i32 = 0
  name: string = ""
}

export class Citm {
  static readonly json = { coerce: true }
  performances: Performance[] = []
}

export class Attributes {
  static readonly json = { coerce: true }
  title: string = ""
  tags: string[] = []
  views: i32 = 0
  published: boolean = false
}

export class Resource {
  static readonly json = { coerce: true }
  id: i32 = 0
  attributes: Attributes = new Attributes()
  related: i32[] = []
}

export class JsonApi {
  static readonly json = { coerce: true }
  data: Resource[] = []
}

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length))
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i++) {
    out[i] = toU8(s.charCodeAt(i))
  }
  return out
}

const citmText = (dirty: boolean): string => {
  const rows: string[] = []
  for (let i: i32 = 0; i < 2000; i++) {
    const quote = dirty && i % 5 === 0 ? '"' : ""
    rows.push(
      `{"id":${339887544 + i},"eventId":${quote}${138586341 + i}${quote},"start":${1372701600 + i},"name":"performance ${i}"}`
    )
  }
  return `{"performances":[${rows.join(",")}]}`
}

const jsonApiText = (dirty: boolean): string => {
  const rows: string[] = []
  for (let i: i32 = 0; i < 500; i++) {
    const quote = dirty && i % 5 === 0 ? '"' : ""
    const attributes = `{"title":"article ${i}","tags":["json","api","nish"],"views":${quote}${1000 + i}${quote},"published":${i % 2 === 0 ? "true" : "false"}}`
    rows.push(`{"id":${i},"attributes":${attributes},"related":[${i + 1},${i + 2},${i + 3}]}`)
  }
  return `{"data":[${rows.join(",")}]}`
}

const citmOnce = (d: JsonCoerceDecoder): f64 => {
  const doc = new Citm()
  jsonDecodeCoerce(d, doc)
  let sum: f64 = 0.0
  for (const p of doc.performances) {
    sum += toF64(p.id) + toF64(p.eventId) + toF64(p.start) + toF64(p.name.length)
  }
  return sum
}

const jsonApiOnce = (d: JsonCoerceDecoder): f64 => {
  const doc = new JsonApi()
  jsonDecodeCoerce(d, doc)
  let sum: f64 = 0.0
  for (const r of doc.data) {
    sum += toF64(r.id) + toF64(r.attributes.views) + toF64(r.attributes.tags.length) + toF64(r.related.length)
  }
  return sum
}

export const main = (): i32 => {
  const args = process.argv
  if (args.length !== 4) {
    console.error("usage: repair-log <citm|json-api> <clean|dirty> <decodes>")
    return 2
  }
  const citm = args[1] === "citm"
  const dirty = args[2] === "dirty"
  const decodes = toI32(parseFloat(args[3]))
  const src = bytes(citm ? citmText(dirty) : jsonApiText(dirty))
  const d = new JsonCoerceDecoder(src, 0, toI32(src.length), new JsonLimits())
  let sum: f64 = 0.0
  const from = monotonicNanos()
  for (let i: i32 = 0; i < decodes; i++) {
    d.reset(src, 0, toI32(src.length))
    sum += citm ? citmOnce(d) : jsonApiOnce(d)
  }
  const ms = toF64(monotonicNanos() - from) / 1000000.0
  if (d.stopped !== 0) {
    console.error(`stopped ${d.stopped} at ${d.errorAt}`)
    return 1
  }
  console.log(`checksum ${sum} repairs ${d.repairCount} ms ${ms}`)
  return 0
}
