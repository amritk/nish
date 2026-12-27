// A union leads where any of its variants does.
interface P {
  x: i32
}

enum Kind {
  Empty,
  Full
}

interface Empty {
  readonly kind: Kind.Empty
}

interface Full {
  readonly kind: Kind.Full
  peers: P[]
}

type Slot = Empty | Full

const clobber = (slot: Slot): boolean => {
  if (slot.kind === Kind.Full && slot.peers.length > 0) {
    slot.peers[0] = { x: 9 }
  }
  return true
}

const pick = (ps: P[], slot: Slot): i32 => {
  const p = ps.find((p) => p.x === 1 && clobber(slot))
  return p === undefined ? 0 : p.x
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const full: Full = { kind: Kind.Full, peers: ps }
  return pick(ps, full)
}
