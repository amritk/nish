// `nish/net/static` over loopback: a fixture directory the program writes,
// served by one `StaticFiles` through `nish/net/http-server` on HTTP/1.1,
// HTTP/2 over TLS, h2c and HTTP/3, and through `nish/net/handler`, with
// scripted clients in the same process.
//
//   1. HTTP/1.1, the whole behaviour: a content type for each of .css .js
//      .html .woff2 .svg .webp .json, and for every other extension and name
//      the one `staticContentType` gives; `index.html` for a directory; ETag,
//      Last-Modified, `nosniff` and `accept-ranges`; 304 by If-None-Match and
//      by If-Modified-Since; 206 for a range and a suffix, 200 for a multipart
//      range and a failed If-Range, 416 for an unsatisfiable or malformed
//      one; HEAD; 405 with its `Allow`; a file past the cache streamed whole
//      and by range.
//   2. Traversal refused: `..`, an encoded `..`, a dotfile, an encoded
//      backslash and NUL all answer not found with `refused` set; a missing
//      file answers not found without it. So does a path whose start or end
//      is -1, what a route without the parameter gives, with `refused` set.
//   3. Precompressed siblings: `br` and `gzip` by q-value, `br` on a tie,
//      `Content-Encoding`, `Vary: Accept-Encoding`, a per-variant ETag, and a
//      range counted in the coded bytes.
//   4. The cache follows the disk: a file rewritten is served new, with a new
//      ETag, also when the new bytes are the old size, and a file removed is
//      not found.
//   5. HTTP/2 over TLS, h2c, HTTP/3 and the handler: a type, a range, a 304,
//      a traversal answered not found with `refused` set, and a file past
//      the cache streamed whole on each; on HTTP/3, every type of item 1, and what an
//      answer keeps in the arena: nothing, once warm.
//   6. Symbolic links, committed in `links/`: one to a file beside it is
//      followed, one out of the root is not found with `refused` set.
//   7. Symbolic links that appear while the server runs, made with `ln`: a
//      file already in the cache that becomes a link out of the root is
//      refused, and so is a directory above one; a `.br` that becomes one is
//      not sent, also when the only way out is a linked directory; a `.br`
//      linked within the root is; and a `.br` rewritten is served new. A
//      `.br` beside a directory of its name is not sent either, and no request
//      leaves a descriptor open.
import { Secret, secret, wipe } from "nish:secret"
import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from "nish:fs"
import { netAddress, netClose, netRead, netWrite, tcpConnect } from "nish:net"
import { Suite } from "nish/testing"
import { HANDLER_REFUSED } from "nish/net/handler"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { H3_FRAME_HEADERS, H3_STREAM_CONTROL, H3_STREAM_QPACK_DECODER, H3_STREAM_QPACK_ENCODER } from "nish/net/http3-frame"
import { QpackEncoder } from "nish/net/qpack"
import { STATIC_NOT_FOUND, StaticFiles, StaticLimits, staticContentType } from "nish/net/static"
import { n32, n64 } from "../net_quic_frame/typed"
import { leafPrivate } from "../net_tls_common/server"
import { Wire, getOf } from "../net_http2/peer"
import { CLIENT_CONTROL, CLIENT_DECODER, CLIENT_ENCODER, H3Limits, h3Cat, h3ClientParams, h3ClientSettings, h3Frame, h3Section, h3Varint } from "../net_http3/peer"
import { textOf } from "../crypto_x509/hex"
import { ZERO } from "../net_tls_record_common/bytes"
import { H2cClient, H2TlsClient, QuicClient, TURNS, h3Answer } from "./client"
import { StaticRig, WWW } from "./rig"

/** What `netRead` answers when nothing is waiting. */
const WOULD_BLOCK: i32 = -11

/** The size of `big.bin`: more than the cache keeps and more than one read. */
const BIG: i32 = 100000

/** The size of `mid.bin`: more than the cache keeps, less than an HTTP/2 stream's first window. */
const MID: i32 = 30000

/** `size` bytes: `a` to `z` over and over. */
const bigBytes = (size: i32): u8[] => {
  const out: u8[] = new Array<u8>(size)
  for (let k: i32 = 0; k < size; k++) {
    out[k] = toU8(97 + (k % 26))
  }
  return out
}

/** Writes `text` to `path`: false when the write fails. */
const put = (path: string, text: string): boolean => writeFileSync(path, text).isOk()

/**
 * Writes the fixture directory, and one file beside it that no path may reach:
 * false when a write fails.
 */
const writeFixtures = (): boolean => {
  mkdirSync("build").isOk()
  mkdirSync("build/link").isOk()
  mkdirSync("build/link/net_static").isOk()
  mkdirSync(WWW).isOk()
  mkdirSync(`${WWW}/sub`).isOk()
  return (
    put(`${WWW}/index.html`, "<h1>home</h1>\n") &&
    put(`${WWW}/page.html`, "<p>page</p>\n") &&
    put(`${WWW}/site.css`, "body{color:red}\n") &&
    put(`${WWW}/app.js`, "console.log(1)\n") &&
    put(`${WWW}/app.js.br`, "BR-js") &&
    put(`${WWW}/app.js.gz`, "GZ-js!") &&
    put(`${WWW}/data.json`, `{"v":1}\n`) &&
    put(`${WWW}/logo.svg`, "<svg/>\n") &&
    put(`${WWW}/img.webp`, "RIFFxxxxWEBP") &&
    put(`${WWW}/font.woff2`, "wOF2xxxx") &&
    put(`${WWW}/empty.txt`, "") &&
    put(`${WWW}/sub/index.html`, "<p>sub</p>\n") &&
    put(`${WWW}/.secret`, "hidden\n") &&
    put(`${WWW}/../outside.txt`, "outside\n") &&
    writeFileSync(`${WWW}/big.bin`, bigBytes(BIG)).isOk() &&
    writeFileSync(`${WWW}/mid.bin`, bigBytes(MID)).isOk()
  )
}

// ---- HTTP/1.1 -------------------------------------------------------------------

/** `head` sent over a fresh HTTP/1.1 connection to `port` (it ends in `Connection: close`); the whole response as text. */
const h1Send = (rig: StaticRig, key: Secret<u8[]>, port: i32, head: string): string => {
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", port)
  const fd: i32 = tcpConnect(addr)
  if (fd < 0) {
    return ""
  }
  const out: u8[] = []
  for (let k: i32 = 0; k < toI32(head.length); k++) {
    out.push(toU8(head.charCodeAt(k)))
  }
  let sent: i32 = 0
  const got: u8[] = []
  const buf: u8[] = new Array<u8>(16384)
  for (let turn: i32 = 0; turn < TURNS; turn++) {
    if (sent < toI32(out.length)) {
      const w: i32 = netWrite(fd, out, sent, toI32(out.length) - sent)
      if (w > 0) {
        sent = sent + w
      }
    }
    rig.step(n32(5), key, null, null)
    let n: i32 = netRead(fd, buf, ZERO, toI32(buf.length))
    while (n > 0) {
      for (let k: i32 = 0; k < n; k++) {
        got.push(buf[k])
      }
      n = netRead(fd, buf, ZERO, toI32(buf.length))
    }
    if (n !== WOULD_BLOCK && n <= 0) {
      break
    }
  }
  netClose(fd)
  return textOf(got)
}

