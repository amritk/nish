// `nish/host/socket` on a native target, with every capability denied: the
// module compiles, `socketConnect` and `socketSend` answer `false` with
// `SOCKET_UNSUPPORTED`, and the state never leaves `SOCKET_IDLE`. A game
// written for a page builds natively without a branch and finds out here.
import {
  SOCKET_EMPTY,
  SOCKET_IDLE,
  SOCKET_UNSUPPORTED,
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
  const t = new Suite("socket-native")
  const hello: u8[] = [104, 105]
  const message: u8[] = new Array<u8>(16)

  t.eqI32("fresh: idle", socketState(), SOCKET_IDLE)
  t.eqI32("fresh: no error yet", socketLastError(), 0)
  t.eqI32("fresh: nothing to receive", socketReceive(message, 0), SOCKET_EMPTY)

  t.eqBool("connect: refused", socketConnect("/ws"), false)
  t.eqI32("connect: unsupported", socketLastError(), SOCKET_UNSUPPORTED)
  t.eqI32("connect: still idle", socketState(), SOCKET_IDLE)

  t.eqBool("send: refused", socketSend(hello, 0, 2), false)
  t.eqI32("send: unsupported", socketLastError(), SOCKET_UNSUPPORTED)

  socketClose(1000)
  t.eqI32("close: still idle", socketState(), SOCKET_IDLE)
  t.eqI32("close: no close code", socketCloseCode(), 0)
  t.eqI32("close: nothing buffered", socketBufferedAmount(), 0)
  t.eqI32("close: nothing to receive", socketReceive(message, 0), SOCKET_EMPTY)
  return t.done()
}
