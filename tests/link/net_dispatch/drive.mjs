// Holds `dispatch` to `serve`. Each case below is one request. It goes over TCP
// to server.ts, and as a buffer to both forms of the addon built from addon.ts:
// `answer`, on this thread, and `answerAsync`, on a pool thread. The three
// answers must be one answer, byte for byte.
//
//   node drive.mjs <addon.node> <server>
//
// Two fields are taken out of serve's answer first, because they are about the
// connection and the host sets them: `Date`, and the `Connection: close` or
// `keep-alive` serve sends when it says what happens to the connection next.
// Everything else is compared, field order included. What `dispatch` does
// differently on purpose is under "Not serve's answer" at the end.
//
// It prints one `name: value` line per case, compared with drive.expected, so
// that two answers that are the same and both wrong are seen too.
import { spawn } from "node:child_process"
import { createRequire } from "node:module"
import net from "node:net"
import path from "node:path"

/** How long one wait may take before it fails by name. */
const PATIENCE = 20_000

const addon = createRequire(import.meta.url)(path.resolve(process.argv[2]))

/** `promise`, or a failure that says what was being waited for. */
const within = (promise, what) => {
  let timer
  const late = new Promise((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`gave up waiting for ${what}`)), PATIENCE)
  })
  return Promise.race([promise, late]).finally(() => clearTimeout(timer))
}

const HEAD_END = Buffer.from("\r\n\r\n")

/** How many bytes the answer at the front of `seen` has, or -1 before its head has ended. */
const answerLength = (seen, method) => {
  const end = seen.indexOf(HEAD_END)
  if (end < 0) {
    return -1
  }
  const head = seen.subarray(0, end).toString("latin1")
  const status = Number(head.split(" ")[1])
  const length = /\r\ncontent-length: (\d+)/i.exec(head)
  const bodiless = method === "HEAD" || status === 204 || status === 304
  return end + 4 + (bodiless || length === null ? 0 : Number(length[1]))
}

/** serve's answer to `request`, on a connection of its own. */
const overTcp = (port, request, name) => {
  const method = request.subarray(0, request.indexOf(" ")).toString("latin1")
  const socket = net.connect(port, "127.0.0.1")
  const answered = new Promise((resolve, reject) => {
    let seen = Buffer.alloc(0)
    socket.on("connect", () => socket.write(request))
    socket.on("data", (chunk) => {
      seen = Buffer.concat([seen, chunk])
      const length = answerLength(seen, method)
      if (length >= 0 && seen.length >= length) {
        // All of it, so that a byte past the answer is a difference.
        resolve(seen)
      }
    })
    // A refusal closes the connection with the rest of the request unread,
    // which can reset it after the answer has arrived.
    socket.on("error", reject)
    socket.on("close", () => reject(new Error(`${name}: closed after ${seen.length} bytes`)))
  })
  return within(answered, `serve's answer to ${name}`).finally(() => socket.destroy())
}

/** serve's answer without the two fields only a connection has. */
const offTheConnection = (answer) => {
  const end = answer.indexOf(HEAD_END)
  const head = answer.subarray(0, end).toString("latin1").split("\r\n")
  const kept = head.filter((line) => !/^(date|connection):/i.test(line))
  return Buffer.concat([Buffer.from(kept.join("\r\n"), "latin1"), answer.subarray(end)])
}

/** An answer as one line: each CR LF reads `|`, and a long body its length. */
const shown = (answer) => {
  const bodyAt = answer.indexOf(HEAD_END) + 4
  const body = answer.subarray(bodyAt)
  const text = body.length > 200 ? `<${body.length} bytes>` : body.toString("latin1")
  return JSON.stringify(answer.subarray(0, bodyAt).toString("latin1").replaceAll("\r\n", "|") + text)
}

const bytes = (...parts) =>
  Buffer.concat(parts.map((part) => (typeof part === "string" ? Buffer.from(part, "latin1") : part)))
const get = (target, fields = "") => bytes(`GET ${target} HTTP/1.1\r\nhost: t\r\n${fields}\r\n`)
const post = (body, target = "/echo") =>
  bytes(`POST ${target} HTTP/1.1\r\nhost: t\r\ncontent-length: ${body.length}\r\n\r\n`, body)
const chunked = (...chunks) =>
  bytes(
    "POST /echo HTTP/1.1\r\nhost: t\r\ntransfer-encoding: chunked\r\n\r\n",
    ...chunks.flatMap((chunk) => [`${chunk.length.toString(16)}\r\n`, chunk, "\r\n"]),
    "0\r\n\r\n"
  )
