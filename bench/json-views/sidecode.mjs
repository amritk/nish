// The JavaScript every side of bench/json-views runs: the readers, the views
// over the flat buffer, the per-field-call facade and the JSON.parse coercer.
//
// The harness loads one copy of this file per side (bundle.mjs writes
// side-0.mjs, side-1.mjs, ...): a separate module is separate functions to V8,
// so one side's readers never see another side's object shapes and no side
// pays for a polymorphic inline cache another side caused.

// ---- the readers: one source, every representation -------------------------

/**
 * Reads every field of every order. Each representation answers `orders`
 * with `.length` and `.at(i)`, and every nested value is a property.
 */
export const readAll = (doc) => {
  const orders = doc.orders
  const n = orders.length
  let ints = 0
  let money = 0
  let text = 0
  for (let i = 0; i < n; i++) {
    const o = orders.at(i)
    ints += o.id + (o.paid ? 1 : 0)
    money += o.total
    text += o.status.length + o.note.length
    const c = o.customer
    ints += c.id + (c.vip ? 1 : 0)
    text += c.name.length + c.email.length
    const a = c.address
    text += a.street.length + a.city.length
    ints += a.zip
    const lines = o.lines
    const m = lines.length
    for (let j = 0; j < m; j++) {
      const l = lines.at(j)
      text += l.sku.length
      ints += l.qty
      money += l.price
    }
  }
  return ints + money + text
}

/** What a function handed a nested value does with it. */
const addressScore = (a) => a.city.length + a.zip

/**
 * Reads what a list page reads: every order's total, and for every tenth
 * order its customer's address, handed to another function.
 */
export const sparse = (doc) => {
  const orders = doc.orders
  const n = orders.length
  let sum = 0
  for (let i = 0; i < n; i++) {
    const o = orders.at(i)
    sum += o.total
    if (i % 10 === 0) {
      sum += addressScore(o.customer.address)
    }
  }
  return sum
}

// ---- Option D: JSON.parse, then a generated coercer -----------------------

const NUMBER = /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?$/

const i32Of = (v, d) => {
  let x = v
  if (typeof v === "string") {
    if (!NUMBER.test(v)) {
      return d
    }
    x = Number(v)
  } else if (typeof v !== "number") {
    return d
  }
  return Number.isInteger(x) && x >= -2147483648 && x <= 2147483647 ? x : d
}
const f64Of = (v, d) => {
  if (typeof v === "number") {
    return v
  }
  if (typeof v === "string" && NUMBER.test(v)) {
    return Number(v)
  }
  return d
}
const boolOf = (v, d) => {
  if (v === true || v === false) {
    return v
  }
  if (v === 1 || v === "1" || v === "true") {
    return true
  }
  if (v === 0 || v === "0" || v === "false") {
    return false
  }
  return d
}
const strOf = (v, d) => {
  if (typeof v === "string") {
    return v
  }
  if (typeof v === "number" || typeof v === "boolean") {
    return String(v)
  }
  return d
}
const isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v)

const coerceAddress = (v) => {
  if (!isObject(v)) {
    return { street: "", city: "", zip: 0 }
  }
  return { street: strOf(v.street, ""), city: strOf(v.city, ""), zip: i32Of(v.zip, 0) }
}
const coerceCustomer = (v) => {
  if (!isObject(v)) {
    return { id: 0, vip: false, name: "", email: "", address: coerceAddress(null) }
  }
  return {
    id: i32Of(v.id, 0),
    vip: boolOf(v.vip, false),
    name: strOf(v.name, ""),
    email: strOf(v.email, ""),
    address: coerceAddress(v.address),
  }
}
const coerceLine = (v) => {
  if (!isObject(v)) {
    return { sku: "", qty: 0, price: 0 }
  }
  return { sku: strOf(v.sku, ""), qty: i32Of(v.qty, 0), price: f64Of(v.price, 0) }
}
const coerceOrder = (v) => {
  if (!isObject(v)) {
    return { id: 0, paid: false, status: "", total: 0, note: "", lines: [], customer: coerceCustomer(null) }
  }
  const raw = v.lines
  const lines = []
  if (Array.isArray(raw)) {
    for (let j = 0; j < raw.length; j++) {
      lines.push(coerceLine(raw[j]))
    }
  }
  return {
    id: i32Of(v.id, 0),
    paid: boolOf(v.paid, false),
    status: strOf(v.status, ""),
    total: f64Of(v.total, 0),
    note: strOf(v.note, ""),
    lines,
    customer: coerceCustomer(v.customer),
  }
}

