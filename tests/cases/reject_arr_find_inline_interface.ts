// Nothing in `Hit` names the array, but the class behind it holds one.
import { Dyn } from "nish:dyn"

interface P {
  x: i32
}

interface Hit {
  hit(): void
}

const clobber = (ps: P[]): void => {
  if (ps.length > 0) {
    ps[0] = { x: 9 }
  }
}

class Holder implements Hit {
  peers: P[]
  constructor(peers: P[]) {
    this.peers = peers
  }
  hit(): void {
    clobber(this.peers)
  }
}

const strike = (h: Dyn<Hit>): void => {
  h.hit()
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const h: Dyn<Hit> = new Holder(ps)
  const p = ps.find((p) => {
    strike(h)
    return p.x === 1
  })
  return p === undefined ? 0 : p.x
}
