// A map's values are what it holds, and here they are the array.
interface P {
  x: i32
}

const clobber = (ps: P[]): void => {
  if (ps.length > 0) {
    ps[0] = { x: 9 }
  }
}

const clobberIn = (m: Map<i32, P[]>): void => {
  const ps = m.get(1)
  if (ps !== undefined) {
    clobber(ps)
  }
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const m = new Map<i32, P[]>()
  m.set(1, ps)
  const p = ps.find((p) => {
    clobberIn(m)
    return p.x === 1
  })
  return p === undefined ? 0 : p.x
}
