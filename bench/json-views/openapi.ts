// The wasm half of bench/json-views' OpenAPI case: one typed-JSON decode of a
// real OpenAPI 3.0 document (Cloudflare's and DigitalOcean's, fetched by
// fetch-openapi.mjs) into a subset of the OpenAPI model, and two ways its
// result leaves the module for the page:
//
//   decodeToJson  the decoded value encoded back to JSON text, which the page
//                 parses again: what a page can do today
//   decodeFlat    the decoded value written as one flat, position-independent
//                 buffer the page reads through views: the proposal
//
// bundle.mjs builds this file twice: as written, where every class coerces,
// and with `coerce: true` taken out of each options object, where the
// decode is strict. The model has no numbers: an OpenAPI document's typed
// skeleton is strings, booleans, lists, maps and nested objects.
//
// The flat layout (little-endian, every record 8-aligned):
//
//   0   u32 magic 0x4E465632, u32 records end (where the string bytes start),
//       u32 offset of the Api record, u32 0
//   16  records, then every string's UTF-8 bytes
//
//   str    8  (u32 offset, u32 byte length)
//   list   8  (u32 offset, u32 count) of fixed-size records or str slots
//   ref    4  u32 offset of a record, 0 for null
//   map    8  (u32 offset, u32 count), offset 0 for a null map; at the
//             offset, `count` 16-byte entries (key str, value ref, u32 0) in
//             the document's order, then a hash index of `cap` u32 slots
//             (cap the least power of two at or above 2 * count, 0 when the
//             map is empty), each 0 or an entry number plus one, placed by
//             FNV-1a of the key's bytes with linear probing
//
//   Api        56  openapi str @0, info.title str @8, info.version str @16,
//                  paths map @24, components.schemas map @32,
//                  components.parameters map @40, components.responses map @48
//   PathItem   32  get ref @0, put @4, post @8, delete @12, patch @16,
//                  parameters list @24
//   Operation  56  operationId str @0, summary @8, description @16, tags
//                  str list @24, deprecated u8 @32, requestBody ref @36,
//                  parameters list @40, responses map @48
//   Parameter  40  $ref str @0, name @8, in @16, description @24,
//                  required u8 @32, deprecated u8 @33, schema ref @36
//   Body       32  $ref str @0, description @8, required u8 @16, content map @24
//   Response   24  $ref str @0, description @8, content map @16
//   MediaType   8  schema ref @0
//   Schema     88  $ref str @0, type @8, format @16, description @24,
//                  title @32, nullable u8 @40, readOnly u8 @41,
//                  deprecated u8 @42, items ref @44, required str list @48,
//                  properties map @56, allOf list @64, oneOf @72, anyOf @80
//
// As in orders.ts, the spike decodes into the classes first and then writes
// them, so `decodeFlat` is an upper bound on what a decoder that wrote the
// records directly would cost.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonWriter } from "nish/json"
import { JsonDecoder, jsonDecode, jsonEncode } from "nish/json-typed"

class Schema {
  static readonly json = {
    coerce: true,
    rename: { ref: "$ref" },
    optional: [
      "ref",
      "type",
      "format",
      "description",
      "title",
      "nullable",
      "readOnly",
      "deprecated",
      "required",
      "properties",
      "items",
      "allOf",
      "oneOf",
      "anyOf",
    ],
  }
  ref: string = ""
  type: string = ""
  format: string = ""
  description: string = ""
  title: string = ""
  nullable: boolean = false
  readOnly: boolean = false
  deprecated: boolean = false
  required: string[] = []
  properties: Map<string, Schema> | null = null
  items: Schema | null = null
  allOf: Schema[] = []
  oneOf: Schema[] = []
  anyOf: Schema[] = []
}

class MediaType {
  static readonly json = { coerce: true, optional: ["schema"] }
  schema: Schema | null = null
}

class Parameter {
  static readonly json = {
    coerce: true,
    rename: { ref: "$ref", where: "in" },
    optional: ["ref", "name", "where", "description", "required", "deprecated", "schema"],
  }
  ref: string = ""
  name: string = ""
  where: string = ""
  description: string = ""
  required: boolean = false
  deprecated: boolean = false
  schema: Schema | null = null
}

