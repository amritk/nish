// A sort moves the record under the reference `find` answers.
interface P {
  x: i32
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const p = ps.find((p) => {
    ps.sort((a, b) => b.x - a.x)
    return p.x === 1
  })
  return p === undefined ? 0 : p.x
}