/** `method path` with `fields` (each ending `\r\n`) over HTTP/1.1 to `port`; the response. */
const h1 = (rig: StaticRig, key: Secret<u8[]>, port: i32, method: string, path: string, fields: string): string =>
  h1Send(rig, key, port, `${method} ${path} HTTP/1.1\r\nHost: localhost\r\n${fields}Connection: close\r\n\r\n`)

/** The status code of an HTTP/1.1 response, or "" for none. */
const statusOf = (response: string): string => (response.startsWith("HTTP/1.1 ") ? response.substring(9, 12) : "")

/** The body of an HTTP/1.1 response: what follows its head. */
const bodyOf = (response: string): string => {
  const at: i32 = response.indexOf("\r\n\r\n")
  return at < 0 ? "" : response.substring(at + 4, toI32(response.length))
}

/** Whether `text` holds `name` (lowercase ASCII) at `at`, in either case. */
const nameAt = (text: string, at: i32, name: string): boolean => {
  for (let k: i32 = 0; k < toI32(name.length); k++) {
    const c: i32 = toI32(text.charCodeAt(at + k))
    const lower: i32 = c >= 65 && c <= 90 ? c + 32 : c
    if (lower !== toI32(name.charCodeAt(k))) {
      return false
    }
  }
  return true
}

/** The value of field `name` (lowercase) in an HTTP/1.1 response's head, in whatever case the server wrote it, or "" when it has none. */
const fieldOf = (response: string, name: string): string => {
  const end: i32 = response.indexOf("\r\n\r\n")
  let at: i32 = response.indexOf("\r\n")
  while (at >= 0 && at < end) {
    const from: i32 = at + 2
    const next: i32 = response.indexOf("\r\n", from)
    const colon: i32 = from + toI32(name.length)
    if (next - from > toI32(name.length) + 1 && nameAt(response, from, name) && response.charCodeAt(colon) === 58) {
      return response.substring(colon + 2, next)
    }
    at = next
  }
  return ""
}

/** One check of a response's status, body and fields at once, with every difference in its failure. */
const expect = (t: Suite, name: string, response: string, status: string, body: string, fields: string[]): void => {
  let got: string = `${statusOf(response)} ${bodyOf(response)}`
  let want: string = `${status} ${body}`
  for (let k: i32 = 0; k + 1 < toI32(fields.length); k += 2) {
    got = `${got} | ${fields[k]}=${fieldOf(response, fields[k])}`
    want = `${want} | ${fields[k]}=${fields[k + 1]}`
  }
  t.eqStr(name, got, want)
}

/** A file of each extension the stage names. */
const typeNames = (): string[] => ["site.css", "app.js", "page.html", "font.woff2", "logo.svg", "img.webp", "data.json"]

/** The Content-Type of each of `typeNames`. */
const typeValues = (): string[] => [
  "text/css; charset=utf-8",
  "text/javascript; charset=utf-8",
  "text/html; charset=utf-8",
  "font/woff2",
  "image/svg+xml",
  "image/webp",
  "application/json",
]

/** The bytes `writeFixtures` gives each of `typeNames`. */
const typeBodies = (): string[] => ["body{color:red}\n", "console.log(1)\n", "<p>page</p>\n", "wOF2xxxx", "<svg/>\n", "RIFFxxxxWEBP", `{"v":1}\n`]

/** A content type for each extension the stage names. */
const typeChecks = (t: Suite, rig: StaticRig, key: Secret<u8[]>): void => {
  const port: i32 = rig.h2.h1Port
  const names: string[] = typeNames()
  const types: string[] = typeValues()
  for (let k: i32 = 0; k < toI32(names.length); k++) {
    const r: string = h1(rig, key, port, "GET", `/static/${names[k]}`, "")
    t.eqStr(`.${names[k].substring(names[k].indexOf(".") + 1, toI32(names[k].length))}: 200 as ${types[k]}`, `${statusOf(r)} ${fieldOf(r, "content-type")}`, `200 ${types[k]}`)
  }
}

/**
 * The type a file is served with is the one `staticContentType` names, for
 * every extension of its table and for the names no extension decides: the
 * server finds the type by its own walk of the table, over the bytes it has.
 */
const typeAgreement = (t: Suite, rig: StaticRig, key: Secret<u8[]>): void => {
  const port: i32 = rig.h2.h1Port
  const known: string[] = [
    "a.html", "a.htm", "a.css", "a.js", "a.mjs", "a.json", "a.map", "a.svg", "a.webp", "a.woff2", "a.woff",
    "a.png", "a.jpg", "a.jpeg", "a.gif", "a.ico", "a.avif", "a.txt", "a.wasm", "a.xml", "a.pdf", "a.mp4",
    "b.HtMl", "b.JPEG", "b.tar.js"
  ]
  const unknown: string[] = ["plain", "dot.", "a.unknown", "a.htmlx", "a.ht", "a.text", "v1.html/plain"]
  mkdirSync(`${WWW}/types`).isOk()
  mkdirSync(`${WWW}/types/v1.html`).isOk()
  let wrong: string = ""
  for (const name of known) {
    wrong = `${wrong}${typeDiffers(rig, key, port, name, false)}`
  }
  t.eqStr("each known extension is served as staticContentType names it", wrong, "")
  wrong = ""
  for (const name of unknown) {
    wrong = `${wrong}${typeDiffers(rig, key, port, name, true)}`
  }
  t.eqStr("no extension, a trailing dot and an unknown one are served as staticContentType names them", wrong, "")
}

/**
 * What is wrong with the type `types/<name>` is served with, or "". Only an
 * `octets` name may be `application/octet-stream`, so the two cannot agree
 * by both losing a row.
 */
const typeDiffers = (rig: StaticRig, key: Secret<u8[]>, port: i32, name: string, octets: boolean): string => {
  if (!put(`${WWW}/types/${name}`, "x")) {
    return `${name}: not written; `
  }
  const r: string = h1(rig, key, port, "GET", `/static/types/${name}`, "")
  const want: string = staticContentType(`types/${name}`)
  const got: string = fieldOf(r, "content-type")
  return statusOf(r) === "200" && got === want && (want === "application/octet-stream") === octets ? "" : `${name}: ${statusOf(r)} ${got}, not ${want}; `
}

/** Waits `ms` milliseconds of wall-clock time. */
const pause = (ms: i64): void => {
  const until: i64 = toI64(Date.now()) + ms
  while (toI64(Date.now()) < until) {}
}

/** Two ASCII digits of `text` at `at` as a number. */
const twoDigits = (text: string, at: i32): i64 => toI64((toI32(text.charCodeAt(at)) - 48) * 10 + toI32(text.charCodeAt(at + 1)) - 48)

