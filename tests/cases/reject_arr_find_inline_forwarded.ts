// `find` sees a parameter here and not the arrow, which writes the array it
// captured where it was written.
interface P {
  x: i32
}

const search = (ps: readonly P[], pred: (p: P) => boolean): i32 => {
  const hit = ps.find(pred)
  return hit === undefined ? 0 : hit.x
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }]
  return search(ps, (p) => {
    const found = p.x === 1
    ps[0] = { x: 9 }
    return found
  })
}
