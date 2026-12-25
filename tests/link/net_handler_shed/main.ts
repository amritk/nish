// `HandlerLimits.shedAfterMs`: a request queued longer than it is answered 503
// with `Retry-After` by `wait`, and never handed to the program.
//
//   1. At the default of 0 nothing is shed, however old.
//   2. Past the limit the next `wait` answers every overdue request and
//      counts it, and `take` gives out only what is newer. The connection
//      stays open, and the next request on it is served.
//   3. The bound under `lifoAfterMs`: an old request that newer ones overtake
//      every turn is answered 503 rather than left waiting.
//   4. A connection's pipelined requests are answered in their order when the
//      first is shed, with both limits set, and one whose client hung up is
//      neither shed nor handed over.
//   5. Requests read in one turn and answered before the next are not old,
//      however long the program takes over each.
//   6. A request that an answer lets into the queue between two turns is as old
//      as that answer, not as the turn before it.
//   7. One let in after the program last asked `ready` is still queued through
//      the next `wait`, and is shed there when that blocks past the limit.
//   8. Limits below 0 are refused.
import { HandlerLimits, HttpHandler, HttpRequest, openHttpHandler } from "nish/net/handler"
import { Router, RouterLimits } from "nish/net/router"
import { attempt, Client, PATIENCE, Rig } from "../net_handler_lifo/rig"

const SHED_BODY: string =
  "\r\n\r\n{\"type\":\"about:blank\",\"title\":\"Service Unavailable\",\"status\":503,\"detail\":\"the request waited too long to be served\"}"

const makeRig = (lifoAfterMs: i32, shedAfterMs: i32): Rig => {
  const limits = new HandlerLimits()
  limits.slots = 32
  limits.lifoAfterMs = lifoAfterMs
  limits.shedAfterMs = shedAfterMs
  return new Rig(limits)
}

/** Whether `c` reads a whole 503 with its `Retry-After` and its problem. */
const refused = (rig: Rig, c: Client): boolean =>
  c.reads(rig, "HTTP/1.1 503 ") && c.reads(rig, "\r\nretry-after: 1\r\n") && c.reads(rig, SHED_BODY)

const byDefault = (): Rig => {
  // Nobody set a queue limit, so a default other than 0 fails here.
  const limits = new HandlerLimits()
  limits.slots = 32
  const rig = new Rig(limits)
  rig.check("both limits default to 0", limits.lifoAfterMs === 0 && limits.shedAfterMs === 0)
  const c = new Client(rig)
  c.ask(1)
  rig.check("a request waits 100 ms", rig.queued(1) && rig.aged(100))
  const id: i32 = rig.serve()
  rig.check("by default it is served all the same", id === 1 && rig.h.shed() === 0 && c.reads(rig, "\r\n\r\n1"))
  return rig
}

/** Spins, turning nothing, for `ms`. */
const work = (ms: i32): void => {
  const until: i64 = monotonicNanos() + toI64(ms) * toI64(1000000)
  while (monotonicNanos() < until) {}
}

/** Two overdue at once, and one turn, which must answer both. */
const overdue = (): Rig => {
  const rig = makeRig(0, 1000)
  const a = new Client(rig)
  const b = new Client(rig)
  const from: i64 = monotonicNanos()
  a.ask(1)
  rig.queued(1)
  b.ask(2)
  rig.check("two requests are queued", rig.queued(2) && rig.h.shed() === 0)
  rig.within(from, 1000)
  work(1001)
  const left: i32 = rig.h.wait(toI32(0))
  rig.check("the next wait sheds both once they are overdue", left === 0 && rig.h.shed() === 2)
  rig.check("and neither is handed over", rig.serve() === -1 && rig.h.oldestWaitMs() === 0)
  rig.check("each client reads a 503 with Retry-After", refused(rig, a) && refused(rig, b))
  const again: i64 = monotonicNanos()
  a.ask(3)
  const served: boolean = rig.queued(1) && rig.serve() === 3
  rig.within(again, 1000)
  rig.check("the connection stays open for the next request", served && a.reads(rig, "\r\n\r\n3"))
  rig.check("which is not counted", rig.h.shed() === 2)
  return rig
}

/** One request a turn is served and one arrives, so the old one is never the newest. */
const overtaken = (): Rig => {
  const rig = makeRig(20, 300)
  const old = new Client(rig)
  const busy = new Client(rig)
  old.ask(1)
  rig.check("an old request waits past lifoAfterMs", rig.queued(1) && rig.aged(20))
  let handed: boolean = false
  let turns: i32 = 0
  let after: i32 = 0
  const deadline: i64 = monotonicNanos() + PATIENCE
  while (rig.h.shed() === 0 && rig.patient(deadline)) {
    busy.ask(2)
    let n: i32 = 0
    while (n < 2 && rig.h.shed() === 0 && rig.patient(deadline)) {
      n = rig.h.wait(toI32(1))
      after = rig.h.oldestWaitMs() > 300 ? after + 1 : after
    }
    handed = rig.serve() === 1 || handed
    busy.reads(rig, "\r\n\r\n2")
    turns += 1
  }
  // A stall can age it, or the busy client's too, before two turns are over.
  rig.slow = rig.slow || turns <= 1 || rig.h.shed() > 1
  rig.check("newer requests overtake it turn after turn", turns > 1)
  rig.check("until it is shed, never handed over", rig.h.shed() === 1 && !handed)
  rig.check("no wait returned with it still queued past shedAfterMs", after === 0)
  rig.check("its client reads the 503", refused(rig, old))
  return rig
}

