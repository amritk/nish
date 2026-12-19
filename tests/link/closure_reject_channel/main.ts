// WP93 S4: a channel carries a number, a `boolean`, an enum or a string, so a
// closure never crosses to another thread through one.
import { Channel, scope } from "nish/threads"

type F = (x: i32) => i32

const make = (k: i32): F => (x: i32): i32 => (x > k ? x : k)

const feed = (ch: Channel<F>): i32 => {
  ch.send(make(2))
  return 0
}

export const main = (): i32 => {
  const out: i32[] = [0]
  const ch = new Channel<F>()
  {
    using s = scope()
    s.spawn(feed, ch, out, 0)
  }
  return out[0]
}
