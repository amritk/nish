// `JsonWriter` writing whole documents of the shapes an API answers with, one
// shape a run, into one reused buffer. `bench/json-writer/run.mjs --documents`
// builds and times it: the mode is `process.argv[1]` and the number of
// documents `process.argv[2]`.
//
//   page, latin, escaped, pretty    fifty products of ten fields, in plain text,
//                                   non-ASCII text, text that needs escapes, and
//                                   indented by two spaces
//   notes, latinnotes, escapednotes fifty titles, each with a text of sixty words
//   small                           one object of a boolean and a short string
//   keys, strings, ints, floats     fifty rows of little but that one thing
//   nested                          arrays in an object in an array
//
// The rows are built before the clock starts. Every document the timed loop
// writes is written once before it too, and folded into the checksum byte by
// byte, so two compilers' checksums agree only when their documents do. The
// loop itself adds up the bytes written, which the checksum ends with.
import { JsonWriter } from "nish/json"

/** One product, or one note, of the documents. */
class Row {
  id: i64 = toI64(0)
  name: string = ""
  category: string = ""
  price: i64 = toI64(0)
  quantity: i64 = toI64(0)
  active: boolean = false
  tags: string[] = []
  score: i64 = toI64(0)
  count: i64 = toI64(0)
  lat: f64 = 0.0
  lon: f64 = 0.0
  note: string = ""
}

/** Plain ASCII words, which need no escape. */
const words = (): string[] => [
  "Alpha",
  "portable",
  "solar",
  "kit",
  "wireless",
  "desk",
  "lamp",
  "of",
  "Nova",
  "steel",
  "compact",
  "hub",
  "pro",
  "a",
  "garden",
  "USB",
]
/** Words with letters of two, three and four bytes. */
const latin = (): string[] => ["Zürich", "naïve", "東京都", "Ελλάδα", "café", "Москва", "señor", "🙂 ok"]
/** Words with quotes, backslashes and control characters, one of them plain. */
const escaped = (): string[] => [
  'say "hi"',
  "C:\\temp\\x",
  "line\nbreak",
  "tab\there",
  '<a href="/x">',
  "plain",
  '""',
  "a\r\nb",
]

/** `count` words of `from`, joined by spaces and picked by `seed`. */
const phrase = (from: string[], seed: i32, count: i32): string => {
  const parts: string[] = []
  let x: i32 = seed
  for (let k: i32 = 0; k < count; k++) {
    x = (x * 73 + 41) % 9973
    parts.push(from[x % toI32(from.length)])
  }
  return parts.join(" ")
}

/** `n` rows whose names, categories and tags are words of `from`, each with a note of `noteWords` of them. */
const rowsOf = (n: i32, from: string[], noteWords: i32): Row[] => {
  const rows: Row[] = []
  for (let k: i32 = 0; k < n; k++) {
    const r = new Row()
    r.id = toI64(k + 1)
    r.name = phrase(from, k * 7 + 1, 1 + (k % 4))
    r.category = phrase(from, k * 3 + 5, 1)
    r.price = toI64((k * 7919) % 50000)
    r.quantity = toI64((k * 31) % 200)
    r.active = k % 3 !== 0
    const tags: string[] = []
    for (let t: i32 = 0; t < k % 5; t++) {
      tags.push(phrase(from, k + t * 11, 1))
    }
    r.tags = tags
    r.score = toI64((k * 17) % 100)
    r.count = toI64((k * 977) % 3000)
    r.lat = -90.0 + toF64((k * 104729) % 180000) / 1000.0
    r.lon = toF64(k) / 7.0
    r.note = phrase(from, k * 13 + 2, noteWords)
    rows.push(r)
  }
  return rows
}

/** One product, all ten of its fields. */
const record = (w: JsonWriter, r: Row): void => {
  w.beginObject()
  w.key("id")
  w.i64(r.id)
  w.key("name")
  w.string(r.name)
  w.key("category")
  w.string(r.category)
  w.key("price")
  w.i64(r.price)
  w.key("quantity")
  w.i64(r.quantity)
  w.key("active")
  w.boolean(r.active)
  w.key("tags")
  w.beginArray()
  for (const tag of r.tags) {
    w.string(tag)
  }
  w.endArray()
  w.key("rating")
  w.beginObject()
  w.key("score")
  w.i64(r.score)
  w.key("count")
  w.i64(r.count)
  w.endObject()
  w.endObject()
}