/** `{ orders }` built from JSON.parse's tree by the coerce rules. */
export const coerceOrders = (v) => {
  const raw = isObject(v) ? v.orders : null
  const orders = []
  if (Array.isArray(raw)) {
    for (let i = 0; i < raw.length; i++) {
      orders.push(coerceOrder(raw[i]))
    }
  }
  return { orders }
}

const fail = (what) => {
  throw new TypeError(`json-views: ${what} has the wrong type`)
}
const i32Strict = (v) =>
  Number.isInteger(v) && v >= -2147483648 && v <= 2147483647 ? v : fail("an i32 field")
const f64Strict = (v) => (typeof v === "number" ? v : fail("an f64 field"))
const boolStrict = (v) => (v === true || v === false ? v : fail("a boolean field"))
const strStrict = (v) => (typeof v === "string" ? v : fail("a string field"))
const objStrict = (v) => (isObject(v) ? v : fail("an object field"))

const strictAddress = (v) => {
  objStrict(v)
  return { street: strStrict(v.street), city: strStrict(v.city), zip: i32Strict(v.zip) }
}
const strictCustomer = (v) => {
  objStrict(v)
  return {
    id: i32Strict(v.id),
    vip: boolStrict(v.vip),
    name: strStrict(v.name),
    email: strStrict(v.email),
    address: strictAddress(v.address),
  }
}
const strictOrder = (v) => {
  objStrict(v)
  const raw = v.lines
  if (!Array.isArray(raw)) {
    fail("lines")
  }
  const lines = []
  for (let j = 0; j < raw.length; j++) {
    const l = objStrict(raw[j])
    lines.push({ sku: strStrict(l.sku), qty: i32Strict(l.qty), price: f64Strict(l.price) })
  }
  return {
    id: i32Strict(v.id),
    paid: boolStrict(v.paid),
    status: strStrict(v.status),
    total: f64Strict(v.total),
    note: strStrict(v.note),
    lines,
    customer: strictCustomer(v.customer),
  }
}

/** `{ orders }` checked field by field against the classes, as the strict decode checks them. */
export const strictOrders = (v) => {
  const raw = objStrict(v).orders
  if (!Array.isArray(raw)) {
    fail("orders")
  }
  const orders = []
  for (let i = 0; i < raw.length; i++) {
    orders.push(strictOrder(raw[i]))
  }
  return { orders }
}

// ---- Option A: the value stays in wasm, one exported call per field -------

class LineRef {
  constructor(api, i, j) {
    this.api = api
    this.i = i
    this.j = j
  }
  get sku() {
    return this.api.lineSku(this.i, this.j)
  }
  get qty() {
    return this.api.lineQty(this.i, this.j)
  }
  get price() {
    return this.api.linePrice(this.i, this.j)
  }
}
class LinesRef {
  constructor(api, i) {
    this.api = api
    this.i = i
    this.length = api.lineCount(i)
  }
  at(j) {
    return new LineRef(this.api, this.i, j)
  }
}
class AddressRef {
  constructor(api, i) {
    this.api = api
    this.i = i
  }
  get street() {
    return this.api.addressStreet(this.i)
  }
  get city() {
    return this.api.addressCity(this.i)
  }
  get zip() {
    return this.api.addressZip(this.i)
  }
}
class CustomerRef {
  constructor(api, i) {
    this.api = api
    this.i = i
  }
  get id() {
    return this.api.customerId(this.i)
  }
  get vip() {
    return this.api.customerVip(this.i) === 1
  }
  get name() {
    return this.api.customerName(this.i)
  }
  get email() {
    return this.api.customerEmail(this.i)
  }
  get address() {
    return new AddressRef(this.api, this.i)
  }
}
class OrderRef {
  constructor(api, i) {
    this.api = api
    this.i = i
  }
  get id() {
    return this.api.orderId(this.i)
  }
  get paid() {
    return this.api.orderPaid(this.i) === 1
  }
  get status() {
    return this.api.orderStatus(this.i)
  }
  get total() {
    return this.api.orderTotal(this.i)
  }
  get note() {
    return this.api.orderNote(this.i)
  }
  get lines() {
    return new LinesRef(this.api, this.i)
  }
  get customer() {
    return new CustomerRef(this.api, this.i)
  }
}
class OrdersRef {
  constructor(api, n) {
    this.api = api
    this.length = n
  }
  at(i) {
    return new OrderRef(this.api, i)
  }
}