const everyByte = Buffer.from(Array.from({ length: 256 }, (_unused, n) => n))
const mebibyte = Buffer.alloc(1024 * 1024, everyByte)
/** A request whose fields and the empty line after them are `n` bytes: what `headerBytes` counts. */
const headOf = (n) => {
  const rest = "host: t\r\nx-pad: \r\n\r\n".length
  return get("/", `x-pad: ${"p".repeat(n - rest)}\r\n`)
}
const fields = (n) => get("/", Array.from({ length: n - 1 }, (_unused, i) => `x-${i}: 1\r\n`).join(""))

const STATUSES = [
  ...[200, 201, 204, 206, 299, 301, 302, 304, 400, 403, 404, 405, 408, 413, 414, 426, 431],
  ...[500, 501, 503, 505],
]

const CASES = [
  ["a GET", get("/")],
  ["a query, a field and a param", get("/about/caf%C3%A9?q=1+2", "x-note: hi\r\n")],
  ["a param that is not UTF-8", get("/about/%FF")],
  ["an absolute target", get("http://t/about/a?q=b")],
  ["HTTP/1.0", bytes("GET / HTTP/1.0\r\n\r\n")],
  ["a connection asked to close", get("/", "connection: close\r\n")],
  ["HEAD of a GET route", bytes("HEAD / HTTP/1.1\r\nhost: t\r\n\r\n")],
  ["HEAD of no route", bytes("HEAD /none HTTP/1.1\r\nhost: t\r\n\r\n")],
  ["OPTIONS of a route", bytes("OPTIONS /echo HTTP/1.1\r\nhost: t\r\n\r\n")],
  ["no such route", get("/none")],
  ["no such method on the route", get("/echo")],
  ["an empty body", post(Buffer.alloc(0))],
  ["every byte value", post(everyByte)],
  ["a 1 MiB body", post(mebibyte)],
  ["a chunked body", chunked(Buffer.from("hel"), everyByte, Buffer.from("lo"))],
  ["an empty chunked body", chunked()],
  ["a 1 MiB chunked body", chunked(mebibyte.subarray(0, 7), mebibyte.subarray(7))],
  ["a handler that waits", get("/waits/30")],
  ["a handler past the deadline", get("/late")],
  ["a handler that computes past the deadline, then waits", get("/busy/1100")],
  ...STATUSES.map((status) => [`status ${status}`, get(`/status/${status}`)]),
  ["an answer of responseBytes", get("/bytes/1048576")],
  ["an answer one byte over", get("/bytes/1048577")],
  ["a length below 0", get("/wrong/0")],
  ["a length past the body", get("/wrong/1")],
  ["status 199", get("/wrong/2")],
  ["status 600", get("/wrong/3")],
  ["a type with a line end in it", get("/wrong/4")],
  ["a type of 129 bytes", get("/wrong/5")],
  ["an empty type", get("/wrong/6")],
  ["a header section of headerBytes", headOf(12288)],
  ["a header section one byte over", headOf(12289)],
  ["100 fields", fields(100)],
  ["101 fields", fields(101)],
  ["a target of 8192 bytes", get(`/${"t".repeat(8191)}`)],
  ["a target one byte over", get(`/${"t".repeat(8192)}`)],
  ["a length over bodyBytes", bytes("POST /echo HTTP/1.1\r\nhost: t\r\ncontent-length: 1048577\r\n\r\n")],
  ["chunks over bodyBytes", chunked(mebibyte, Buffer.from("!"))],
  ["no request line", bytes("nonsense\r\n\r\n")],
  ["no host", bytes("GET / HTTP/1.1\r\n\r\n")],
  ["two hosts", get("/", "host: u\r\n")],
  ["a space before the colon", get("/", "x-a : 1\r\n")],
  ["a folded field", get("/", "x-a: 1\r\n 2\r\n")],
  ["a length and chunks", get("/", "content-length: 1\r\ntransfer-encoding: chunked\r\n")],
  ["two lengths", get("/", "content-length: 1\r\ncontent-length: 2\r\n")],
  ["a length that is no number", get("/", "content-length: +1\r\n")],
  ["a coding it does not know", get("/", "transfer-encoding: gzip, chunked\r\n")],
  ["a chunk size that is no number", bytes(chunked().subarray(0, -5), "z\r\n\r\n")],
  ["another version", bytes("GET / HTTP/2.0\r\nhost: t\r\n\r\n")],
]

