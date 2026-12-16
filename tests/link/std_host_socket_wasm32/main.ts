// `nish/host/socket` built for a page with every capability denied. The
// `args` file compiles this with `--target wasm32 --deterministic`, so the
// checker reads the `wasm32` module and holds it to what a hostless build may
// do: a capability it asked for, or an import it declared, would refuse the
// build. The harness then links and runs a native build, which reads the
// native module, so the checks below are the ones both modules share: the
// storage a page finds by name, and the constants. What the `wasm32` module
// does with a page is checked on a real wasm build by the `host-socket`
// sections of tests/run.js.
import {
  SOCKET_CLOSED,
  SOCKET_CLOSING,
  SOCKET_CONNECTING,
  SOCKET_CTRL,
  SOCKET_EMPTY,
  SOCKET_IDLE,
  SOCKET_IN,
  SOCKET_OPEN,
  SOCKET_OUT,
  SOCKET_SHORT,
  SOCKET_TOO_LONG,
  SOCKET_UNSUPPORTED,
  SOCKET_URL,
  socketBufferedAmount,
  socketClose,
  socketCloseCode,
  socketConnect,
  socketLastError,
  socketReceive,
  socketSend,
  socketState,
} from "nish/host/socket"
import { Suite } from "nish/testing"

export const main = (): number => {
  const t = new Suite("socket")
  const hello: u8[] = [104, 105]
  const message: u8[] = new Array<u8>(16)

  t.eqI32("layout: sixteen control words", toI32(SOCKET_CTRL.length), 16)
  t.eqI32("layout: the URL's storage", toI32(SOCKET_URL.length), 1024)
  t.eqI32("layout: the outbound ring", toI32(SOCKET_OUT.length), 8 + 262144)
  t.eqI32("layout: the inbound ring", toI32(SOCKET_IN.length), 8 + 1048576)
  t.eqI32("layout: the states", SOCKET_IDLE + 10 * SOCKET_CONNECTING + 100 * SOCKET_OPEN, 210)
  t.eqI32("layout: the last states", SOCKET_CLOSING + 10 * SOCKET_CLOSED, 43)
  t.eqI32("layout: the errors", SOCKET_TOO_LONG + 10 * SOCKET_UNSUPPORTED, 21)
  t.eqI32("layout: the receive answers", SOCKET_EMPTY + 10 * SOCKET_SHORT, -21)

  t.eqI32("fresh: idle", socketState(), SOCKET_IDLE)
  t.eqI32("fresh: no close code", socketCloseCode(), 0)
  t.eqI32("fresh: nothing buffered", socketBufferedAmount(), 0)
  t.eqI32("fresh: no error yet", socketLastError(), 0)
  t.eqI32("fresh: nothing to receive", socketReceive(message, 0), SOCKET_EMPTY)
  t.eqBool("fresh: a send is refused", socketSend(hello, 0, 2), false)
  t.eqBool("connect: answers", socketConnect("/ws") || socketLastError() === SOCKET_UNSUPPORTED, true)
  socketClose(1000)
  return t.done()
}
