// As a store does, a method that moves the elements counts by its name alone.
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

const grow = (p: P): boolean => {
  const found = p.x === 1
  const holder = held[0]
  if (holder !== null) {
    holder.ps.push(p)
  }
  return found
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  held[0] = new Holder(ps)
  const p = ps.find(grow)
  return p === undefined ? 0 : p.x
}
