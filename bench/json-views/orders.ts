// The wasm half of bench/json-views: one typed-JSON decode of an orders
// document, and three ways its result leaves the module for the page.
//
//   decodeToJson  the decoded value encoded back to JSON text, which the page
//                 parses again: what a page can do today
//   decodeKeep    the decoded value kept in root storage, read by the page
//                 one exported call per field
//   decodeFlat    the decoded value written as one flat, position-independent
//                 buffer the page reads through generated views: the proposal
//
// The page writes the document's UTF-8 into INBOX and passes its length.
// run.mjs builds this file twice: as written, where every class coerces, and
// with each `static readonly json` line taken out, where the decode is strict.
//
// The flat layout (all little-endian, every record 8-aligned, run.mjs's views
// read it):
//
//   0   u32 magic 0x4E465631, u32 records size (where the string bytes start)
//   8   Orders: orders = array ref
//   16  the orders array's records, then every lines array's records
//   ..  every string's UTF-8 bytes
//
// A string is (u32 offset, u32 byte length); an array is (u32 offset, u32
// count) of fixed-size records laid end to end; a field of class type is its
// record inline, so `order.customer.address.city` is one offset sum.
//
//   Order    88  id i32 @0, paid u8 @4, status str @8, total f64 @16,
//                note str @24, lines array @32, customer Customer @40
//   Customer 48  id i32 @0, vip u8 @4, name str @8, email str @16,
//                address Address @24
//   Address  24  street str @0, city str @8, zip i32 @16
//   Line     24  sku str @0, qty i32 @8, price f64 @16
//
// A compiler that generated this would have the decoder write the records
// directly; this spike decodes into the classes first and then writes them,
// so its `decodeFlat` is an upper bound on what the proposal costs.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonWriter } from "nish/json"
import { JsonDecoder, jsonDecode, jsonEncode } from "nish/json-typed"

class Address {
  static readonly json = { coerce: true }
  street: string = ""
  city: string = ""
  zip: i32 = 0
}

class Customer {
  static readonly json = { coerce: true }
  id: i32 = 0
  vip: boolean = false
  name: string = ""
  email: string = ""
  address: Address = new Address()
}

class Line {
  static readonly json = { coerce: true }
  sku: string = ""
  qty: i32 = 0
  price: f64 = 0
}

class Order {
  static readonly json = { coerce: true }
  id: i32 = 0
  paid: boolean = false
  status: string = ""
  total: f64 = 0
  note: string = ""
  lines: Line[] = []
  customer: Customer = new Customer()
}

class Orders {
  static readonly json = { coerce: true }
  orders: Order[] = []
}

export const INBOX = new Array<u8>(16777216)

// Root storage: the value `decodeKeep` leaves for the per-field calls.
const KEPT = new Array<Orders | null>(1)

const ORDER_SIZE: i32 = 88
const LINE_SIZE: i32 = 24
const HEADER_SIZE: i32 = 16

// Storage is a place, not a value, so the decoder reads a copy (one memcpy).
const take = (buf: u8[], n: i32): u8[] => {
  if (n >= 0 && n <= buf.length) {
    return buf.slice(0, n)
  }
  return []
}

const decodeDoc = (n: i32): Orders | null => {
  if (n < 0 || n > toI32(INBOX.length)) {
    return null
  }
  const src = take(INBOX, n)
  const limits = new JsonLimits()
  limits.maxTotalBytes = 33554432
  limits.maxStringBytes = 33554432
  const d = new JsonDecoder(src, 0, n, limits)
  d.ignoreUnknown = true
  const doc = new Orders()
  if (jsonDecode(d, doc) !== 0) {
    return null
  }
  return doc
}

/** The decoded document as JSON text again, or "" when it does not decode. */
export const decodeToJson = (n: i32): string => {
  const doc = decodeDoc(n)
  if (doc === null) {
    return ""
  }
  const out = new Array<u8>(n * 2 + 1024)
  const w = new JsonWriter(out, 0)
  jsonEncode(w, doc)
  return String.fromBytes(out, 0, w.end)
}

