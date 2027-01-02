// A page server that reads its template from disk on every request, so that an
// edit shows without a restart. Three ways to write the handler:
//   GET /fill   a helper reads the file and copies the page into a byte buffer
//   GET /reply  the helper also takes the server and sends the answer
//   GET /parts  the helper gathers the page in a local array and joins it
import { tcpListenFlags } from "nish:net"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { Router, RouterLimits } from "nish/net/router"

const copy = (text: string, out: u8[]): i32 => {
  const n: i32 = Math.min(toI32(text.length), toI32(out.length))
  for (let k: i32 = 0; k < n; k++) {
    out[k] = toU8(text.charCodeAt(k))
  }
  return n
}

const fill = (path: string, n: i32, out: u8[]): i32 => {
  const r = readFileSync(path)
  if (r.isErr()) {
    return 0
  }
  return copy(`<p>visit ${n}</p>${r.value}`, out)
}

const reply = (server: HttpServer, q: HttpServerRequest, kind: u8[], path: string, n: i32, out: u8[]): void => {
  const r = readFileSync(path)
  if (r.isErr()) {
    server.refuse(q)
    return
  }
  const len: i32 = copy(`<p>visit ${n}</p>${r.value}`, out)
  server.send(q, 200, kind, out, 0, len)
}

const parts = (path: string, n: i32, out: u8[]): i32 => {
  const r = readFileSync(path)
  if (r.isErr()) {
    return 0
  }
  const page: string[] = []
  page.push(`<p>visit ${n}</p>`)
  page.push(r.value)
  return copy(page.join("\n"), out)
}

export const main = (): i32 => {
  const argv: string[] = process.argv
  if (argv.length !== 3) {
    console.log("usage: server <port> <file>")
    return 2
  }
  const port: i32 = toI32(parseInt(argv[1]))
  const path: string = argv[2]
  const listener: i32 = tcpListenFlags("127.0.0.1", port, 1024, 2)
  const router = new Router(new RouterLimits())
  const FILL: i32 = router.add("GET", "/fill")
  const REPLY: i32 = router.add("GET", "/reply")
  const PARTS: i32 = router.add("GET", "/parts")
  const server = new HttpServer(new HttpServerLimits(), router)
  if (listener < 0 || !server.listenHttp1(listener, new Http1Config(), 64)) {
    console.log("listen failed")
    return 1
  }
  console.log("listening")
  const kind: u8[] = new Array<u8>(9)
  copy("text/html", kind)
  const out: u8[] = new Array<u8>(65536)
  let n: i32 = 0
  while (true) {
    server.wait(100)
    while (server.ready()) {
      const q: HttpServerRequest | null = server.take()
      if (q === null) {
        break
      }
      n = (n + 1) % 1000000
      if (q.route === FILL) {
        server.send(q, 200, kind, out, 0, fill(path, n, out))
      } else if (q.route === REPLY) {
        reply(server, q, kind, path, n, out)
      } else if (q.route === PARTS) {
        server.send(q, 200, kind, out, 0, parts(path, n, out))
      } else {
        server.refuse(q)
      }
    }
  }
}
