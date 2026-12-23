// The load half of run.mjs: a closed loop over keep-alive connections, in a
// process of its own so that the server's CPU time holds none of it.
//
//   node bench/vite-route/load.mjs          (started by run.mjs, over IPC)
//
// Each message `{ port, name, connections, ms }` runs one case and is answered
// by `{ requests, ns }`. A connection writes its next request when the whole
// answer to the last has arrived, and every answer's status and length are
// checked, so a side that answers wrongly fails instead of looking fast.
import net from "node:net"

const MIB = 1048576

/** The bytes a request body is made of: every value, in a fixed order. */
export const payload = Buffer.from(Uint8Array.from({ length: MIB }, (_, i) => (i * 31 + (i >> 8)) & 255))

/** Each case's request and the body its answer has. */
export const CASES = {
  empty: { method: "GET", path: "/api/hello", body: null, answer: Buffer.from('{"message":"hello"}') },
  upload: { method: "POST", path: "/api/upload", body: payload, answer: Buffer.from(`{"bytes":${MIB}}`) },
  echo: { method: "POST", path: "/api/echo", body: payload, answer: payload },
}

/** The header fields a browser's `fetch` sends, near enough: names and sizes. */
export const FIELDS = {
  accept: "*/*",
  "accept-encoding": "gzip, deflate, br, zstd",
  "accept-language": "en-GB,en;q=0.9",
  referer: "http://localhost/",
  "user-agent":
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36",
}

const wire = ({ method, path, body }) => {
  const fields = { host: "localhost", ...FIELDS }
  if (body !== null) {
    fields["content-type"] = "application/octet-stream"
    fields["content-length"] = body.length
  }
  const lines = Object.entries(fields).map(([k, v]) => `${k}: ${v}\r\n`)
  const head = Buffer.from(`${method} ${path} HTTP/1.1\r\n${lines.join("")}\r\n`)
  return body === null ? head : Buffer.concat([head, body])
}

const run = ({ port, name, connections, ms }) =>
  new Promise((resolve, reject) => {
    const c = CASES[name]
    const request = wire(c)
    let requests = 0
    let open = connections
    const start = process.hrtime.bigint()
    const until = start + BigInt(ms) * 1000000n
    const connect = () => {
      const socket = net.connect({ port, host: "127.0.0.1", noDelay: true }, () => socket.write(request))
      let head = Buffer.alloc(0)
      let left = -1
      let owed = true
      socket.on("error", reject)
      // A server that hangs up mid-answer raises no error, and would leave the run waiting.
      socket.on("close", () => {
        if (owed) {
          reject(new Error(`${name}: the connection closed before its answer was whole`))
        }
      })
      socket.on("data", (chunk) => {
        let rest = chunk.length
        if (left < 0) {
          head = Buffer.concat([head, chunk])
          const end = head.indexOf("\r\n\r\n")
          if (end < 0) {
            return
          }
          const text = head.toString("latin1", 0, end)
          left = Number(/\r\ncontent-length: (\d+)/i.exec(text)?.[1])
          if (!text.startsWith("HTTP/1.1 200 ") || left !== c.answer.length) {
            reject(new Error(`${name}: answered ${text}`))
            return
          }
          rest = head.length - end - 4
          head = Buffer.alloc(0)
        }
        left -= rest
        if (left > 0) {
          return
        }
        left = -1
        requests += 1
        if (process.hrtime.bigint() < until) {
          socket.write(request)
          return
        }
        owed = false
        socket.end()
        open -= 1
        if (open === 0) {
          resolve({ requests, ns: Number(process.hrtime.bigint() - start) })
        }
      })
    }
    for (let i = 0; i < connections; i++) {
      connect()
    }
  })

if (process.send !== undefined) {
  process.on("message", (m) => {
    run(m).then(
      (r) => process.send(r),
      (e) => process.send({ error: String(e) })
    )
  })
  process.on("disconnect", () => process.exit(0))
}
