// Each `new Array<T>(n)` here keeps its zero fill: src/analysis/fill-dead.ts
// cannot show the loop after it stores every slot before a read, and the
// output shows the zeros each one reads (tests/cases/arr_nofill is the
// dropped side). One function per refused shape.

const limit = new Array<i32>(1)

const shrink = (k: i32): i32 => {
  limit[0] = 2
  return k
}

/** A read between the allocation and the loop sees the fill. */
const readFirst = (n: i32): i32 => {
  const a = new Array<i32>(n)
  const first = a[0]
  for (let i: i32 = 0; i < n; i++) a[i] = 7
  return first
}

/** The stored value reads `a`: slot 0 is read before anything stores it. */
const readsItself = (n: i32): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 0; i < n; i++) a[i] = a[0] + 1
  return a
}

/** The loop stops one short: the last slot keeps its zero. */
const stopsShort = (n: i32): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 0; i < n - 1; i++) a[i] = 5
  return a
}

/** A step of two skips every odd slot. */
const stepsTwo = (n: i32): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 0; i < n; i += 2) a[i] = 3
  return a
}

/** A bound in module storage that a callee lowers mid-loop leaves the tail unstored. */
const globalBound = (): i32[] => {
  limit[0] = 4
  const n = limit[0]
  const a = new Array<i32>(n)
  for (let i: i32 = 0; i < limit[0]; i++) a[i] = shrink(9)
  return a
}

/** A pointer element keeps the fill: a slot never holds a stale reference. */
const words = (n: i32): (string | null)[] => {
  const a = new Array<string | null>(n)
  for (let i: i32 = 0; i < n; i++) a[i] = "w"
  return a
}

/** A closure that names `a` sits between the array and the loop, so the loop is not the next statement. */
const closes = (n: i32): i32 => {
  const a = new Array<i32>(n)
  const peek = (): i32 => a[n - 1] + 1
  for (let i: i32 = 0; i < n; i++) a[i] = peek()
  return a[0]
}

/** The body lowers the bound after each store, so the loop ends before the last slots. */
const assignsBound = (n: i32): i32[] => {
  let m = n
  const a = new Array<i32>(m)
  for (let i: i32 = 0; i < m; i++) {
    a[i] = m
    m--
  }
  return a
}

/** A start of one leaves slot 0 unstored. */
const startsAtOne = (n: i32): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 1; i < n; i++) a[i] = 6
  return a
}

/** A body of two statements: the analysis reads only a single store. */
const twoStatements = (n: i32): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 0; i < n; i++) {
    if (i === 0) continue
    a[i] = 8
  }
  return a
}

/** A statement between the array and the loop: the loop is not the next statement, so the fill stays though every slot is then stored. */
const statementBetween = (n: i32): i32[] => {
  const a = new Array<i32>(n)
  const v = n + 1
  for (let i: i32 = 0; i < n; i++) a[i] = v
  return a
}

/** A bound named other than the length: `m` below `n` leaves the tail unstored. */
const otherBound = (n: i32, m: i32): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 0; i < m; i++) a[i] = 4
  return a
}

/** A `<=` bound is not the shape read; here it stops one short of the last slot. */
const atMostBound = (n: i32): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 0; i <= n - 2; i++) a[i] = 2
  return a
}

/** A compound store reads the slot before it writes it. */
const compoundStore = (n: i32): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 0; i < n; i++) a[i] += 1
  return a
}

/** The loop stores another array, so nothing stores `a`. */
const otherArray = (n: i32, b: i32[]): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 0; i < n; i++) b[i] = 1
  return a
}

/** The loop stores one slot over and over: the others keep their zeros. */
const fixedSlot = (n: i32): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 0; i < n; i++) a[0] = 1
  return a
}

/** The bound is the length of another, shorter array. */
const otherLength = (n: i32, b: i32[]): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 0; i < b.length; i++) a[i] = 1
  return a
}

/** A `>` test is false at the start, so the loop never runs. */
const neverRuns = (n: i32): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 0; i > n; i++) a[i] = 1
  return a
}

/** The test names a variable that is not the counter; at `n` it ends the loop before it starts. */
const otherCounter = (n: i32, j: i32): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 0; j < n; i++) a[i] = 1
  return a
}

export const main = (): void => {
  console.log(`${readFirst(3)}`)
  const r = readsItself(3)
  console.log(`${r[0]} ${r[1]} ${r[2]}`)
  const s = stopsShort(3)
  console.log(`${s[0]} ${s[2]}`)
  const t = stepsTwo(4)
  console.log(`${t[0]} ${t[1]} ${t[2]} ${t[3]}`)
  const g = globalBound()
  console.log(`${g.length} ${g[0]} ${g[1]} ${g[2]} ${g[3]}`)
  const w = words(2)
  const w0 = w[0]
  const w1 = w[1]
  console.log(`${w0 ?? "-"}${w1 ?? "-"}`)
  console.log(`${closes(3)}`)
  const b = assignsBound(4)
  console.log(`${b[0]} ${b[1]} ${b[2]} ${b[3]}`)
  const o = startsAtOne(3)
  console.log(`${o[0]} ${o[1]} ${o[2]}`)
  const d = twoStatements(3)
  console.log(`${d[0]} ${d[1]} ${d[2]}`)
  const sb = statementBetween(2)
  console.log(`${sb[0]} ${sb[1]}`)
  const ob = otherBound(3, 2)
  console.log(`${ob[0]} ${ob[1]} ${ob[2]}`)
  const ab = atMostBound(3)
  console.log(`${ab[0]} ${ab[1]} ${ab[2]}`)
  const cs = compoundStore(3)
  console.log(`${cs[0]} ${cs[1]} ${cs[2]}`)
  const oa = otherArray(3, [0, 0, 0])
  console.log(`${oa[0]} ${oa[1]} ${oa[2]}`)
  const fs = fixedSlot(3)
  console.log(`${fs[0]} ${fs[1]} ${fs[2]}`)
  const ol = otherLength(3, [0])
  console.log(`${ol[0]} ${ol[1]} ${ol[2]}`)
  const nr = neverRuns(3)
  console.log(`${nr[0]} ${nr[1]} ${nr[2]}`)
  const oc = otherCounter(3, 3)
  console.log(`${oc[0]} ${oc[1]} ${oc[2]}`)
}