/** The second of the day an IMF-fixdate names (`Sun, 06 Nov 1994 08:49:37 GMT`), or -1 for another shape. */
const secondOfDay = (date: string): i64 =>
  toI32(date.length) === 29 ? twoDigits(date, 17) * 3600 + twoDigits(date, 20) * 60 + twoDigits(date, 23) : toI64(-1)

/**
 * `If-Range` with the date of a file written this second: two versions within
 * one second share the date, so it is not a validator and the whole file is
 * sent. Tried again unless both the file's stamp and the request fell in the
 * same second: the kernel's file clock can lag `Date.now()` into the second
 * before, and then the date is a validator and a 206 is right.
 */
const sameSecondCheck = (t: Suite, rig: StaticRig, key: Secret<u8[]>): void => {
  let judged = false
  for (let attempt: i32 = 0; attempt < 5 && !judged; attempt++) {
    // Early in a second, so the request most likely ends within it.
    while (toI64(Date.now()) % 1000 < 20 || toI64(Date.now()) % 1000 > 400) {}
    const second: i64 = toI64(Date.now()) / 1000
    if (writeFileSync(`${WWW}/fresh.txt`, `fresh ${attempt}\n`).isErr()) {
      t.ok("fresh.txt is written", false)
      return
    }
    const modified: string = fieldOf(h1(rig, key, rig.h2.h1Port, "GET", "/static/fresh.txt", ""), "last-modified")
    const r: string = h1(rig, key, rig.h2.h1Port, "GET", "/static/fresh.txt", `Range: bytes=0-3\r\nIf-Range: ${modified}\r\n`)
    if (toI64(Date.now()) / 1000 === second && secondOfDay(modified) === second % 86400) {
      judged = true
      t.ok("If-Range with the date of a file changed this second: the whole file", statusOf(r) === "200" && bodyOf(r) === `fresh ${attempt}\n`)
    }
  }
  t.ok("the same-second If-Range check ran within one second", judged)
}

/** Validators, conditional requests, ranges, HEAD and 405 over HTTP/1.1. */
const h1Checks = (t: Suite, rig: StaticRig, key: Secret<u8[]>): void => {
  const port: i32 = rig.h2.h1Port
  expect(t, "a directory serves its index.html", h1(rig, key, port, "GET", "/static/", ""), "200", "<h1>home</h1>\n", ["content-type", "text/html; charset=utf-8", "content-length", "14"])
  expect(t, "a subdirectory's trailing slash serves its index.html", h1(rig, key, port, "GET", "/static/sub/", ""), "200", "<p>sub</p>\n", [])
  const css: string = h1(rig, key, port, "GET", "/static/site.css", "")
  const etag: string = fieldOf(css, "etag")
  const modified: string = fieldOf(css, "last-modified")
  t.ok("a strong ETag, quoted, of the size and the modification time", etag.startsWith(`"10-`) && etag.endsWith(`"`) && !etag.startsWith("W/"))
  t.ok("Last-Modified as an IMF-fixdate", modified.endsWith(" GMT") && toI32(modified.length) === 29)
  expect(t, "nosniff and byte ranges offered", css, "200", "body{color:red}\n", ["x-content-type-options", "nosniff", "accept-ranges", "bytes"])
  expect(t, "If-None-Match with the ETag: 304, no body, the ETag again", h1(rig, key, port, "GET", "/static/site.css", `If-None-Match: ${etag}\r\n`), "304", "", ["etag", etag, "content-length", ""])
  expect(t, "If-None-Match in a list, weak: still 304", h1(rig, key, port, "GET", "/static/site.css", `If-None-Match: "x", W/${etag}\r\n`), "304", "", [])
  expect(t, "If-None-Match: * is 304", h1(rig, key, port, "GET", "/static/site.css", "If-None-Match: *\r\n"), "304", "", [])
  expect(t, "If-None-Match with another tag: 200", h1(rig, key, port, "GET", "/static/site.css", `If-None-Match: "nope"\r\n`), "200", "body{color:red}\n", [])
  expect(t, "If-Modified-Since the Last-Modified: 304", h1(rig, key, port, "GET", "/static/site.css", `If-Modified-Since: ${modified}\r\n`), "304", "", [])
  expect(t, "If-Modified-Since long before: 200", h1(rig, key, port, "GET", "/static/site.css", "If-Modified-Since: Sun, 06 Nov 1994 08:49:37 GMT\r\n"), "200", "body{color:red}\n", [])
  expect(t, "If-Modified-Since not a date: ignored, 200", h1(rig, key, port, "GET", "/static/site.css", "If-Modified-Since: yesterday\r\n"), "200", "body{color:red}\n", [])
  expect(t, "Range bytes=5-9: 206 with its Content-Range", h1(rig, key, port, "GET", "/static/site.css", "Range: bytes=5-9\r\n"), "206", "color", ["content-range", "bytes 5-9/16", "content-length", "5"])
  expect(t, "Range bytes=11-: to the end", h1(rig, key, port, "GET", "/static/site.css", "Range: bytes=11-\r\n"), "206", "red}\n", ["content-range", "bytes 11-15/16"])
  expect(t, "Range bytes=-2: the last two", h1(rig, key, port, "GET", "/static/site.css", "Range: bytes=-2\r\n"), "206", "}\n", ["content-range", "bytes 14-15/16"])
  expect(t, "Range past the end is clamped", h1(rig, key, port, "GET", "/static/site.css", "Range: bytes=14-99\r\n"), "206", "}\n", ["content-range", "bytes 14-15/16"])
  expect(t, "a multipart Range is answered whole", h1(rig, key, port, "GET", "/static/site.css", "Range: bytes=0-1,4-5\r\n"), "200", "body{color:red}\n", [])
  expect(t, "a Range in another unit is ignored", h1(rig, key, port, "GET", "/static/site.css", "Range: lines=1-2\r\n"), "200", "body{color:red}\n", [])
  expect(t, "If-Range with the ETag: the range", h1(rig, key, port, "GET", "/static/site.css", `Range: bytes=0-3\r\nIf-Range: ${etag}\r\n`), "206", "body", [])
  // A date validates only a file unchanged for a second or more: wait that long since the fixture wrote it.
  pause(1100)
  expect(t, "If-Range with the date: the range", h1(rig, key, port, "GET", "/static/site.css", `Range: bytes=0-3\r\nIf-Range: ${modified}\r\n`), "206", "body", [])
  expect(t, "If-Range with another tag: the whole file", h1(rig, key, port, "GET", "/static/site.css", `Range: bytes=0-3\r\nIf-Range: "old"\r\n`), "200", "body{color:red}\n", [])
  expect(t, "bad Range: a start past the end is 416 with bytes */size", h1(rig, key, port, "GET", "/static/site.css", "Range: bytes=50-60\r\n"), "416", "", ["content-range", "bytes */16", "content-length", "0"])
  expect(t, "bad Range: not a number is 416", h1(rig, key, port, "GET", "/static/site.css", "Range: bytes=a-b\r\n"), "416", "", [])
  expect(t, "bad Range: a last before the first is 416", h1(rig, key, port, "GET", "/static/site.css", "Range: bytes=9-5\r\n"), "416", "", [])
  expect(t, "bad Range: an empty suffix is 416", h1(rig, key, port, "GET", "/static/site.css", "Range: bytes=-0\r\n"), "416", "", [])
  expect(t, "bad Range: a number of 19 digits is 416", h1(rig, key, port, "GET", "/static/site.css", "Range: bytes=1234567890123456789-\r\n"), "416", "", ["content-range", "bytes */16"])
  expect(t, "bad Range: any range of an empty file is 416 with bytes */0", h1(rig, key, port, "GET", "/static/empty.txt", "Range: bytes=0-\r\n"), "416", "", ["content-range", "bytes */0"])
  expect(t, "HEAD: the length and no body", h1(rig, key, port, "HEAD", "/static/site.css", ""), "200", "", ["content-length", "16", "etag", etag])
  expect(t, "POST: 405 with Allow: GET, HEAD", h1(rig, key, port, "POST", "/static/site.css", "Content-Length: 0\r\n"), "405", "", ["allow", "GET, HEAD"])
  const big: string = h1(rig, key, port, "GET", "/static/big.bin", "")
  t.ok("a file past the cache streams whole", statusOf(big) === "200" && fieldOf(big, "content-length") === `${BIG}` && toI32(bodyOf(big).length) === BIG && bodyOf(big).startsWith("abcdefghijklmnopqrstuvwxyzabc") && bodyOf(big).endsWith("wxyzabcd"))
  expect(t, "and by range across a read", h1(rig, key, port, "GET", "/static/big.bin", "Range: bytes=65530-65541\r\n"), "206", "klmnopqrstuv", ["content-range", `bytes 65530-65541/${BIG}`])
}

