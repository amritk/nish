// `nish/host/fetch` on a native target, with every capability denied: the
// module compiles, `fetchGet` and `fetchPost` answer `false` with
// `FETCH_UNSUPPORTED`, and the state never leaves `FETCH_IDLE`. A program
// written for a page builds natively without a branch and finds out here.
import {
  FETCH_IDLE,
  FETCH_UNSUPPORTED,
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

// A page's program keeps its buffer in module storage, which may only be lent
// to a parameter that is indexed or measured. Both halves must take it.
const BUFFER = new Array<u8>(16)

export const main = (): number => {
  const t = new Suite("fetch-native")
  const hello: u8[] = [104, 105]

  t.eqI32("fresh: idle", fetchState(), FETCH_IDLE)
  t.eqI32("fresh: no error yet", fetchLastError(), 0)

  t.eqBool("get: refused", fetchGet("/session"), false)
  t.eqI32("get: unsupported", fetchLastError(), FETCH_UNSUPPORTED)
  t.eqI32("get: still idle", fetchState(), FETCH_IDLE)

  t.eqBool("post: refused", fetchPost("/session", "text/plain", hello, 0, 2), false)
  t.eqI32("post: unsupported", fetchLastError(), FETCH_UNSUPPORTED)
  t.eqBool("module storage: a post takes it", fetchPost("/session", "", BUFFER, 0, 2), false)

  t.eqI32("no answer: no body", fetchBody(BUFFER), -1)
  t.eqI32("no answer: no status", fetchStatus(), 0)
  t.eqI32("no answer: no failure", fetchFailure(), 0)
  t.eqBool("no answer: no redirect", fetchRedirected(), false)
  return t.done()
}
