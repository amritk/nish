// WebSocket messages that arrive together are answered together: the echoes
// of one read stay in the output until the last message is handed back, a
// frame no message asked for leaves with the next `wait`, and a frame that
// does not fit behind the ones held is sent rather than refused. The rig is
// `net_http_server_flush`'s, whose clients read without turning the server;
// how many writes a batch takes is that directory's `count.ts`'s.
import { HttpServerRequest } from "nish/net/http-server"
import { Suite } from "nish/testing"
import { WS_CLOSE_NORMAL, WS_OP_BINARY } from "nish/net/websocket"
import { clientFrame } from "../net_http_server_ws/client"
import { FlushRig, Ws } from "../net_http_server_flush/rig"

/** `n` binary messages of `size` bytes, as one run of bytes. */
const batch = (n: i32, size: i32): u8[] => {
  const all: u8[] = []
  const one: u8[] = clientFrame(true, WS_OP_BINARY, new Array<u8>(size), true)
  for (let k: i32 = 0; k < n; k++) {
    for (const b of one) {
      all.push(b)
    }
  }
  return all
}

/** Echoes the message `r` holds and hands it back; what `sendFrame` answered. */
const echo = (rig: FlushRig, r: HttpServerRequest): i32 => {
  const sent: i32 = rig.h.sendFrame(r, true, r.opcode, r.messageData, r.messageStart, r.messageLength)
  rig.h.received(r)
  rig.collect()
  return sent
}

/** Turns the server until it hands over `ws`'s next message; whether it did. */
const message = (rig: FlushRig, ws: Ws): boolean => rig.hold(1) && rig.first() === ws.r && ws.r.message

/** Sixteen messages in one write: no echo leaves before the last, and all do with it. */
const batched = (t: Suite): void => {
  const rig = new FlushRig(4, 65536)
  const ws = new Ws(rig)
  t.ok("batch: the WebSocket opens", ws.open)
  t.ok("batch: 16 messages go in one write", ws.conn.say(batch(16, 5)))
  let sent: i32 = 0
  for (let k: i32 = 0; k < 15; k++) {
    sent = sent + (message(rig, ws) && echo(rig, ws.r) === 0 ? 1 : 0)
  }
  t.eqI32("batch: 15 are echoed", sent, 15)
  t.eqI32("batch: and nothing has left", ws.conn.now(), 0)
  t.ok("batch: the 16th echo sends them all, with no turn between", message(rig, ws) && echo(rig, ws.r) === 0 && ws.comes(16, 5))
  ws.conn.close()
}

/** One message and one echo: it leaves as the message is handed back. */
const alone = (t: Suite): void => {
  const rig = new FlushRig(4, 65536)
  const ws = new Ws(rig)
  t.ok("alone: the WebSocket opens", ws.open)
  t.ok("alone: one message is held", ws.conn.say(batch(1, 5)) && message(rig, ws))
  echo(rig, ws.r)
  t.ok("alone: its echo leaves with no turn", ws.comes(1, 5))
  ws.conn.got = []
  rig.h.sendFrame(ws.r, true, WS_OP_BINARY, rig.value, 0, 5)
  t.eqI32("push: a frame no message asked for waits", ws.conn.now(), 0)
  rig.step(0)
  t.ok("push: and leaves with the next wait", ws.comes(1, 5))
  ws.conn.close()
}

/** Frames past half the output, and a close, with others held in front. */
const full = (t: Suite): void => {
  const rig = new FlushRig(4, 4096)
  const ws = new Ws(rig)
  t.ok("full: the WebSocket opens", ws.open)
  rig.h.sendFrame(ws.r, true, WS_OP_BINARY, rig.value, 0, 1500)
  t.eqI32("full: a frame under half the output waits", ws.conn.now(), 0)
  t.eqI32("full: one that does not fit behind it is taken", rig.h.sendFrame(ws.r, true, WS_OP_BINARY, rig.value, 0, 3000), 0)
  let past: i32 = 0
  while (ws.conn.now() < 4508 && past < 40) {
    ws.conn.idle()
    past = past + 1
  }
  t.eqI32("full: and both leave with no turn", ws.conn.now(), 4508)
  ws.conn.got = []
  rig.h.sendFrame(ws.r, true, WS_OP_BINARY, rig.value, 0, 5)
  rig.h.closeWebSocket(ws.r, WS_CLOSE_NORMAL)
  past = 0
  while (ws.conn.now() < 11 && past < 40) {
    ws.conn.idle()
    past = past + 1
  }
  t.eqI32("close: the frame held before a close leaves with it", ws.conn.now(), 11)
  ws.conn.close()
}

export const main = (): i32 => {
  const t = new Suite("net_websocket_batch")
  batched(t)
  alone(t)
  full(t)
  return t.done()
}
