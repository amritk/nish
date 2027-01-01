// A wait that could not be made is told from one that ran out of time
// (docs/security/async.md, ASYNC-21; docs/security/fetch.md, HF-10). Nothing
// is ever sent to `listen`, so run plainly the bounded wait answers `TimedOut`
// and the fetch ends by its read timeout. tests/run.js runs it again under a
// seccomp filter that refuses the poller's create, and under one that refuses
// its wait: the bounded wait answers `Failed` and the fetch `HTTP_E_IO`.
import { WaitOutcome, readableWithin } from "nish:async"
import { netLocalPort, tcpListen } from "nish:net"
import { HTTP_E_IO, HTTP_E_READ_TIMEOUT, RequestInit, fetch } from "nish/net/fetch"

export const main = async (): Promise<i32> => {
  const listen: i32 = tcpListen("127.0.0.1", 0, 16)
  if (listen < 0) {
    return 1
  }
  const outcome = await readableWithin(listen, 20)
  console.log(`wait: timed out ${outcome === WaitOutcome.TimedOut}, failed ${outcome === WaitOutcome.Failed}`)

  const init: RequestInit = new RequestInit()
  init.options.readTimeoutMs = 100
  const res = await fetch(`http://127.0.0.1:${netLocalPort(listen)}/never`, init)
  const code: i32 = res.isErr() ? res.error.code : 0
  console.log(`fetch: timed out ${code === HTTP_E_READ_TIMEOUT}, failed ${code === HTTP_E_IO}`)
  return 0
};
