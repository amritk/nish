// The closure captured the array, and its call names nothing that says so.
interface P {
  x: i32
}

const clobber = (ps: P[]): void => {
  if (ps.length > 0) {
    ps[0] = { x: 9 }
  }
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const write = (): void => {
    clobber(ps)
  }
  const p = ps.find((p) => {
    write()
    return p.x === 1
  })
  return p === undefined ? 0 : p.x
}
