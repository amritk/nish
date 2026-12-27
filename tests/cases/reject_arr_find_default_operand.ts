// The second argument moves the array before `take` reads the first.
interface P {
  x: i32
}

const grow = (ps: P[]): i32 => {
  ps.push({ x: 7 })
  return 1
}

const take = (p: P, n: i32): i32 => p.x + n

export const main = (): i32 => {
  const none: P = { x: 0 }
  const ps: P[] = [{ x: 1 }]
  return take(ps.find((p) => p.x === 1) ?? none, grow(ps))
}
