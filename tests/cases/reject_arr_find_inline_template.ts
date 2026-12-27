// `some` keeps the outer array, and hands its callback the inner one to write.
interface P {
  x: i32
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const all: P[][] = [ps]
  const p = ps.find((p) => {
    return all.some((row) => row.length > 1) && p.x === 1
  })
  return p === undefined ? 0 : p.x
}
