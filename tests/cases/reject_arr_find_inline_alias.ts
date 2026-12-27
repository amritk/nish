// Arrays are told apart by element type alone: the store is to the same array
// under another name.
interface P {
  x: i32
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const qs = ps
  const p = ps.find((p, i) => {
    qs[i] = { x: 9 }
    return p.x === 1
  })
  return p === undefined ? 0 : p.x
}
