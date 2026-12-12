import { H3_SERVER_WHEEL } from "nish/net/http3-server"
import { PREFORK_STOPPED } from "nish/net/prefork"
import { RING_EMPTY } from "nish/sync/ring"

// The ring is built on POSIX shared memory, prefork on a worker process per
// core sharing one port, and the HTTP/3 server on batched UDP sends: an
// x86_64-w64-windows-gnu build is refused at each import, whatever it uses.
export const main = (): void => {
  console.log(`${H3_SERVER_WHEEL} ${PREFORK_STOPPED} ${RING_EMPTY}`)
}
