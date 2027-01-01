// The JavaScript every side of bench/json-views' OpenAPI case runs: the
// readers, the views over openapi.ts's flat buffer, and the JSON.parse
// checkers that stand in for a generated TypeScript validator.
//
// As with sidecode.mjs, the harness loads one copy of this file per side
// (bundle.mjs writes openapi-side-0.mjs, ...), so one side's readers never see
// another side's shapes.
//
// Every representation answers the same names, which are the wire's: `$ref`,
// `in`, `delete`. A list is anything with `.length` and `.at(i)`; a map is a
// plain object on the JSON sides and a FlatMap on the flat side, which is why
// the readers reach maps only through `mget`, `msum` and `msize`. A real
// generated API would pick one; the bench keeps one reader source so every
// side does the same work.

// ---- maps, whichever representation -------------------------------------

/** The value under `k`, or undefined. */
const mget = (m, k) => {
  if (m === null) {
    return undefined
  }
  if (m instanceof FlatMap) {
    return m.get(k)
  }
  return Object.hasOwn(m, k) ? m[k] : undefined
}

/** The sum of `fn(key, value)` over every entry. Order-free, so a plain
 * object's integer-first key order and the document's order agree. */
const msum = (m, fn) => {
  if (m === null) {
    return 0
  }
  if (m instanceof FlatMap) {
    return m.sum(fn)
  }
  let s = 0
  for (const [k, v] of Object.entries(m)) {
    s += fn(k, v)
  }
  return s
}

// ---- the readers ----------------------------------------------------------

const strsScore = (xs) => {
  let s = xs.length
  for (let i = 0; i < xs.length; i++) {
    s += xs.at(i).length
  }
  return s
}

const schemaScore = (x) => {
  if (x === null) {
    return 0
  }
  let s = x.$ref.length + x.type.length + x.format.length + x.description.length + x.title.length
  s += (x.nullable ? 1 : 0) + (x.readOnly ? 2 : 0) + (x.deprecated ? 4 : 0)
  s += strsScore(x.required)
  s += schemaScore(x.items)
  s += msum(x.properties, propScore)
  s += schemaListScore(x.allOf) + schemaListScore(x.oneOf) + schemaListScore(x.anyOf)
  return s
}
const propScore = (k, v) => k.length + schemaScore(v)
const schemaListScore = (xs) => {
  let s = xs.length
  for (let i = 0; i < xs.length; i++) {
    s += schemaScore(xs.at(i))
  }
  return s
}

const mediaScore = (k, v) => k.length + schemaScore(v.schema)

const paramScore = (p) =>
  p.$ref.length +
  p.name.length +
  p.in.length +
  p.description.length +
  (p.required ? 1 : 0) +
  (p.deprecated ? 2 : 0) +
  schemaScore(p.schema)
const paramListScore = (xs) => {
  let s = xs.length
  for (let i = 0; i < xs.length; i++) {
    s += paramScore(xs.at(i))
  }
  return s
}
const namedParamScore = (k, v) => k.length + paramScore(v)

const responseScore = (k, r) => k.length + r.$ref.length + r.description.length + msum(r.content, mediaScore)

const opScore = (op) => {
  if (op === null) {
    return 0
  }
  let s = op.operationId.length + op.summary.length + op.description.length
  s += strsScore(op.tags) + (op.deprecated ? 1 : 0)
  const b = op.requestBody
  if (b !== null) {
    s += b.$ref.length + b.description.length + (b.required ? 1 : 0) + msum(b.content, mediaScore)
  }
  s += paramListScore(op.parameters)
  s += msum(op.responses, responseScore)
  return s
}

const pathScore = (k, p) =>
  k.length +
  opScore(p.get) +
  opScore(p.put) +
  opScore(p.post) +
  opScore(p.delete) +
  opScore(p.patch) +
  paramListScore(p.parameters)

/** Reads every field the model holds: a code generator walking the whole document. */
export const readAll = (doc) => {
  let s = doc.openapi.length + doc.info.title.length + doc.info.version.length
  s += msum(doc.paths, pathScore)
  const c = doc.components
  s += msum(c.schemas, propScore)
  s += msum(c.parameters, namedParamScore)
  s += msum(c.responses, responseScore)
  return s
}

