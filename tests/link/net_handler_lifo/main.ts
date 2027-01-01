// `HandlerLimits.lifoAfterMs`: the order `take` gives out requests that were
// left queued, one from each connection.
//
//   1. At the default of 0 the oldest goes first however long it waited, and
//      `oldestWaitMs` is the age of the head, 0 when nothing is queued.
//   2. With a threshold: oldest first below it, newest first past it, and
//      oldest first again once the old one is answered.
//   3. A connection's pipelined requests are answered in their order. One that
//      an answer queues goes after the other connections' requests, also when
//      that answer ends in a turn that reads more from its client; one that
//      `wait` completes with no answer unsent ahead of it counts as the newest.
//   4. A request whose client hung up while queued is never handed over, from
//      either end of the queue, and does not grow the pool behind an old one.
import { HandlerLimits, HttpRequest } from "nish/net/handler"
import { ZERO } from "../net_tls_record_common/bytes"
import { attempt, Client, PATIENCE, Rig } from "./rig"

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

/** A `HandlerLimits` nobody set a queue limit on, so a default other than 0 fails here. */
const byDefault = (): Rig => {
  const limits = new HandlerLimits()
  limits.slots = 32
  const rig = new Rig(limits)
  rig.check("both limits default to 0", limits.lifoAfterMs === 0 && limits.shedAfterMs === 0)
  rig.check("an empty queue has waited 0 ms", rig.h.oldestWaitMs() === 0)
  queueOne(rig, 1, 1)
  queueOne(rig, 2, 2)
  queueOne(rig, 3, 3)
  rig.check("the head's age grows from turn to turn", rig.aged(50))
  const order: string = rig.order()
  rig.check(`by default the oldest goes first: ${order}`, order === "1 2 3")
  rig.check("and an emptied queue has waited 0 ms", rig.h.oldestWaitMs() === 0)
  return rig
}

/** A threshold nothing here reaches: oldest first, whichever way each request joined the queue. */
const below = (): Rig => {
  const rig = makeRig(1000000)
  const c = new Client(rig)
  c.pipeline(1, 2)
  if (!rig.queued(1)) {
    rig.check("a pipelined pair queues one request", false)
  }
  queueOne(rig, 3, 2)
  const first: i32 = rig.serve()
  queueOne(rig, 4, 3)
  const order: string = rig.order()
  rig.check(`below the threshold the oldest goes first: ${first} ${order}`, first === 1 && order === "3 2 4")
  return rig
}

const threshold = (): Rig => {
  const rig = makeRig(200)
  queueOne(rig, 1, 1)
  queueOne(rig, 2, 2)
  rig.check("the queue ages past the threshold", rig.aged(200))
  queueOne(rig, 3, 3)
  queueOne(rig, 4, 4)
  const a: i32 = rig.serve()
  const b: i32 = rig.serve()
  rig.check(`past it the newest goes first: ${a} ${b}`, a === 4 && b === 3)
  rig.check("the oldest is still the one measured", rig.h.oldestWaitMs() > 200)
  const rest: string = rig.order()
  rig.check(`the oldest is answered once the queue catches up: ${rest}`, rest === "2 1")
  const from: i64 = monotonicNanos()
  queueOne(rig, 5, 1)
  queueOne(rig, 6, 2)
  const order: string = rig.order()
  rig.within(from, 200)
  rig.check(`and then the oldest goes first again: ${order}`, order === "5 6")
  return rig
}

/** One write of forty requests is one place in the queue, not forty of the newest. */
const burst = (): Rig => {
  const rig = makeRig(20)
  queueOne(rig, 1, 1)
  const a = new Client(rig)
  a.pipeline(100, 40)
  rig.check("a burst queues one request", rig.queued(2) && rig.aged(20))
  let want: string = "100 1"
  for (let id: i32 = 101; id < 140; id++) {
    want = `${want} ${id}`
  }
  const order: string = rig.order()
  rig.check(`an older request waits for one of a burst, not all of it: ${order}`, order === want)

  a.pipeline(200, 3)
  rig.queued(1)
  const b = new Client(rig)
  b.pipeline(300, 3)
  rig.check("two bursts queue one request each", rig.queued(2) && rig.aged(20))
  const turns: string = rig.order()
  rig.check(`and take turns: ${turns}`, turns === "300 200 301 201 302 202")
  return rig
}

/**
 * A request behind an answer that fills more than half the output waits for it
 * to drain, and is queued by a turn that sends. Its client sends a byte before
 * every turn, so that turn reads from the connection too, and the request is
 * still not new. The output is larger than both sockets' buffers, so it cannot
 * drain before a turn.
 */
const behindLarge = (): Rig => {
  const limits = new HandlerLimits()
  limits.slots = 32
  limits.lifoAfterMs = 20
  limits.http.outputSize = 33554432
  const rig = new Rig(limits)
  queueOne(rig, 1, 1)
  const c = new Client(rig)
  c.pipeline(100, 2)
  rig.check("a pair joins an old request", rig.queued(2) && rig.aged(20))
  const r: HttpRequest | null = rig.h.take()
  if (r === null) {
    rig.check("the pair's first is taken", false)
    return rig
  }
  const body: u8[] = new Array<u8>(33000000)
  rig.h.send(r, 200, rig.text, body, ZERO, toI32(body.length))
  rig.check("its answer does not go out at once", rig.h.wait(toI32(0)) === 1)
  c.write("GET /n/102 HTTP/1.1\r\nX: ")
  const deadline: i64 = monotonicNanos() + PATIENCE
  while (rig.h.wait(toI32(0)) === 1 && rig.patient(deadline)) {
    c.drain()
    c.write("a")
  }
  const order: string = rig.order()
  rig.check(`the request behind it goes after the old one: ${order}`, order === "1 101")
  return rig
}

