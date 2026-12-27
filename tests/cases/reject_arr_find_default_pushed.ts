// The push may move the storage its own argument refers to.
interface P {
  x: i32
}

export const main = (): i32 => {
  const none: P = { x: 0 }
  const ps: P[] = [{ x: 1 }]
  ps.push(ps.find((p) => p.x === 1) ?? none)
  return ps[1].x
}