// ---- the flat writer ------------------------------------------------------

class Flat {
  buf: u8[]
  str: i32
  rec: i32
  constructor(buf: u8[], rec: i32, str: i32) {
    this.buf = buf
    this.rec = rec
    this.str = str
  }
}

const putU8 = (b: u8[], at: i32, v: i32): void => {
  if (at >= 0 && at < toI32(b.length)) {
    b[at] = toU8(v & 255)
  }
}

const putI32 = (b: u8[], at: i32, v: i32): void => {
  if (at >= 0 && at + 4 <= toI32(b.length)) {
    b[at] = toU8(v & 255)
    b[at + 1] = toU8((v >> 8) & 255)
    b[at + 2] = toU8((v >> 16) & 255)
    b[at + 3] = toU8((v >> 24) & 255)
  }
}

const putF64 = (b: u8[], at: i32, x: f64): void => {
  const bits = f64ToBits(x)
  if (at >= 0 && at + 8 <= toI32(b.length)) {
    for (let k: i32 = 0; k < 8; k++) {
      b[at + k] = toU8(toI32((bits >> toI64(k * 8)) & 255))
    }
  }
}

const putStr = (f: Flat, at: i32, s: string): void => {
  const n: i32 = toI32(s.length)
  const start = f.str
  const b = f.buf
  if (start >= 0 && n >= 0 && start + n <= toI32(b.length)) {
    for (let i: i32 = 0; i < n; i++) {
      b[start + i] = toU8(s.charCodeAt(i))
    }
  }
  f.str = start + n
  putI32(b, at, start)
  putI32(b, at + 4, n)
}

const putLines = (f: Flat, at: i32, lines: Line[]): void => {
  const n: i32 = toI32(lines.length)
  const base = f.rec
  f.rec = base + n * LINE_SIZE
  putI32(f.buf, at, base)
  putI32(f.buf, at + 4, n)
  for (let j: i32 = 0; j < n; j++) {
    const l = lines[j]
    const r = base + j * LINE_SIZE
    putStr(f, r, l.sku)
    putI32(f.buf, r + 8, l.qty)
    putF64(f.buf, r + 16, l.price)
  }
}

const putOrder = (f: Flat, r: i32, o: Order): void => {
  const b = f.buf
  putI32(b, r, o.id)
  putU8(b, r + 4, o.paid ? 1 : 0)
  putStr(f, r + 8, o.status)
  putF64(b, r + 16, o.total)
  putStr(f, r + 24, o.note)
  putLines(f, r + 32, o.lines)
  const c = o.customer
  const cr = r + 40
  putI32(b, cr, c.id)
  putU8(b, cr + 4, c.vip ? 1 : 0)
  putStr(f, cr + 8, c.name)
  putStr(f, cr + 16, c.email)
  const a = c.address
  putStr(f, cr + 24, a.street)
  putStr(f, cr + 32, a.city)
  putI32(b, cr + 40, a.zip)
}

/** The decoded document as one flat buffer, or an empty one when it does not decode. */
export const decodeFlat = (n: i32): u8[] => {
  const doc = decodeDoc(n)
  if (doc === null) {
    return []
  }
  // Size first, so the buffer is allocated once at its exact length.
  const count: i32 = toI32(doc.orders.length)
  let lines: i32 = 0
  let text: i32 = 0
  for (const o of doc.orders) {
    lines += toI32(o.lines.length)
    for (const l of o.lines) {
      text += toI32(l.sku.length)
    }
    const c = o.customer
    text += toI32(o.status.length) + toI32(o.note.length) + toI32(c.name.length) + toI32(c.email.length)
    text += toI32(c.address.street.length) + toI32(c.address.city.length)
  }
  const records = HEADER_SIZE + count * ORDER_SIZE + lines * LINE_SIZE
  const f = new Flat(new Array<u8>(records + text), HEADER_SIZE + count * ORDER_SIZE, records)
  putI32(f.buf, 0, 0x4e465631)
  putI32(f.buf, 4, records)
  putI32(f.buf, 8, HEADER_SIZE)
  putI32(f.buf, 12, count)
  for (let i: i32 = 0; i < count; i++) {
    putOrder(f, HEADER_SIZE + i * ORDER_SIZE, doc.orders[i])
  }
  return f.buf
}