/** Paths that leave the root, or name what it hides, are refused; a missing file is only missing. */
const traversalChecks = (t: Suite, rig: StaticRig, key: Secret<u8[]>): void => {
  const port: i32 = rig.h2.h1Port
  const paths: string[] = [
    "/static/../outside.txt",
    "/static/sub/../../outside.txt",
    "/static/%2e%2e/outside.txt",
    "/static/%2E%2E%2Foutside.txt",
    "/static/sub%2f..%2f..%2foutside.txt",
    "/static/.secret",
    "/static/%2esecret",
    "/static/sub%5c..%5c..%5coutside.txt",
    "/static/site.css%00.js",
    "/static/sub//index.html",
    "/static/%ZZ",
  ]
  for (let k: i32 = 0; k < toI32(paths.length); k++) {
    const r: string = h1(rig, key, port, "GET", paths[k], "")
    t.ok(`traversal refused: ${paths[k]} is 404 and refused`, statusOf(r) === "404" && rig.files.refused && r.indexOf("outside") < 0 && r.indexOf("hidden") < 0)
  }
  const missing: string = h1(rig, key, port, "GET", "/static/nope.css", "")
  t.ok("a missing file is 404, not refused", statusOf(missing) === "404" && !rig.files.refused)
  // What `paramStart` and `paramEnd` answer for a parameter the route lacks: never the index, never a file.
  const names: string[] = ["", "start", "end", "start and end"]
  for (let k: i32 = 1; k < toI32(names.length); k++) {
    rig.missingParam = k
    const plain: string = h1(rig, key, port, "GET", "/static/site.css", "")
    t.ok(`a path whose ${names[k]} is -1 is 404 and refused`, statusOf(plain) === "404" && rig.files.refused)
    const handled: string = h1(rig, key, rig.handlerPort, "GET", "/static/site.css", "")
    t.ok(`and on the handler`, statusOf(handled) === "404" && rig.files.refused)
  }
  rig.missingParam = 0
}

/** `app.js.br` and `app.js.gz` beside `app.js`, chosen by `Accept-Encoding`. */
const precompressedChecks = (t: Suite, rig: StaticRig, key: Secret<u8[]>): void => {
  const port: i32 = rig.h2.h1Port
  const plain: string = h1(rig, key, port, "GET", "/static/app.js", "")
  const etag: string = fieldOf(plain, "etag")
  expect(t, "no Accept-Encoding: the file as it is, with Vary", plain, "200", "console.log(1)\n", ["content-encoding", "", "vary", "accept-encoding"])
  const br: string = h1(rig, key, port, "GET", "/static/app.js", "Accept-Encoding: gzip, deflate, br\r\n")
  expect(t, "br offered: app.js.br as br, the type of app.js", br, "200", "BR-js", ["content-encoding", "br", "content-type", "text/javascript; charset=utf-8", "vary", "accept-encoding", "content-length", "5"])
  t.ok("each variant has its own ETag", fieldOf(br, "etag").endsWith(`-br"`) && fieldOf(br, "etag") !== etag)
  const gz: string = h1(rig, key, port, "GET", "/static/app.js", "Accept-Encoding: gzip\r\n")
  expect(t, "gzip offered: app.js.gz as gzip", gz, "200", "GZ-js!", ["content-encoding", "gzip"])
  t.ok("and gzip's ETag differs from br's", fieldOf(gz, "etag").endsWith(`-gz"`))
  expect(t, "x-gzip counts as gzip", h1(rig, key, port, "GET", "/static/app.js", "Accept-Encoding: x-gzip\r\n"), "200", "GZ-js!", ["content-encoding", "gzip"])
  expect(t, "the higher q wins: gzip;q=0.8 over br;q=0.5", h1(rig, key, port, "GET", "/static/app.js", "Accept-Encoding: br;q=0.5, gzip;q=0.8\r\n"), "200", "GZ-js!", ["content-encoding", "gzip"])
  expect(t, "a tie goes to br", h1(rig, key, port, "GET", "/static/app.js", "Accept-Encoding: gzip, br\r\n"), "200", "BR-js", ["content-encoding", "br"])
  expect(t, "br;q=0 refuses br", h1(rig, key, port, "GET", "/static/app.js", "Accept-Encoding: br;q=0, gzip;q=0\r\n"), "200", "console.log(1)\n", ["content-encoding", ""])
  expect(t, "identity preferred over a coding", h1(rig, key, port, "GET", "/static/app.js", "Accept-Encoding: br;q=0.2, identity\r\n"), "200", "console.log(1)\n", ["content-encoding", ""])
  expect(t, "* covers br", h1(rig, key, port, "GET", "/static/app.js", "Accept-Encoding: *\r\n"), "200", "BR-js", ["content-encoding", "br"])
  expect(t, "a range counts the coded bytes", h1(rig, key, port, "GET", "/static/app.js", "Accept-Encoding: br\r\nRange: bytes=0-1\r\n"), "206", "BR", ["content-encoding", "br", "content-range", "bytes 0-1/5"])
  expect(t, "If-None-Match with br's ETag: 304 for br", h1(rig, key, port, "GET", "/static/app.js", `Accept-Encoding: br\r\nIf-None-Match: ${fieldOf(br, "etag")}\r\n`), "304", "", ["vary", "accept-encoding"])
  expect(t, "and 200 for the file as it is", h1(rig, key, port, "GET", "/static/app.js", `If-None-Match: ${fieldOf(br, "etag")}\r\n`), "200", "console.log(1)\n", [])
  expect(t, "a file with no sibling is sent as it is", h1(rig, key, port, "GET", "/static/site.css", "Accept-Encoding: br, gzip\r\n"), "200", "body{color:red}\n", ["content-encoding", ""])
}

