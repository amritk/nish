// A `Holder | null` may be a `Holder`, whose array the helper writes.
interface P {
  x: i32
}

interface Holder {
  peers: P[]
}

const clobber = (holder: Holder | null): boolean => {
  if (holder !== null && holder.peers.length > 0) {
    holder.peers[0] = { x: 9 }
  }
  return true
}

const pick = (ps: P[], holder: Holder | null): i32 => {
  const p = ps.find((p) => p.x === 1 && clobber(holder))
  return p === undefined ? 0 : p.x
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  return pick(ps, { peers: ps })
}
