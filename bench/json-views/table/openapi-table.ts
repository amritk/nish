// The OpenAPI description of ../openapi.ts, decoded with the same coerce rules
// into a table of i32 words instead of into objects. It is what the compiler
// would generate: one function per class, over JsonDecoder's own readers.
// build.mjs points the import of nish/json-typed at a copy of it that has the
// readers in json-typed-spans.txt, so this file does not compile without that.
import { JsonLimits, JsonTokenizer } from "nish/json-tokenizer"
import { JsonDecoder } from "nish/json-typed"
import { wrappingMul } from "nish:unsafe"

export const TAPE = new Array<i32>(6291456)
const STACK = new Array<i32>(1048576)

/** The table's words and a scratch stack for open lists and maps. */
class Tape {
  n: i32 = 0
  sp: i32 = 0
  full: boolean = false
  src: u8[]
  constructor(src: u8[]) {
    this.src = src
  }
  alloc(words: i32): i32 {
    const at: i32 = this.n
    if (at < 0 || at > toI32(TAPE.length) - words) {
      this.full = true
      return 0
    }
    for (let i: i32 = at; i < at + words; i++) {
      this.set(i, 0)
    }
    this.n = at + words
    return at
  }
  set(at: i32, v: i32): void {
    if (at >= 0 && at < toI32(TAPE.length)) {
      TAPE[at] = v
    }
  }
  get(at: i32): i32 {
    return at >= 0 && at < toI32(TAPE.length) ? TAPE[at] : 0
  }
  push(v: i32): void {
    const at: i32 = this.sp
    if (at >= 0 && at < toI32(STACK.length)) {
      STACK[at] = v
      this.sp = at + 1
    } else {
      this.full = true
    }
  }
  peek(at: i32): i32 {
    return at >= 0 && at < toI32(STACK.length) ? STACK[at] : 0
  }
  closeList(base: i32): i32 {
    const count: i32 = this.sp - base
    this.sp = base
    if (count === 0) {
      return 0
    }
    const r: i32 = this.alloc(count + 1)
    this.set(r, count)
    for (let i: i32 = 0; i < count; i++) {
      this.set(r + 1 + i, this.peek(base + i))
    }
    return r
  }
  same(a: i32, b: i32, len: i32): boolean {
    if (a < 0 || b < 0 || a > toI32(this.src.length) - len || b > toI32(this.src.length) - len) {
      return false
    }
    for (let i: i32 = 0; i < len; i++) {
      if (this.src[a + i] !== this.src[b + i]) {
        return false
      }
    }
    return true
  }
  /** An escaped key's text, for the rare key that has one. */
  text(at: i32, w: i32): u8[] {
    const len: i32 = w & 0x1fffffff
    if (at < 1) {
      return []
    }
    const tok = new JsonTokenizer(this.src, at - 1, len + 2, new JsonLimits())
    tok.next()
    const out = new Array<u8>(tok.stringLength())
    tok.stringInto(out, 0)
    return out
  }
  same2(a: u8[], b: u8[]): boolean {
    if (a.length !== b.length) {
      return false
    }
    for (let i: i32 = 0; i < toI32(a.length) && i < toI32(b.length); i++) {
      if (a[i] !== b[i]) {
        return false
      }
    }
    return true
  }
  equal(a: i32, wa: i32, b: i32, wb: i32): boolean {
    if (((wa | wb) & 0x20000000) !== 0) {
      return this.same2(this.text(a, wa), this.text(b, wb))
    }
    return wa === wb && this.same(a, b, wa & 0x1fffffff)
  }
  hash(at: i32, w: i32): i32 {
    let h: i32 = -2128831035
    if ((w & 0x20000000) !== 0) {
      const s: u8[] = this.text(at, w)
      for (const c of s) {
        h = wrappingMul(h ^ toI32(c), 16777619)
      }
      return h
    }
    const len: i32 = w & 0x1fffffff
    if (at < 0 || at > toI32(this.src.length) - len) {
      return h
    }
    for (let i: i32 = 0; i < len; i++) {
      h = wrappingMul(h ^ toI32(this.src[at + i]), 16777619)
    }
    return h
  }
  /** [count, cap, (off, len, value) x count, index x cap]; -1, or where the first key given twice is. */
  dup: i32 = -1
  closeMap(base: i32): i32 {
    const count: i32 = (this.sp - base) / 3
    this.sp = base
    this.dup = -1
    if (count === 0) {
      return 1
    }
    let cap: i32 = 0
    if (count > 8) {
      cap = 16
      while (cap < count * 2 && cap < 1073741824) {
        cap = cap * 2
      }
    }
    const r: i32 = this.alloc(2 + count * 3 + cap)
    if (this.full) {
      return 0
    }
    this.set(r, count)
    this.set(r + 1, cap)
    const e: i32 = r + 2
    const ix: i32 = e + count * 3
    for (let i: i32 = 0; i < count && this.dup < 0; i++) {
      const a: i32 = this.peek(base + i * 3)
      const n: i32 = this.peek(base + i * 3 + 1)
      this.set(e + i * 3, a)
      this.set(e + i * 3 + 1, n)
      this.set(e + i * 3 + 2, this.peek(base + i * 3 + 2))
      if (cap === 0) {
        for (let j: i32 = 0; j < i; j++) {
          if (this.equal(this.get(e + j * 3), this.get(e + j * 3 + 1), a, n)) {
            this.dup = a - 1
          }
        }
      } else {
        let s: i32 = this.hash(a, n) & (cap - 1)
        while (true) {
          const x: i32 = this.get(ix + s)
          if (x === 0) {
            this.set(ix + s, i + 1)
            break
          }
          if (this.equal(this.get(e + x * 3 - 3), this.get(e + x * 3 - 2), a, n)) {
            this.dup = a - 1
            break
          }
          s = (s + 1) & (cap - 1)
        }
      }
    }
    return r
  }
}

