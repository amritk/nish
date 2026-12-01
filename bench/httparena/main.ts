// The HttpArena entry: `arenaMain` of server.ts, HTTP/1.1 on 8080, h2c on
// 8082 and HTTP/1.1 over TLS on 8081 in each of one worker a core. See
// README.md.
//
// Usage: main [port] [h2c port] [host] [slots] [workers] [dataset] [tls port]
// [certificate] [key]. Each worker prints `listening <port> <h2c port> <tls
// port>` (-1 with no TLS listener) once it serves, and serves until SIGINT or
// SIGTERM, then exits 0.
import { ArenaServer, arenaMain } from "./server"

export const main = (): i32 =>
  arenaMain(
    process.argv,
    1,
    (worker: i32, port: i32, h2cPort: i32, tlsPort: i32): void => {
      console.log(`listening ${port} ${h2cPort} ${tlsPort}`)
    },
    (worker: i32, server: ArenaServer): void => {
      // A stopped worker has nothing to report.
    }
  )
