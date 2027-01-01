// WP103 S4: two fetches joined by `awaitAll` answer `Result`s, so the first to
// fail cancels the other. The first server is a listener nobody accepts from:
// the kernel completes the connection, takes the request, and no byte ever
// comes back. The second refuses the connection. The parked fetch has no
// time limit of its own, so before the join cancelled it, it waited forever.
import { awaitAll, sleep } from "nish:async"
import { netClose, netLocalPort, tcpListen } from "nish:net"
import { FetchError, HTTP_E_CANCELLED, RequestInit, fetch, httpErrorName } from "nish/net/fetch"

/** Connects once its sibling is parked. */
const late = async (url: string, init: RequestInit): Promise<Result<i32, FetchError>> => {
  await sleep(50)
  const res = await fetch(url, init)
  return res.isOk() ? Ok(res.value.status) : Err(res.error)
};

const get = async (url: string, init: RequestInit): Promise<Result<i32, FetchError>> => {
  const res = await fetch(url, init)
  return res.isOk() ? Ok(res.value.status) : Err(res.error)
};

export const main = async (): Promise<i32> => {
  const silent: i32 = tcpListen("127.0.0.1", 0, 16)
  const gone: i32 = tcpListen("127.0.0.1", 0, 16)
  if (silent < 0 || gone < 0) {
    return 1
  }
  const refused: string = `http://127.0.0.1:${netLocalPort(gone)}/`
  netClose(gone)
  const init: RequestInit = new RequestInit()
  init.options.readTimeoutMs = 0
  const [a, b] = await awaitAll(get(`http://127.0.0.1:${netLocalPort(silent)}/never`, init), late(refused, init))
  console.log(`parked: ${a.isErr() ? httpErrorName(a.error.code) : "answered"}, HTTP_E_CANCELLED: ${a.isErr() && a.error.code === HTTP_E_CANCELLED}`)
  console.log(`refused: ${b.isErr() ? httpErrorName(b.error.code) : "answered"}`)
  // The two fetches joined directly: the one refused at once cancels the other.
  const [c, d] = await awaitAll(fetch(`http://127.0.0.1:${netLocalPort(silent)}/never`, init), fetch(refused, init))
  console.log(`direct: ${c.isErr() ? httpErrorName(c.error.code) : "answered"}, ${d.isErr() ? httpErrorName(d.error.code) : "answered"}`)
  return 0
};