/** The kept document as a facade whose every getter is one exported call. */
export const keptDoc = (api, n) => ({ orders: new OrdersRef(api, n) })

// ---- Option C: views over one flat buffer ----------------------------------

const utf8 = new TextDecoder("utf-8", { ignoreBOM: true })

/** The flat document, read where it lies: a getter reads its bytes when called. */
export class FlatDoc {
  constructor(bytes) {
    this.u8 = bytes
    this.dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    if (bytes.byteLength < 16 || this.dv.getUint32(0, true) !== 0x4e465631) {
      throw new TypeError("json-views: not a flat document")
    }
  }
  /** The string whose (offset, length) is at `at`; short ASCII without TextDecoder. */
  str(at) {
    const dv = this.dv
    const off = dv.getUint32(at, true)
    const len = dv.getUint32(at + 4, true)
    if (len <= 24) {
      const u8 = this.u8
      let s = ""
      for (let k = 0; k < len; k++) {
        const b = u8[off + k]
        if (b > 127) {
          return utf8.decode(u8.subarray(off, off + len))
        }
        s += String.fromCharCode(b)
      }
      return s
    }
    return utf8.decode(this.u8.subarray(off, off + len))
  }
  get orders() {
    return new FlatList(this, this.dv.getUint32(8, true), this.dv.getUint32(12, true), 88, FlatOrder)
  }
}

class FlatList {
  constructor(doc, off, length, size, View) {
    this.d = doc
    this.off = off
    this.length = length
    this.size = size
    this.View = View
  }
  at(i) {
    if (!(i >= 0 && i < this.length)) {
      return undefined
    }
    return new this.View(this.d, this.off + i * this.size)
  }
  *[Symbol.iterator]() {
    for (let i = 0; i < this.length; i++) {
      yield new this.View(this.d, this.off + i * this.size)
    }
  }
}

class FlatAddress {
  constructor(doc, off) {
    this.d = doc
    this.o = off
  }
  get street() {
    return this.d.str(this.o)
  }
  get city() {
    return this.d.str(this.o + 8)
  }
  get zip() {
    return this.d.dv.getInt32(this.o + 16, true)
  }
}
class FlatCustomer {
  constructor(doc, off) {
    this.d = doc
    this.o = off
  }
  get id() {
    return this.d.dv.getInt32(this.o, true)
  }
  get vip() {
    return this.d.u8[this.o + 4] !== 0
  }
  get name() {
    return this.d.str(this.o + 8)
  }
  get email() {
    return this.d.str(this.o + 16)
  }
  get address() {
    return new FlatAddress(this.d, this.o + 24)
  }
}
class FlatLine {
  constructor(doc, off) {
    this.d = doc
    this.o = off
  }
  get sku() {
    return this.d.str(this.o)
  }
  get qty() {
    return this.d.dv.getInt32(this.o + 8, true)
  }
  get price() {
    return this.d.dv.getFloat64(this.o + 16, true)
  }
}
class FlatOrder {
  constructor(doc, off) {
    this.d = doc
    this.o = off
  }
  get id() {
    return this.d.dv.getInt32(this.o, true)
  }
  get paid() {
    return this.d.u8[this.o + 4] !== 0
  }
  get status() {
    return this.d.str(this.o + 8)
  }
  get total() {
    return this.d.dv.getFloat64(this.o + 16, true)
  }
  get note() {
    return this.d.str(this.o + 24)
  }
  get lines() {
    const dv = this.d.dv
    return new FlatList(
      this.d,
      dv.getUint32(this.o + 32, true),
      dv.getUint32(this.o + 36, true),
      24,
      FlatLine
    )
  }
  get customer() {
    return new FlatCustomer(this.d, this.o + 40)
  }
}
