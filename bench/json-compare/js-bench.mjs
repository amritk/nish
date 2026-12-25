// The JavaScript side of bench/json-compare, run by Bun and by Node: what a
// TypeScript service writes today, `JSON.parse` and hand-written checks.
//
//   bun|node js-bench.mjs <workload> <file> <iterations> <at>
//
//   typed              `JSON.parse` alone, nothing checked
//   typed-checked      `JSON.parse`, then a hand-written check of the type of
//                      every field main.ts's classes declare
//   typed-constrained  the same check with main.ts's constraints in it
//   coerce             `JSON.parse`, then a hand-written conversion of every
//                      field, with its default where the member is missing
//   serialize          `JSON.stringify`, its text written as UTF-8 into one
//                      reused buffer
//
// Every program of the bench reads bytes and writes bytes, so turning the
// input's bytes into a string, and the output's string into bytes, is inside
// the clock. So is the checksum fold of the decoded fields, as in the others.
// The workloads, the digit rewritten before each iteration and the folds are
// run.mjs's header's.
import fs from "node:fs"

const fail = (msg) => {
  throw new Error(msg)
}

// ---- The checksum --------------------------------------------------------------
//
// `h = h * 31 + v` wrapping in 64 bits. A BigInt a step would cost more than
// the parse, so the sum is two unsigned 32-bit halves: every product below is
// under 2^53, where a double is exact.

const TWO_32 = 4294967296
let hi = 0
let lo = 0

const start = () => {
  hi = 0
  lo = 0
}

/** Folds in the integer `v`, a double no larger than 2^53 in magnitude. */
const fold = (v) => {
  const sum = lo * 31 + (v >>> 0)
  lo = sum >>> 0
  hi = (Math.imul(hi, 31) + Math.floor(sum / TWO_32) + Math.floor(v / TWO_32)) >>> 0
}

/** Folds in the sum another fold left, given as its halves. */
const foldHalves = (vhi, vlo) => {
  const sum = lo * 31 + vlo
  lo = sum >>> 0
  hi = (Math.imul(hi, 31) + Math.floor(sum / TWO_32) + vhi) >>> 0
}

/** Folds in `bytes[0 .. n)`, one at a time. */
const foldBytes = (bytes, n) => {
  for (let i = 0; i < n; i++) {
    const sum = lo * 31 + bytes[i]
    lo = sum >>> 0
    hi = (Math.imul(hi, 31) + Math.floor(sum / TWO_32)) >>> 0
  }
}

const encoder = new TextEncoder()

/**
 * A string field: 0 for null, else its length in UTF-8 bytes plus one, then
 * every byte. An ASCII string, which is its own bytes, is folded four
 * characters at a step (31^4 is 923,521); one that turns out not to be is
 * folded again from its encoding.
 */
const foldString = (s) => {
  if (s === null) {
    fold(0)
    return
  }
  const beforeHi = hi
  const beforeLo = lo
  const n = s.length
  fold(n + 1)
  let seen = 0
  let i = 0
  for (; i + 4 <= n; i += 4) {
    const a = s.charCodeAt(i)
    const b = s.charCodeAt(i + 1)
    const c = s.charCodeAt(i + 2)
    const d = s.charCodeAt(i + 3)
    seen |= a | b | c | d
    const sum = lo * 923521 + (a * 29791 + b * 961 + c * 31 + d)
    lo = sum >>> 0
    hi = (Math.imul(hi, 923521) + Math.floor(sum / TWO_32)) >>> 0
  }
  for (; i < n; i++) {
    const a = s.charCodeAt(i)
    seen |= a
    fold(a)
  }
  if (seen > 127) {
    hi = beforeHi
    lo = beforeLo
    const bytes = encoder.encode(s)
    fold(bytes.length + 1)
    foldBytes(bytes, bytes.length)
  }
}

/** The sum as the unsigned decimal the other programs print. */
const sumText = () => String((BigInt(hi) << 32n) | BigInt(lo))

/** Every field of every performance, in main.ts's declaration order. */
const foldCatalog = (c) => {
  for (const p of c.performances) {
    fold(p.eventId)
    fold(p.id)
    foldString(p.logo)
    foldString(p.name)
    fold(p.prices.length)
    for (const price of p.prices) {
      fold(price.amount)
      fold(price.audienceSubCategoryId)
      fold(price.seatCategoryId)
    }
    fold(p.seatCategories.length)
    for (const sc of p.seatCategories) {
      fold(sc.areas.length)
      for (const area of sc.areas) {
        fold(area.areaId)
        fold(area.blockIds.length)
        for (const b of area.blockIds) {
          fold(b)
        }
      }
      fold(sc.seatCategoryId)
    }
    foldString(p.seatMapImage)
    fold(p.start)
    foldString(p.venueCode)
  }
}

