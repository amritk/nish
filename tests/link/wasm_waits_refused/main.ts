import { AtomicI32, Channel, Mutex, scope } from "nish/threads"

// A lock and a channel wait, which a page's main thread may not, so no wasm
// page links either, `--threads` or not: the build is refused at each import.
// `AtomicI32` and `scope` never wait there, and their imports stand.
class Tally {
  n: i32 = 0
}

export const HITS = new Array<i32>(1)

export const tally = (by: i32): i32 => {
  const hits = new AtomicI32(0)
  const m = new Mutex<Tally>(new Tally())
  using g = m.lock()
  g.value.n = hits.load() | (by & 7)
  return g.value.n
}

const produce = (ch: Channel<i32>): i32 => {
  ch.send(1)
  return 0
}

export const sent = (): i32 => {
  const done: i32[] = [0]
  const ch = new Channel<i32>()
  using s = scope()
  if (done.length > 0) {
    s.spawn(produce, ch, done, 0)
  }
  return 0
}