/** The cache follows the disk: a rewrite is served new, a removal is not found. */
const changedChecks = (t: Suite, rig: StaticRig, key: Secret<u8[]>): void => {
  const port: i32 = rig.h2.h1Port
  const first: string = h1(rig, key, port, "GET", "/static/data.json", "")
  expect(t, "data.json served, and cached", first, "200", `{"v":1}\n`, [])
  expect(t, "again from the cache", h1(rig, key, port, "GET", "/static/data.json", ""), "200", `{"v":1}\n`, [])
  if (writeFileSync(`${WWW}/data.json`, `{"v":22}\n`).isErr()) {
    t.ok("data.json is rewritten", false)
    return
  }
  const second: string = h1(rig, key, port, "GET", "/static/data.json", "")
  expect(t, "changed file: rewritten, the new bytes are served", second, "200", `{"v":22}\n`, ["content-length", "9"])
  t.ok("changed file: with a new ETag", fieldOf(second, "etag") !== fieldOf(first, "etag") && fieldOf(second, "etag").startsWith(`"9-`))
  expect(t, "changed file: the old ETag no longer matches", h1(rig, key, port, "GET", "/static/data.json", `If-None-Match: ${fieldOf(first, "etag")}\r\n`), "200", `{"v":22}\n`, [])
  // The same size again: only the modification time tells the cache the bytes moved.
  pause(20)
  if (writeFileSync(`${WWW}/data.json`, `{"v":33}\n`).isErr()) {
    t.ok("data.json is rewritten at the same size", false)
    return
  }
  const third: string = h1(rig, key, port, "GET", "/static/data.json", "")
  expect(t, "changed file: rewritten at the same size, the new bytes are served", third, "200", `{"v":33}\n`, ["content-length", "9"])
  t.ok("changed file: at the same size, with a new ETag", fieldOf(third, "etag") !== fieldOf(second, "etag") && fieldOf(third, "etag").startsWith(`"9-`))
  unlinkSync(`${WWW}/data.json`).isOk()
  const gone: string = h1(rig, key, port, "GET", "/static/data.json", "")
  t.ok("changed file: removed, it is not found", statusOf(gone) === "404" && !rig.files.refused)
  // Put back, so the carriers after this ask for every type.
  t.ok("data.json is written again", put(`${WWW}/data.json`, `{"v":1}\n`))
}

// ---- HTTP/2, HTTP/3 and the handler ------------------------------------------------

/** The four requests every other carrier is asked, on streams 1, 3, 5 and 7: a type, a range, a 304 and a traversal. */
const fourRequests = (wire: Wire, etag: string): void => {
  const none: i32[] = []
  const noValues: i64[] = []
  wire.preface()
  wire.settings(none, noValues)
  wire.settingsAck()
  wire.headers(n32(1), getOf("/static/site.css"), H2_FLAG_END_STREAM)
  const range: string[] = getOf("/static/site.css")
  range.push("range")
  range.push("bytes=5-9")
  wire.headers(n32(3), range, H2_FLAG_END_STREAM)
  const conditional: string[] = getOf("/static/site.css")
  conditional.push("if-none-match")
  conditional.push(etag)
  wire.headers(n32(5), conditional, H2_FLAG_END_STREAM)
  wire.headers(n32(7), getOf("/static/%2e%2e/outside.txt"), H2_FLAG_END_STREAM)
}

/** The frames of `fourRequests`' answers, checked. */
const h2Answers = (t: Suite, name: string, frames: string): void => {
  t.ok(`${name}: a GET of site.css, 200 as text/css with its body`, frames.indexOf("HEADERS 1 :status=200 ") >= 0 && frames.indexOf(" content-type=text/css; charset=utf-8 ") >= 0 && frames.indexOf(`DATA 1 16 "body{color:red}\n"`) >= 0)
  t.ok(`${name}: a range, 206 with its Content-Range`, frames.indexOf("HEADERS 3 :status=206 ") >= 0 && frames.indexOf("content-range=bytes 5-9/16") >= 0 && frames.indexOf(`DATA 3 5 "color"`) >= 0)
  t.ok(`${name}: If-None-Match, 304 with no body`, frames.indexOf("HEADERS 5 end :status=304 ") >= 0 && frames.indexOf("DATA 5 ") < 0)
  t.ok(`${name}: a traversal, 404`, frames.indexOf("HEADERS 7 :status=404 ") >= 0 && frames.indexOf("outside") < 0)
}

/** The DATA bytes a frame log shows on `stream`, and ` end` when one of its frames ended it. */
const dataOn = (frames: string, stream: i32): string => {
  const prefix: string = `DATA ${stream} `
  let total: i32 = 0
  let ended: string = ""
  let rest: string = frames
  while (toI32(rest.length) > 0) {
    const cut: i32 = rest.indexOf("; ")
    const part: string = cut < 0 ? rest : rest.substring(0, cut)
    rest = cut < 0 ? "" : rest.substring(cut + 2, toI32(rest.length))
    if (part.startsWith(prefix)) {
      let at: i32 = toI32(prefix.length)
      let n: i32 = 0
      while (at < toI32(part.length) && toI32(part.charCodeAt(at)) >= 48 && toI32(part.charCodeAt(at)) <= 57) {
        n = n * 10 + toI32(part.charCodeAt(at)) - 48
        at++
      }
      total += n
      if (part.endsWith(" end")) {
        ended = " end"
      }
    }
  }
  return `${total}${ended}`
}

const h2Checks = (t: Suite, rig: StaticRig, key: Secret<u8[]>, etag: string): void => {
  const h2 = new H2TlsClient(rig)
  t.ok("HTTP/2 over TLS: the handshake, h2", h2.handshake(rig.h2.port, key) && h2.verified)
  const refused: i32 = rig.refused
  fourRequests(h2.wire, etag)
  h2.flush(key, null, null)
  h2Answers(t, "HTTP/2 over TLS", h2.awaitFrames(n32(13), key, null, null))
  t.eqI32("HTTP/2 over TLS: the traversal is refused, not only missing", rig.refused - refused, 1)
  h2.wire.headers(n32(9), getOf("/static/mid.bin"), H2_FLAG_END_STREAM)
  h2.flush(key, null, null)
  let frames: string = ""
  for (let k: i32 = 0; k < 20 && !dataOn(frames, 9).endsWith(" end"); k++) {
    frames = `${frames}; ${h2.awaitFrames(n32(1), key, null, null)}`
  }
  t.eqStr("HTTP/2 over TLS: a file past the cache streams whole", `${frames.indexOf("HEADERS 9 :status=200 ") >= 0} ${frames.indexOf(`content-length=${MID}`) >= 0} ${dataOn(frames, 9)}`, `true true ${MID} end`)
}

