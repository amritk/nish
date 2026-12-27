// The store is in an arrow the callback calls.
interface P {
  x: i32
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const rows: P[][] = [ps]
  const p = ps.find((p) => {
    rows.forEach((row) => {
      row[0] = { x: 9 }
    })
    return p.x === 2
  })
  return p === undefined ? 0 : p.x
}