let probes = []
/** The paths `sparse` looks up; the harness picks them outside the timing. */
export const setProbes = (keys) => {
  probes = keys
}

const SCHEMAS = "#/components/schemas/"

/** What a function handed a nested value does with it. */
const schemaSummary = (x) =>
  x.title.length + x.type.length + x.required.length + msum(x.properties, keyLength)
const keyLength = (k) => k.length

/**
 * Reads what a docs page for a handful of endpoints reads: for each probed
 * path its first operation's id and parameter names, the 200 response's JSON
 * schema, and the component that schema names, handed to another function.
 */
export const sparse = (doc) => {
  const paths = doc.paths
  const schemas = doc.components.schemas
  let s = 0
  for (let i = 0; i < probes.length; i++) {
    const p = mget(paths, probes[i])
    if (p === undefined) {
      continue
    }
    const op = p.get ?? p.post ?? p.put ?? p.patch ?? p.delete
    if (op === null) {
      continue
    }
    s += op.operationId.length
    const ps = op.parameters
    for (let j = 0; j < ps.length; j++) {
      s += ps.at(j).name.length
    }
    const r = mget(op.responses, "200") ?? mget(op.responses, "201")
    if (r === undefined) {
      continue
    }
    const media = mget(r.content, "application/json")
    if (media === undefined || media.schema === null) {
      continue
    }
    const ref = media.schema.$ref
    if (!ref.startsWith(SCHEMAS)) {
      continue
    }
    const named = mget(schemas, ref.slice(SCHEMAS.length))
    if (named !== undefined) {
      s += schemaSummary(named)
    }
  }
  return s
}

// ---- Option D: JSON.parse, then a generated checker -----------------------
//
// Each mirrors openapi.ts's classes: an absent key takes the initializer, an
// unknown key is skipped. `strict` throws on a value of the wrong kind;
// `coerce` converts what converts losslessly and defaults the rest, as
// nish/json-typed's coerce does, as the wasm build was seen to: a list of the
// wrong kind, or a string list with an element that does not convert, gets no
// elements; a class element or map value of the wrong kind is a default
// object; a `| null` field of the wrong kind is null. Classes become fresh
// objects with every field; a map stays the object JSON.parse made, its
// values replaced in place.

const isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v)
const fail = (what) => {
  throw new TypeError(`json-views: ${what} has the wrong type`)
}

