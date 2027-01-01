// `HttpHandler` sends each `write` at once, and from a turn's second one asks
// the kernel to hold a small piece, so the pieces of one answer share segments.
// What it asked for is read back as the connection's `TCP_NODELAY`, never from
// a clock: 0 holds a small piece while one before it is unacknowledged, 1
// sends it now. Each case ends with every piece at the client.
import { HttpRequest } from "nish/net/handler"
import { NET_TCP_NODELAY, netSetOption, netWrite, tcpListen, tcpListenFlags } from "nish:net"
import { ascii, ZERO } from "../net_tls_record_common/bytes"
import { HoldRig, PIECE, three } from "./rig"

/** Two requests that came together, each answered in two pieces with no turn between them. */
const pipelined = (rig: HoldRig, name: string): void => {
  const request: u8[] = ascii("GET / HTTP/1.1\r\nHost: t\r\n\r\n")
  netWrite(rig.client, request, ZERO, toI32(request.length))
  const first: HttpRequest = rig.ask()
  rig.begin(first)
  rig.write(first)
  rig.write(first)
  rig.end(first)
  const ready: boolean = rig.h.ready()
  const second: HttpRequest = rig.take()
  rig.begin(second)
  rig.write(second)
  rig.write(second)
  rig.end(second)
  rig.show(`${name}, ${ready ? "no turn between" : "A TURN BETWEEN"}`, 4)
}

/** An answer whole in one piece. */
const one = (rig: HoldRig, name: string): void => {
  const r: HttpRequest = rig.ask()
  rig.begin(r)
  rig.write(r)
  rig.end(r)
  rig.show(name, 1)
}

/** An answer whose end adds no byte to its last piece, and must let go of it all the same. */
const declared = (rig: HoldRig, name: string): void => {
  const r: HttpRequest = rig.ask()
  rig.sized(r, 2 * PIECE)
  rig.write(r)
  rig.write(r)
  rig.end(r)
  rig.show(name, 2)
}

/** An answer of one piece a turn. */
const turns = (rig: HoldRig, name: string): void => {
  const r: HttpRequest = rig.ask()
  rig.begin(r)
  rig.write(r)
  rig.wait()
  rig.write(r)
  rig.wait()
  rig.end(r)
  rig.show(name, 2)
}

/** A turn that ends, by `flush` and by `wait`, with the answer unended. */
const unended = (rig: HoldRig, name: string): void => {
  const r: HttpRequest = rig.ask()
  rig.begin(r)
  rig.write(r)
  rig.write(r)
  rig.flush()
  rig.write(r)
  rig.write(r)
  rig.wait()
  rig.end(r)
  rig.show(name, 4)
}

/** A program that stops for something else after `pieces` writes: the client has them all before it goes on. */
const blocked = (rig: HoldRig, pieces: i32): void => {
  const r: HttpRequest = rig.ask()
  rig.begin(r)
  for (let k: i32 = 0; k < pieces; k++) {
    rig.write(r)
  }
  const there: boolean = rig.got(pieces)
  rig.write(r)
  rig.end(r)
  rig.show(`stopped after ${pieces}, ${there ? "all there" : "MISSING"}`, 1)
}

export const main = (): i32 => {
  const rig: HoldRig = new HoldRig(tcpListen("127.0.0.1", 0, 8))
  one(rig, "one piece")
  turns(rig, "one piece a turn")
  three(rig, "three pieces")
  three(rig, "three more")
  one(rig, "one piece after them")
  unended(rig, "two turns of two")
  declared(rig, "two pieces of a declared length")
  pipelined(rig, "two requests at once")
  for (let pieces: i32 = 1; pieces <= 4; pieces++) {
    blocked(rig, pieces)
  }

  // The slot goes to the next connection with two pieces of the last answer held.
  const left: HttpRequest = rig.ask()
  rig.begin(left)
  rig.write(left)
  rig.write(left)
  const slot: i32 = rig.slot
  rig.close()
  let waits: i32 = 0
  while (rig.h.server.fd(slot) !== -1 && waits < 5000) {
    rig.h.wait(toI32(1))
    waits += 1
  }
  rig.dial()
  one(rig, "the slot's next connection")
  console.log(`same slot ${rig.slot === slot}`)
  three(rig, "and three pieces on it")

  // A choice the program made for the connection stands, whichever it is.
  netSetOption(rig.h.server.fd(rig.slot), NET_TCP_NODELAY, 0)
  three(rig, "off by the program")
  netSetOption(rig.h.server.fd(rig.slot), NET_TCP_NODELAY, 1)
  three(rig, "on by the program")
  rig.close()

  // So does one made for the listener, port sharing alone included.
  for (let flags: i32 = 0; flags < 3; flags++) {
    const set: HoldRig = new HoldRig(tcpListenFlags("127.0.0.1", 0, 8, flags))
    three(set, `listener flags ${flags}`)
    set.close()
  }
  return 0
}