const h2cChecks = (t: Suite, rig: StaticRig, key: Secret<u8[]>, etag: string): void => {
  const c = new H2cClient(rig)
  t.ok("h2c: a connection", c.connect(rig.h2.h2cPort))
  const refused: i32 = rig.refused
  fourRequests(c.wire, etag)
  c.flush(key)
  h2Answers(t, "h2c", c.awaitFrames(n32(13), key))
  t.eqI32("h2c: the traversal is refused, not only missing", rig.refused - refused, 1)
  c.wire.headers(n32(9), getOf("/static/mid.bin"), H2_FLAG_END_STREAM)
  c.flush(key)
  let frames: string = ""
  for (let k: i32 = 0; k < 20 && !dataOn(frames, 9).endsWith(" end"); k++) {
    frames = `${frames}; ${c.awaitFrames(n32(1), key)}`
  }
  t.eqStr("h2c: a file past the cache streams whole", `${frames.indexOf("HEADERS 9 :status=200 ") >= 0} ${frames.indexOf(`content-length=${MID}`) >= 0} ${dataOn(frames, 9)}`, `true true ${MID} end`)
}

/** The HEADERS frame of an HTTP/3 GET of `path` with `names`/`values`. */
const h3Get = (path: string, names: string[], values: string[]): u8[] => {
  const allNames: string[] = [":method", ":scheme", ":authority", ":path"]
  const allValues: string[] = ["GET", "https", "localhost", path]
  for (let k: i32 = 0; k < toI32(names.length) && k < toI32(values.length); k++) {
    allNames.push(names[k])
    allValues.push(values[k])
  }
  return h3Frame(H3_FRAME_HEADERS, h3Section(new QpackEncoder(), allNames, allValues))
}

const h3Checks = (t: Suite, rig: StaticRig, key: Secret<u8[]>, etag: string): void => {
  const h3 = new QuicClient(rig)
  t.ok("HTTP/3: the handshake, h3", h3.connect("h3", h3ClientParams(new H3Limits()), key))
  h3.send(CLIENT_CONTROL, h3Cat([h3Varint(H3_STREAM_CONTROL), h3ClientSettings(n64(-1))]), false)
  h3.send(CLIENT_ENCODER, h3Varint(H3_STREAM_QPACK_ENCODER), false)
  h3.send(CLIENT_DECODER, h3Varint(H3_STREAM_QPACK_DECODER), false)
  const none: string[] = []
  h3.send(n64(0), h3Get("/static/site.css", none, none), true)
  h3.turnUntil(key, n64(0), false)
  const css = h3Answer(h3.stream(n64(0)))
  t.eqStr("HTTP/3: a GET of site.css, 200 as text/css with its body", `${css.status} ${css.body} ${css.fields.indexOf("content-type=text/css; charset=utf-8") >= 0}`, "200 body{color:red}\n true")
  h3.send(n64(4), h3Get("/static/site.css", ["range"], ["bytes=5-9"]), true)
  h3.turnUntil(key, n64(4), false)
  const range = h3Answer(h3.stream(n64(4)))
  t.eqStr("HTTP/3: a range, 206 with its Content-Range", `${range.status} ${range.body} ${range.fields.indexOf("content-range=bytes 5-9/16") >= 0}`, "206 color true")
  h3.send(n64(8), h3Get("/static/site.css", ["if-none-match"], [etag]), true)
  h3.turnUntil(key, n64(8), false)
  const same = h3Answer(h3.stream(n64(8)))
  t.eqStr("HTTP/3: If-None-Match, 304 with no body", `${same.status} ${same.body}`, "304 ")
  const refused: i32 = rig.refused
  h3.send(n64(12), h3Get("/static/%2e%2e/outside.txt", none, none), true)
  h3.turnUntil(key, n64(12), false)
  const out = h3Answer(h3.stream(n64(12)))
  t.ok("HTTP/3: a traversal, 404", out.status === "404" && out.body.indexOf("outside") < 0)
  t.eqI32("HTTP/3: the traversal is refused, not only missing", rig.refused - refused, 1)
  const br = h3Get("/static/app.js", ["accept-encoding"], ["br"])
  h3.send(n64(16), br, true)
  h3.turnUntil(key, n64(16), false)
  const coded = h3Answer(h3.stream(n64(16)))
  t.eqStr("HTTP/3: app.js.br as br", `${coded.status} ${coded.body} ${coded.fields.indexOf("content-encoding=br") >= 0}`, "200 BR-js true")
  // Every other type, on streams 20 to 40.
  const names: string[] = typeNames()
  const types: string[] = typeValues()
  const bodies: string[] = typeBodies()
  for (let k: i32 = 1; k < toI32(names.length); k++) {
    const id: i64 = toI64(16 + 4 * k)
    h3.send(n64(id), h3Get(`/static/${names[k]}`, none, none), true)
    h3.turnUntil(key, n64(id), false)
    const x = h3Answer(h3.stream(n64(id)))
    t.eqStr(`HTTP/3: a GET of ${names[k]}, 200 as ${types[k]} with its body`, `${x.status} ${x.body} ${x.fields.indexOf(`content-type=${types[k]}`) >= 0}`, `200 ${bodies[k]} true`)
  }
  // The client acknowledges only when it sends, so an empty packet after
  // each turn carries the ACK that opens the server's congestion window.
  h3.send(n64(44), h3Get("/static/big.bin", none, none), true)
  const ackOnly: u8[] = []
  for (let k: i32 = 0; k < 200 && !h3.stream(n64(44)).fin && h3.stream(n64(44)).reset < 0; k++) {
    h3.turnUntil(key, n64(-1), false)
    h3.packet(ackOnly)
  }
  const big = h3Answer(h3.stream(n64(44)))
  t.eqStr("HTTP/3: a file past the cache streams whole", `${big.status} ${big.body.length} ${big.body.startsWith("abcdefghijklmnopqrstuvwxyzabc")} ${big.body.endsWith("wxyzabcd")}`, `200 ${BIG} true true`)
  // Streams 48 to 76: a file, a range of it, a 304 and a coded file, twice.
  // The first round warms the cache and the field lists, so only the second counts.
  let warm: i64 = 0
  let right: i32 = 0
  for (let k: i32 = 0; k < 8; k++) {
    if (k === 4) {
      warm = rig.kept
    }
    const id: i64 = toI64(48 + 4 * k)
    const turn: i32 = k & 3
    const path: string = turn === 3 ? "/static/app.js" : "/static/site.css"
    const names: string[] = turn === 0 ? [] : turn === 1 ? ["range"] : turn === 2 ? ["if-none-match"] : ["accept-encoding"]
    const values: string[] = turn === 0 ? [] : turn === 1 ? ["bytes=5-9"] : turn === 2 ? [etag] : ["br"]
    const want: string = turn === 0 ? "200 body{color:red}\n" : turn === 1 ? "206 color" : turn === 2 ? "304 " : "200 BR-js"
    h3.send(n64(id), h3Get(path, names, values), true)
    h3.turnUntil(key, n64(id), false)
    const x = h3Answer(h3.stream(n64(id)))
    right += `${x.status} ${x.body}` === want ? 1 : 0
  }
  t.eqI32("HTTP/3: a file, a range, a 304 and a coded file, asked for twice each", right, 8)
  t.eqStr("HTTP/3: once warm, an answer keeps nothing in the arena", `${rig.kept - warm}`, "0")
}