const makeChecker = (strict) => {
  /** A number or boolean in a string's place, as coerce converts it. */
  const scalar = (v) => (typeof v === "number" || typeof v === "boolean" ? String(v) : undefined)
  const strictStr = (v) => {
    if (v === undefined) {
      return ""
    }
    return typeof v === "string" ? v : fail("a string field")
  }
  const coerceStr = (v) => (typeof v === "string" ? v : (scalar(v) ?? ""))
  const str = strict ? strictStr : coerceStr
  const strictBool = (v) => {
    if (v === undefined) {
      return false
    }
    return v === true || v === false ? v : fail("a boolean field")
  }
  const bool = strict ? strictBool : (v) => v === true || v === 1 || v === "true" || v === "1"
  const need = (o, k) => (strict && !Object.hasOwn(o, k) ? fail(`the required key ${k}`) : o[k])
  /** A `T | null` class field. */
  const nullable = (v, f) => {
    if (v === undefined || v === null) {
      return null
    }
    if (isObject(v)) {
      return f(v)
    }
    return strict ? fail("an object field") : null
  }
  /** A `T[]` field. */
  const list = (v, f) => {
    if (v === undefined) {
      return []
    }
    if (!Array.isArray(v)) {
      return strict ? fail("an array field") : []
    }
    const out = []
    for (let i = 0; i < v.length; i++) {
      const x = f(v[i])
      if (x === undefined) {
        return []
      }
      out.push(x)
    }
    return out
  }
  /** An element of a class list: a default object under coerce when it is not an object. */
  const elem = (f) => (v) => {
    if (isObject(v)) {
      return f(v)
    }
    return strict ? fail("an array element") : f({})
  }
  const strElem = strict
    ? (v) => (typeof v === "string" ? v : fail("a string element"))
    : (v) => (typeof v === "string" ? v : scalar(v))
  /** A `Map<string, T> | null` field: the parsed object, its values checked in place. */
  const map = (v, f) => {
    if (v === undefined || v === null) {
      return null
    }
    if (!isObject(v)) {
      return strict ? fail("a map field") : null
    }
    for (const [k, x] of Object.entries(v)) {
      if (isObject(x)) {
        v[k] = f(x)
      } else if (strict) {
        fail("a map value")
      } else {
        v[k] = f({})
      }
    }
    return v
  }

  const schema = (o) => ({
    // biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
    $ref: str(o.$ref),
    type: str(o.type),
    format: str(o.format),
    description: str(o.description),
    title: str(o.title),
    nullable: bool(o.nullable),
    readOnly: bool(o.readOnly),
    deprecated: bool(o.deprecated),
    required: list(o.required, strElem),
    properties: map(o.properties, schema),
    items: nullable(o.items, schema),
    allOf: list(o.allOf, schemaElem),
    oneOf: list(o.oneOf, schemaElem),
    anyOf: list(o.anyOf, schemaElem),
  })
  const schemaElem = elem(schema)
  const media = (o) => ({ schema: nullable(o.schema, schema) })
  const param = (o) => ({
    // biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
    $ref: str(o.$ref),
    name: str(o.name),
    in: str(o.in),
    description: str(o.description),
    required: bool(o.required),
    deprecated: bool(o.deprecated),
    schema: nullable(o.schema, schema),
  })
  const paramElem = elem(param)
  const body = (o) => ({
    // biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
    $ref: str(o.$ref),
    description: str(o.description),
    required: bool(o.required),
    content: map(o.content, media),
  })
  const response = (o) => ({
    // biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
    $ref: str(o.$ref),
    description: str(o.description),
    content: map(o.content, media),
  })
  const op = (o) => ({
    operationId: str(o.operationId),
    summary: str(o.summary),
    description: str(o.description),
    tags: list(o.tags, strElem),
    deprecated: bool(o.deprecated),
    parameters: list(o.parameters, paramElem),
    requestBody: nullable(o.requestBody, body),
    responses: map(o.responses, response),
  })
  const pathItem = (o) => ({
    get: nullable(o.get, op),
    put: nullable(o.put, op),
    post: nullable(o.post, op),
    delete: nullable(o.delete, op),
    patch: nullable(o.patch, op),
    parameters: list(o.parameters, paramElem),
  })
  const emptyComponents = () => ({ schemas: null, parameters: null, responses: null })
  const components = (v) => {
    if (v === undefined) {
      return emptyComponents()
    }
    if (!isObject(v)) {
      return strict ? fail("components") : emptyComponents()
    }
    return {
      schemas: map(v.schemas, schema),
      parameters: map(v.parameters, param),
      responses: map(v.responses, response),
    }
  }
  const info = (v) => {
    if (!isObject(v)) {
      return strict ? fail("info") : { title: "", version: "" }
    }
    return { title: str(need(v, "title")), version: str(need(v, "version")) }
  }
  return (o) => {
    if (!isObject(o)) {
      fail("the document")
    }
    const paths = need(o, "paths")
    return {
      openapi: str(need(o, "openapi")),
      info: info(need(o, "info")),
      paths: map(paths, pathItem) ?? (strict ? fail("paths") : {}),
      components: components(o.components),
    }
  }
}

/** The strict decode's JavaScript twin: throws where openapi.ts's strict build fails. */
export const strictApi = makeChecker(true)
/** The coerce decode's JavaScript twin. */
export const coerceApi = makeChecker(false)

// ---- Option C: views over the flat buffer ---------------------------------

const utf8 = new TextDecoder()
const enc = new TextEncoder()