const strs = (t: Tape, d: JsonDecoder): i32 => {
  const base: i32 = t.sp
  if (!d.beginArray()) {
    return 0
  }
  while (d.nextElement()) {
    if (d.stringSpan()) {
      t.push(d.spanAt)
      t.push(d.spanWord)
    }
  }
  return t.closeList(base)
}

const dSchema = (t: Tape, d: JsonDecoder): i32 => {
  const r: i32 = t.alloc(17)
  const m0: i32 = d.coerceMark()
  if (!d.beginObject()) {
    d.coerceRecover(m0)
    return r
  }
  let seen: i32 = 0
  let flags: i32 = 0
  while (d.nextField()) {
    let f: i32 = -1
    switch (d.keyLength()) {
      case 4:
        if (d.keyIs("$ref")) {
          f = 0
        } else if (d.keyIs("type")) {
          f = 1
        }
        break
      case 5:
        if (d.keyIs("title")) {
          f = 4
        } else if (d.keyIs("items")) {
          f = 8
        } else if (d.keyIs("allOf")) {
          f = 11
        } else if (d.keyIs("oneOf")) {
          f = 12
        } else if (d.keyIs("anyOf")) {
          f = 13
        }
        break
      case 6:
        if (d.keyIs("format")) {
          f = 2
        }
        break
      case 8:
        if (d.keyIs("nullable")) {
          f = 5
        } else if (d.keyIs("readOnly")) {
          f = 6
        } else if (d.keyIs("required")) {
          f = 9
        }
        break
      case 10:
        if (d.keyIs("deprecated")) {
          f = 7
        } else if (d.keyIs("properties")) {
          f = 10
        }
        break
      case 11:
        if (d.keyIs("description")) {
          f = 3
        }
        break
      default:
        break
    }
    if (f < 0) {
      d.unknownFieldAs(true)
      continue
    }
    if (((seen >> f) & 1) !== 0) {
      d.coerceDuplicate()
      continue
    }
    seen |= 1 << f
    const mark: i32 = d.coerceMark()
    switch (f) {
      case 0:
        if (d.stringSpan()) {
          t.set(r + 0, d.spanAt)
          t.set(r + 1, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 0, 0)
          t.set(r + 1, 0)
        }
        break
      case 1:
        if (d.stringSpan()) {
          t.set(r + 2, d.spanAt)
          t.set(r + 3, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 2, 0)
          t.set(r + 3, 0)
        }
        break
      case 2:
        if (d.stringSpan()) {
          t.set(r + 4, d.spanAt)
          t.set(r + 5, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 4, 0)
          t.set(r + 5, 0)
        }
        break
      case 3:
        if (d.stringSpan()) {
          t.set(r + 6, d.spanAt)
          t.set(r + 7, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 6, 0)
          t.set(r + 7, 0)
        }
        break
      case 4:
        if (d.stringSpan()) {
          t.set(r + 8, d.spanAt)
          t.set(r + 9, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 8, 0)
          t.set(r + 9, 0)
        }
        break
      case 5:
        if (d.boolean()) {
          flags |= 1
        }
        if (!d.coerceRecover(mark)) {
          flags &= -2
        }
        break
      case 6:
        if (d.boolean()) {
          flags |= 2
        }
        if (!d.coerceRecover(mark)) {
          flags &= -3
        }
        break
      case 7:
        if (d.boolean()) {
          flags |= 4
        }
        if (!d.coerceRecover(mark)) {
          flags &= -5
        }
        break
      case 8:
        if (!d.takeNull()) {
          t.set(r + 11, dSchema(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 11, 0)
        }
        break
      case 9:
        t.set(r + 12, strs(t, d))
        if (!d.coerceRecover(mark)) {
          t.set(r + 12, 0)
        }
        break
      case 10:
        if (!d.takeNull()) {
          t.set(r + 13, mSchema(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 13, 0)
        }
        break
      case 11:
        t.set(r + 14, lSchema(t, d))
        if (!d.coerceRecover(mark)) {
          t.set(r + 14, 0)
        }
        break
      case 12:
        t.set(r + 15, lSchema(t, d))
        if (!d.coerceRecover(mark)) {
          t.set(r + 15, 0)
        }
        break
      case 13:
        t.set(r + 16, lSchema(t, d))
        if (!d.coerceRecover(mark)) {
          t.set(r + 16, 0)
        }
        break
      default:
        break
    }
  }
  t.set(r + 10, flags)
  return r
}
const lSchema = (t: Tape, d: JsonDecoder): i32 => {
  const base: i32 = t.sp
  if (!d.beginArray()) {
    return 0
  }
  while (d.nextElement()) {
    t.push(dSchema(t, d))
  }
  return t.closeList(base)
}
const mSchema = (t: Tape, d: JsonDecoder): i32 => {
  const base: i32 = t.sp
  if (!d.beginObject()) {
    return 0
  }
  while (d.nextField()) {
    if (!d.mapRoom()) {
      continue
    }
    if (d.keyPlace() === d.stopAt) {
      d.duplicateField()
      continue
    }
    d.span()
    const { spanAt: a, spanWord: w } = d
    const v: i32 = dSchema(t, d)
    t.push(a)
    t.push(w)
    t.push(v)
  }
  const r: i32 = t.closeMap(base)
  if (t.dup >= 0) {
    d.duplicateAt(t.dup)
  }
  return r
}
const dMedia = (t: Tape, d: JsonDecoder): i32 => {
  const r: i32 = t.alloc(1)
  const m0: i32 = d.coerceMark()
  if (!d.beginObject()) {
    d.coerceRecover(m0)
    return r
  }
  let seen: i32 = 0
  while (d.nextField()) {
    let f: i32 = -1
    switch (d.keyLength()) {
      case 6:
        if (d.keyIs("schema")) {
          f = 0
        }
        break
      default:
        break
    }
    if (f < 0) {
      d.unknownFieldAs(true)
      continue
    }
    if (((seen >> f) & 1) !== 0) {
      d.coerceDuplicate()
      continue
    }
    seen |= 1 << f
    const mark: i32 = d.coerceMark()
    switch (f) {
      case 0:
        if (!d.takeNull()) {
          t.set(r + 0, dSchema(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 0, 0)
        }
        break
      default:
        break
    }
  }
  return r
}
const mMedia = (t: Tape, d: JsonDecoder): i32 => {
  const base: i32 = t.sp
  if (!d.beginObject()) {
    return 0
  }
  while (d.nextField()) {
    if (!d.mapRoom()) {
      continue
    }
    if (d.keyPlace() === d.stopAt) {
      d.duplicateField()
      continue
    }
    d.span()
    const { spanAt: a, spanWord: w } = d
    const v: i32 = dMedia(t, d)
    t.push(a)
    t.push(w)
    t.push(v)
  }
  const r: i32 = t.closeMap(base)
  if (t.dup >= 0) {
    d.duplicateAt(t.dup)
  }
  return r
}
const dParameter = (t: Tape, d: JsonDecoder): i32 => {
  const r: i32 = t.alloc(10)
  const m0: i32 = d.coerceMark()
  if (!d.beginObject()) {
    d.coerceRecover(m0)
    return r
  }
  let seen: i32 = 0
  let flags: i32 = 0
  while (d.nextField()) {
    let f: i32 = -1
    switch (d.keyLength()) {
      case 2:
        if (d.keyIs("in")) {
          f = 2
        }
        break
      case 4:
        if (d.keyIs("$ref")) {
          f = 0
        } else if (d.keyIs("name")) {
          f = 1
        }
        break
      case 6:
        if (d.keyIs("schema")) {
          f = 6
        }
        break
      case 8:
        if (d.keyIs("required")) {
          f = 4
        }
        break
      case 10:
        if (d.keyIs("deprecated")) {
          f = 5
        }
        break
      case 11:
        if (d.keyIs("description")) {
          f = 3
        }
        break
      default:
        break
    }
    if (f < 0) {
      d.unknownFieldAs(true)
      continue
    }
    if (((seen >> f) & 1) !== 0) {
      d.coerceDuplicate()
      continue
    }
    seen |= 1 << f
    const mark: i32 = d.coerceMark()
    switch (f) {
      case 0:
        if (d.stringSpan()) {
          t.set(r + 0, d.spanAt)
          t.set(r + 1, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 0, 0)
          t.set(r + 1, 0)
        }
        break
      case 1:
        if (d.stringSpan()) {
          t.set(r + 2, d.spanAt)
          t.set(r + 3, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 2, 0)
          t.set(r + 3, 0)
        }
        break
      case 2:
        if (d.stringSpan()) {
          t.set(r + 4, d.spanAt)
          t.set(r + 5, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 4, 0)
          t.set(r + 5, 0)
        }
        break
      case 3:
        if (d.stringSpan()) {
          t.set(r + 6, d.spanAt)
          t.set(r + 7, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 6, 0)
          t.set(r + 7, 0)
        }
        break
      case 4:
        if (d.boolean()) {
          flags |= 1
        }
        if (!d.coerceRecover(mark)) {
          flags &= -2
        }
        break
      case 5:
        if (d.boolean()) {
          flags |= 2
        }
        if (!d.coerceRecover(mark)) {
          flags &= -3
        }
        break
      case 6:
        if (!d.takeNull()) {
          t.set(r + 9, dSchema(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 9, 0)
        }
        break
      default:
        break
    }
  }
  t.set(r + 8, flags)
  return r
}
const lParameter = (t: Tape, d: JsonDecoder): i32 => {
  const base: i32 = t.sp
  if (!d.beginArray()) {
    return 0
  }
  while (d.nextElement()) {
    t.push(dParameter(t, d))
  }
  return t.closeList(base)
}
const mParameter = (t: Tape, d: JsonDecoder): i32 => {
  const base: i32 = t.sp
  if (!d.beginObject()) {
    return 0
  }
  while (d.nextField()) {
    if (!d.mapRoom()) {
      continue
    }
    if (d.keyPlace() === d.stopAt) {
      d.duplicateField()
      continue
    }
    d.span()
    const { spanAt: a, spanWord: w } = d
    const v: i32 = dParameter(t, d)
    t.push(a)
    t.push(w)
    t.push(v)
  }
  const r: i32 = t.closeMap(base)
  if (t.dup >= 0) {
    d.duplicateAt(t.dup)
  }
  return r
}
const dBody = (t: Tape, d: JsonDecoder): i32 => {
  const r: i32 = t.alloc(6)
  const m0: i32 = d.coerceMark()
  if (!d.beginObject()) {
    d.coerceRecover(m0)
    return r
  }
  let seen: i32 = 0
  let flags: i32 = 0
  while (d.nextField()) {
    let f: i32 = -1
    switch (d.keyLength()) {
      case 4:
        if (d.keyIs("$ref")) {
          f = 0
        }
        break
      case 7:
        if (d.keyIs("content")) {
          f = 3
        }
        break
      case 8:
        if (d.keyIs("required")) {
          f = 2
        }
        break
      case 11:
        if (d.keyIs("description")) {
          f = 1
        }
        break
      default:
        break
    }
    if (f < 0) {
      d.unknownFieldAs(true)
      continue
    }
    if (((seen >> f) & 1) !== 0) {
      d.coerceDuplicate()
      continue
    }
    seen |= 1 << f
    const mark: i32 = d.coerceMark()
    switch (f) {
      case 0:
        if (d.stringSpan()) {
          t.set(r + 0, d.spanAt)
          t.set(r + 1, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 0, 0)
          t.set(r + 1, 0)
        }
        break
      case 1:
        if (d.stringSpan()) {
          t.set(r + 2, d.spanAt)
          t.set(r + 3, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 2, 0)
          t.set(r + 3, 0)
        }
        break
      case 2:
        if (d.boolean()) {
          flags |= 1
        }
        if (!d.coerceRecover(mark)) {
          flags &= -2
        }
        break
      case 3:
        if (!d.takeNull()) {
          t.set(r + 5, mMedia(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 5, 0)
        }
        break
      default:
        break
    }
  }
  t.set(r + 4, flags)
  return r
}
const dResponse = (t: Tape, d: JsonDecoder): i32 => {
  const r: i32 = t.alloc(5)
  const m0: i32 = d.coerceMark()
  if (!d.beginObject()) {
    d.coerceRecover(m0)
    return r
  }
  let seen: i32 = 0
  while (d.nextField()) {
    let f: i32 = -1
    switch (d.keyLength()) {
      case 4:
        if (d.keyIs("$ref")) {
          f = 0
        }
        break
      case 7:
        if (d.keyIs("content")) {
          f = 2
        }
        break
      case 11:
        if (d.keyIs("description")) {
          f = 1
        }
        break
      default:
        break
    }
    if (f < 0) {
      d.unknownFieldAs(true)
      continue
    }
    if (((seen >> f) & 1) !== 0) {
      d.coerceDuplicate()
      continue
    }
    seen |= 1 << f
    const mark: i32 = d.coerceMark()
    switch (f) {
      case 0:
        if (d.stringSpan()) {
          t.set(r + 0, d.spanAt)
          t.set(r + 1, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 0, 0)
          t.set(r + 1, 0)
        }
        break
      case 1:
        if (d.stringSpan()) {
          t.set(r + 2, d.spanAt)
          t.set(r + 3, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 2, 0)
          t.set(r + 3, 0)
        }
        break
      case 2:
        if (!d.takeNull()) {
          t.set(r + 4, mMedia(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 4, 0)
        }
        break
      default:
        break
    }
  }
  return r
}
const mResponse = (t: Tape, d: JsonDecoder): i32 => {
  const base: i32 = t.sp
  if (!d.beginObject()) {
    return 0
  }
  while (d.nextField()) {
    if (!d.mapRoom()) {
      continue
    }
    if (d.keyPlace() === d.stopAt) {
      d.duplicateField()
      continue
    }
    d.span()
    const { spanAt: a, spanWord: w } = d
    const v: i32 = dResponse(t, d)
    t.push(a)
    t.push(w)
    t.push(v)
  }
  const r: i32 = t.closeMap(base)
  if (t.dup >= 0) {
    d.duplicateAt(t.dup)
  }
  return r
}
const dOperation = (t: Tape, d: JsonDecoder): i32 => {
  const r: i32 = t.alloc(11)
  const m0: i32 = d.coerceMark()
  if (!d.beginObject()) {
    d.coerceRecover(m0)
    return r
  }
  let seen: i32 = 0
  let flags: i32 = 0
  while (d.nextField()) {
    let f: i32 = -1
    switch (d.keyLength()) {
      case 4:
        if (d.keyIs("tags")) {
          f = 3
        }
        break
      case 7:
        if (d.keyIs("summary")) {
          f = 1
        }
        break
      case 9:
        if (d.keyIs("responses")) {
          f = 7
        }
        break
      case 10:
        if (d.keyIs("deprecated")) {
          f = 4
        } else if (d.keyIs("parameters")) {
          f = 6
        }
        break
      case 11:
        if (d.keyIs("operationId")) {
          f = 0
        } else if (d.keyIs("description")) {
          f = 2
        } else if (d.keyIs("requestBody")) {
          f = 5
        }
        break
      default:
        break
    }
    if (f < 0) {
      d.unknownFieldAs(true)
      continue
    }
    if (((seen >> f) & 1) !== 0) {
      d.coerceDuplicate()
      continue
    }
    seen |= 1 << f
    const mark: i32 = d.coerceMark()
    switch (f) {
      case 0:
        if (d.stringSpan()) {
          t.set(r + 0, d.spanAt)
          t.set(r + 1, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 0, 0)
          t.set(r + 1, 0)
        }
        break
      case 1:
        if (d.stringSpan()) {
          t.set(r + 2, d.spanAt)
          t.set(r + 3, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 2, 0)
          t.set(r + 3, 0)
        }
        break
      case 2:
        if (d.stringSpan()) {
          t.set(r + 4, d.spanAt)
          t.set(r + 5, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 4, 0)
          t.set(r + 5, 0)
        }
        break
      case 3:
        t.set(r + 6, strs(t, d))
        if (!d.coerceRecover(mark)) {
          t.set(r + 6, 0)
        }
        break
      case 4:
        if (d.boolean()) {
          flags |= 1
        }
        if (!d.coerceRecover(mark)) {
          flags &= -2
        }
        break
      case 5:
        if (!d.takeNull()) {
          t.set(r + 8, dBody(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 8, 0)
        }
        break
      case 6:
        t.set(r + 9, lParameter(t, d))
        if (!d.coerceRecover(mark)) {
          t.set(r + 9, 0)
        }
        break
      case 7:
        if (!d.takeNull()) {
          t.set(r + 10, mResponse(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 10, 0)
        }
        break
      default:
        break
    }
  }
  t.set(r + 7, flags)
  return r
}
const dPathItem = (t: Tape, d: JsonDecoder): i32 => {
  const r: i32 = t.alloc(6)
  const m0: i32 = d.coerceMark()
  if (!d.beginObject()) {
    d.coerceRecover(m0)
    return r
  }
  let seen: i32 = 0
  while (d.nextField()) {
    let f: i32 = -1
    switch (d.keyLength()) {
      case 3:
        if (d.keyIs("get")) {
          f = 0
        } else if (d.keyIs("put")) {
          f = 1
        }
        break
      case 4:
        if (d.keyIs("post")) {
          f = 2
        }
        break
      case 5:
        if (d.keyIs("patch")) {
          f = 4
        }
        break
      case 6:
        if (d.keyIs("delete")) {
          f = 3
        }
        break
      case 10:
        if (d.keyIs("parameters")) {
          f = 5
        }
        break
      default:
        break
    }
    if (f < 0) {
      d.unknownFieldAs(true)
      continue
    }
    if (((seen >> f) & 1) !== 0) {
      d.coerceDuplicate()
      continue
    }
    seen |= 1 << f
    const mark: i32 = d.coerceMark()
    switch (f) {
      case 0:
        if (!d.takeNull()) {
          t.set(r + 0, dOperation(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 0, 0)
        }
        break
      case 1:
        if (!d.takeNull()) {
          t.set(r + 1, dOperation(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 1, 0)
        }
        break
      case 2:
        if (!d.takeNull()) {
          t.set(r + 2, dOperation(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 2, 0)
        }
        break
      case 3:
        if (!d.takeNull()) {
          t.set(r + 3, dOperation(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 3, 0)
        }
        break
      case 4:
        if (!d.takeNull()) {
          t.set(r + 4, dOperation(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 4, 0)
        }
        break
      case 5:
        t.set(r + 5, lParameter(t, d))
        if (!d.coerceRecover(mark)) {
          t.set(r + 5, 0)
        }
        break
      default:
        break
    }
  }
  return r
}
const mPathItem = (t: Tape, d: JsonDecoder): i32 => {
  const base: i32 = t.sp
  if (!d.beginObject()) {
    return 0
  }
  while (d.nextField()) {
    if (!d.mapRoom()) {
      continue
    }
    if (d.keyPlace() === d.stopAt) {
      d.duplicateField()
      continue
    }
    d.span()
    const { spanAt: a, spanWord: w } = d
    const v: i32 = dPathItem(t, d)
    t.push(a)
    t.push(w)
    t.push(v)
  }
  const r: i32 = t.closeMap(base)
  if (t.dup >= 0) {
    d.duplicateAt(t.dup)
  }
  return r
}
const dInfo = (t: Tape, d: JsonDecoder): i32 => {
  const r: i32 = t.alloc(4)
  const m0: i32 = d.coerceMark()
  if (!d.beginObject()) {
    d.coerceRecover(m0)
    return r
  }
  let seen: i32 = 0
  while (d.nextField()) {
    let f: i32 = -1
    switch (d.keyLength()) {
      case 5:
        if (d.keyIs("title")) {
          f = 0
        }
        break
      case 7:
        if (d.keyIs("version")) {
          f = 1
        }
        break
      default:
        break
    }
    if (f < 0) {
      d.unknownFieldAs(true)
      continue
    }
    if (((seen >> f) & 1) !== 0) {
      d.coerceDuplicate()
      continue
    }
    seen |= 1 << f
    const mark: i32 = d.coerceMark()
    switch (f) {
      case 0:
        if (d.stringSpan()) {
          t.set(r + 0, d.spanAt)
          t.set(r + 1, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 0, 0)
          t.set(r + 1, 0)
        }
        break
      case 1:
        if (d.stringSpan()) {
          t.set(r + 2, d.spanAt)
          t.set(r + 3, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 2, 0)
          t.set(r + 3, 0)
        }
        break
      default:
        break
    }
  }
  if (((seen >> 0) & 1) === 0) {
    d.coerceMissing()
  }
  if (((seen >> 1) & 1) === 0) {
    d.coerceMissing()
  }
  return r
}
const dComponents = (t: Tape, d: JsonDecoder): i32 => {
  const r: i32 = t.alloc(3)
  const m0: i32 = d.coerceMark()
  if (!d.beginObject()) {
    d.coerceRecover(m0)
    return r
  }
  let seen: i32 = 0
  while (d.nextField()) {
    let f: i32 = -1
    switch (d.keyLength()) {
      case 7:
        if (d.keyIs("schemas")) {
          f = 0
        }
        break
      case 9:
        if (d.keyIs("responses")) {
          f = 2
        }
        break
      case 10:
        if (d.keyIs("parameters")) {
          f = 1
        }
        break
      default:
        break
    }
    if (f < 0) {
      d.unknownFieldAs(true)
      continue
    }
    if (((seen >> f) & 1) !== 0) {
      d.coerceDuplicate()
      continue
    }
    seen |= 1 << f
    const mark: i32 = d.coerceMark()
    switch (f) {
      case 0:
        if (!d.takeNull()) {
          t.set(r + 0, mSchema(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 0, 0)
        }
        break
      case 1:
        if (!d.takeNull()) {
          t.set(r + 1, mParameter(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 1, 0)
        }
        break
      case 2:
        if (!d.takeNull()) {
          t.set(r + 2, mResponse(t, d))
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 2, 0)
        }
        break
      default:
        break
    }
  }
  return r
}
const dApi = (t: Tape, d: JsonDecoder): i32 => {
  const r: i32 = t.alloc(5)
  const m0: i32 = d.coerceMark()
  if (!d.beginObject()) {
    d.coerceRecover(m0)
    if (t.get(r + 2) === 0) {
      t.set(r + 2, t.alloc(4))
    }
    if (t.get(r + 4) === 0) {
      t.set(r + 4, t.alloc(3))
    }
    return r
  }
  let seen: i32 = 0
  while (d.nextField()) {
    let f: i32 = -1
    switch (d.keyLength()) {
      case 4:
        if (d.keyIs("info")) {
          f = 1
        }
        break
      case 5:
        if (d.keyIs("paths")) {
          f = 2
        }
        break
      case 7:
        if (d.keyIs("openapi")) {
          f = 0
        }
        break
      case 10:
        if (d.keyIs("components")) {
          f = 3
        }
        break
      default:
        break
    }
    if (f < 0) {
      d.unknownFieldAs(true)
      continue
    }
    if (((seen >> f) & 1) !== 0) {
      d.coerceDuplicate()
      continue
    }
    seen |= 1 << f
    const mark: i32 = d.coerceMark()
    switch (f) {
      case 0:
        if (d.stringSpan()) {
          t.set(r + 0, d.spanAt)
          t.set(r + 1, d.spanWord)
        }
        if (!d.coerceRecover(mark)) {
          t.set(r + 0, 0)
          t.set(r + 1, 0)
        }
        break
      case 1:
        t.set(r + 2, dInfo(t, d))
        if (!d.coerceRecover(mark)) {
          t.set(r + 2, 0)
        }
        break
      case 2:
        t.set(r + 3, mPathItem(t, d))
        if (!d.coerceRecover(mark)) {
          t.set(r + 3, 0)
        }
        break
      case 3:
        t.set(r + 4, dComponents(t, d))
        if (!d.coerceRecover(mark)) {
          t.set(r + 4, 0)
        }
        break
      default:
        break
    }
  }
  if (((seen >> 0) & 1) === 0) {
    d.coerceMissing()
  }
  if (((seen >> 1) & 1) === 0) {
    d.coerceMissing()
  }
  if (((seen >> 2) & 1) === 0) {
    d.coerceMissing()
  }
  if (t.get(r + 2) === 0) {
    t.set(r + 2, t.alloc(4))
  }
  if (t.get(r + 4) === 0) {
    t.set(r + 4, t.alloc(3))
  }
  return r
}

const run = (d: JsonDecoder, src: u8[], n: i32): i32 => {
  const t = new Tape(src)
  d.reset(src, 0, n)
  d.ignoreUnknown = true
  d.maxMapKeys = 1073741824
  d.coerceBegin()
  t.alloc(72)
  const root: i32 = dApi(t, d)
  const rc: i32 = d.coerceFinish()
  if (t.full) {
    return -4
  }
  if (rc !== 0) {
    return rc
  }
  t.set(7, root)
  t.set(3, d.stopped)
  t.set(4, d.repairCount)
  t.set(5, d.reason)
  t.set(6, d.errorAt)
  for (let i: i32 = 0; i < 16 && i < d.repairCount; i++) {
    t.set(8 + i * 4, d.repairAt(i))
    t.set(9 + i * 4, d.repairCode(i))
    t.set(10 + i * 4, d.repairKeyword(i))
    t.set(11 + i * 4, d.repairAction(i))
  }
  return t.n
}

/** Decodes src onto TAPE; the words used, or a negative error. */
export const decodeDirect = (src: u8[]): i32 => {
  const n: i32 = toI32(src.length)
  const limits = new JsonLimits()
  limits.maxTotalBytes = 33554432
  limits.maxStringBytes = 33554432
  const d = new JsonDecoder(src, 0, n, limits)
  let rc: i32 = run(d, src, n)
  // A key given twice is found when its map closes. Run again up to it, so
  // the code, its place and the repairs before it are what key order gives.
  let last: i32 = -1
  while (d.stopAt >= 0 && d.stopAt !== last) {
    last = d.stopAt
    rc = run(d, src, n)
  }
  return rc
}
