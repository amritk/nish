// A named callback may not have been checked yet, so its body is read as written.
interface P {
  x: i32
}

const all = new Array<P>(4)

const clobber = (p: P): boolean => {
  all[0] = { x: 9 }
  return p.x === 1
}

export const main = (): i32 => {
  const p = all.find(clobber)
  return p === undefined ? 0 : p.x
}