class RequestBody {
  static readonly json = {
    coerce: true,
    rename: { ref: "$ref" },
    optional: ["ref", "description", "required", "content"],
  }
  ref: string = ""
  description: string = ""
  required: boolean = false
  content: Map<string, MediaType> | null = null
}

class Response {
  static readonly json = {
    coerce: true,
    rename: { ref: "$ref" },
    optional: ["ref", "description", "content"],
  }
  ref: string = ""
  description: string = ""
  content: Map<string, MediaType> | null = null
}

class Operation {
  static readonly json = {
    coerce: true,
    optional: [
      "operationId",
      "summary",
      "description",
      "tags",
      "deprecated",
      "parameters",
      "requestBody",
      "responses",
    ],
  }
  operationId: string = ""
  summary: string = ""
  description: string = ""
  tags: string[] = []
  deprecated: boolean = false
  parameters: Parameter[] = []
  requestBody: RequestBody | null = null
  responses: Map<string, Response> | null = null
}

class PathItem {
  static readonly json = {
    coerce: true,
    rename: { del: "delete" },
    optional: ["get", "put", "post", "del", "patch", "parameters"],
  }
  get: Operation | null = null
  put: Operation | null = null
  post: Operation | null = null
  del: Operation | null = null
  patch: Operation | null = null
  parameters: Parameter[] = []
}

class Info {
  static readonly json = { coerce: true }
  title: string = ""
  version: string = ""
}

class Components {
  static readonly json = { coerce: true, optional: ["schemas", "parameters", "responses"] }
  schemas: Map<string, Schema> | null = null
  parameters: Map<string, Parameter> | null = null
  responses: Map<string, Response> | null = null
}

class Api {
  static readonly json = { coerce: true, optional: ["components"] }
  openapi: string = ""
  info: Info = new Info()
  paths: Map<string, PathItem>
  components: Components = new Components()
  constructor() {
    this.paths = new Map<string, PathItem>()
  }
}

// The largest storage there is; Cloudflare's document is 16.5 MB minified.
export const INBOX = new Array<u8>(16777216)
/** How the last decode went: its code, `stopped`, the repair count, `reason`,
 * `errorAt`, then place, code, keyword and action of the first 16 repairs. */
export const LOG = new Array<i32>(72)

const HEADER_SIZE: i32 = 16
const API_SIZE: i32 = 56
const PATH_SIZE: i32 = 32
const OP_SIZE: i32 = 56
const PARAM_SIZE: i32 = 40
const BODY_SIZE: i32 = 32
const RESP_SIZE: i32 = 24
const MEDIA_SIZE: i32 = 8
const SCHEMA_SIZE: i32 = 88
const STR_SIZE: i32 = 8
const ENTRY_SIZE: i32 = 16

// Storage is a place, not a value, so the decoder reads a copy (one memcpy).
const take = (buf: u8[], n: i32): u8[] => {
  if (n >= 0 && n <= buf.length) {
    return buf.slice(0, n)
  }
  return []
}

const decodeDoc = (n: i32): Api | null => {
  if (n < 0 || n > toI32(INBOX.length)) {
    return null
  }
  const src = take(INBOX, n)
  const limits = new JsonLimits()
  limits.maxTotalBytes = 33554432
  limits.maxStringBytes = 33554432
  const d = new JsonDecoder(src, 0, n, limits)
  d.ignoreUnknown = true
  // Cloudflare's paths, schemas, properties and responses take some 100,000 keys.
  d.maxMapKeys = 1073741824
  const doc = new Api()
  const rc = jsonDecode(d, doc)
  LOG[0] = rc
  LOG[1] = d.stopped
  LOG[2] = d.repairCount
  LOG[3] = d.reason
  LOG[4] = d.errorAt
  for (let i: i32 = 0; i < 16 && i < d.repairCount; i++) {
    LOG[5 + i * 4] = d.repairAt(i)
    LOG[6 + i * 4] = d.repairCode(i)
    LOG[7 + i * 4] = d.repairKeyword(i)
    LOG[8 + i * 4] = d.repairAction(i)
  }
  if (rc !== 0) {
    return null
  }
  return doc
}

