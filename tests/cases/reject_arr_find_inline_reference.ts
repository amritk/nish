// The function is held in a variable, so only its type says that it may write
// the array it is handed.
interface P {
  x: i32
}

const clobber = (ps: P[]): void => {
  ps[0] = { x: 9 }
}

export const main = (): i32 => {
  const write: (ps: P[]) => void = clobber
  const ps: P[] = [{ x: 1 }]
  const p = ps.find((p) => {
    write(ps)
    return true
  })
  return p === undefined ? 0 : p.x
}