/** The rows as products, and how many there are. */
const page = (w: JsonWriter, rows: Row[]): void => {
  w.beginObject()
  w.key("items")
  w.beginArray()
  for (const r of rows) {
    record(w, r)
  }
  w.endArray()
  w.key("count")
  w.i32(toI32(rows.length))
  w.endObject()
}

/** Five keys a row, each `null`. */
const keys = (w: JsonWriter, rows: Row[]): void => {
  w.beginArray()
  for (const _r of rows) {
    w.beginObject()
    w.key("id")
    w.nullValue()
    w.key("name")
    w.nullValue()
    w.key("created_at")
    w.nullValue()
    w.key("customerReference")
    w.nullValue()
    w.key("quantity")
    w.nullValue()
    w.endObject()
  }
  w.endArray()
}

/** Two strings a row and no keys. */
const strings = (w: JsonWriter, rows: Row[]): void => {
  w.beginArray()
  for (const r of rows) {
    w.string(r.name)
    w.string(r.category)
  }
  w.endArray()
}

/** A title and a text a row. */
const notes = (w: JsonWriter, rows: Row[]): void => {
  w.beginArray()
  for (const r of rows) {
    w.beginObject()
    w.key("title")
    w.string(r.name)
    w.key("body")
    w.string(r.note)
    w.endObject()
  }
  w.endArray()
}

/** Five integers a row and no keys. */
const ints = (w: JsonWriter, rows: Row[]): void => {
  w.beginArray()
  for (const r of rows) {
    w.i64(r.id)
    w.i64(r.price)
    w.i64(r.quantity)
    w.i64(r.price * toI64(1000003))
    w.i32(toI32(r.count))
  }
  w.endArray()
}

/** Two decimals a row and no keys. */
const floats = (w: JsonWriter, rows: Row[]): void => {
  w.beginArray()
  for (const r of rows) {
    w.beginArray()
    w.f64(r.lat)
    w.f64(r.lon)
    w.endArray()
  }
  w.endArray()
}

/** Small arrays and an object, each in the one before it. */
const nested = (w: JsonWriter, rows: Row[]): void => {
  w.beginArray()
  for (const r of rows) {
    w.beginArray()
    w.beginObject()
    w.key("a")
    w.beginArray()
    w.beginArray()
    w.endArray()
    w.boolean(r.active)
    w.endArray()
    w.endObject()
    w.endArray()
  }
  w.endArray()
}

/** One object of two keys. */
const small = (w: JsonWriter, r: Row): void => {
  w.beginObject()
  w.key("ok")
  w.boolean(r.active)
  w.key("message")
  w.string(r.name)
  w.endObject()
}

/** Write the document `mode` names into `w`; `small` is the `i`-th row's. */
const write = (w: JsonWriter, mode: string, rows: Row[], i: i32): void => {
  if (mode === "keys") {
    keys(w, rows)
  } else if (mode === "strings") {
    strings(w, rows)
  } else if (mode === "notes" || mode === "latinnotes" || mode === "escapednotes") {
    notes(w, rows)
  } else if (mode === "ints") {
    ints(w, rows)
  } else if (mode === "floats") {
    floats(w, rows)
  } else if (mode === "nested") {
    nested(w, rows)
  } else if (mode === "small") {
    small(w, rows[i % toI32(rows.length)])
  } else {
    page(w, rows)
  }
}

/** The words the document `mode` names is written with. */
const textOf = (mode: string): string[] => {
  if (mode.startsWith("latin")) {
    return latin()
  }
  return mode.startsWith("escaped") ? escaped() : words()
}

export const main = (): i32 => {
  const mode: string = process.argv[1]
  const count: i32 = toI32(parseInt(process.argv[2]))
  const rows: Row[] = rowsOf(50, textOf(mode), 60)
  const out = new Array<u8>(262144)
  const w = new JsonWriter(out, 0)
  if (mode === "pretty") {
    w.setIndent(2)
  }
  let sum: u32 = 0
  const factor: u32 = 31
  for (let i: i32 = 0; i < toI32(rows.length); i++) {
    w.reset(out, 0)
    write(w, mode, rows, i)
    for (let k: i32 = 0; k < w.end; k++) {
      sum = sum * factor + toU32(out[k])
    }
  }
  let bytes: u32 = 0
  const t0: i64 = monotonicNanos()
  for (let i: i32 = 0; i < count; i++) {
    w.reset(out, 0)
    write(w, mode, rows, i)
    bytes += toU32(w.end)
  }
  const elapsed: i64 = monotonicNanos() - t0
  console.log(`checksum ${sum * factor + bytes} failed ${w.failed} count ${count} ns ${elapsed}`)
  return 0
}
