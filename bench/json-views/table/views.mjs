// The views over the table openapi-table.ts writes: a getter reads the table's
// words and slices the JSON text, and a setter writes a slot in place. A value
// that no slot can hold (a string, a list, a map, a plain object) goes into
// `side`, and its slot holds the negative word that finds it there.
//
// build.mjs puts this text after ../openapi-side.mjs, whose readers and `utf8`
// it uses, and exports EMap to it.
const CH = 14
const CHN = 1 << CH
export class TapeDoc {
  constructor(w, u8) {
    this.w = w
    this.u8 = u8
    this.side = []
    this.grown = new WeakSet()
    this.c = new Array((u8.length >> CH) + 1).fill(undefined)
    this.root = new TApi(this, w[w[1] === 0 ? 7 : 1])
  }
  put(v) {
    return ~(this.side.push(v) - 1)
  }
  // A slot written before keeps its place in side, so editing one property a thousand times holds one value.
  setStr(at, v) {
    const w = this.w
    if (w[at + 1] < 0) {
      this.side[w[at]] = v
    } else {
      w[at] = this.side.push(v) - 1
      w[at + 1] = -1
    }
  }
  setRef(at, value) {
    let v = value
    const w = this.w
    if (v === null) {
      w[at] = 0
      return
    }
    if (v.d === this) {
      if (v.o > 0) {
        w[at] = v.o
        return
      }
      if (v.r > 1) {
        w[at] = v.r
        return
      }
      v = v.own()
      this.grown.delete(v)
    }
    if (w[at] < 0) {
      this.side[~w[at]] = v
    } else {
      w[at] = this.put(v)
    }
  }
  slow(off, n) {
    const raw = this.u8.subarray(off, off + (n & 0x1fffffff))
    return (n & 0x20000000) !== 0 ? JSON.parse('"' + utf8.decode(raw) + '"') : utf8.decode(raw)
  }
  str(at) {
    const n = this.w[at + 1]
    if (n <= 0) {
      return n === 0 ? "" : this.side[this.w[at]]
    }
    const off = this.w[at]
    if (n < 0x20000000) {
      const c = off >> CH
      const a = off & (CHN - 1)
      if (a + n <= CHN) {
        let s = this.c[c]
        if (s === undefined) {
          s = this.chunk(c)
        }
        if (s !== null) {
          return s.slice(a, a + n)
        }
      }
    }
    return this.slow(off, n)
  }
  chunk(c) {
    const b = this.u8.subarray(c << CH, (c + 1) << CH)
    const s = utf8.decode(b)
    const text = s.length === b.length ? s : null
    this.c[c] = text
    return text
  }
  strIs(at, key, bytes) {
    const n = this.w[at + 1]
    const len = n & 0x1fffffff
    if (n >= 0x20000000 && (bytes === null || (n & 0x20000000) !== 0)) {
      return bytes === null && (n & 0x20000000) === 0 ? false : this.str(at) === key
    }
    const off = this.w[at]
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
}
const plainOf = (v) => {
  if (v === null || typeof v !== "object") {
    return v
  }
  if (typeof v.toJSON === "function") {
    return v.toJSON()
  }
  if (Array.isArray(v)) {
    return v.map(plainOf)
  }
  return Object.fromEntries(Array.from(v instanceof Map ? v : Object.entries(v), ([k, x]) => [k, plainOf(x)]))
}

class EBase {
  // The array this list became at its first change, or undefined while it is still table rows.
  own0() {
    if (this.a !== undefined) {
      return this.a
    }
    const d = this.d
    const q = this.r > 0 ? d.w[this.r] : d.w[this.p]
    if (q >= 0) {
      return undefined
    }
    const s = d.side[~q]
    if (this.r > 0 || d.grown.has(s)) {
      this.a = s
      return s
    }
    return undefined
  }
  own() {
    let a = this.own0()
    if (a !== undefined) {
      return a
    }
    const d = this.d
    const n = this.length
    a = new Array(n)
    for (let i = 0; i < n; i++) {
      a[i] = this.at(i)
    }
    if (this.r > 0) {
      d.w[this.r] = d.put(a)
    } else {
      d.grown.add(a)
      if (d.w[this.p] === this.r) {
        d.w[this.p] = d.put(a)
      }
    }
    this.a = a
    return a
  }
  push(...v) {
    return this.own().push(...v)
  }
  pop() {
    return this.own().pop()
  }
  splice(...x) {
    return this.own().splice(...x)
  }
  *[Symbol.iterator]() {
    for (let i = 0; i < this.length; i++) {
      yield this.at(i)
    }
  }
  toJSON() {
    return Array.from(this, plainOf)
  }
}
export class EList extends EBase {
  constructor(d, r, p, V) {
    super()
    this.d = d
    this.r = r
    this.p = p
    this.V = V
    this.a = undefined
  }
  get length() {
    const n = this.d.w[this.r]
    if (n > 0) {
      return n
    }
    const a = this.own0()
    return a === undefined ? 0 : a.length
  }
  at(i) {
    const w = this.d.w
    const n = w[this.r]
    if (n > 0) {
      if (!(i >= 0 && i < n)) {
        return undefined
      }
      return new this.V(this.d, w[this.r + 1 + i])
    }
    const a = this.own0()
    return a === undefined ? undefined : a[i]
  }
}
export class EStrs extends EBase {
  constructor(d, r, p) {
    super()
    this.d = d
    this.r = r
    this.p = p
    this.a = undefined
  }
  get length() {
    const n = this.d.w[this.r]
    if (n > 0) {
      return n >> 1
    }
    const a = this.own0()
    return a === undefined ? 0 : a.length
  }
  at(i) {
    const n = this.d.w[this.r]
    if (n > 0) {
      return i >= 0 && i < n >> 1 ? this.d.str(this.r + 1 + i * 2) : undefined
    }
    const a = this.own0()
    return a === undefined ? undefined : a[i]
  }
}
export class EMap {
  constructor(d, r, p, V) {
    this.d = d
    this.r = r
    this.p = p
    this.V = V
    this.a = undefined
  }
  // The JS Map this map became at its first added or deleted key.
  own0() {
    if (this.a !== undefined) {
      return this.a
    }
    const d = this.d
    const q = this.r > 1 ? d.w[this.r] : d.w[this.p]
    if (q >= 0) {
      return undefined
    }
    const s = d.side[~q]
    if (this.r > 1 || d.grown.has(s)) {
      this.a = s
      return s
    }
    return undefined
  }
  own() {
    let a = this.own0()
    if (a !== undefined) {
      return a
    }
    const d = this.d
    a = new Map(this.entries())
    if (this.r > 1) {
      d.w[this.r] = d.put(a)
    } else {
      d.grown.add(a)
      if (d.w[this.p] === this.r) {
        d.w[this.p] = d.put(a)
      }
    }
    this.a = a
    return a
  }
  get size() {
    const n = this.d.w[this.r]
    if (n > 0) {
      return n
    }
    const a = this.own0()
    return a === undefined ? 0 : a.size
  }
  find(key) {
    const d = this.d
    const w = d.w
    const n = w[this.r]
    const e = this.r + 2
    const cap = w[this.r + 1]
    const bytes = isAscii(key) ? null : enc.encode(key)
    if (cap === 0) {
      for (let i = 0; i < n; i++) {
        if (d.strIs(e + i * 3, key, bytes)) {
          return i
        }
      }
      return -1
    }
    const h = bytes === null ? hashAscii(key) : hashBytes(bytes)
    for (let s = h & (cap - 1); ; s = (s + 1) & (cap - 1)) {
      const x = w[e + n * 3 + s]
      if (x === 0) {
        return -1
      }
      if (d.strIs(e + (x - 1) * 3, key, bytes)) {
        return x - 1
      }
    }
  }
  val(i) {
    const r = this.d.w[this.r + 4 + i * 3]
    if (r < 0) {
      return this.d.side[~r]
    }
    return new this.V(this.d, r)
  }
  get(key) {
    if (this.d.w[this.r] > 0) {
      const i = this.find(key)
      return i < 0 ? undefined : this.val(i)
    }
    const a = this.own0()
    return a === undefined ? undefined : a.get(key)
  }
  has(key) {
    return this.d.w[this.r] > 0 ? this.find(key) >= 0 : (this.own0()?.has(key) ?? false)
  }
  set(key, v) {
    if (this.d.w[this.r] > 0) {
      const i = this.find(key)
      if (i >= 0) {
        this.d.setRef(this.r + 4 + i * 3, v)
        return this
      }
    }
    this.own().set(key, v)
    return this
  }
  delete(key) {
    return this.has(key) && this.own().delete(key)
  }
  *entries() {
    const n = this.d.w[this.r]
    if (n > 0) {
      for (let i = 0; i < n; i++) {
        yield [this.d.str(this.r + 2 + i * 3), this.val(i)]
      }
    } else {
      const a = this.own0()
      if (a !== undefined) {
        yield* a
      }
    }
  }
  [Symbol.iterator]() {
    return this.entries()
  }
  sum(fn) {
    const d = this.d
    const e = this.r + 2
    const n = d.w[this.r]
    let s = 0
    if (n > 0) {
      for (let i = 0; i < n; i++) {
        s += fn(d.str(e + i * 3), this.val(i))
      }
    } else {
      for (const [k, v] of this.own0() ?? []) {
        s += fn(k, v)
      }
    }
    return s
  }
  toJSON() {
    return Object.fromEntries(Array.from(this.entries(), ([k, v]) => [k, plainOf(v)]))
  }
}
export class TSchema {
  constructor(d, o) {
    this.d = d
    this.o = o
  }
  get $ref() {
    return this.d.str(this.o + 0)
  }
  set $ref(v) {
    this.d.setStr(this.o + 0, v)
  }
  get type() {
    return this.d.str(this.o + 2)
  }
  set type(v) {
    this.d.setStr(this.o + 2, v)
  }
  get format() {
    return this.d.str(this.o + 4)
  }
  set format(v) {
    this.d.setStr(this.o + 4, v)
  }
  get description() {
    return this.d.str(this.o + 6)
  }
  set description(v) {
    this.d.setStr(this.o + 6, v)
  }
  get title() {
    return this.d.str(this.o + 8)
  }
  set title(v) {
    this.d.setStr(this.o + 8, v)
  }
  get nullable() {
    return (this.d.w[this.o + 10] & 1) !== 0
  }
  set nullable(v) {
    if (v) {
      this.d.w[this.o + 10] |= 1
    } else {
      this.d.w[this.o + 10] &= ~1
    }
  }
  get readOnly() {
    return (this.d.w[this.o + 10] & 2) !== 0
  }
  set readOnly(v) {
    if (v) {
      this.d.w[this.o + 10] |= 2
    } else {
      this.d.w[this.o + 10] &= ~2
    }
  }
  get deprecated() {
    return (this.d.w[this.o + 10] & 4) !== 0
  }
  set deprecated(v) {
    if (v) {
      this.d.w[this.o + 10] |= 4
    } else {
      this.d.w[this.o + 10] &= ~4
    }
  }
  get items() {
    const r = this.d.w[this.o + 11]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new TSchema(this.d, r)
  }
  set items(v) {
    this.d.setRef(this.o + 11, v)
  }
  get required() {
    const r = this.d.w[this.o + 12]
    if (r < 0) {
      return this.d.side[~r]
    }
    return new EStrs(this.d, r, this.o + 12)
  }
  set required(v) {
    this.d.setRef(this.o + 12, v)
  }
  get properties() {
    const r = this.d.w[this.o + 13]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new EMap(this.d, r, this.o + 13, TSchema)
  }
  set properties(v) {
    this.d.setRef(this.o + 13, v)
  }
  get allOf() {
    const r = this.d.w[this.o + 14]
    if (r < 0) {
      return this.d.side[~r]
    }
    return new EList(this.d, r, this.o + 14, TSchema)
  }
  set allOf(v) {
    this.d.setRef(this.o + 14, v)
  }
  get oneOf() {
    const r = this.d.w[this.o + 15]
    if (r < 0) {
      return this.d.side[~r]
    }
    return new EList(this.d, r, this.o + 15, TSchema)
  }
  set oneOf(v) {
    this.d.setRef(this.o + 15, v)
  }
  get anyOf() {
    const r = this.d.w[this.o + 16]
    if (r < 0) {
      return this.d.side[~r]
    }
    return new EList(this.d, r, this.o + 16, TSchema)
  }
  set anyOf(v) {
    this.d.setRef(this.o + 16, v)
  }
  toJSON() {
    return {
      // biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
      $ref: this.$ref,
      type: this.type,
      format: this.format,
      description: this.description,
      title: this.title,
      nullable: this.nullable,
      readOnly: this.readOnly,
      deprecated: this.deprecated,
      items: plainOf(this.items),
      required: plainOf(this.required),
      properties: plainOf(this.properties),
      allOf: plainOf(this.allOf),
      oneOf: plainOf(this.oneOf),
      anyOf: plainOf(this.anyOf),
    }
  }
}
export class TMedia {
  constructor(d, o) {
    this.d = d
    this.o = o
  }
  get schema() {
    const r = this.d.w[this.o + 0]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new TSchema(this.d, r)
  }
  set schema(v) {
    this.d.setRef(this.o + 0, v)
  }
  toJSON() {
    return { schema: plainOf(this.schema) }
  }
}
export class TParameter {
  constructor(d, o) {
    this.d = d
    this.o = o
  }
  get $ref() {
    return this.d.str(this.o + 0)
  }
  set $ref(v) {
    this.d.setStr(this.o + 0, v)
  }
  get name() {
    return this.d.str(this.o + 2)
  }
  set name(v) {
    this.d.setStr(this.o + 2, v)
  }
  get in() {
    return this.d.str(this.o + 4)
  }
  set in(v) {
    this.d.setStr(this.o + 4, v)
  }
  get description() {
    return this.d.str(this.o + 6)
  }
  set description(v) {
    this.d.setStr(this.o + 6, v)
  }
  get required() {
    return (this.d.w[this.o + 8] & 1) !== 0
  }
  set required(v) {
    if (v) {
      this.d.w[this.o + 8] |= 1
    } else {
      this.d.w[this.o + 8] &= ~1
    }
  }
  get deprecated() {
    return (this.d.w[this.o + 8] & 2) !== 0
  }
  set deprecated(v) {
    if (v) {
      this.d.w[this.o + 8] |= 2
    } else {
      this.d.w[this.o + 8] &= ~2
    }
  }
  get schema() {
    const r = this.d.w[this.o + 9]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new TSchema(this.d, r)
  }
  set schema(v) {
    this.d.setRef(this.o + 9, v)
  }
  toJSON() {
    return {
      // biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
      $ref: this.$ref,
      name: this.name,
      in: this.in,
      description: this.description,
      required: this.required,
      deprecated: this.deprecated,
      schema: plainOf(this.schema),
    }
  }
}
export class TBody {
  constructor(d, o) {
    this.d = d
    this.o = o
  }
  get $ref() {
    return this.d.str(this.o + 0)
  }
  set $ref(v) {
    this.d.setStr(this.o + 0, v)
  }
  get description() {
    return this.d.str(this.o + 2)
  }
  set description(v) {
    this.d.setStr(this.o + 2, v)
  }
  get required() {
    return (this.d.w[this.o + 4] & 1) !== 0
  }
  set required(v) {
    if (v) {
      this.d.w[this.o + 4] |= 1
    } else {
      this.d.w[this.o + 4] &= ~1
    }
  }
  get content() {
    const r = this.d.w[this.o + 5]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new EMap(this.d, r, this.o + 5, TMedia)
  }
  set content(v) {
    this.d.setRef(this.o + 5, v)
  }
  toJSON() {
    return {
      // biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
      $ref: this.$ref,
      description: this.description,
      required: this.required,
      content: plainOf(this.content),
    }
  }
}
export class TResponse {
  constructor(d, o) {
    this.d = d
    this.o = o
  }
  get $ref() {
    return this.d.str(this.o + 0)
  }
  set $ref(v) {
    this.d.setStr(this.o + 0, v)
  }
  get description() {
    return this.d.str(this.o + 2)
  }
  set description(v) {
    this.d.setStr(this.o + 2, v)
  }
  get content() {
    const r = this.d.w[this.o + 4]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new EMap(this.d, r, this.o + 4, TMedia)
  }
  set content(v) {
    this.d.setRef(this.o + 4, v)
  }
  toJSON() {
    // biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
    return { $ref: this.$ref, description: this.description, content: plainOf(this.content) }
  }
}
export class TOperation {
  constructor(d, o) {
    this.d = d
    this.o = o
  }
  get operationId() {
    return this.d.str(this.o + 0)
  }
  set operationId(v) {
    this.d.setStr(this.o + 0, v)
  }
  get summary() {
    return this.d.str(this.o + 2)
  }
  set summary(v) {
    this.d.setStr(this.o + 2, v)
  }
  get description() {
    return this.d.str(this.o + 4)
  }
  set description(v) {
    this.d.setStr(this.o + 4, v)
  }
  get tags() {
    const r = this.d.w[this.o + 6]
    if (r < 0) {
      return this.d.side[~r]
    }
    return new EStrs(this.d, r, this.o + 6)
  }
  set tags(v) {
    this.d.setRef(this.o + 6, v)
  }
  get deprecated() {
    return (this.d.w[this.o + 7] & 1) !== 0
  }
  set deprecated(v) {
    if (v) {
      this.d.w[this.o + 7] |= 1
    } else {
      this.d.w[this.o + 7] &= ~1
    }
  }
  get requestBody() {
    const r = this.d.w[this.o + 8]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new TBody(this.d, r)
  }
  set requestBody(v) {
    this.d.setRef(this.o + 8, v)
  }
  get parameters() {
    const r = this.d.w[this.o + 9]
    if (r < 0) {
      return this.d.side[~r]
    }
    return new EList(this.d, r, this.o + 9, TParameter)
  }
  set parameters(v) {
    this.d.setRef(this.o + 9, v)
  }
  get responses() {
    const r = this.d.w[this.o + 10]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new EMap(this.d, r, this.o + 10, TResponse)
  }
  set responses(v) {
    this.d.setRef(this.o + 10, v)
  }
  toJSON() {
    return {
      operationId: this.operationId,
      summary: this.summary,
      description: this.description,
      tags: plainOf(this.tags),
      deprecated: this.deprecated,
      requestBody: plainOf(this.requestBody),
      parameters: plainOf(this.parameters),
      responses: plainOf(this.responses),
    }
  }
}
export class TPathItem {
  constructor(d, o) {
    this.d = d
    this.o = o
  }
  get get() {
    const r = this.d.w[this.o + 0]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new TOperation(this.d, r)
  }
  set get(v) {
    this.d.setRef(this.o + 0, v)
  }
  get put() {
    const r = this.d.w[this.o + 1]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new TOperation(this.d, r)
  }
  set put(v) {
    this.d.setRef(this.o + 1, v)
  }
  get post() {
    const r = this.d.w[this.o + 2]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new TOperation(this.d, r)
  }
  set post(v) {
    this.d.setRef(this.o + 2, v)
  }
  get delete() {
    const r = this.d.w[this.o + 3]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new TOperation(this.d, r)
  }
  set delete(v) {
    this.d.setRef(this.o + 3, v)
  }
  get patch() {
    const r = this.d.w[this.o + 4]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new TOperation(this.d, r)
  }
  set patch(v) {
    this.d.setRef(this.o + 4, v)
  }
  get parameters() {
    const r = this.d.w[this.o + 5]
    if (r < 0) {
      return this.d.side[~r]
    }
    return new EList(this.d, r, this.o + 5, TParameter)
  }
  set parameters(v) {
    this.d.setRef(this.o + 5, v)
  }
  toJSON() {
    return {
      get: plainOf(this.get),
      put: plainOf(this.put),
      post: plainOf(this.post),
      delete: plainOf(this.delete),
      patch: plainOf(this.patch),
      parameters: plainOf(this.parameters),
    }
  }
}
export class TInfo {
  constructor(d, o) {
    this.d = d
    this.o = o
  }
  get title() {
    return this.d.str(this.o + 0)
  }
  set title(v) {
    this.d.setStr(this.o + 0, v)
  }
  get version() {
    return this.d.str(this.o + 2)
  }
  set version(v) {
    this.d.setStr(this.o + 2, v)
  }
  toJSON() {
    return { title: this.title, version: this.version }
  }
}
export class TComponents {
  constructor(d, o) {
    this.d = d
    this.o = o
  }
  get schemas() {
    const r = this.d.w[this.o + 0]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new EMap(this.d, r, this.o + 0, TSchema)
  }
  set schemas(v) {
    this.d.setRef(this.o + 0, v)
  }
  get parameters() {
    const r = this.d.w[this.o + 1]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new EMap(this.d, r, this.o + 1, TParameter)
  }
  set parameters(v) {
    this.d.setRef(this.o + 1, v)
  }
  get responses() {
    const r = this.d.w[this.o + 2]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new EMap(this.d, r, this.o + 2, TResponse)
  }
  set responses(v) {
    this.d.setRef(this.o + 2, v)
  }
  toJSON() {
    return {
      schemas: plainOf(this.schemas),
      parameters: plainOf(this.parameters),
      responses: plainOf(this.responses),
    }
  }
}
export class TApi {
  constructor(d, o) {
    this.d = d
    this.o = o
  }
  get openapi() {
    return this.d.str(this.o + 0)
  }
  set openapi(v) {
    this.d.setStr(this.o + 0, v)
  }
  get info() {
    const r = this.d.w[this.o + 2]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new TInfo(this.d, r)
  }
  set info(v) {
    this.d.setRef(this.o + 2, v)
  }
  get paths() {
    const r = this.d.w[this.o + 3]
    if (r < 0) {
      return this.d.side[~r]
    }
    return new EMap(this.d, r, this.o + 3, TPathItem)
  }
  set paths(v) {
    this.d.setRef(this.o + 3, v)
  }
  get components() {
    const r = this.d.w[this.o + 4]
    if (r < 0) {
      return this.d.side[~r]
    }
    if (r === 0) {
      return null
    }
    return new TComponents(this.d, r)
  }
  set components(v) {
    this.d.setRef(this.o + 4, v)
  }
  toJSON() {
    return {
      openapi: this.openapi,
      info: plainOf(this.info),
      paths: plainOf(this.paths),
      components: plainOf(this.components),
    }
  }
}
