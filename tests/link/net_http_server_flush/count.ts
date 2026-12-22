// How many writes and poll changes a burst costs the server, run under
// `count.c` by tests/run.js: ROUNDS bursts of BURST requests on one
// connection, each burst sent whole and answered in one turn. The counter
// prints its totals as the process exits; this program's exit status says
// whether every answer arrived. `list` fills the server's list of held
// connections instead, which takes more descriptors than macOS allows.
import { HttpServerRequest } from "nish/net/http-server"
import { H2_FLAG_END_HEADERS, H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { WS_OP_BINARY } from "nish/net/websocket"
import { clientFrame } from "../net_http_server_ws/client"
import { getOf, postOf, Wire } from "../net_http2/peer"
import { ascii } from "../net_tls_record_common/bytes"
import { Conn, FlushRig, Frames, Ws } from "./rig"

const ROUNDS: i32 = 8
const BURST: i32 = 16
/** One more than the server's list of held connections takes. */
const SOCKETS: i32 = 1025

/** Turns the server until it holds a request; whether it does. */
const owed = (rig: FlushRig): boolean => {
  for (let turn: i32 = 0; turn < 400 && toI32(rig.held.length) === 0; turn++) {
    rig.step(5)
  }
  return toI32(rig.held.length) > 0
}

/** Pipelined GETs over HTTP/1.1. */
const h1 = (rig: FlushRig): boolean => {
  const c = new Conn(rig.port)
  const gets: string[] = []
  for (let k: i32 = 0; k < BURST; k++) {
    gets.push("GET / HTTP/1.1\r\nHost: localhost\r\n\r\n")
  }
  const burst: u8[] = ascii(gets.join(""))
  let whole: boolean = true
  for (let round: i32 = 1; round <= ROUNDS; round++) {
    whole = whole && c.say(burst)
    for (let k: i32 = 0; k < BURST && whole; k++) {
      whole = owed(rig) && rig.answer(2) === 0
    }
    whole = whole && c.comes("HTTP/1.1 200", round * BURST)
  }
  return whole
}

/** Requests on streams of one h2c connection: GETs, or POSTs whose five bytes the program hands back before it answers. */
const h2c = (rig: FlushRig, upload: boolean): boolean => {
  const f = new Frames(new Conn(rig.h2cPort))
  const wire = new Wire()
  wire.preface()
  wire.settings([], [])
  let stream: i32 = 1
  let whole: boolean = true
  for (let round: i32 = 1; round <= ROUNDS; round++) {
    for (let k: i32 = 0; k < BURST; k++) {
      if (upload) {
        wire.headers(stream, postOf("/", 5), H2_FLAG_END_HEADERS)
        wire.data(stream, "hello", H2_FLAG_END_STREAM)
      } else {
        wire.headers(stream, getOf("/"), H2_FLAG_END_STREAM | H2_FLAG_END_HEADERS)
      }
      stream = stream + 2
    }
    whole = whole && f.conn.say(wire.take()) && rig.hold(BURST)
    for (let k: i32 = 0; k < BURST && whole; k++) {
      if (upload) {
        const r: HttpServerRequest = rig.held[0]
        whole = r.streaming && r.bodyLength === 5
        rig.h.consume(r, r.bodyLength)
      }
      whole = whole && rig.answer(2) === 0
    }
    whole = whole && f.comes(" end", round * BURST)
  }
  return whole
}

/** Messages on one WebSocket, each echoed. */
const ws = (rig: FlushRig): boolean => {
  const c = new Ws(rig)
  const one: u8[] = clientFrame(true, WS_OP_BINARY, ascii("hello"), true)
  const burst: u8[] = []
  for (let k: i32 = 0; k < BURST; k++) {
    for (const b of one) {
      burst.push(b)
    }
  }
  let whole: boolean = c.open
  for (let round: i32 = 1; round <= ROUNDS; round++) {
    whole = whole && c.conn.say(burst)
    for (let k: i32 = 0; k < BURST && whole; k++) {
      whole = owed(rig)
      if (whole) {
        const r: HttpServerRequest = rig.first()
        whole = rig.h.sendFrame(r, true, r.opcode, r.messageData, r.messageStart, r.messageLength) === 0
        rig.h.received(r)
        rig.collect()
      }
    }
    whole = whole && c.comes(round * BURST, 5)
  }
  return whole
}

/** One frame to each of one more WebSocket than the server's list takes: the last leaves at once, the rest with the next wait. */
const list = (): boolean => {
  const rig = new FlushRig(SOCKETS, 1024)
  const all: Ws[] = []
  let whole: boolean = true
  for (let k: i32 = 0; k < SOCKETS && whole; k++) {
    const c = new Ws(rig)
    whole = c.open
    all.push(c)
  }
  // The handshakes' own holds go first, so the frames below fill the list from empty.
  rig.step(0)
  let early: i32 = 0
  for (const c of all) {
    whole = whole && rig.h.sendFrame(c.r, true, WS_OP_BINARY, rig.value, 0, 5) === 0
    early = early + (c.conn.now() > 0 ? 1 : 0)
  }
  const last: Ws = all[toI32(all.length) - 1]
  whole = whole && last.comes(1, 5) && early <= 1
  rig.step(0)
  for (const c of all) {
    whole = whole && c.comes(1, 5)
  }
  return whole
}

export const main = (): i32 => {
  const profile: string = process.argv.length > 1 ? process.argv[1] : ""
  let whole: boolean = false
  if (profile === "list") {
    whole = list()
  } else {
    const rig = new FlushRig(4, 65536)
    if (profile === "h1") {
      whole = h1(rig)
    } else if (profile === "h2c") {
      whole = h2c(rig, false)
    } else if (profile === "upload") {
      whole = h2c(rig, true)
    } else if (profile === "ws") {
      whole = ws(rig)
    }
  }
  console.log(whole ? "every answer arrived" : "an answer is missing")
  return whole ? 0 : 1
}