/** Decodes and answers the number of paths, or -1: the decode's cost alone. */
export const decodeOnly = (n: i32): i32 => {
  const doc = decodeDoc(n)
  if (doc === null) {
    return -1
  }
  return toI32(doc.paths.size)
}

/** The decoded document as JSON text again, or "" when it does not decode. */
export const decodeToJson = (n: i32): string => {
  const doc = decodeDoc(n)
  if (doc === null) {
    return ""
  }
  const out = new Array<u8>(n * 2 + 1048576)
  const w = new JsonWriter(out, 0)
  jsonEncode(w, doc)
  if (w.failed !== 0) {
    return ""
  }
  return String.fromBytes(out, 0, w.end)
}

// ---- sizing ---------------------------------------------------------------

class Sizes {
  rec: i32 = 0
  str: i32 = 0
}

const indexCap = (count: i32): i32 => {
  if (count <= 0) {
    return 0
  }
  let cap: i32 = 2
  while (cap < count * 2) {
    cap = cap * 2
  }
  return cap
}

const mapBlock = (count: i32): i32 => {
  const bytes = count * ENTRY_SIZE + indexCap(count) * 4
  return (bytes + 7) & -8
}

const sizeStrs = (z: Sizes, xs: string[]): void => {
  z.rec += toI32(xs.length) * STR_SIZE
  for (const s of xs) {
    z.str += toI32(s.length)
  }
}

// A record's own bytes are counted by whoever places it: a list counts its
// elements', a ref or a map value its target's.
const sizeSchema = (z: Sizes, s: Schema): void => {
  z.str += toI32(s.ref.length) + toI32(s.type.length) + toI32(s.format.length)
  z.str += toI32(s.description.length) + toI32(s.title.length)
  const it = s.items
  if (it !== null) {
    z.rec += SCHEMA_SIZE
    sizeSchema(z, it)
  }
  sizeStrs(z, s.required)
  const props = s.properties
  if (props !== null) {
    sizeSchemaMap(z, props)
  }
  sizeSchemaList(z, s.allOf)
  sizeSchemaList(z, s.oneOf)
  sizeSchemaList(z, s.anyOf)
}

const sizeSchemaList = (z: Sizes, xs: Schema[]): void => {
  z.rec += toI32(xs.length) * SCHEMA_SIZE
  for (const x of xs) {
    sizeSchema(z, x)
  }
}

const sizeSchemaMap = (z: Sizes, m: Map<string, Schema>): void => {
  z.rec += mapBlock(toI32(m.size))
  for (const k of m.keys()) {
    z.str += toI32(k.length)
  }
  for (const v of m.values()) {
    z.rec += SCHEMA_SIZE
    sizeSchema(z, v)
  }
}

const sizeSchemaRef = (z: Sizes, s: Schema | null): void => {
  if (s !== null) {
    z.rec += SCHEMA_SIZE
    sizeSchema(z, s)
  }
}

const sizeMediaMap = (z: Sizes, m: Map<string, MediaType> | null): void => {
  if (m === null) {
    return
  }
  z.rec += mapBlock(toI32(m.size))
  for (const k of m.keys()) {
    z.str += toI32(k.length)
  }
  for (const v of m.values()) {
    z.rec += MEDIA_SIZE
    sizeSchemaRef(z, v.schema)
  }
}

const sizeParam = (z: Sizes, p: Parameter): void => {
  z.str += toI32(p.ref.length) + toI32(p.name.length) + toI32(p.where.length) + toI32(p.description.length)
  sizeSchemaRef(z, p.schema)
}

const sizeParamList = (z: Sizes, xs: Parameter[]): void => {
  z.rec += toI32(xs.length) * PARAM_SIZE
  for (const x of xs) {
    sizeParam(z, x)
  }
}

