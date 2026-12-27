// A plain `Hit` is a view of whichever class implements it, and that class
// holds the array, so a helper given one is refused as one given a `Dyn<Hit>` is.
interface P {
  x: i32
}

interface Hit {
  wanted: i32
}

class Holder implements Hit {
  wanted: i32
  peers: P[]
  constructor(peers: P[]) {
    this.wanted = 1
    this.peers = peers
  }
}

const wantedOf = (h: Hit): i32 => h.wanted

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const h: Hit = new Holder(ps)
  const p = ps.find((p) => p.x === wantedOf(h))
  return p === undefined ? 0 : p.x
}
