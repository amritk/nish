// `HandlerLimits.lifoAfterMs`: the order `take` gives out requests that were
// left queued, one from each connection.
//
//   1. At the default of 0 the oldest goes first however long it waited, and
//      `oldestWaitMs` is the age of the head, 0 when nothing is queued.
//   2. With a threshold: oldest first below it, newest first past it, and
//      oldest first again once the old one is answered.
//   3. A connection's pipelined requests are answered in their order.
//   4. A request whose client hung up while queued is never handed over, from
//      either end of the queue, and does not grow the pool behind an old one.
import { HandlerLimits } from "nish/net/handler"
import { Client, Rig } from "./rig"

const makeRig = (lifoAfterMs: i32): Rig => {
  const limits = new HandlerLimits()
  limits.slots = 32
  limits.lifoAfterMs = lifoAfterMs
  return new Rig(limits)
}

/** Queues `GET /n/<id>` on a connection of its own, so that `n` are queued. */
const queueOne = (rig: Rig, id: i32, n: i32): Client => {
  const c = new Client(rig)
  c.ask(id)
  if (!rig.queued(n)) {
    rig.check(`request ${id} is queued`, false)
  }
  return c
}

const byDefault = (): i32 => {
  const rig = makeRig(0)
  rig.check("an empty queue has waited 0 ms", rig.h.oldestWaitMs() === 0)
  queueOne(rig, 1, 1)
  queueOne(rig, 2, 2)
  queueOne(rig, 3, 3)
  rig.check("the head's age grows from turn to turn", rig.aged(50))
  const order: string = rig.order()
  rig.check(`by default the oldest goes first: ${order}`, order === "1 2 3")
  rig.check("and an emptied queue has waited 0 ms", rig.h.oldestWaitMs() === 0)
  return rig.failures
}

const threshold = (): i32 => {
  const rig = makeRig(1500)
  queueOne(rig, 1, 1)
  queueOne(rig, 2, 2)
  queueOne(rig, 3, 3)
  const first: i32 = rig.serve()
  rig.check(`below the threshold the oldest goes first: ${first}`, first === 1)
  rig.check("the queue ages past the threshold", rig.aged(1500))
  queueOne(rig, 4, 3)
  const a: i32 = rig.serve()
  const b: i32 = rig.serve()
  rig.check(`past it the newest goes first: ${a} ${b}`, a === 4 && b === 3)
  rig.check("the oldest is still the one measured", rig.h.oldestWaitMs() > 1500)
  const last: i32 = rig.serve()
  rig.check(`the oldest is answered once the queue catches up: ${last}`, last === 2)
  queueOne(rig, 5, 1)
  queueOne(rig, 6, 2)
  const order: string = rig.order()
  rig.check(`and then the oldest goes first again: ${order}`, order === "5 6")
  return rig.failures
}

const pipelined = (): i32 => {
  const rig = makeRig(20)
  const a = new Client(rig)
  a.ask(11)
  a.ask(12)
  if (!rig.queued(1)) {
    rig.check("a pipelined pair queues one request", false)
  }
  const b = queueOne(rig, 13, 2)
  rig.check("the pair waits past the threshold", rig.aged(20))
  const order: string = rig.order()
  rig.check(`the other connection's newer request overtakes the pair: ${order}`, order === "13 11 12")
  rig.check("whose answers come in the order asked", a.reads(rig, "\r\n\r\n11") && a.reads(rig, "\r\n\r\n12"))
  rig.check("and the other's is its own", b.reads(rig, "\r\n\r\n13"))
  return rig.failures
}

/** Sends `GET /n/<id>` on `c` and turns the handler until the queue has it. */
const askQueued = (rig: Rig, c: Client, id: i32): void => {
  const before: i32 = rig.h.wait(toI32(0))
  c.ask(id)
  if (!rig.moved(before)) {
    rig.check(`request ${id} is queued`, false)
  }
}

/**
 * A connection whose second request is queued when its client leaves with the
 * first answer unread, which resets it; `open` connections are left.
 */
const hangUp = (rig: Rig, id: i32, open: i32): void => {
  const c = new Client(rig)
  askQueued(rig, c, id)
  const served: i32 = rig.serve()
  if (served !== id) {
    rig.check(`the newest, ${id}, is served first, not ${served}`, false)
  }
  askQueued(rig, c, id + 1)
  c.close()
  if (!rig.connected(open)) {
    rig.check("the reset connection is closed", false)
  }
}

const hungUp = (): i32 => {
  const rig = makeRig(20)
  const old = new Client(rig)
  askQueued(rig, old, 20)
  rig.check("one request waits past the threshold", rig.aged(20))
  hangUp(rig, 30, 1)
  const next: i32 = rig.serve()
  rig.check(`the newest one's client hung up, so the next is handed over: ${next}`, next === 20)
  rig.check("which its client reads", old.reads(rig, "\r\n\r\n20"))

  askQueued(rig, old, 21)
  rig.check("another waits past the threshold", rig.aged(20))
  // More than the queue's 16 places, each left behind the old one.
  for (let k: i32 = 0; k < 40 && rig.failures === 0; k++) {
    hangUp(rig, 100 + 2 * k, 1)
  }
  const pooled: i32 = rig.h.pooled()
  rig.check(`forty more hang up behind it, and the pool stays within the queue's places: ${pooled <= 17}`, pooled <= 17)
  const order: string = rig.order()
  rig.check(`only the open one is handed over: ${order}`, order === "21")
  return rig.failures
}

/** The oldest hangs up: neither its age nor its request is left. */
const oldestHungUp = (): i32 => {
  const rig = makeRig(20)
  const c = new Client(rig)
  askQueued(rig, c, 40)
  rig.serve()
  askQueued(rig, c, 41)
  rig.check("the head waits past the threshold", rig.aged(20))
  c.close()
  rig.check("its client leaves", rig.connected(0))
  rig.check("and it no longer counts as waiting", rig.h.oldestWaitMs() === 0)
  queueOne(rig, 42, 1)
  queueOne(rig, 43, 2)
  const order: string = rig.order()
  rig.check(`nor is it handed over: ${order}`, order === "42 43")
  return rig.failures
}

export const main = (): i32 => {
  const failures: i32 = byDefault() + threshold() + pipelined() + hungUp() + oldestHungUp()
  console.log(failures === 0 ? "ok" : `${failures} failed`)
  return failures === 0 ? 0 : 1
}