const sizeResponse = (z: Sizes, r: Response): void => {
  z.str += toI32(r.ref.length) + toI32(r.description.length)
  sizeMediaMap(z, r.content)
}

const sizeResponseMap = (z: Sizes, m: Map<string, Response> | null): void => {
  if (m === null) {
    return
  }
  z.rec += mapBlock(toI32(m.size))
  for (const k of m.keys()) {
    z.str += toI32(k.length)
  }
  for (const v of m.values()) {
    z.rec += RESP_SIZE
    sizeResponse(z, v)
  }
}

const sizeParamMap = (z: Sizes, m: Map<string, Parameter> | null): void => {
  if (m === null) {
    return
  }
  z.rec += mapBlock(toI32(m.size))
  for (const k of m.keys()) {
    z.str += toI32(k.length)
  }
  for (const v of m.values()) {
    z.rec += PARAM_SIZE
    sizeParam(z, v)
  }
}

const sizeOp = (z: Sizes, op: Operation | null): void => {
  if (op === null) {
    return
  }
  z.rec += OP_SIZE
  z.str += toI32(op.operationId.length) + toI32(op.summary.length) + toI32(op.description.length)
  sizeStrs(z, op.tags)
  sizeParamList(z, op.parameters)
  const body = op.requestBody
  if (body !== null) {
    z.rec += BODY_SIZE
    z.str += toI32(body.ref.length) + toI32(body.description.length)
    sizeMediaMap(z, body.content)
  }
  sizeResponseMap(z, op.responses)
}

const sizeApi = (z: Sizes, api: Api): void => {
  z.rec += HEADER_SIZE + API_SIZE
  z.str += toI32(api.openapi.length) + toI32(api.info.title.length) + toI32(api.info.version.length)
  z.rec += mapBlock(toI32(api.paths.size))
  for (const k of api.paths.keys()) {
    z.str += toI32(k.length)
  }
  for (const p of api.paths.values()) {
    z.rec += PATH_SIZE
    sizeOp(z, p.get)
    sizeOp(z, p.put)
    sizeOp(z, p.post)
    sizeOp(z, p.del)
    sizeOp(z, p.patch)
    sizeParamList(z, p.parameters)
  }
  const c = api.components
  const schemas = c.schemas
  if (schemas !== null) {
    sizeSchemaMap(z, schemas)
  }
  sizeParamMap(z, c.parameters)
  sizeResponseMap(z, c.responses)
}

// ---- writing --------------------------------------------------------------

