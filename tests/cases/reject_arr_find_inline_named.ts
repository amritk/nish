// A named callback may not have been checked yet, so its body is read as
// written: here it overwrites the element it was given, through module storage.
interface P {
  x: i32
}

class Holder {
  ps: P[]
  constructor(ps: P[]) {
    this.ps = ps
  }
}

const held = new Array<Holder | null>(1)

const clobber = (p: P): boolean => {
  const found = p.x === 1
  const holder = held[0]
  if (holder !== null) {
    holder.ps[0] = { x: 9 }
  }
  return found
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  held[0] = new Holder(ps)
  const p = ps.find(clobber)
  return p === undefined ? 0 : p.x
}
