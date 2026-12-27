// The default `??` falls back to is an element of the pushed array, and the
// push may move the storage it refers to. What `find` answers is of another.
interface P {
  x: i32
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }]
  const qs: P[] = [{ x: 2 }]
  ps.push(qs.find((q) => q.x === 1) ?? ps[0])
  return ps[1].x
}
