// A constructor is a call: this one writes the array its argument holds.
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

class Eraser {
  done: i32
  constructor(holder: Holder) {
    holder.overwrite()
    this.done = 1
  }
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const holder = new Holder(ps)
  const p = ps.find((p) => {
    const eraser = new Eraser(holder)
    console.log(`${eraser.done}`)
    return p.x === 1
  })
  return p === undefined ? 0 : p.x
}
