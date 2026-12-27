// The reference `find` answers is into the array, so it is not held across a `push`.
interface P {
  x: i32
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }]
  const p = ps.find((p) => p.x === 1)
  ps.push({ x: 2 })
  return p === undefined ? 0 : p.x
}
