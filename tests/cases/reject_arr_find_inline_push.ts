// The callback moves the records `find` is about to answer one of.
interface P {
  x: i32
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const p = ps.find((p) => {
    ps.push({ x: 3 })
    return p.x === 1
  })
  return p === undefined ? 0 : p.x
}
