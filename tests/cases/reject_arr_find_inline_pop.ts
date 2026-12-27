// `pop` gives the last record's slot to the next `push`.
interface P {
  x: i32
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const p = ps.find((p) => {
    ps.pop()
    return p.x === 2
  })
  return p === undefined ? 0 : p.x
}
