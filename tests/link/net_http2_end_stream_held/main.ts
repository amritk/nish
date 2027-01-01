// A WebSocket message the program holds across a `wait`. The server leaves
// the socket's registration alone while a turn's messages may still be
// answered in it, so the next `wait` has to stop the reads before it blocks:
// the poller is level-triggered, and bytes nothing may read yet would
// otherwise end every wait at once.
import { Suite } from "nish/testing"
import { monotonicNanos } from "nish:process"
import { batch, echo, FlushRig, Ws } from "../net_http_server_flush/rig"

/** The wait asked for, in milliseconds. */
const SLEEP: i32 = 100

/** How long one `wait` of `SLEEP` ms took, in milliseconds. */
const slept = (rig: FlushRig): i64 => {
  const from: i64 = monotonicNanos()
  rig.step(SLEEP)
  return (monotonicNanos() - from) / toI64(1000000)
}

export const main = (): i32 => {
  const t = new Suite("http2 end stream held")
  const rig = new FlushRig(4, 65536)
  const ws = new Ws(rig)
  t.ok("held: the WebSocket opens", ws.open)
  t.ok("held: a message is held", ws.conn.say(batch(1, 5)) && rig.hold(1) && rig.first() === ws.r)
  t.ok("held: its peer sends another", ws.conn.say(batch(1, 5)))
  // A loop that spins comes back at once; one that sleeps takes the whole wait.
  t.ok("held: the wait sleeps while its peer sends", slept(rig) >= toI64(SLEEP - 1))
  t.ok("held: and so does the next", slept(rig) >= toI64(SLEEP - 1))
  t.eqI32("held: neither hands anything over", toI32(rig.held.length), 0)
  t.eqI32("held: the message is echoed", echo(rig, ws.r), 0)
  t.ok("held: the message behind it comes once it is let go", rig.hold(1) && rig.first() === ws.r && ws.r.message)
  t.eqI32("held: and is echoed too", echo(rig, ws.r), 0)
  t.ok("held: both echoes arrive", ws.comes(2, 5))
  ws.conn.close()
  return t.done()
}