/** Every field of the page and of every user, in main.ts's declaration order. */
const foldPage = (c) => {
  foldString(c.status)
  fold(c.page)
  fold(c.perPage)
  fold(c.total)
  foldString(c.next)
  fold(c.users.length)
  for (const u of c.users) {
    fold(u.id)
    foldString(u.login)
    foldString(u.name)
    foldString(u.email)
    fold(Math.trunc(u.score * 100))
    foldString(u.createdAt)
    foldString(u.avatarUrl)
    foldString(u.address.street)
    foldString(u.address.city)
    foldString(u.address.postalCode)
    foldString(u.address.country)
    fold(u.roles.length)
    for (const role of u.roles) {
      foldString(role)
    }
    fold(u.followers)
    fold(u.admin ? 1 : 0)
    fold(u.verified ? 1 : 0)
  }
}

// ---- The type check -------------------------------------------------------------

const isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v)
const isText = (v) => typeof v === "string"
const isTextOrNull = (v) => v === null || typeof v === "string"

const isPrice = (v) =>
  isObject(v) &&
  Number.isSafeInteger(v.amount) &&
  Number.isSafeInteger(v.audienceSubCategoryId) &&
  Number.isSafeInteger(v.seatCategoryId)

const isArea = (v) =>
  isObject(v) &&
  Number.isSafeInteger(v.areaId) &&
  Array.isArray(v.blockIds) &&
  v.blockIds.every(Number.isSafeInteger)

const isSeatCategory = (v) =>
  isObject(v) && Array.isArray(v.areas) && v.areas.every(isArea) && Number.isSafeInteger(v.seatCategoryId)

const isPerformance = (v) =>
  isObject(v) &&
  Number.isSafeInteger(v.eventId) &&
  Number.isSafeInteger(v.id) &&
  isTextOrNull(v.logo) &&
  isTextOrNull(v.name) &&
  Array.isArray(v.prices) &&
  v.prices.every(isPrice) &&
  Array.isArray(v.seatCategories) &&
  v.seatCategories.every(isSeatCategory) &&
  isTextOrNull(v.seatMapImage) &&
  Number.isSafeInteger(v.start) &&
  isText(v.venueCode)

const isCatalog = (v) => isObject(v) && Array.isArray(v.performances) && v.performances.every(isPerformance)

// ---- The type check with the constraints in it ----------------------------------

const isCount = (v) => Number.isSafeInteger(v) && v >= 0

/** A string of at most `max` code points, counted only when its UTF-16 length is past `max`. */
const isShort = (v, max) => typeof v === "string" && (v.length <= max || [...v].length <= max)
const isShortOrNull = (v, max) => v === null || isShort(v, max)
const isList = (v, max) => Array.isArray(v) && v.length <= max

const isLimitedPrice = (v) =>
  isObject(v) && isCount(v.amount) && isCount(v.audienceSubCategoryId) && isCount(v.seatCategoryId)

const isLimitedArea = (v) =>
  isObject(v) && isCount(v.areaId) && isList(v.blockIds, 1024) && v.blockIds.every(Number.isSafeInteger)

const isLimitedSeatCategory = (v) =>
  isObject(v) && isList(v.areas, 64) && v.areas.every(isLimitedArea) && isCount(v.seatCategoryId)

const isLimitedPerformance = (v) =>
  isObject(v) &&
  isCount(v.eventId) &&
  isCount(v.id) &&
  isShortOrNull(v.logo, 256) &&
  isShortOrNull(v.name, 256) &&
  isList(v.prices, 64) &&
  v.prices.every(isLimitedPrice) &&
  isList(v.seatCategories, 64) &&
  v.seatCategories.every(isLimitedSeatCategory) &&
  isShortOrNull(v.seatMapImage, 256) &&
  isCount(v.start) &&
  isShort(v.venueCode, 64) &&
  v.venueCode.length > 0

const isLimitedCatalog = (v) =>
  isObject(v) && Array.isArray(v.performances) && v.performances.every(isLimitedPerformance)

// ---- The conversion ---------------------------------------------------------------

/** How many values the page being read had converted or defaulted. */
let repairs = 0

const NUMBER = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/

const toNumber = (v, otherwise) => {
  if (typeof v === "number") {
    return v
  }
  repairs += 1
  return typeof v === "string" && NUMBER.test(v) ? Number(v) : otherwise
}

const toInteger = (v, otherwise) => {
  if (Number.isSafeInteger(v)) {
    return v
  }
  repairs += 1
  const n = typeof v === "string" && NUMBER.test(v) ? Number(v) : Number.NaN
  return Number.isSafeInteger(n) ? n : otherwise
}

const toFlag = (v, otherwise) => {
  if (typeof v === "boolean") {
    return v
  }
  repairs += 1
  if (v === "true" || v === 1 || v === "1") {
    return true
  }
  return v === "false" || v === 0 || v === "0" ? false : otherwise
}

const toText = (v, otherwise) => {
  if (typeof v === "string") {
    return v
  }
  repairs += 1
  return typeof v === "number" || typeof v === "boolean" ? String(v) : otherwise
}

const toList = (v) => {
  if (Array.isArray(v)) {
    return v
  }
  repairs += 1
  return []
}

const toObject = (v) => {
  if (isObject(v)) {
    return v
  }
  repairs += 1
  return {}
}

