// The array holds its records inline, so what `find` answers is the slot the
// callback overwrote.
interface P {
  x: i32
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const p = ps.find((p, i) => {
    ps[i] = { x: 9 }
    return p.x === 1
  })
  return p === undefined ? 0 : p.x
}
