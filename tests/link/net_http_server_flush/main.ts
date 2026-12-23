// The answers one turn of `HttpServer` makes leave together, and none is held
// past the start of the next `wait` (docs/security/http-server.md, "Output
// held for the turn"). Each check answers requests the program holds and
// then reads the client's socket without turning the server, over HTTP/1.1
// and h2c. How many writes that took is `count.ts`'s, under a preloaded
// counter in tests/run.js.
import { HANDLER_DROPPED, HANDLER_SENT } from "nish/net/handler"
import { HttpServerRequest } from "nish/net/http-server"
import { H2_FLAG_END_HEADERS, H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { Suite } from "nish/testing"
import { getOf, Wire } from "../net_http2/peer"
import { ascii } from "../net_tls_record_common/bytes"
import { Conn, countOf, FlushRig, Frames, pipelined } from "./rig"

/** The start of an HTTP/1.1 answer. */
const OK: string = "HTTP/1.1 200"
/** How a frame that ends its stream is rendered: DATA, or HEADERS with no body behind it. */
const END: string = " end"

/** The client's preface and `n` GETs, on streams 1, 3, 5 and on. */
const streams = (n: i32): u8[] => {
  const w = new Wire()
  w.preface()
  w.settings([], [])
  for (let k: i32 = 0; k < n; k++) {
    w.headers(1 + 2 * k, getOf("/"), H2_FLAG_END_STREAM | H2_FLAG_END_HEADERS)
  }
  return w.take()
}

/** An h2c client whose `n` GETs `rig` now holds, behind what it held already. */
const h2cHeld = (t: Suite, name: string, rig: FlushRig, n: i32): Frames => {
  const f = new Frames(new Conn(rig.h2cPort))
  const all: i32 = toI32(rig.held.length) + n
  t.ok(`${name}: the client's ${n} streams are held`, f.conn.say(streams(n)) && rig.hold(all))
  f.now(END)
  f.clear()
  return f
}

/** Sixteen requests of one turn: nothing leaves before the last answer, and all of it does with it. */
const bursts = (t: Suite): void => {
  const rig = new FlushRig(4, 65536)
  const c = new Conn(rig.port)
  t.ok("h1 burst: the first of 16 pipelined requests is held", c.say(pipelined(16)) && rig.hold(1))
  for (let k: i32 = 0; k < 15; k++) {
    rig.answer(2)
  }
  t.eqI32("h1 burst: 15 answers in, nothing has left", c.still(), 0)
  rig.answer(2)
  t.ok("h1 burst: the 16th answer sends them all, with no turn between", c.comes(OK, 16))
  c.close()

  const f: Frames = h2cHeld(t, "h2c burst", rig, 16)
  for (let k: i32 = 0; k < 15; k++) {
    rig.answer(2)
  }
  f.conn.still()
  t.eqI32("h2c burst: 15 answers in, nothing has left", f.now(END), 0)
  rig.answer(2)
  t.ok("h2c burst: the 16th answer sends them all, with no turn between", f.comes(END, 16))
  f.conn.close()
}

/** A request the program keeps does not keep the others: they leave as the next wait begins. */
const parked = (t: Suite): void => {
  const rig = new FlushRig(4, 65536)
  const f: Frames = h2cHeld(t, "h2c parked", rig, 4)
  const kept: HttpServerRequest = rig.first()
  for (let k: i32 = 0; k < 3; k++) {
    rig.answer(2)
  }
  f.conn.still()
  t.eqI32("h2c parked: with one stream unanswered, the other three wait", f.now(END), 0)
  rig.step(0)
  t.ok("h2c parked: and leave with the next wait", f.comes(END, 3))
  f.clear()
  rig.held.push(kept)
  rig.answer(2)
  t.ok("h2c parked: the kept one leaves as it is answered", f.comes(END, 1))
  f.conn.close()

  const c = new Conn(rig.port)
  t.ok("h1 parked: the first of 2 pipelined requests is held", c.say(pipelined(2)) && rig.hold(1))
  rig.answer(2)
  t.eqI32("h1 parked: its answer waits behind the second request", c.still(), 0)
  rig.step(0)
  t.ok("h1 parked: and leaves with the next wait", c.comes(OK, 1))
  rig.answer(2)
  t.ok("h1 parked: the second leaves as it is answered", c.comes(OK, 2))
  c.close()
}

/** One request and one answer: nothing is behind it, so it leaves at once. */
const alone = (t: Suite): void => {
  const rig = new FlushRig(4, 65536)
  const c = new Conn(rig.port)
  t.ok("h1 alone: the request is held", c.say(pipelined(1)) && rig.hold(1))
  rig.answer(2)
  t.ok("h1 alone: its answer leaves with no turn", c.comes(OK, 1))
  c.close()
  const f: Frames = h2cHeld(t, "h2c alone", rig, 1)
  rig.answer(2)
  t.ok("h2c alone: its answer leaves with no turn", f.comes(END, 1))
  f.conn.close()
}

/** A response begun and not ended, alone on its connection: its chunk leaves with the next wait, and its end at once. */
const streamed = (t: Suite): void => {
  const rig = new FlushRig(4, 65536)
  const c = new Conn(rig.port)
  t.ok("h1 stream: the request is held", c.say(pipelined(1)) && rig.hold(1))
  const r: HttpServerRequest = rig.first()
  rig.h.start(r, 200, [], [], 4)
  rig.h.write(r, rig.value, 0, 2)
  t.eqI32("h1 stream: a chunk of an answer not ended waits", c.still(), 0)
  rig.step(0)
  t.ok("h1 stream: and leaves with the next wait", c.comes("\r\n\r\nxx", 1))
  rig.h.write(r, rig.value, 0, 2)
  rig.h.end(r)
  t.ok("h1 stream: the rest leaves as it ends", c.comes("xxxx", 1))
  c.close()

  const f: Frames = h2cHeld(t, "h2c stream", rig, 1)
  const q: HttpServerRequest = rig.first()
  rig.h.start(q, 200, [], [], 4)
  rig.h.write(q, rig.value, 0, 2)
  f.conn.still()
  t.eqI32("h2c stream: a chunk of an answer not ended waits", f.now("DATA 1 2"), 0)
  rig.step(0)
  t.ok("h2c stream: and leaves with the next wait", f.comes("DATA 1 2", 1))
  rig.h.write(q, rig.value, 0, 2)
  rig.h.end(q)
  t.ok("h2c stream: the rest leaves as it ends", f.comes(END, 1))
  f.conn.close()
}

/** Output past half full goes at once, and nothing is dropped for what is held in front of it. */
const full = (t: Suite): void => {
  const rig = new FlushRig(4, 4096)
  const f: Frames = h2cHeld(t, "h2c full", rig, 3)
  rig.answer(2500)
  // Its bytes, that is: the empty frame that ends the stream is queued behind them.
  t.ok("h2c full: an answer past half the output leaves at once", f.comes("DATA 1 2500", 1))
  rig.answer(1000)
  f.conn.still()
  t.eqI32("h2c full: a small one after it waits", f.now("HEADERS"), 1)
  t.eqI32("h2c full: a head that does not fit behind it is sent", rig.answerHead(3500), HANDLER_SENT)
  t.ok("h2c full: and all three arrive", f.comes(END, 3))
  f.conn.close()

  const many: Frames = h2cHeld(t, "h2c many", rig, 40)
  let sent: i32 = 0
  for (let k: i32 = 0; k < 40; k++) {
    sent = sent + (rig.answer(600) === HANDLER_SENT ? 1 : 0)
  }
  t.eqI32("h2c many: 40 answers, six times the output, are all sent", sent, 40)
  t.ok("h2c many: and all arrive", many.comes(END, 40))
  many.conn.close()

  const c = new Conn(rig.port)
  t.ok("h1 full: the first of 4 pipelined requests is held", c.say(pipelined(4)) && rig.hold(1))
  rig.answer(2500)
  t.ok("h1 full: an answer past half the output leaves at once", c.comes(OK, 1))
  rig.answer(1000)
  c.still()
  t.eqI32("h1 full: a small one after it waits", countOf(c.seen(), OK), 1)
  t.eqI32("h1 full: a head that does not fit behind it is sent", rig.answerHead(3500), HANDLER_SENT)
  rig.answer(2)
  t.ok("h1 full: and all four arrive", c.comes(OK, 4))
  c.close()
}

/**
 * A head that waited behind a held answer goes once that is sent, and the
 * response it opens may stay open: with nothing to send, the turns after it
 * sleep instead of coming straight back for a socket that is always writable.
 */
const waiting = (t: Suite): void => {
  const rig = new FlushRig(4, 4096)
  const c = new Conn(rig.port)
  t.ok("h1 waiting: the first of 2 pipelined requests is held", c.say(pipelined(2)) && rig.hold(1))
  rig.answer(1000)
  const r: HttpServerRequest = rig.first()
  t.eqI32(
    "h1 waiting: a head that does not fit behind its answer is sent",
    rig.h.start(r, 200, [rig.name], [rig.value.slice(0, 3500)], 10),
    HANDLER_SENT
  )
  rig.h.write(r, rig.value, 0, 2)
  rig.step(0)
  t.ok("h1 waiting: both heads arrive", c.comes(OK, 2))
  const from: i64 = monotonicNanos()
  for (let turn: i32 = 0; turn < 10; turn++) {
    rig.step(20)
    c.now()
  }
  // Ten full waits are 200 ms; half allows for one or two that something else ends.
  t.ok("h1 waiting: with the response left open, ten waits sleep", monotonicNanos() - from >= toI64(100000000))
  c.got = []
  rig.h.write(r, rig.value, 0, 8)
  rig.h.end(r)
  t.eqI32("h1 waiting: and the rest of it leaves as it ends", c.bytes(8), 8)
  c.close()
}

/** An upload that turns out malformed behind a held answer: the answer and the refusal both leave with no turn. */
const refused = (t: Suite): void => {
  const rig = new FlushRig(4, 65536)
  const c = new Conn(rig.port)
  const bad: string = "POST / HTTP/1.1\r\nHost: localhost\r\nTransfer-Encoding: chunked\r\n\r\nno size\r\n"
  const both: u8[] = pipelined(1)
  for (const byte of ascii(bad)) {
    both.push(byte)
  }
  t.ok("h1 refused: a GET is held, with a malformed upload behind it", c.say(both) && rig.hold(1))
  rig.answer(2)
  t.ok("h1 refused: its answer leaves with no turn", c.comes(OK, 1))
  t.ok("h1 refused: and so does the refusal", c.comes("HTTP/1.1 400", 1))
  c.close()
}

/** A connection that ends with answers held sends them first. */
const closing = (t: Suite): void => {
  const rig = new FlushRig(4, 4096)
  const c = new Conn(rig.port)
  t.ok("h1 close: the first of 3 pipelined requests is held", c.say(pipelined(3)) && rig.hold(1))
  rig.answer(2)
  rig.answer(2)
  t.eqI32("h1 close: the third ends the connection", rig.spoil(), HANDLER_DROPPED)
  t.ok("h1 close: the two answers held before it arrive", c.comes(OK, 2))
  c.close()

  const f: Frames = h2cHeld(t, "h2c reset", rig, 3)
  rig.answer(2)
  t.eqI32("h2c reset: the second stream is reset", rig.spoil(), HANDLER_DROPPED)
  rig.answer(2)
  t.ok("h2c reset: both answers arrive", f.comes(END, 2))
  t.eqI32("h2c reset: with one reset", f.now("RST_STREAM"), 1)
  f.conn.close()

  const d = new Conn(rig.port)
  t.ok("h1 drain: the first of 2 pipelined requests is held", d.say(pipelined(2)) && rig.hold(1))
  const g: Frames = h2cHeld(t, "h2c drain", rig, 3)
  // The h2c streams first: `held` has the HTTP/1.1 request in front.
  const h1: HttpServerRequest = rig.first()
  rig.answer(2)
  rig.answer(2)
  rig.h.send(h1, 200, rig.text, rig.value, 0, 2)
  rig.h.drain()
  t.ok("h2c drain: the two answers held when it began arrive with no turn", g.comes(END, 2))
  rig.step(0)
  t.ok("h1 drain: an answer held when the drain began arrives with the next wait", d.comes(OK, 1))
  while (toI32(rig.held.length) > 0) {
    rig.answer(2)
  }
  rig.step(0)
  t.ok("h1 drain: and the last one, before the close", d.comes(OK, 2))
  t.ok("h2c drain: and the last one", g.comes(END, 3))
  d.close()
  g.conn.close()
}

/**
 * A stream reset with the output full to the last byte: an answer held for
 * the turn and a head behind it leave no room for the reset, so they go
 * first. The head's size is swept in steps a reset is wider than, so some
 * size leaves less than a reset's room and more than a refused head's.
 */
const crowded = (t: Suite): void => {
  const rig = new FlushRig(4, 4096)
  let runs: i32 = 0
  let whole: i32 = 0
  for (let n: i32 = 3000; n <= 3600; n = n + 12) {
    const f = new Frames(new Conn(rig.h2cPort))
    if (!f.conn.say(streams(3)) || !rig.hold(3)) {
      break
    }
    rig.answer(1000)
    const second: HttpServerRequest = rig.first()
    rig.h.start(second, 200, [rig.name], [rig.value.slice(0, n)], 0)
    rig.spoil()
    rig.h.end(second)
    rig.collect()
    whole = whole + (f.comes("RST_STREAM", 1) && f.comes(END, 2) ? 1 : 0)
    runs = runs + 1
    f.conn.close()
    rig.step(0)
  }
  t.eqI32("h2c crowded: 51 connections reset a stream behind a full output", runs, 51)
  t.eqI32("h2c crowded: and each sends the reset and both answers", whole, 51)
}

/**
 * A slot's second connection delivers an answer larger than its socket, after
 * a first one that closed with its socket full. That a slot used again starts
 * its poll record afresh is pinned by the counts in `net_http_server_flush_count`.
 */
const reused = (t: Suite): void => {
  const rig = new FlushRig(1, 65536)
  // More than a loopback socket's two buffers take.
  const large: u8[] = new Array<u8>(16000000)
  for (const name of ["first", "second"]) {
    const w = new Wire()
    w.preface()
    w.settings([4], [toI64(100000000)])
    w.windowUpdate(0, 100000000)
    w.headers(1, getOf("/"), H2_FLAG_END_STREAM | H2_FLAG_END_HEADERS)
    const f = new Frames(new Conn(rig.h2cPort))
    t.ok(`h2c reused: the ${name} connection's request is held`, f.conn.say(w.take()) && rig.hold(1))
    t.eqI32(
      `h2c reused: ${name}, 16 MB is taken`,
      rig.h.send(rig.first(), 200, rig.text, large, 0, toI32(large.length)),
      HANDLER_SENT
    )
    rig.step(5)
    if (name === "second") {
      let read: i32 = 0
      const until: i64 = monotonicNanos() + toI64(10) * toI64(1000000000)
      while (read === 0 && monotonicNanos() < until) {
        read = f.now(END)
        rig.step(1)
      }
      t.eqI32("h2c reused: all of it arrives on the second", read, 1)
    }
    f.conn.close()
    rig.step(5)
  }
}

export const main = (): i32 => {
  const t = new Suite("net_http_server_flush")
  bursts(t)
  parked(t)
  alone(t)
  streamed(t)
  full(t)
  waiting(t)
  refused(t)
  closing(t)
  crowded(t)
  reused(t)
  return t.done()
}
