// The handler behind `serve`, on a port the kernel picks. It prints the port
// and serves until drive.mjs, which starts it, kills it.
import { netLocalPort, tcpListen } from "nish:net"
import { ServeStats, serveOn } from "nish/net/serve"
import { caps, handle, routes } from "./handler"

export const main = async (): Promise<i32> => {
  const listener: i32 = tcpListen("127.0.0.1", 0, 64)
  console.log(`${netLocalPort(listener)}`)
  return await serveOn(listener, routes(), caps(), handle, new ServeStats())
}
