// WP99 S6: a C union beside the tag that says which member it holds, read as a
// discriminated union. A read copies the member the tag names into the
// program's own memory, so what C writes there later does not reach it, and a
// write copies the member's bytes back and sets the tag. Every member stands at
// the union's first byte, and the union is as wide as the widest one.
enum Tag {
  KEY = 3,
  NEG = -2,
  TXT = 700,
}

declare class KeyInfo {
  code: i32
  at: CPtr | null
}

interface EvKey {
  readonly type: Tag.KEY
  key: KeyInfo
}
interface EvNeg {
  readonly type: Tag.NEG
  d: f64
}
interface EvTxt {
  readonly type: Tag.TXT
  t: i64
}

declare class Event {
  type: i32
  data: EvKey | EvNeg | EvTxt
  after: i32
}

// The tag may stand after the union, in fewer bits than the enum's `i32`, and
// `CAt` may place the union as it places any field.
enum Small {
  A = 1,
  B = 200,
}
interface SmallA {
  readonly kind: Small.A
  a: u16
}
interface SmallB {
  readonly kind: Small.B
  b: f32
}
declare class Late implements CPacked {
  lead: u8
  body: CAt<SmallA | SmallB, 1>
  kind: u8
}

declare function ev_fill(e: Event, which: i32): void
declare function ev_sum(e: Event): i32
declare function late_fill(l: Late, which: i32): void
declare function late_sum(l: Late): i32

const put = (ev: Event, d: EvKey | EvNeg | EvTxt): void => {
  ev.data = d
}
const putLate = (l: Late, d: SmallA | SmallB): void => {
  l.body = d
}

const show = (e: EvKey | EvNeg | EvTxt): string => {
  switch (e.type) {
    case Tag.KEY:
      return `key ${e.key.code}, a pointer: ${e.key.at !== null}`
    case Tag.NEG:
      return `neg ${e.d}`
    case Tag.TXT:
      return `txt ${e.t}`
  }
}
const showLate = (l: Late): string => {
  const body = l.body
  return body.kind === Small.A ? `a ${body.a}` : `b ${body.b}`
}

// Every pass reads a member, and no pass keeps one.
const churn = (ev: Event, passes: i32): i32 => {
  let keys: i32 = 0
  for (let i = 0; i < passes; i++) {
    const e = ev.data
    if (e.type === Tag.KEY && e.key.code === 33) {
      keys = i
    }
  }
  return keys
}

export const main = (): i32 => {
  const ev = new Event()
  ev_fill(ev, Tag.KEY)
  const kept = ev.data
  console.log(show(kept))
  console.log(`churned ${churn(ev, 1000)}`)

  // C writes another member over the first, and the copy keeps its values.
  ev_fill(ev, Tag.NEG)
  console.log(show(kept))
  console.log(show(ev.data))
  ev_fill(ev, Tag.TXT)
  console.log(`${show(ev.data)}, after ${ev.after}`)

  const info = new KeyInfo()
  info.code = 41
  const key: EvKey = { type: Tag.KEY, key: info }
  put(ev, key)
  info.code = 0
  console.log(`C reads ${ev_sum(ev)}, tag ${ev.type}, after ${ev.after}`)
  const neg: EvNeg = { type: Tag.NEG, d: 5.5 }
  put(ev, neg)
  console.log(`C reads ${ev_sum(ev)}, tag ${ev.type}`)

  const late = new Late()
  late_fill(late, Small.A)
  console.log(showLate(late))
  late_fill(late, Small.B)
  console.log(`${showLate(late)}, lead ${late.lead}`)
  const a: SmallA = { kind: Small.A, a: 999 }
  putLate(late, a)
  console.log(`C reads ${late_sum(late)}, tag ${late.kind}`)
  // A union of plain numbers holds no pointer to forge, so its tag may be
  // written alone, and the read after it is of the other member's bytes.
  late.kind = 200
  console.log(late.body.kind === Small.B)
  return 0
}
