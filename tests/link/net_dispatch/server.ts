// The handler behind `serve`, on a port the kernel picks. It prints the port
// and serves until drive.mjs, which starts it, kills it, or ends without doing
// so: its end of this program's stdin closes then.
import { readable, spawn } from "nish:async"
import { netLocalPort, tcpListen } from "nish:net"
import { ServeStats, serveOn } from "nish/net/serve"
import { caps, handle, routes } from "./handler"

/** Ends the program when its stdin closes: nothing is ever written to it. */
const endWithStarter = async (): Promise<void> => {
  await readable(0)
  process.exit(0)
}

export const main = async (): Promise<i32> => {
  const listener: i32 = tcpListen("127.0.0.1", 0, 64)
  console.log(`${netLocalPort(listener)}`)
  spawn(endWithStarter())
  return await serveOn(listener, routes(), caps(), handle, new ServeStats())
}