/** The flat document; `root` is the Api view. */
export class FlatApiDoc {
  constructor(bytes) {
    this.u8 = bytes
    this.dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    if (bytes.byteLength < 16 || this.dv.getUint32(0, true) !== 0x4e465632) {
      throw new TypeError("json-views: not a flat OpenAPI document")
    }
    this.root = new FlatApi(this, this.dv.getUint32(8, true))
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
  /** Whether the string at `at` is `key`, whose UTF-8 bytes are `bytes` (null when `key` is ASCII). */
  strIs(at, key, bytes) {
    const dv = this.dv
    const off = dv.getUint32(at, true)
    const len = dv.getUint32(at + 4, true)
    const u8 = this.u8
    if (bytes === null) {
      if (len !== key.length) {
        return false
      }
      for (let k = 0; k < len; k++) {
        if (u8[off + k] !== key.charCodeAt(k)) {
          return false
        }
      }
      return true
    }
    if (len !== bytes.length) {
      return false
    }
    for (let k = 0; k < len; k++) {
      if (u8[off + k] !== bytes[k]) {
        return false
      }
    }
    return true
  }
  ref(at, View) {
    const r = this.dv.getUint32(at, true)
    return r === 0 ? null : new View(this, r)
  }
  list(at, size, View) {
    return new FlatList(this, this.dv.getUint32(at, true), this.dv.getUint32(at + 4, true), size, View)
  }
  strs(at) {
    return new FlatStrList(this, this.dv.getUint32(at, true), this.dv.getUint32(at + 4, true))
  }
  map(at, View) {
    const off = this.dv.getUint32(at, true)
    return off === 0 ? null : new FlatMap(this, off, this.dv.getUint32(at + 4, true), View)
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

class FlatStrList {
  constructor(doc, off, length) {
    this.d = doc
    this.off = off
    this.length = length
  }
  at(i) {
    if (!(i >= 0 && i < this.length)) {
      return undefined
    }
    return this.d.str(this.off + i * 8)
  }
  *[Symbol.iterator]() {
    for (let i = 0; i < this.length; i++) {
      yield this.d.str(this.off + i * 8)
    }
  }
}

/** FNV-1a of a key's UTF-8 bytes, as openapi.ts's `keyHash`. */
const hashAscii = (key) => {
  let h = 0x811c9dc5
  for (let i = 0; i < key.length; i++) {
    h = Math.imul(h ^ key.charCodeAt(i), 16777619)
  }
  return h >>> 0
}
const hashBytes = (bytes) => {
  let h = 0x811c9dc5
  for (let i = 0; i < bytes.length; i++) {
    h = Math.imul(h ^ bytes[i], 16777619)
  }
  return h >>> 0
}
const isAscii = (key) => {
  for (let i = 0; i < key.length; i++) {
    if (key.charCodeAt(i) > 127) {
      return false
    }
  }
  return true
}

/** A `Map<string, V>`: entries in the document's order, then the hash index. */
export class FlatMap {
  constructor(doc, off, size, View) {
    this.d = doc
    this.off = off
    this.size = size
    this.View = View
  }
  /** The value under `key`, or undefined: one hash, one probe run. */
  get(key) {
    const n = this.size
    if (n === 0) {
      return undefined
    }
    let cap = 1
    while (cap < n * 2) {
      cap *= 2
    }
    const bytes = isAscii(key) ? null : enc.encode(key)
    const h = bytes === null ? hashAscii(key) : hashBytes(bytes)
    const d = this.d
    const dv = d.dv
    const index = this.off + n * 16
    for (let slot = h & (cap - 1); ; slot = (slot + 1) & (cap - 1)) {
      const e = dv.getUint32(index + slot * 4, true)
      if (e === 0) {
        return undefined
      }
      const at = this.off + (e - 1) * 16
      if (d.strIs(at, key, bytes)) {
        return new this.View(d, dv.getUint32(at + 8, true))
      }
    }
  }
  has(key) {
    return this.get(key) !== undefined
  }
  /** The sum of `fn(key, value)` over the entries. */
  sum(fn) {
    const d = this.d
    let s = 0
    for (let j = 0; j < this.size; j++) {
      const at = this.off + j * 16
      s += fn(d.str(at), new this.View(d, d.dv.getUint32(at + 8, true)))
    }
    return s
  }
  *keys() {
    for (let j = 0; j < this.size; j++) {
      yield this.d.str(this.off + j * 16)
    }
  }
  *entries() {
    const d = this.d
    for (let j = 0; j < this.size; j++) {
      const at = this.off + j * 16
      yield [d.str(at), new this.View(d, d.dv.getUint32(at + 8, true))]
    }
  }
}

class FlatView {
  constructor(doc, off) {
    this.d = doc
    this.o = off
  }
}

class FlatApi extends FlatView {
  get openapi() {
    return this.d.str(this.o)
  }
  get info() {
    return new FlatInfo(this.d, this.o + 8)
  }
  get paths() {
    return this.d.map(this.o + 24, FlatPathItem)
  }
  get components() {
    return new FlatComponents(this.d, this.o + 32)
  }
}

class FlatInfo extends FlatView {
  get title() {
    return this.d.str(this.o)
  }
  get version() {
    return this.d.str(this.o + 8)
  }
}

class FlatComponents extends FlatView {
  get schemas() {
    return this.d.map(this.o, FlatSchema)
  }
  get parameters() {
    return this.d.map(this.o + 8, FlatParameter)
  }
  get responses() {
    return this.d.map(this.o + 16, FlatResponse)
  }
}

class FlatPathItem extends FlatView {
  get get() {
    return this.d.ref(this.o, FlatOperation)
  }
  get put() {
    return this.d.ref(this.o + 4, FlatOperation)
  }
  get post() {
    return this.d.ref(this.o + 8, FlatOperation)
  }
  get delete() {
    return this.d.ref(this.o + 12, FlatOperation)
  }
  get patch() {
    return this.d.ref(this.o + 16, FlatOperation)
  }
  get parameters() {
    return this.d.list(this.o + 24, 40, FlatParameter)
  }
}

class FlatOperation extends FlatView {
  get operationId() {
    return this.d.str(this.o)
  }
  get summary() {
    return this.d.str(this.o + 8)
  }
  get description() {
    return this.d.str(this.o + 16)
  }
  get tags() {
    return this.d.strs(this.o + 24)
  }
  get deprecated() {
    return this.d.u8[this.o + 32] !== 0
  }
  get requestBody() {
    return this.d.ref(this.o + 36, FlatBody)
  }
  get parameters() {
    return this.d.list(this.o + 40, 40, FlatParameter)
  }
  get responses() {
    return this.d.map(this.o + 48, FlatResponse)
  }
}

class FlatParameter extends FlatView {
  get $ref() {
    return this.d.str(this.o)
  }
  get name() {
    return this.d.str(this.o + 8)
  }
  get in() {
    return this.d.str(this.o + 16)
  }
  get description() {
    return this.d.str(this.o + 24)
  }
  get required() {
    return this.d.u8[this.o + 32] !== 0
  }
  get deprecated() {
    return this.d.u8[this.o + 33] !== 0
  }
  get schema() {
    return this.d.ref(this.o + 36, FlatSchema)
  }
}

class FlatBody extends FlatView {
  get $ref() {
    return this.d.str(this.o)
  }
  get description() {
    return this.d.str(this.o + 8)
  }
  get required() {
    return this.d.u8[this.o + 16] !== 0
  }
  get content() {
    return this.d.map(this.o + 24, FlatMedia)
  }
}

class FlatResponse extends FlatView {
  get $ref() {
    return this.d.str(this.o)
  }
  get description() {
    return this.d.str(this.o + 8)
  }
  get content() {
    return this.d.map(this.o + 16, FlatMedia)
  }
}

class FlatMedia extends FlatView {
  get schema() {
    return this.d.ref(this.o, FlatSchema)
  }
}

class FlatSchema extends FlatView {
  get $ref() {
    return this.d.str(this.o)
  }
  get type() {
    return this.d.str(this.o + 8)
  }
  get format() {
    return this.d.str(this.o + 16)
  }
  get description() {
    return this.d.str(this.o + 24)
  }
  get title() {
    return this.d.str(this.o + 32)
  }
  get nullable() {
    return this.d.u8[this.o + 40] !== 0
  }
  get readOnly() {
    return this.d.u8[this.o + 41] !== 0
  }
  get deprecated() {
    return this.d.u8[this.o + 42] !== 0
  }
  get items() {
    return this.d.ref(this.o + 44, FlatSchema)
  }
  get required() {
    return this.d.strs(this.o + 48)
  }
  get properties() {
    return this.d.map(this.o + 56, FlatSchema)
  }
  get allOf() {
    return this.d.list(this.o + 64, 88, FlatSchema)
  }
  get oneOf() {
    return this.d.list(this.o + 72, 88, FlatSchema)
  }
  get anyOf() {
    return this.d.list(this.o + 80, 88, FlatSchema)
  }
}