// ---- one call per field ---------------------------------------------------

/** Decodes and keeps the document; answers its order count, or -1. */
export const decodeKeep = (n: i32): i32 => {
  const doc = decodeDoc(n)
  KEPT[0] = doc
  if (doc === null) {
    return -1
  }
  return toI32(doc.orders.length)
}

const orderAt = (i: i32): Order | null => {
  const doc = KEPT[0]
  if (doc === null || i < 0 || i >= toI32(doc.orders.length)) {
    return null
  }
  return doc.orders[i]
}

const lineAt = (i: i32, j: i32): Line | null => {
  const o = orderAt(i)
  if (o === null || j < 0 || j >= toI32(o.lines.length)) {
    return null
  }
  return o.lines[j]
}

export const orderId = (i: i32): i32 => {
  const o = orderAt(i)
  return o === null ? 0 : o.id
}
export const orderPaid = (i: i32): boolean => {
  const o = orderAt(i)
  return o === null ? false : o.paid
}
export const orderStatus = (i: i32): string => {
  const o = orderAt(i)
  return o === null ? "" : o.status
}
export const orderTotal = (i: i32): f64 => {
  const o = orderAt(i)
  return o === null ? 0 : o.total
}
export const orderNote = (i: i32): string => {
  const o = orderAt(i)
  return o === null ? "" : o.note
}
export const customerId = (i: i32): i32 => {
  const o = orderAt(i)
  return o === null ? 0 : o.customer.id
}
export const customerVip = (i: i32): boolean => {
  const o = orderAt(i)
  return o === null ? false : o.customer.vip
}
export const customerName = (i: i32): string => {
  const o = orderAt(i)
  return o === null ? "" : o.customer.name
}
export const customerEmail = (i: i32): string => {
  const o = orderAt(i)
  return o === null ? "" : o.customer.email
}
export const addressStreet = (i: i32): string => {
  const o = orderAt(i)
  return o === null ? "" : o.customer.address.street
}
export const addressCity = (i: i32): string => {
  const o = orderAt(i)
  return o === null ? "" : o.customer.address.city
}
export const addressZip = (i: i32): i32 => {
  const o = orderAt(i)
  return o === null ? 0 : o.customer.address.zip
}
export const lineCount = (i: i32): i32 => {
  const o = orderAt(i)
  return o === null ? 0 : toI32(o.lines.length)
}
export const lineSku = (i: i32, j: i32): string => {
  const l = lineAt(i, j)
  return l === null ? "" : l.sku
}
export const lineQty = (i: i32, j: i32): i32 => {
  const l = lineAt(i, j)
  return l === null ? 0 : l.qty
}
export const linePrice = (i: i32, j: i32): f64 => {
  const l = lineAt(i, j)
  return l === null ? 0 : l.price
}

// ---- the breakdown: what each stage of the flat route costs ---------------

/** Decodes and drops the document; answers its order count, or -1. */
export const decodeOnly = (n: i32): i32 => {
  const doc = decodeDoc(n)
  return doc === null ? -1 : toI32(doc.orders.length)
}

/** Decodes and writes the flat buffer without copying it out; answers its size, or -1. */
export const flatOnly = (n: i32): i32 => {
  const flat = decodeFlat(n)
  return flat.length === 0 ? -1 : toI32(flat.length)
}
