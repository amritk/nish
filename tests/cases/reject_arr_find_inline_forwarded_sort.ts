// The body was checked before the call that hands it on, so its `sort` is
// already the call of a template.
interface P {
  x: i32
}

const search = (ps: readonly P[], pred: (p: P) => boolean): i32 => {
  const hit = ps.find(pred)
  return hit === undefined ? 0 : hit.x
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 2 }, { x: 1 }]
  return search(ps, (p) => {
    ps.sort((a, b) => a.x - b.x)
    return true
  })
}
