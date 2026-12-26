// An array method answered by a template (`sort`, the callback methods, a
// collection's `forEach` and `slice`) is a call that takes its receiver as an
// argument. Each function here makes the receiver itself and returns what the
// method answers, or what the callback kept, so the receiver or its elements
// go to the caller. `main` allocates after every call and before it reads.
class Row {
  key: i32
  constructor(key: i32) {
    this.key = key
  }
}

const sorted = (n: i32): i32[] => {
  const xs = [n, n - 2, n - 1, n - 4]
  return xs.sort((a, b) => a - b)
}
const sortedRows = (n: i32): Row[] => {
  const xs = [new Row(n), new Row(n - 2), new Row(n - 1), new Row(n - 4)]
  return xs.sort((a, b) => a.key - b.key)
}
const sortedLocal = (n: i32): i32[] => {
  const xs = [n, n - 2, n - 1, n - 4]
  const ys = xs.sort((a, b) => a - b)
  return ys
}
const mapped = (n: i32): i32[] => {
  const xs = [n, n - 2, n - 1, n - 4]
  return xs.map((x) => x * 2)
}
const mappedIndexed = (n: i32): i32[] => {
  const xs = [n, n - 2, n - 1, n - 4]
  return xs.map((x, i) => x * 10 + i)
}
const mappedRows = (n: i32): Row[] => {
  const xs = [n, n - 2, n - 1, n - 4]
  return xs.map((x) => new Row(x))
}
const filtered = (n: i32): Row[] => {
  const xs = [new Row(n), new Row(n - 2), new Row(n - 1), new Row(n - 4)]
  return xs.filter((r) => r.key % 2 !== 0)
}
const sliced = (n: i32): i32[] => {
  const xs = [n, n - 2, n - 1, n - 4]
  return xs.slice()
}
const slicedFrom = (n: i32): Row[] => {
  const xs = [new Row(n), new Row(n - 2), new Row(n - 1), new Row(n - 4)]
  return xs.slice(1)
}
const slicedRange = (n: i32): Row[] => {
  const xs = [new Row(n), new Row(n - 2), new Row(n - 1), new Row(n - 4)]
  return xs.slice(1, 3)
}
const each = (n: i32): Row[] => {
  const xs = [new Row(n), new Row(n - 2), new Row(n - 1), new Row(n - 4)]
  const out: Row[] = []
  xs.forEach((r) => {
    out.push(r)
  })
  return out
}
const mapEach = (n: i32): Row[] => {
  const m = new Map<string, Row>()
  for (let i = 0; i < n; i++) {
    m.set(`k${i}`, new Row(i + 1))
  }
  const out: Row[] = []
  m.forEach((r) => {
    out.push(r)
  })
  return out
}
const mapEntry = (n: i32): string[] => {
  const m = new Map<string, Row>()
  for (let i = 0; i < n; i++) {
    m.set(`k${i}`, new Row(i + 1))
  }
  const out: string[] = []
  m.forEach((r, k) => {
    out.push(k)
  })
  return out
}
const setEach = (n: i32): string[] => {
  const s = new Set<string>()
  for (let i = 0; i < n; i++) {
    s.add(`k${i}`)
  }
  const out: string[] = []
  s.forEach((k) => {
    out.push(k)
  })
  return out
}

/** Allocates and fills many short arrays, so a block given back early is written over. */
const churn = (): i32 => {
  let kept = 0
  for (let i = 0; i < 64; i++) {
    const over: i32[] = []
    for (let k = 0; k < 64; k++) {
      over.push(-7)
    }
    kept += over.length
  }
  return kept
}

const keys = (rows: Row[]): string => {
  const parts: string[] = []
  for (const row of rows) {
    parts.push(`${row.key}`)
  }
  return parts.join(" ")
}

const nums = (xs: i32[]): string => {
  const parts: string[] = []
  for (const x of xs) {
    parts.push(`${x}`)
  }
  return parts.join(" ")
}

export const main = (): i32 => {
  const a = sorted(5)
  const b = sortedRows(5)
  const c = sortedLocal(5)
  const d = mapped(5)
  const e = mappedIndexed(5)
  const f = mappedRows(5)
  const g = filtered(5)
  const h = sliced(5)
  const i = slicedFrom(5)
  const j = slicedRange(5)
  const k = each(5)
  const l = mapEach(5)
  const m = mapEntry(5)
  const n = setEach(5)
  churn()
  console.log(`sort ${nums(a)}`)
  console.log(`sort rows ${keys(b)}`)
  console.log(`sort local ${nums(c)}`)
  console.log(`map ${nums(d)}`)
  console.log(`mapi ${nums(e)}`)
  console.log(`map rows ${keys(f)}`)
  console.log(`filter ${keys(g)}`)
  console.log(`slice ${nums(h)}`)
  console.log(`slice1 ${keys(i)}`)
  console.log(`slice2 ${keys(j)}`)
  console.log(`each ${keys(k)}`)
  console.log(`mapEach ${keys(l)}`)
  console.log(`mapEntry ${m.join(" ")}`)
  console.log(`setEach ${n.join(" ")}`)
  return 0
}
