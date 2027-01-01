// A server and a client on the loopback address, each a task that waits on
// the kernel's poller for its socket.
import { spawn } from "nish:async"
import { netAddress, netLocalPort, tcpListen } from "nish:net"
import { ask, serve } from "./lib"

export const main = async (): Promise<i32> => {
  const listen = tcpListen("127.0.0.1", 0, 16)
  if (listen < 0) {
    return 1
  }
  const addr: u8[] = new Array<u8>(28)
  if (netAddress(addr, "127.0.0.1", netLocalPort(listen)) < 0) {
    return 2
  }
  spawn(serve(listen))
  await ask(addr)
  return 0
};