/** The same requests through `serveHandler`, on the handler's own listener. */
const handlerChecks = (t: Suite, rig: StaticRig, key: Secret<u8[]>, etag: string): void => {
  const port: i32 = rig.handlerPort
  expect(t, "handler: a GET of site.css, 200 as text/css", h1(rig, key, port, "GET", "/static/site.css", ""), "200", "body{color:red}\n", ["content-type", "text/css; charset=utf-8", "etag", etag])
  t.eqI32("serveHandler: a second answer to it is HANDLER_REFUSED, not a panic", rig.againCode, HANDLER_REFUSED)
  expect(t, "handler: a range, 206", h1(rig, key, port, "GET", "/static/site.css", "Range: bytes=5-9\r\n"), "206", "color", ["content-range", "bytes 5-9/16"])
  expect(t, "handler: If-None-Match, 304", h1(rig, key, port, "GET", "/static/site.css", `If-None-Match: ${etag}\r\n`), "304", "", [])
  expect(t, "handler: bad Range, 416", h1(rig, key, port, "GET", "/static/site.css", "Range: bytes=99-\r\n"), "416", "", ["content-range", "bytes */16"])
  expect(t, "handler: app.js.gz as gzip", h1(rig, key, port, "GET", "/static/app.js", "Accept-Encoding: gzip\r\n"), "200", "GZ-js!", ["content-encoding", "gzip", "vary", "accept-encoding"])
  expect(t, "handler: HEAD", h1(rig, key, port, "HEAD", "/static/site.css", ""), "200", "", ["content-length", "16"])
  const r: string = h1(rig, key, port, "GET", "/static/../outside.txt", "")
  t.ok("handler: a traversal, 404 and refused", statusOf(r) === "404" && rig.files.refused && r.indexOf("outside") < 0)
  const big: string = h1(rig, key, port, "GET", "/static/big.bin", "")
  t.ok("handler: a file past the cache streams whole", statusOf(big) === "200" && toI32(bodyOf(big).length) === BIG)
  rig.tryMode = true
  expect(t, "tryServeHandler: a GET of site.css, Ok and 200", h1(rig, key, port, "GET", "/static/site.css", ""), "200", "body{color:red}\n", ["etag", etag])
  t.eqStr("tryServeHandler: a second answer to it is an Err", rig.again, "HttpHandler.start: the request is not one taken and unanswered (state 0)")
  rig.again = ""
  expect(t, "tryServeHandler: a range, Ok and 206", h1(rig, key, port, "GET", "/static/site.css", "Range: bytes=5-9\r\n"), "206", "color", ["content-range", "bytes 5-9/16"])
  t.eqStr("tryServeHandler: a second answer to the range is an Err", rig.again, "HttpHandler.start: the request is not one taken and unanswered (state 0)")
  rig.again = ""
  const missing: string = h1(rig, key, port, "GET", "/static/nothing-here.txt", "")
  t.eqStr("tryServeHandler: a file that is not there, Ok(STATIC_NOT_FOUND) and refused", `${statusOf(missing)} ${rig.last === STATIC_NOT_FOUND} [${rig.again}]`, "404 true []")
  rig.tryMode = false
}

/** The directory of committed symbolic links: one to a file beside it, one out to `expected.code`. */
const LINKS: string = "tests/link/net_static/links"

/** A symbolic link within the root is followed; one that leads out is refused. */
const linkChecks = (t: Suite, rig: StaticRig, key: Secret<u8[]>, limits: StaticLimits): void => {
  rig.files = new StaticFiles(LINKS, limits)
  const port: i32 = rig.h2.h1Port
  const inside: string = h1(rig, key, port, "GET", "/static/inside.txt", "")
  t.ok("a symbolic link to a file beside it is followed, 200", statusOf(inside) === "200" && inside.endsWith("plain\n") && !rig.files.refused)
  const out: string = h1(rig, key, port, "GET", "/static/escape.txt", "")
  t.ok("a symbolic link out of the root is 404 and refused", statusOf(out) === "404" && rig.files.refused)
}

/** Puts a symbolic link to `target` at `path`, over whatever file or link is there: false when `ln` fails. */
const link = (target: string, path: string): boolean => spawnSync(["ln", "-sfn", target, path]) === 0

/** Requests of one kind asked in a row to see whether each leaves a descriptor open. */
const LEAK_REQUESTS: i32 = 16

/** The entries in /proc/self/fd, or -1 where there is none to read, as on macOS. */
const descriptors = (): i32 => {
  const fds = readdirSync("/proc/self/fd")
  return fds.isErr() ? -1 : toI32(fds.value.length)
}