// Its stdin is a pipe this process holds and never writes, so that it ends with
// this process however that happens.
const server = spawn(path.resolve(process.argv[3]), { stdio: ["pipe", "pipe", "inherit"] })
try {
  const port = await within(
    new Promise((resolve, reject) => {
      server.stdout.once("data", (text) => resolve(Number(text)))
      server.once("error", reject)
      server.once("exit", (code) => reject(new Error(`the server ended with ${code}`)))
    }),
    "the server's port"
  )
  for (const [name, request] of CASES) {
    const served = offTheConnection(await overTcp(port, request, name))
    const here = Buffer.from(addon.answer(request))
    const there = Buffer.from(await within(addon.answerAsync(request), `answerAsync on ${name}`))
    const differs = [
      here.equals(served) ? "" : `; answer: ${shown(here)}`,
      there.equals(served) ? "" : `; answerAsync: ${shown(there)}`,
    ].join("")
    console.log(`${name}: ${shown(served)}${differs}`)
  }

  // `shown` gives a long body's length only, so what it holds is looked at here.
  for (const [name, body] of [
    ["every byte value", everyByte],
    ["a 1 MiB body", mebibyte],
  ]) {
    const answer = Buffer.from(addon.answer(post(body)))
    console.log(`${name} comes back: ${answer.subarray(answer.indexOf(HEAD_END) + 4).equals(body)}`)
  }

  // Twelve requests waiting at once, each on a pool thread, and one on this
  // thread meanwhile: every one gets its own answer. The first waits longest, so
  // it ends last only if the others ran while it waited.
  const waits = Array.from({ length: 12 }, (_unused, n) => (n === 0 ? 600 : 30 + n))
  const ended = []
  const waiting = waits.map((ms) =>
    addon.answerAsync(get(`/waits/${ms}`)).then((answer) => {
      ended.push(ms)
      return answer
    })
  )
  const own = Buffer.from(addon.answer(post(Buffer.from("mine"))))
  const all = await within(Promise.all(waiting), "twelve calls at once")
  const right = all.filter((answer, n) => Buffer.from(answer).toString("latin1").endsWith(`\r\n\r\nwaited ${waits[n]}`))
  console.log(`twelve at once: ${right.length}, and ${shown(own)}`)
  console.log(`the first of them ended last: ${ended[11] === waits[0]}`)

  // Not serve's answer, and why. serve waits for the rest of a request that
  // has not all arrived, and reads what follows one as the next request on the
  // connection. A buffer has neither: nothing more is coming, and only one
  // answer can go back. Both get the answer serve gives a malformed request.
  // serve also counts content types, which is last below, and sends a `server`
  // field when its limits name one: main.ts shows that dispatch does not.
  const refused = offTheConnection(await overTcp(port, bytes("nonsense\r\n\r\n"), "a malformed request"))
  const whole = post(Buffer.from("hello"))
  const cuts = Array.from({ length: whole.length }, (_unused, n) => whole.subarray(0, n))
  const short = cuts.filter((cut) => Buffer.from(addon.answer(cut)).equals(refused))
  console.log(`cut short, answered as malformed: ${short.length} of ${whole.length}`)
  for (const [name, request] of [
    ["one byte after it", bytes(whole, "!")],
    ["a second request after it", bytes(whole, get("/"))],
    ["a second request after a chunked one", bytes(chunked(everyByte), get("/"))],
    ["a second request after one with no body", bytes(get("/"), get("/"))],
  ]) {
    console.log(`${name}, answered as malformed: ${Buffer.from(addon.answer(request)).equals(refused)}`)
  }

  // serve keeps the content types it has sent and refuses a 65th; a call of
  // dispatch keeps nothing for the next. It is last because serve then refuses
  // every new type.
  const status = (answer) => Buffer.from(answer).toString("latin1").split(" ")[1]
  const served = []
  const dispatched = []
  for (let n = 0; n < 65; n++) {
    served.push(status(await overTcp(port, get(`/type/${n}`), `content type ${n}`)))
    dispatched.push(status(addon.answer(get(`/type/${n}`))))
  }
  console.log(`the first and last of 65 content types, serve: ${served[0]} ${served[64]}`)
  console.log(`65 content types answered 200, dispatch: ${dispatched.filter((code) => code === "200").length}`)
} finally {
  server.kill("SIGKILL")
}
