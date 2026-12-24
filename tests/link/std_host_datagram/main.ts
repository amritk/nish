// `nish/host/datagram` on a native target, with every capability denied: the
// module compiles, `datagramConnect` and `datagramSend` answer `false` with
// `DATAGRAM_UNSUPPORTED`, and the state never leaves `DATAGRAM_IDLE`. A game
// written for a page builds natively without a branch and finds out here.
import {
  DATAGRAM_EMPTY,
  DATAGRAM_IDLE,
  DATAGRAM_RECEIVED,
  DATAGRAM_SENT,
  DATAGRAM_UNSUPPORTED,
  datagramClose,
  datagramCloseCode,
  datagramCloseReason,
  datagramConnect,
  datagramDropped,
  datagramLastError,
  datagramMaxSize,
  datagramReceive,
  datagramSend,
  datagramState,
} from "nish/host/datagram"
import { Suite } from "nish/testing"

// A page's game keeps its buffers in module storage, which may only be lent to
// a parameter that is indexed or measured. Both halves must take it.
const PINNED = new Array<u8>(32)
const MESSAGE = new Array<u8>(16)

export const main = (): number => {
  const t = new Suite("datagram-native")
  const hello: u8[] = [104, 105]
  const datagram: u8[] = new Array<u8>(16)
  const anyCertificate: u8[] = []

  t.eqI32("fresh: idle", datagramState(), DATAGRAM_IDLE)
  t.eqI32("fresh: no error yet", datagramLastError(), 0)
  t.eqI32("fresh: nothing to receive", datagramReceive(datagram, 0), DATAGRAM_EMPTY)

  t.eqBool("connect: refused", datagramConnect("/game", anyCertificate), false)
  t.eqI32("connect: unsupported", datagramLastError(), DATAGRAM_UNSUPPORTED)
  t.eqI32("connect: still idle", datagramState(), DATAGRAM_IDLE)

  t.eqBool("send: refused", datagramSend(hello, 0, 2), false)
  t.eqBool("module storage: the hash, a send and a receive all take it",
    datagramConnect("/game", PINNED) || datagramSend(MESSAGE, 0, 2) || datagramReceive(MESSAGE, 0) !== DATAGRAM_EMPTY, false)
  t.eqI32("send: unsupported", datagramLastError(), DATAGRAM_UNSUPPORTED)
  t.eqI32("send: no size is sendable", datagramMaxSize(), 0)

  datagramClose(7)
  t.eqI32("close: still idle", datagramState(), DATAGRAM_IDLE)
  t.eqI32("close: no close code", datagramCloseCode(), 0)
  t.eqI32("close: no reason", datagramCloseReason(), 0)
  t.eqI32("close: nothing dropped", datagramDropped(DATAGRAM_SENT) + datagramDropped(DATAGRAM_RECEIVED), 0)
  return t.done()
}