class Flat {
  buf: u8[]
  rec: i32
  str: i32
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

const getI32 = (b: u8[], at: i32): i32 => {
  if (at >= 0 && at + 4 <= toI32(b.length)) {
    return toI32(b[at]) | (toI32(b[at + 1]) << 8) | (toI32(b[at + 2]) << 16) | (toI32(b[at + 3]) << 24)
  }
  return 0
}

const alloc = (f: Flat, bytes: i32): i32 => {
  const at = f.rec
  f.rec = at + bytes
  return at
}

const putStr = (f: Flat, at: i32, s: string): void => {
  const n: i32 = toI32(s.length)
  const { str: start, buf: b } = f
  if (start >= 0 && n >= 0 && start + n <= toI32(b.length)) {
    for (let i: i32 = 0; i < n; i++) {
      b[start + i] = toU8(s.charCodeAt(i))
    }
  }
  f.str = start + n
  putI32(b, at, start)
  putI32(b, at + 4, n)
}

const putStrs = (f: Flat, at: i32, xs: string[]): void => {
  const n: i32 = toI32(xs.length)
  const base = alloc(f, n * STR_SIZE)
  putI32(f.buf, at, base)
  putI32(f.buf, at + 4, n)
  for (let j: i32 = 0; j < n; j++) {
    putStr(f, base + j * STR_SIZE, xs[j])
  }
}

// FNV-1a over the key's bytes: the views hash a looked-up key the same way.
const keyHash = (s: string): u32 => {
  let h: u32 = 2166136261
  const n: i32 = toI32(s.length)
  for (let i: i32 = 0; i < n; i++) {
    h = (h ^ toU32(s.charCodeAt(i))) * 16777619
  }
  return h
}

/**
 * Lays out a map's entry block at `at` with its keys and index; the caller
 * fills each entry's value ref at `base + j * 16 + 8`. Answers `base`.
 */
const putMapKeys = <V>(f: Flat, at: i32, m: Map<string, V>): i32 => {
  const count: i32 = toI32(m.size)
  const base = alloc(f, mapBlock(count))
  putI32(f.buf, at, base)
  putI32(f.buf, at + 4, count)
  const cap = indexCap(count)
  const index = base + count * ENTRY_SIZE
  let j: i32 = 0
  for (const k of m.keys()) {
    putStr(f, base + j * ENTRY_SIZE, k)
    let slot: i32 = toI32(keyHash(k) & toU32(cap - 1))
    while (getI32(f.buf, index + slot * 4) !== 0) {
      slot = (slot + 1) & (cap - 1)
    }
    putI32(f.buf, index + slot * 4, j + 1)
    j++
  }
  return base
}

const putSchema = (f: Flat, r: i32, s: Schema): void => {
  const b = f.buf
  putStr(f, r, s.ref)
  putStr(f, r + 8, s.type)
  putStr(f, r + 16, s.format)
  putStr(f, r + 24, s.description)
  putStr(f, r + 32, s.title)
  putU8(b, r + 40, s.nullable ? 1 : 0)
  putU8(b, r + 41, s.readOnly ? 1 : 0)
  putU8(b, r + 42, s.deprecated ? 1 : 0)
  putSchemaRef(f, r + 44, s.items)
  putStrs(f, r + 48, s.required)
  const props = s.properties
  if (props !== null) {
    putSchemaMap(f, r + 56, props)
  }
  putSchemaList(f, r + 64, s.allOf)
  putSchemaList(f, r + 72, s.oneOf)
  putSchemaList(f, r + 80, s.anyOf)
}

const putSchemaRef = (f: Flat, at: i32, s: Schema | null): void => {
  if (s !== null) {
    const r = alloc(f, SCHEMA_SIZE)
    putI32(f.buf, at, r)
    putSchema(f, r, s)
  }
}

const putSchemaList = (f: Flat, at: i32, xs: Schema[]): void => {
  const n: i32 = toI32(xs.length)
  const base = alloc(f, n * SCHEMA_SIZE)
  putI32(f.buf, at, base)
  putI32(f.buf, at + 4, n)
  let j: i32 = 0
  for (const x of xs) {
    putSchema(f, base + j * SCHEMA_SIZE, x)
    j++
  }
}

const putSchemaMap = (f: Flat, at: i32, m: Map<string, Schema>): void => {
  const base = putMapKeys(f, at, m)
  let j: i32 = 0
  for (const v of m.values()) {
    const r = alloc(f, SCHEMA_SIZE)
    putI32(f.buf, base + j * ENTRY_SIZE + 8, r)
    putSchema(f, r, v)
    j++
  }
}

const putMediaMap = (f: Flat, at: i32, m: Map<string, MediaType> | null): void => {
  if (m === null) {
    return
  }
  const base = putMapKeys(f, at, m)
  let j: i32 = 0
  for (const v of m.values()) {
    const r = alloc(f, MEDIA_SIZE)
    putI32(f.buf, base + j * ENTRY_SIZE + 8, r)
    putSchemaRef(f, r, v.schema)
    j++
  }
}

const putParam = (f: Flat, r: i32, p: Parameter): void => {
  putStr(f, r, p.ref)
  putStr(f, r + 8, p.name)
  putStr(f, r + 16, p.where)
  putStr(f, r + 24, p.description)
  putU8(f.buf, r + 32, p.required ? 1 : 0)
  putU8(f.buf, r + 33, p.deprecated ? 1 : 0)
  putSchemaRef(f, r + 36, p.schema)
}

const putParamList = (f: Flat, at: i32, xs: Parameter[]): void => {
  const n: i32 = toI32(xs.length)
  const base = alloc(f, n * PARAM_SIZE)
  putI32(f.buf, at, base)
  putI32(f.buf, at + 4, n)
  let j: i32 = 0
  for (const x of xs) {
    putParam(f, base + j * PARAM_SIZE, x)
    j++
  }
}

const putParamMap = (f: Flat, at: i32, m: Map<string, Parameter> | null): void => {
  if (m === null) {
    return
  }
  const base = putMapKeys(f, at, m)
  let j: i32 = 0
  for (const v of m.values()) {
    const r = alloc(f, PARAM_SIZE)
    putI32(f.buf, base + j * ENTRY_SIZE + 8, r)
    putParam(f, r, v)
    j++
  }
}

const putResponse = (f: Flat, r: i32, x: Response): void => {
  putStr(f, r, x.ref)
  putStr(f, r + 8, x.description)
  putMediaMap(f, r + 16, x.content)
}

const putResponseMap = (f: Flat, at: i32, m: Map<string, Response> | null): void => {
  if (m === null) {
    return
  }
  const base = putMapKeys(f, at, m)
  let j: i32 = 0
  for (const v of m.values()) {
    const r = alloc(f, RESP_SIZE)
    putI32(f.buf, base + j * ENTRY_SIZE + 8, r)
    putResponse(f, r, v)
    j++
  }
}

const putOp = (f: Flat, at: i32, op: Operation | null): void => {
  if (op === null) {
    return
  }
  const r = alloc(f, OP_SIZE)
  putI32(f.buf, at, r)
  putStr(f, r, op.operationId)
  putStr(f, r + 8, op.summary)
  putStr(f, r + 16, op.description)
  putStrs(f, r + 24, op.tags)
  putU8(f.buf, r + 32, op.deprecated ? 1 : 0)
  const body = op.requestBody
  if (body !== null) {
    const br = alloc(f, BODY_SIZE)
    putI32(f.buf, r + 36, br)
    putStr(f, br, body.ref)
    putStr(f, br + 8, body.description)
    putU8(f.buf, br + 16, body.required ? 1 : 0)
    putMediaMap(f, br + 24, body.content)
  }
  putParamList(f, r + 40, op.parameters)
  putResponseMap(f, r + 48, op.responses)
}

const putApi = (f: Flat, r: i32, api: Api): void => {
  putStr(f, r, api.openapi)
  putStr(f, r + 8, api.info.title)
  putStr(f, r + 16, api.info.version)
  const base = putMapKeys(f, r + 24, api.paths)
  let j: i32 = 0
  for (const p of api.paths.values()) {
    const pr = alloc(f, PATH_SIZE)
    putI32(f.buf, base + j * ENTRY_SIZE + 8, pr)
    putOp(f, pr, p.get)
    putOp(f, pr + 4, p.put)
    putOp(f, pr + 8, p.post)
    putOp(f, pr + 12, p.del)
    putOp(f, pr + 16, p.patch)
    putParamList(f, pr + 24, p.parameters)
    j++
  }
  const c = api.components
  const schemas = c.schemas
  if (schemas !== null) {
    putSchemaMap(f, r + 32, schemas)
  }
  putParamMap(f, r + 40, c.parameters)
  putResponseMap(f, r + 48, c.responses)
}

const writeFlat = (api: Api): u8[] => {
  // Size first, so the buffer is allocated once at its exact length.
  const z = new Sizes()
  sizeApi(z, api)
  const f = new Flat(new Array<u8>(z.rec + z.str), HEADER_SIZE, z.rec)
  putI32(f.buf, 0, 0x4e465632)
  putI32(f.buf, 4, z.rec)
  const root = alloc(f, API_SIZE)
  putI32(f.buf, 8, root)
  putApi(f, root, api)
  // The sizing and the writing walk the same fields; a miss is a bug here.
  if (f.rec !== z.rec || f.str !== z.rec + z.str) {
    return []
  }
  return f.buf
}

/** The decoded document as one flat buffer, or an empty one when it does not decode. */
export const decodeFlat = (n: i32): u8[] => {
  const doc = decodeDoc(n)
  if (doc === null) {
    return []
  }
  return writeFlat(doc)
}
