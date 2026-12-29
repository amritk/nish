// The function takes the array to write it, so the callback may.
interface P {
  x: i32
}

const grow = (ps: P[]): void => {
  ps.push({ x: 3 })
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const p = ps.find((p) => {
    grow(ps)
    return p.x === 1
  })
  return p === undefined ? 0 : p.x
}
