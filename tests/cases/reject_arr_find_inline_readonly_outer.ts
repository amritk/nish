// `readonly` is shallow: the inner arrays may still be written.
interface P {
  x: i32
}

const clobber = (ps: P[]): void => {
  if (ps.length > 0) {
    ps[0] = { x: 9 }
  }
}

const clobberFirst = (all: readonly P[][]): void => {
  if (all.length > 0) {
    clobber(all[0])
  }
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const all: P[][] = [ps]
  const p = ps.find((p) => {
    clobberFirst(all)
    return p.x === 1
  })
  return p === undefined ? 0 : p.x
}
