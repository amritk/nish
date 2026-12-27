// The method is given nothing: its receiver holds the array.
interface P {
  x: i32
}

const clobber = (ps: P[]): void => {
  if (ps.length > 0) {
    ps[0] = { x: 9 }
  }
}

class Holder {
  peers: P[]
  constructor(peers: P[]) {
    this.peers = peers
  }
  overwrite(): void {
    clobber(this.peers)
  }
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const holder = new Holder(ps)
  const p = ps.find((p) => {
    holder.overwrite()
    return p.x === 1
  })
  return p === undefined ? 0 : p.x
}
