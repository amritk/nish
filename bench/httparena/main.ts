// The HttpArena entry: `arenaMain` of server.ts, HTTP/1.1 on 8080, h2c on
// 8082, HTTP/1.1 over TLS on 8081, and HTTP/2 over TLS and HTTP/3 on 8443 in
// each of one worker a core. An h2c port of -1 serves h2c on 8080 beside
// HTTP/1.1, by its preface, and a port of -1 serves h2c alone: the container
// runs one process of each (nish.dockerfile). See README.md.
//
// Usage: main [port] [h2c port] [host] [slots] [workers] [dataset] [tls port]
// [certificate] [key] [h2/h3 port] [static root]. The static root, served at
// /static/*, is /data/static unless given. Each worker prints `listening <port> <h2c
// port> <tls port> <h2/h3 port>` (-1 for a port with no listener) once it
// serves, and serves until SIGINT or SIGTERM, then exits 0.
import { ArenaServer, arenaMain } from "./server"

export const main = (): i32 =>
  arenaMain(
    process.argv,
    1,
    (worker: i32, port: i32, h2cPort: i32, tlsPort: i32, securePort: i32): void => {
      console.log(`listening ${port} ${h2cPort} ${tlsPort} ${securePort}`)
    },
    (worker: i32, server: ArenaServer): void => {
      // A stopped worker has nothing to report.
    }
  )