/** A request whose body completes it in a later read is queued by that read, as the newest. */
const inTwoReads = (): Rig => {
  const rig = makeRig(20)
  queueOne(rig, 1, 1)
  const c = new Client(rig)
  c.write("GET /n/2 HTTP/1.1\r\nHost: t\r\nContent-Length: 1\r\n\r\n")
  rig.check("a request waits for its body", rig.aged(20) && rig.h.wait(toI32(0)) === 1)
  c.write("x")
  rig.check("which queues it", rig.queued(2))
  const order: string = rig.order()
  rig.check(`as the newest: ${order}`, order === "2 1")

  queueOne(rig, 3, 1)
  c.write("GET /n/4 HTTP/1.1\r\nHost: t\r\n\r\nGET /n/5 HTTP/1.1\r\nHost: t\r\nContent-Length: 1\r\n\r\n")
  rig.check("a pair whose second lacks its body queues one", rig.queued(2) && rig.aged(20))
  const first: i32 = rig.serve()
  rig.check("which is answered with the second still unread", first === 4 && rig.h.wait(toI32(0)) === 1)
  c.write("y")
  rig.check("until its last byte comes", rig.queued(2))
  const rest: string = rig.order()
  rig.check(`after that answer, so it is the newest: ${rest}`, rest === "5 3")
  return rig
}

/** Only requests behind an answer are left, and past the threshold: there is no newest, so the oldest goes. */
const onlyBehind = (): Rig => {
  const rig = makeRig(20)
  const a = new Client(rig)
  a.pipeline(1, 2)
  rig.check("a pair queues one request", rig.queued(1) && rig.serve() === 1)
  const b = new Client(rig)
  b.pipeline(3, 2)
  rig.check("and another pair", rig.queued(2) && rig.aged(20))
  const first: i32 = rig.serve()
  rig.check(`whose first is the newest: ${first}`, first === 3)
  rig.check("both seconds are left, past the threshold", rig.queued(2) && rig.aged(20))
  const order: string = rig.order()
  rig.check(`and go oldest first: ${order}`, order === "2 4")
  return rig
}

/**
 * Twenty pairs, so that both queues outgrow their 16 places, after a burst
 * that moves both starts off 0. The connections' firsts go in the order they
 * were read, and their seconds in the order of those answers.
 */
const grown = (): Rig => {
  const rig = makeRig(1000000)
  const early = new Client(rig)
  early.pipeline(900, 5)
  rig.check("a burst is served", rig.queued(1) && rig.order() === "900 901 902 903 904")
  let want: string = ""
  let seconds: string = ""
  for (let k: i32 = 0; k < 20; k++) {
    const c = new Client(rig)
    c.pipeline(1 + 2 * k, 2)
    if (!rig.queued(k + 1)) {
      rig.check(`pair ${k} queues one request`, false)
    }
    want = `${want}${1 + 2 * k} `
    seconds = k === 0 ? "2" : `${seconds} ${2 + 2 * k}`
  }
  const order: string = rig.order()
  rig.check(`forty requests are handed over once each, in order: ${order}`, order === `${want}${seconds}`)
  return rig
}

const pipelined = (): Rig => {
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
  return rig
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

const hungUp = (): Rig => {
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
  return rig
}

/** The oldest hangs up: neither its age nor its request is left. */
const oldestHungUp = (measured: boolean): Rig => {
  const rig = makeRig(200)
  const c = new Client(rig)
  askQueued(rig, c, 40)
  rig.serve()
  askQueued(rig, c, 41)
  rig.check("the head waits past the threshold", rig.aged(200))
  c.close()
  rig.check("its client leaves", rig.connected(0))
  if (measured) {
    rig.check("and it no longer counts as waiting", rig.h.oldestWaitMs() === 0)
  }
  const from: i64 = monotonicNanos()
  const before: i32 = rig.h.wait(toI32(0))
  queueOne(rig, 42, before + 1)
  queueOne(rig, 43, before + 2)
  // `take` meets the closed request itself unless `oldestWaitMs` dropped it.
  const order: string = rig.order()
  rig.within(from, 200)
  rig.check(`nor is it handed over, or its age compared: ${order}`, order === "42 43")
  if (measured) {
    // Measuring let it go before 42 came, so 42 has its place.
    const pooled: i32 = rig.h.pooled()
    rig.check(`and its place in the pool is used again: ${pooled}`, pooled === 2)
  }
  return rig
}

export const main = (): i32 => {
  const failures: i32 =
    attempt(byDefault) +
    attempt(below) +
    attempt(threshold) +
    attempt(pipelined) +
    attempt(burst) +
    attempt(behindLarge) +
    attempt(inTwoReads) +
    attempt(onlyBehind) +
    attempt(grown) +
    attempt(hungUp) +
    attempt(() => oldestHungUp(true)) +
    attempt(() => oldestHungUp(false))
  console.log(failures === 0 ? "ok" : `${failures} failed`)
  return failures === 0 ? 0 : 1
}
