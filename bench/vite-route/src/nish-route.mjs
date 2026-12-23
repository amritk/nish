// What WP97 S4's `nishRoute` will be, by hand and over a synchronous
// `dispatch`: a Web `Request` written as HTTP/1.1 bytes, and the answer's
// bytes read back into a `Response`. Each step is exported so that stages.mjs
// can time it alone.

/** Fields that describe the connection or the framing, which the adapter decides. */
const DROPPED = new Set([
  "connection",
  "content-length",
  "expect",
  "host",
  "keep-alive",
  "proxy-connection",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
])

/** The request as one HTTP/1.1 message; `body` is its whole body. */
export const requestBytes = (req, body) => {
  const url = new URL(req.url)
  let head = `${req.method} ${url.pathname}${url.search} HTTP/1.1\r\nHost: ${url.host}\r\n`
  for (const [name, value] of req.headers) {
    if (!DROPPED.has(name)) {
      head += `${name}: ${value}\r\n`
    }
  }
  if (body.byteLength > 0 || req.body !== null) {
    head += `Content-Length: ${body.byteLength}\r\n`
  }
  head += "\r\n"
  const out = Buffer.allocUnsafe(head.length + body.byteLength)
  // A header value is a ByteString, one byte a character.
  out.write(head, 0, "latin1")
  out.set(new Uint8Array(body), head.length)
  return out
}

/** The `Response` the answer's bytes hold; `method` says whether it has a body. */
export const responseFrom = (bytes, method) => {
  const all = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const end = all.indexOf("\r\n\r\n")
  if (end < 0) {
    throw new Error("dispatch answered no HTTP/1.1 response")
  }
  const [first, ...lines] = all.toString("latin1", 0, end).split("\r\n")
  const status = Number(first.slice(9, 12))
  const headers = new Headers()
  for (const line of lines) {
    const colon = line.indexOf(":")
    headers.append(line.slice(0, colon), line.slice(colon + 1).trim())
  }
  const bodiless = method === "HEAD" || status === 204 || status === 205 || status === 304
  return new Response(bodiless ? null : all.subarray(end + 4), { status, headers })
}

const NO_BODY = new ArrayBuffer(0)

/** The whole body, without touching the stream of a request that has none. */
export const bodyOf = (req) => (req.body === null ? NO_BODY : req.arrayBuffer())

/** A route over an addon: `(req: Request) => Promise<Response>`. */
export const nishRoute = (addon) => async (req) =>
  responseFrom(addon.dispatch(requestBytes(req, await bodyOf(req))), req.method)
