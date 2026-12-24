// The HTTP Arena `/json` body, as `bench/httparena/server.ts` writes it: an
// object of items, each eight short plain strings and seven small integers
// under a dozen keys. This is the shape `JsonWriter`'s plain-string, key and
// small-integer paths exist for.
//
// With no argument it writes the body into a buffer of every size from none
// to one byte more than it needs, and prints how each ended: a writer that
// runs out of room must stop on the same byte, with the same code, wherever
// the room ends.
//
// With a count, `<count>`, it writes the body that many times and prints the
// time each write took: the measurement the change to those paths quotes.
import { JsonWriter } from "nish/json"

/** How many items a body has: the middle of the seven counts the `json` profile asks for. */
const ITEMS: i32 = 25

/** The dataset's columns, as the server keeps them. */
class Items {
  ids: i64[] = []
  names: string[] = []
  categories: string[] = []
  prices: i64[] = []
  quantities: i64[] = []
  active: boolean[] = []
  tags: string[][] = []
  scores: i64[] = []
  counts: i64[] = []
}

const makeItems = (): Items => {
  const d = new Items()
  const adjectives: string[] = ["Alpha", "Compact", "Ergonomic", "Pro", "Ultra-Light"]
  const nouns: string[] = ["Widget", "Keyboard", "Monitor Stand", "Hub", "Gasket"]
  const categories: string[] = ["electronics", "tools", "home", "office supplies"]
  const tags: string[] = ["fast", "new", "limited", "bestseller", "eco-friendly", "sale"]
  for (let k: i32 = 0; k < ITEMS; k += 1) {
    d.ids.push(toI64(k + 1))
    d.names.push(`${adjectives[k % 5]} ${nouns[(k * 3) % 5]}`)
    d.categories.push(categories[k % 4])
    d.prices.push(toI64((k * 37) % 500))
    d.quantities.push(toI64((k * 7) % 100))
    d.active.push(k % 3 !== 0)
    const row: string[] = []
    for (let t: i32 = 0; t < k % 4; t += 1) {
      row.push(tags[(k + t) % 6])
    }
    d.tags.push(row)
    d.scores.push(toI64((k * 11) % 50))
    d.counts.push(toI64((k * 113) % 1200))
  }
  return d
}

const writeBody = (w: JsonWriter, d: Items, count: i32, m: i64): void => {
  w.beginObject()
  w.key("items")
  w.beginArray()
  for (let k: i32 = 0; k < count; k += 1) {
    w.beginObject()
    w.key("id")
    w.i64(d.ids[k])
    w.key("name")
    w.string(d.names[k])
    w.key("category")
    w.string(d.categories[k])
    w.key("price")
    w.i64(d.prices[k])
    w.key("quantity")
    w.i64(d.quantities[k])
    w.key("active")
    w.boolean(d.active[k])
    w.key("tags")
    w.beginArray()
    const tags: string[] = d.tags[k]
    for (const tag of tags) {
      w.string(tag)
    }
    w.endArray()
    w.key("rating")
    w.beginObject()
    w.key("score")
    w.i64(d.scores[k])
    w.key("count")
    w.i64(d.counts[k])
    w.endObject()
    w.key("total")
    w.i64(d.prices[k] * d.quantities[k] * m)
    w.endObject()
  }
  w.endArray()
  w.key("count")
  w.i32(count)
  w.endObject()
}

/** FNV-1a over `buf`, the bytes past the cursor included: a write that failed must not have touched them. */
const hashOf = (buf: u8[]): u32 => {
  let hash: u32 = 2166136261
  for (const b of buf) {
    hash = (hash ^ toU32(b)) * 16777619
  }
  return hash
}

const time = (d: Items, count: i32): void => {
  const buf = new Array<u8>(16384)
  const w = new JsonWriter(buf, 0)
  let bytes: i64 = 0
  const start: i64 = monotonicNanos()
  for (let i: i32 = 0; i < count; i += 1) {
    w.reset(buf, 0)
    writeBody(w, d, ITEMS, toI64((i % 7) + 1))
    bytes += toI64(w.end)
  }
  const ns: i64 = monotonicNanos() - start
  console.log(`hash ${hashOf(buf)} bytes ${bytes} failed ${w.failed} ns ${ns}`)
}

export const main = (): i32 => {
  const d: Items = makeItems()
  if (process.argv.length > 1) {
    time(d, toI32(parseInt(process.argv[1])))
    return 0
  }
  const whole = new JsonWriter(new Array<u8>(16384), 0)
  writeBody(whole, d, 4, 3)
  const need: i32 = whole.end
  for (let room: i32 = 0; room <= need + 1; room += 1) {
    const buf = new Array<u8>(room)
    const w = new JsonWriter(buf, 0)
    writeBody(w, d, 4, 3)
    console.log(`${room}: failed ${w.failed} end ${w.end} hash ${hashOf(buf)}`)
  }
  console.log(whole.text())
  return 0
}
