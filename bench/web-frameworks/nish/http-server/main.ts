// The web-frameworks entry: `entryMain` of server.ts, HTTP/1.1 on port 3000
// in each of one worker a core. See bench/web-frameworks/README.md.
//
// Usage: main [port] [host] [workers] [slots]. Each worker prints
// `listening <port>` once it serves, and serves until SIGINT or SIGTERM, then
// exits 0.
import { EntryServer, entryMain } from "./server"

export const main = (): i32 =>
  entryMain(
    process.argv,
    1,
    (worker: i32, port: i32): void => {
      console.log(`listening ${port}`)
    },
    (worker: i32, server: EntryServer): void => {
      // A stopped worker has nothing to report.
    }
  )
