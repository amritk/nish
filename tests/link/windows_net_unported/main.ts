import { sleep } from "nish:async"

// The network and the `nish:async` executor are what WP79 S4 ports: until
// then an x86_64-w64-windows-gnu build is refused at each call, naming the
// stage.
export const main = async (): Promise<void> => {
  await sleep(1)
  console.log(`${tcpListen("127.0.0.1", 0, 1)}`)
}
