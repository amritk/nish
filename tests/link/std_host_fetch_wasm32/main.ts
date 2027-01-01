// `nish/host/fetch` built for a page with every capability denied. The `args`
// file compiles this with `--target wasm32 --deterministic`, so the checker
// reads the `wasm32` module and holds it to what a hostless build may do: a
// capability it asked for, or an import it declared, would refuse the build.
// The harness then links and runs a native build, which reads the native
// module, so the checks below are the ones both modules share: the storage a
// page finds by name, and the constants. What the `wasm32` module does with a
// page is checked on a real wasm build by the `host-fetch` section of
// tests/run.js.
import {
  FETCH_BAD_RANGE,
  FETCH_BODY,
  FETCH_BUSY,
  FETCH_CTRL,
  FETCH_DONE,
  FETCH_FAILED,
  FETCH_IDLE,
  FETCH_LOST,
  FETCH_PENDING,
  FETCH_REFUSED,
  FETCH_SEND,
  FETCH_TIMED_OUT,
  FETCH_TOO_LONG,
  FETCH_TYPE,
  FETCH_UNSUPPORTED,
  FETCH_URL,
  fetchBody,
  fetchFailure,
  fetchGet,
  fetchLastError,
  fetchPost,
  fetchRedirected,
  fetchState,
  fetchStatus,
} from "nish/host/fetch"
import { Suite } from "nish/testing"

export const main = (): number => {
  const t = new Suite("fetch")
  const hello: u8[] = [104, 105]
  const buffer: u8[] = new Array<u8>(16)

  t.eqI32("layout: sixteen control words", toI32(FETCH_CTRL.length), 16)
  t.eqI32("layout: the URL's storage", toI32(FETCH_URL.length), 1024)
  t.eqI32("layout: the content type's storage", toI32(FETCH_TYPE.length), 128)
  t.eqI32("layout: the storage of a body to send", toI32(FETCH_SEND.length), 16384)
  t.eqI32("layout: the storage of an answer's body", toI32(FETCH_BODY.length), 65536)
  t.eqI32("layout: the states", FETCH_IDLE + 10 * FETCH_PENDING + 100 * FETCH_DONE + 1000 * FETCH_FAILED, 3210)
  t.eqI32("layout: the errors", FETCH_TOO_LONG + 10 * FETCH_UNSUPPORTED + 100 * FETCH_BUSY + 1000 * FETCH_BAD_RANGE, 4321)
  t.eqI32("layout: the failures", FETCH_REFUSED + 10 * FETCH_TIMED_OUT + 100 * FETCH_LOST, 765)

  t.eqI32("fresh: idle", fetchState(), FETCH_IDLE)
  t.eqI32("fresh: no error yet", fetchLastError(), 0)
  t.eqI32("fresh: no body", fetchBody(buffer), -1)
  t.eqI32("fresh: no status", fetchStatus(), 0)
  t.eqI32("fresh: no failure", fetchFailure(), 0)
  t.eqBool("fresh: no redirect", fetchRedirected(), false)
  t.eqBool("get: answers", fetchGet("/session") || fetchLastError() === FETCH_UNSUPPORTED, true)
  t.eqBool("post: answers", !fetchPost("/session", "text/plain", hello, 0, 2), true)
  return t.done()
}
