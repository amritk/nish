// `nish/host/datagram` built for a page with every capability denied. The
// `args` file compiles this with `--target wasm32 --deterministic`, so the
// checker reads the `wasm32` module and holds it to what a hostless build may
// do: a capability it asked for, or an import it declared, would refuse the
// build. The harness then links and runs a native build, which reads the
// native module, so the checks below are the ones both modules share: the
// storage a page finds by name, and the constants. What the `wasm32` module
// does with a page is checked on a real wasm build by the `host-datagram`
// sections of tests/run.js.
import {
  DATAGRAM_BAD_HASH,
  DATAGRAM_CERT,
  DATAGRAM_CLOSED,
  DATAGRAM_CONNECTING,
  DATAGRAM_CTRL,
  DATAGRAM_EMPTY,
  DATAGRAM_ENDED,
  DATAGRAM_IDLE,
  DATAGRAM_IN,
  DATAGRAM_LOST,
  DATAGRAM_OPEN,
  DATAGRAM_OUT,
  DATAGRAM_RECEIVED,
  DATAGRAM_REFUSED,
  DATAGRAM_SENT,
  DATAGRAM_SHORT,
  DATAGRAM_TIMED_OUT,
  DATAGRAM_TOO_LONG,
  DATAGRAM_UNAVAILABLE,
  DATAGRAM_UNSUPPORTED,
  DATAGRAM_URL,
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

export const main = (): number => {
  const t = new Suite("datagram")
  const hello: u8[] = [104, 105]
  const datagram: u8[] = new Array<u8>(16)
  const anyCertificate: u8[] = []

  t.eqI32("layout: sixteen control words", toI32(DATAGRAM_CTRL.length), 16)
  t.eqI32("layout: the URL's storage", toI32(DATAGRAM_URL.length), 1024)
  t.eqI32("layout: the certificate hash's storage", toI32(DATAGRAM_CERT.length), 1 + 32)
  t.eqI32("layout: the outbound ring", toI32(DATAGRAM_OUT.length), 8 + 16384)
  t.eqI32("layout: the inbound ring", toI32(DATAGRAM_IN.length), 8 + 65536)
  t.eqI32("layout: the states", DATAGRAM_IDLE + 10 * DATAGRAM_CONNECTING + 100 * DATAGRAM_OPEN + 1000 * DATAGRAM_CLOSED, 3210)
  t.eqI32("layout: the errors", DATAGRAM_TOO_LONG + 10 * DATAGRAM_UNSUPPORTED + 100 * DATAGRAM_BAD_HASH, 321)
  t.eqI32("layout: the first reasons", DATAGRAM_ENDED + 10 * DATAGRAM_UNAVAILABLE + 100 * DATAGRAM_REFUSED, 321)
  t.eqI32("layout: the last reasons", DATAGRAM_TIMED_OUT + 10 * DATAGRAM_LOST, 54)
  t.eqI32("layout: the ways", DATAGRAM_SENT + 10 * DATAGRAM_RECEIVED, 10)
  t.eqI32("layout: the receive answers", DATAGRAM_EMPTY + 10 * DATAGRAM_SHORT, -21)

  t.eqI32("fresh: idle", datagramState(), DATAGRAM_IDLE)
  t.eqI32("fresh: no close code", datagramCloseCode(), 0)
  t.eqI32("fresh: no reason", datagramCloseReason(), 0)
  t.eqI32("fresh: no size is sendable", datagramMaxSize(), 0)
  t.eqI32("fresh: nothing dropped", datagramDropped(DATAGRAM_SENT) | datagramDropped(DATAGRAM_RECEIVED), 0)
  t.eqI32("fresh: no error yet", datagramLastError(), 0)
  t.eqI32("fresh: nothing to receive", datagramReceive(datagram, 0), DATAGRAM_EMPTY)
  t.eqBool("fresh: a send is refused", datagramSend(hello, 0, 2), false)
  t.eqBool("connect: answers", datagramConnect("/game", anyCertificate) || datagramLastError() === DATAGRAM_UNSUPPORTED, true)
  datagramClose(0)
  return t.done()
}
