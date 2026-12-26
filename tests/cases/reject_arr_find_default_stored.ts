// The right side moves the array the record on the left lives in.
interface P {
  x: i32
}

const grow = (ps: P[]): i32 => {
  ps.push({ x: 7 })
  return 1
}

export const main = (): i32 => {
  const none: P = { x: 0 }
  const ps: P[] = [{ x: 1 }];
  (ps.find((p) => p.x === 1) ?? none).x = grow(ps)
  return ps[0].x
}
