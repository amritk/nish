// `find` over records stored inline answers a reference into the array: a write
// through it, or through the callback's own parameter, is read back from the
// array. The callback may write an array of something else.
interface P {
  x: i32
}

const first = (ps: P[], x: i32): i32 => {
  const p = ps.find((q) => q.x === x)
  return p === undefined ? -1 : p.x
}

export const main = (): number => {
  const ps: P[] = [{ x: 1 }, { x: 2 }, { x: 3 }]
  const seen: i32[] = []
  const p = ps.find((q, i) => {
    seen.push(i)
    q.x += 10
    return q.x === 12
  })
  if (p !== undefined) {
    p.x = 50
  }
  console.log(`${ps[0].x} ${ps[1].x} ${ps[2].x} ${seen.length}`)
  const none: P = { x: -7 }
  const q = ps.find((r) => r.x === 4) ?? none
  console.log(`${q.x} ${first(ps, 3)} ${first(ps, 4)}`)
  // Once the reference is no longer read, the array may grow again.
  ps.push({ x: 4 })
  console.log(`${first(ps, 4)}`)
  return 0
}
