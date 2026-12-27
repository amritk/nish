// Either side of the `??` may be the reference into the array.
interface P {
  x: i32
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }]
  const none: P = { x: 0 }
  const p = ps.find((p) => p.x === 1) ?? none
  ps.push({ x: 2 })
  return p.x
}