const toAddress = (value) => {
  const v = toObject(value)
  return {
    street: toText(v.street, ""),
    city: toText(v.city, ""),
    postalCode: toText(v.postalCode, ""),
    country: toText(v.country, ""),
  }
}

const toUser = (value) => {
  const v = toObject(value)
  return {
    id: toInteger(v.id, 0),
    login: toText(v.login, ""),
    name: toText(v.name, ""),
    email: toText(v.email, ""),
    score: toNumber(v.score, 0),
    createdAt: toText(v.createdAt, ""),
    avatarUrl: v.avatarUrl === null ? null : toText(v.avatarUrl, null),
    address: toAddress(v.address),
    roles: toList(v.roles).map((role) => toText(role, "")),
    followers: toInteger(v.followers, 0),
    admin: toFlag(v.admin, false),
    verified: toFlag(v.verified, false),
  }
}

const toPage = (value) => {
  const v = toObject(value)
  return {
    status: toText(v.status, ""),
    page: toInteger(v.page, 0),
    perPage: toInteger(v.perPage, 0),
    total: toInteger(v.total, 0),
    next: toText(v.next, ""),
    users: toList(v.users).map(toUser),
  }
}

// ---- The workloads ----------------------------------------------------------------

/**
 * The run's sum, then `read` once an iteration over the changed input, timed.
 * `after`, when given, folds into the run's sum once `read`'s fold is in it.
 */
const decodeLoop = (doc, iterations, at, read, after = null) => {
  let runHi = 0
  let runLo = 0
  let last = null
  const t0 = process.hrtime.bigint()
  for (let r = 0; r < iterations; r++) {
    doc[at] = 48 + (r % 10)
    start()
    last = read(JSON.parse(doc.toString("utf8")))
    const docHi = hi
    const docLo = lo
    hi = runHi
    lo = runLo
    foldHalves(docHi, docLo)
    if (after !== null) {
      after()
    }
    runHi = hi
    runLo = lo
  }
  return { last, elapsed: process.hrtime.bigint() - t0 }
}

/** `typed`, `typed-checked` and `typed-constrained`: `holds` is the check, null for none. */
const runTyped = (doc, iterations, at, holds) => {
  const { last, elapsed } = decodeLoop(doc, iterations, at, (c) => {
    if (holds !== null && !holds(c)) {
      fail("the document is not a catalog")
    }
    foldCatalog(c)
    return c
  })
  console.log(`typed ${sumText()} ${last.performances.length}`)
  return elapsed
}

const runCoerce = (doc, iterations, at) => {
  const read = (value) => {
    repairs = 0
    const page = toPage(value)
    foldPage(page)
    return page
  }
  const { last, elapsed } = decodeLoop(doc, iterations, at, read, () => fold(repairs))
  console.log(`coerce ${sumText()} ${last.users.length} ${repairs}`)
  return elapsed
}

const runSerialize = (doc, iterations) => {
  // Built from the declared fields alone, as the other programs' values are.
  const catalog = {
    performances: JSON.parse(doc.toString("utf8")).performances.map((p) => ({
      eventId: p.eventId,
      id: p.id,
      logo: p.logo,
      name: p.name,
      prices: p.prices.map((x) => ({
        amount: x.amount,
        audienceSubCategoryId: x.audienceSubCategoryId,
        seatCategoryId: x.seatCategoryId,
      })),
      seatCategories: p.seatCategories.map((x) => ({
        areas: x.areas.map((a) => ({ areaId: a.areaId, blockIds: a.blockIds })),
        seatCategoryId: x.seatCategoryId,
      })),
      seatMapImage: p.seatMapImage,
      start: p.start,
      venueCode: p.venueCode,
    })),
  }
  const count = catalog.performances.length
  const out = Buffer.alloc(doc.length * 2 + 64)
  let runHi = 0
  let runLo = 0
  let written = 0
  let elapsed = 0n
  for (let r = 0; r < iterations; r++) {
    catalog.performances[r % count].start += 1
    const t0 = process.hrtime.bigint()
    written = out.write(JSON.stringify(catalog), 0, "utf8")
    elapsed += process.hrtime.bigint() - t0
    start()
    foldBytes(out, written)
    const docHi = hi
    const docLo = lo
    hi = runHi
    lo = runLo
    foldHalves(docHi, docLo)
    runHi = hi
    runLo = lo
  }
  console.log(`serialize ${sumText()} ${written}`)
  return elapsed
}

const [workload, file, iterationsText, atText] = process.argv.slice(2)
const RUNS = {
  typed: (doc, n, at) => runTyped(doc, n, at, null),
  "typed-checked": (doc, n, at) => runTyped(doc, n, at, isCatalog),
  "typed-constrained": (doc, n, at) => runTyped(doc, n, at, isLimitedCatalog),
  coerce: runCoerce,
  serialize: runSerialize,
}
if (atText === undefined || !Object.hasOwn(RUNS, workload)) {
  console.error(`usage: js-bench.mjs <${Object.keys(RUNS).join("|")}> <file> <iterations> <at>`)
  process.exit(2)
}
console.log(`ns ${RUNS[workload](fs.readFileSync(file), Number(iterationsText), Number(atText))}`)