const pipelined = (): Rig => {
  const rig = makeRig(20, 1000)
  const c = new Client(rig)
  c.ask(1)
  c.ask(2)
  rig.check("the first of a pipelined pair is shed", rig.queued(1) && rig.shedding(1))
  const shed: i64 = monotonicNanos()
  rig.check("which queues the second, not overdue", rig.queued(1))
  const id: i32 = rig.serve()
  rig.within(shed, 1000)
  rig.check(`the second is served: ${id}`, id === 2)
  rig.check("the answers come in the order asked", refused(rig, c) && c.reads(rig, "\r\n\r\n2"))

  // Leaves with an answer unread, which resets the connection.
  const from: i64 = monotonicNanos()
  c.ask(3)
  rig.queued(1)
  rig.serve()
  c.ask(4)
  rig.queued(1)
  c.close()
  rig.check("a client hangs up while queued", rig.connected(0))
  rig.within(from, 1000)
  const until: i64 = monotonicNanos() + 1200000000
  while (monotonicNanos() < until) {
    rig.h.wait(toI32(1))
  }
  rig.check("its request is neither shed nor handed over", rig.h.shed() === 1 && rig.serve() === -1)
  return rig
}

/** Works past the limit over the first of a pair, whose answer then queues the second. */
const worked = (): Rig => {
  const rig = makeRig(0, 200)
  const c = new Client(rig)
  const from: i64 = monotonicNanos()
  c.pipeline(1, 2)
  rig.queued(1)
  const r: HttpRequest | null = rig.h.take()
  rig.within(from, 200)
  if (r === null) {
    rig.check("the first of a pair is taken", false)
    return rig
  }
  work(300)
  const answered: i64 = monotonicNanos()
  rig.answer(r)
  const left: i32 = rig.h.wait(toI32(0))
  rig.within(answered, 200)
  rig.check("a request queued by an answer 300 ms into the turn is not overdue", left === 1 && rig.h.shed() === 0)
  rig.check("and is served", rig.serve() === 2 && c.reads(rig, "\r\n\r\n2"))
  return rig
}

/** Empties the queue, then answers a request it held, which queues the next with nobody to take it. */
const held = (): Rig => {
  const rig = makeRig(0, 100)
  const c = new Client(rig)
  const from: i64 = monotonicNanos()
  c.pipeline(1, 2)
  rig.queued(1)
  const r: HttpRequest | null = rig.h.take()
  rig.within(from, 100)
  if (r === null || rig.h.ready()) {
    rig.check("the queue is emptied with one request held", false)
    return rig
  }
  rig.answer(r)
  const deadline: i64 = monotonicNanos() + PATIENCE
  while (rig.h.shed() === 0 && rig.patient(deadline)) {
    rig.h.wait(toI32(500))
  }
  rig.check("one queued after the last ready() is shed by a wait that blocks", rig.h.shed() === 1 && rig.serve() === -1)
  rig.check("behind the first's answer", c.reads(rig, "\r\n\r\n1") && refused(rig, c))
  return rig
}

/** Takes 20 ms over each request at limits of 1 ms, and leaves none queued. */
const emptied = (): Rig => {
  const rig = makeRig(1, 1)
  const clients: Client[] = [new Client(rig), new Client(rig), new Client(rig)]
  let served: i32 = 0
  let waited: boolean = false
  for (let round: i32 = 0; round < 4; round++) {
    for (const c of clients) {
      c.ask(round)
    }
    let left: i32 = 3
    const deadline: i64 = monotonicNanos() + PATIENCE
    while (left > 0 && rig.patient(deadline)) {
      rig.h.wait(toI32(1))
      waited = waited || rig.h.oldestWaitMs() > 0
      while (rig.h.ready()) {
        work(20)
        waited = waited || rig.h.oldestWaitMs() > 0
        rig.serve()
        left -= 1
        served += 1
      }
    }
  }
  rig.check("requests answered in the turn that read them are never old, at 20 ms each", !waited)
  rig.check(`so all are served and none is shed: ${served}`, served === 12 && rig.h.shed() === 0)
  return rig
}

const negative = (lifoAfterMs: i32, shedAfterMs: i32): void => {
  const limits = new HandlerLimits()
  limits.lifoAfterMs = lifoAfterMs
  limits.shedAfterMs = shedAfterMs
  const made: Result<HttpHandler, string> = openHttpHandler(limits, 0, new Router(new RouterLimits()))
  console.log(made.isErr() ? `limits: ${made.error}` : "FAIL  a limit below 0 was taken")
}

export const main = (): i32 => {
  const failures: i32 =
    attempt(byDefault) +
    attempt(overdue) +
    attempt(overtaken) +
    attempt(pipelined) +
    attempt(worked) +
    attempt(held) +
    attempt(emptied)
  negative(-1, 0)
  negative(0, -1)
  console.log(failures === 0 ? "ok" : `${failures} failed`)
  return failures === 0 ? 0 : 1
}