/** A link that appears under a running server is judged on the next request, whatever the cache holds. */
const swapChecks = (t: Suite, rig: StaticRig, key: Secret<u8[]>): void => {
  const port: i32 = rig.h2.h1Port
  const limits = new StaticLimits()
  limits.maxCachedBytes = 4096
  rig.files = new StaticFiles(WWW, limits)
  const br: string = "Accept-Encoding: br\r\n"

  // A run before this one leaves its links behind, and a write would go through them.
  unlinkSync(`${WWW}/swap.txt`).isOk()
  unlinkSync(`${WWW}/swap.txt.br`).isOk()
  unlinkSync(`${WWW}/swap.txt.gz`).isOk()
  unlinkSync(`${WWW}/moved`).isOk()
  mkdirSync("build/link/net_static/away").isOk()
  mkdirSync(`${WWW}/kept`).isOk()
  mkdirSync(`${WWW}/kept/folder.txt`).isOk()
  const ready: boolean =
    put(`${WWW}/swap.txt`, "swap\n") &&
    put(`${WWW}/swap.txt.br`, "BR-swap") &&
    put(`${WWW}/kept/page.txt`, "page\n") &&
    put(`${WWW}/kept/page.txt.br`, "BR-page") &&
    put(`${WWW}/kept/folder.txt.br`, "BR-folder") &&
    put("build/link/net_static/away/page.txt", "away\n") &&
    put("build/link/net_static/away/back.txt.br", "BR-away") &&
    link("../www/kept/page.txt", "build/link/net_static/away/back.txt") &&
    link("kept", `${WWW}/moved`)
  t.ok("swapped links: the fixtures are written", ready)

  expect(t, "swapped links: swap.txt served, and cached", h1(rig, key, port, "GET", "/static/swap.txt", ""), "200", "swap\n", [])
  expect(t, "swapped links: swap.txt.br served, and cached", h1(rig, key, port, "GET", "/static/swap.txt", br), "200", "BR-swap", ["content-encoding", "br"])
  pause(20)
  t.ok("changed file: swap.txt.br is rewritten at the same size", put(`${WWW}/swap.txt.br`, "BR-SWAP"))
  expect(t, "changed file: a .br rewritten at the same size is served new", h1(rig, key, port, "GET", "/static/swap.txt", br), "200", "BR-SWAP", ["content-encoding", "br"])

  t.ok("swapped links: swap.txt.br becomes a link out of the root", link("../outside.txt", `${WWW}/swap.txt.br`))
  expect(t, "swapped links: a .br that leads out of the root is not sent, the file is", h1(rig, key, port, "GET", "/static/swap.txt", br), "200", "swap\n", ["content-encoding", ""])
  t.ok("swapped links: a .gz is put beside it", put(`${WWW}/swap.txt.gz`, "GZ-swap"))
  expect(t, "swapped links: a .br that leads out is passed over for the .gz", h1(rig, key, port, "GET", "/static/swap.txt", "Accept-Encoding: br, gzip\r\n"), "200", "GZ-swap", ["content-encoding", "gzip"])
  t.ok("swapped links: swap.txt.br becomes a link within the root", link("kept/page.txt.br", `${WWW}/swap.txt.br`))
  expect(t, "swapped links: a .br linked within the root is sent", h1(rig, key, port, "GET", "/static/swap.txt", br), "200", "BR-page", ["content-encoding", "br"])

  t.ok("swapped links: swap.txt becomes a link out of the root", link("../outside.txt", `${WWW}/swap.txt`))
  const swapped: string = h1(rig, key, port, "GET", "/static/swap.txt", "")
  t.ok("swapped links: a cached file that becomes a link out of the root is 404 and refused", statusOf(swapped) === "404" && rig.files.refused && swapped.indexOf("outside") < 0)
  const coded: string = h1(rig, key, port, "GET", "/static/swap.txt", br)
  t.ok("swapped links: and so it is with br offered", statusOf(coded) === "404" && rig.files.refused)

  expect(t, "swapped links: a file under a directory linked within the root, as br", h1(rig, key, port, "GET", "/static/moved/page.txt", br), "200", "BR-page", ["content-encoding", "br"])
  t.ok("swapped links: that directory becomes a link out of the root", link("../away", `${WWW}/moved`))
  const moved: string = h1(rig, key, port, "GET", "/static/moved/page.txt", br)
  t.ok("swapped links: a cached file under a directory that leads out is 404 and refused", statusOf(moved) === "404" && rig.files.refused)
  // `away/back.txt` leads back to `kept/page.txt`, so the file is within the
  // root; the `.br` beside the name asked for is a plain file outside it.
  expect(t, "swapped links: a .br outside the root, beside a link back into it, is not sent", h1(rig, key, port, "GET", "/static/moved/back.txt", br), "200", "page\n", ["content-encoding", ""])

  const folder: string = h1(rig, key, port, "GET", "/static/kept/folder.txt", br)
  t.ok("a .br beside a directory of its name is not sent for it", statusOf(folder) === "404" && folder.indexOf("BR-folder") < 0 && enumOrdinal(rig.files.coding) === 0)

  // A leak adds one descriptor a request: over a run, far more than a
  // connection still being closed can account for. Where the open descriptors
  // cannot be listed, these two checks have nothing to count and pass.
  const before: i32 = descriptors()
  for (let k: i32 = 0; k < LEAK_REQUESTS; k++) {
    h1(rig, key, port, "GET", "/static/kept/page.txt", br)
  }
  const afterCoded: i32 = descriptors()
  t.ok("descriptors: none is left open by a .br that is sent", before < 0 || (afterCoded > 0 && afterCoded < before + LEAK_REQUESTS / 2))
  for (let k: i32 = 0; k < LEAK_REQUESTS; k++) {
    h1(rig, key, port, "GET", "/static/kept/folder.txt", br)
  }
  const afterFolder: i32 = descriptors()
  t.ok("descriptors: none is left open by a .br that is not", before < 0 || (afterFolder > 0 && afterFolder < afterCoded + LEAK_REQUESTS / 2))
}

/** Limits out of range leave the root empty, so nothing is served, rather than panicking. */
const limitChecks = (t: Suite): void => {
  const none = new StaticLimits()
  none.maxEntries = 0
  t.ok("limits out of range: no entries, nothing served", new StaticFiles(WWW, none).root === "")
  const long = new StaticLimits()
  long.maxPath = 4097
  t.ok("limits out of range: a path past 4096, nothing served", new StaticFiles(WWW, long).root === "")
  const negative = new StaticLimits()
  negative.maxCachedBytes = -1
  t.ok("limits out of range: a negative cache, nothing served", new StaticFiles(WWW, negative).root === "")
  const huge = new StaticLimits()
  huge.maxCachedBytes = 1073741825
  t.ok("limits out of range: a cache past 2^30, nothing served", new StaticFiles(WWW, huge).root === "")
  t.ok("limits in range: the root resolves", new StaticFiles(WWW, new StaticLimits()).root !== "")
}

export const main = (): i32 => {
  const t = new Suite("static files")
  if (!writeFixtures()) {
    t.ok("the fixtures are written", false)
    return t.done()
  }
  const key: Secret<u8[]> = secret(leafPrivate())
  const limits = new StaticLimits()
  limits.maxCachedBytes = 4096
  const rig = new StaticRig(limits)
  // Changed after the files were made: they keep the copy they were given, so
  // the cache does not walk past the entries it sized and siblings stay on.
  limits.maxEntries = 4096
  limits.maxPath = 4096
  limits.precompressed = false
  t.ok("the server listens on every carrier, and the handler beside it", rig.h2.h1Port > 0 && rig.h2.h2cPort > 0 && rig.h2.port > 0 && rig.quicPort > 0 && rig.handlerPort > 0)
  typeChecks(t, rig, key)
  typeAgreement(t, rig, key)
  h1Checks(t, rig, key)
  sameSecondCheck(t, rig, key)
  traversalChecks(t, rig, key)
  precompressedChecks(t, rig, key)
  changedChecks(t, rig, key)
  const etag: string = fieldOf(h1(rig, key, rig.h2.h1Port, "GET", "/static/site.css", ""), "etag")
  h2Checks(t, rig, key, etag)
  h2cChecks(t, rig, key, etag)
  h3Checks(t, rig, key, etag)
  handlerChecks(t, rig, key, etag)
  linkChecks(t, rig, key, limits)
  swapChecks(t, rig, key)
  limitChecks(t)
  wipe(key)
  return t.done()
}
