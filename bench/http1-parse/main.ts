// The HTTP/1.1 request parser in nanoseconds a head, under bench/crypto/README.md's
// program contract. bench/http1-parse/run.mjs builds it with `--profile speed`
// and runs
//
//   main <parser> <head> <iterations>
//
//   <parser>  new       nish/net/http1-codec, the live parser
//             old       ./old, main's parser frozen by freeze.mjs
//             old-copy  ./old-copy, the same code again: the noise band
//   <head>    0         loadgen GET: six lines, a 180-byte Authorization token
//             1         loadgen POST: the same with Content-Type, Content-Length
//                       and a 60-byte JSON body
//             2         browser GET: sixteen fields of a browser's lengths
//             3         chunked POST: sixteen chunks whose sizes are one to three
//                       hex digits, read through the codec's hex decoder
//             4         escaped GET: a target of fifty-one percent escapes, which
//                       the program decodes with nish/net/url's `percentDecode`
//                       after each head, under every parser (the frozen parsers
//                       hold no decoder of their own)
//
// Each iteration feeds one request to one kept-alive parser in the mode
// nish/net/http1-server runs it in (`keepText` off), and calls `next()` until
// the request's `HTTP1_END`: a server's read, parse and wait for the response,
// minus the socket. It prints a checksum of what every request parsed to on
// stdout (the method and target spans, the field spans, the content length,
// the body bytes) and the timed loop's nanoseconds on stderr.
import { HTTP1_BODY, HTTP1_END, HTTP1_HEAD, HTTP1_NEED_MORE, Http1Parser } from "nish/net/http1-codec"
import { percentDecode } from "nish/net/url"
import { now, parseArgs, report } from "../crypto/lib/gen"
import { H1A_BODY, H1A_END, H1A_HEAD, H1A_NEED_MORE, H1aParser } from "./old"
import { H1B_BODY, H1B_END, H1B_HEAD, H1B_NEED_MORE, H1bParser } from "./old-copy"

/** The limits nish/net/http1-server defaults to. */
const MAX_TARGET: i32 = 8192
const MAX_HEADER_BYTES: i32 = 16384
const MAX_HEADERS: i32 = 100
const MAX_BODY: i32 = 1048576

/** `n` bytes of base64url text, a JWT's alphabet, drawn from `seed`. */
const tokenText = (n: i32, seed: i32): string => {
  const alphabet: string = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
  const parts: string[] = []
  let x: u32 = toU32(seed)
  for (let i: i32 = 0; i < n; i++) {
    x = x ^ (x << 13)
    x = x ^ (x >>> 17)
    x = x ^ (x << 5)
    const at: i32 = toI32(x & 63)
    if (i === 36 || i === 120) {
      parts.push(".")
    } else {
      parts.push(alphabet.slice(at, at + 1))
    }
  }
  return parts.join("")
}

/**
 * A POST of sixteen chunks and the last, empty one. The sizes take one, two
 * and three digits, both cases of letter and no letter at all.
 */
const chunkedRequest = (): u8[] => {
  const crlf: string = "\r\n"
  const text: string = tokenText(512, 13)
  const sizes: string[] = [
    "5",
    "1a",
    "2F",
    "100",
    "c",
    "3e",
    "7B",
    "40",
    "9",
    "aF",
    "11",
    "1c0",
    "E",
    "5d",
    "80",
    "Fa",
  ]
  const lengths: i32[] = [5, 26, 47, 256, 12, 62, 123, 64, 9, 175, 17, 448, 14, 93, 128, 250]
  const parts: string[] = []
  parts.push(`POST /api/items HTTP/1.1${crlf}Host: 10.0.0.2:8080${crlf}`)
  parts.push(`Content-Type: application/json${crlf}Transfer-Encoding: chunked${crlf}${crlf}`)
  for (let i: i32 = 0; i < toI32(sizes.length) && i < toI32(lengths.length); i++) {
    parts.push(`${sizes[i]}${crlf}${text.substring(0, lengths[i])}${crlf}`)
  }
  parts.push(`0${crlf}${crlf}`)
  return toBytes(parts.join(""))
}

/** A GET whose path and query hold fifty-one escapes, UTF-8 and reserved bytes, in both cases. */
const escapedRequest = (): u8[] => {
  const crlf: string = "\r\n"
  const words: string = "%E2%82%AC-%c3%a9t%C3%A9%20caf%c3%A9%2F%7e%5Bx%5d%3A%3b%26"
  const target: string = `/s/${words}/${words}?q=${words}`
  return toBytes(`GET ${target} HTTP/1.1${crlf}Host: 10.0.0.2:8080${crlf}Accept: */*${crlf}${crlf}`)
}

/** The request `head` names, as bytes. */
const requestOf = (head: i32): u8[] => {
  if (head === 3) {
    return chunkedRequest()
  }
  if (head === 4) {
    return escapedRequest()
  }
  const crlf: string = "\r\n"
  const lines: string[] = []
  if (head === 2) {
    lines.push("GET /docs/guide/getting-started?ref=nav HTTP/1.1")
    lines.push("Host: www.example.org")
    lines.push(
      "User-Agent: Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36"
    )
    lines.push(
      "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8"
    )
    lines.push("Accept-Language: en-GB,en;q=0.9,de;q=0.8")
    lines.push("Accept-Encoding: gzip, deflate, br, zstd")
    lines.push("Referer: https://www.example.org/docs/guide/index")
    lines.push(
      `Cookie: session=${tokenText(120, 7)}; theme=dark; _ga=GA1.2.${tokenText(40, 9)}; prefs=${tokenText(110, 11)}`
    )
    lines.push("Sec-Fetch-Dest: document")
    lines.push("Sec-Fetch-Mode: navigate")
    lines.push("Sec-Fetch-Site: same-origin")
    lines.push("Sec-Fetch-User: ?1")
    lines.push('Sec-CH-UA: "Google Chrome";v="129", "Not=A?Brand";v="8", "Chromium";v="129"')
    lines.push("Sec-CH-UA-Mobile: ?0")
    lines.push('Sec-CH-UA-Platform: "Linux"')
    lines.push("Upgrade-Insecure-Requests: 1")
    lines.push("Priority: u=0, i")
    lines.push("")
    return toBytes(lines.join(crlf) + crlf)
  }
  const post: boolean = head === 1
  lines.push(post ? "POST /api/items HTTP/1.1" : "GET /api/items/42 HTTP/1.1")
  lines.push("Host: 10.0.0.2:8080")
  lines.push("User-Agent: loadgen/1.0")
  lines.push("Accept: application/json")
  lines.push("Accept-Encoding: gzip, deflate")
  lines.push(`Authorization: Token ${tokenText(180, 3)}`)
  if (post) {
    lines.push("Content-Type: application/json")
    lines.push("Content-Length: 60")
  }
  lines.push("")
  let text: string = lines.join(crlf) + crlf
  if (post) {
    text = text + '{"name":"widget","count":12,"tags":["a","b"],"ok":true,"n":1}'.substring(0, 60)
  }
  return toBytes(text)
}

/** The bytes of `text`, which is ASCII. */
const toBytes = (text: string): u8[] => {
  const out: u8[] = new Array<u8>(toI32(text.length))
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i++) {
    out[i] = toU8(text.charCodeAt(i))
  }
  return out
}

/** `head[at]`, or -1 past either end (an empty value at the head's end). */
const byteAt = (head: u8[], at: i32): i32 => (at >= 0 && at < toI32(head.length) ? toI32(head[at]) : -1)

/** One step of FNV-1a over a whole `i32`. */
const mix = (sum: u32, x: i32): u32 => (sum ^ toU32(x)) * 16777619

/**
 * What a parser's head is, as `mix` folds it: the same for every parser. A
 * field is folded by where its spans fall within its own line and by the first
 * byte of its name and value, never by its offset into `head`: the live
 * parser keeps each field line's CRLF in `head` and the frozen ones do not,
 * so the same field sits at a different offset in each.
 */
const headSum = (
  sum0: u32,
  head: u8[],
  methodStart: i32,
  methodEnd: i32,
  targetStart: i32,
  targetEnd: i32,
  count: i32,
  spans: i32[],
  contentLength: i32
): u32 => {
  let sum: u32 = mix(sum0, methodStart)
  sum = mix(sum, methodEnd)
  sum = mix(sum, targetStart)
  sum = mix(sum, targetEnd)
  sum = mix(sum, count)
  for (let k: i32 = 0; k + 3 < 4 * count && k + 3 < toI32(spans.length); k += 4) {
    const at: i32 = spans[k]
    sum = mix(sum, spans[k + 1] - at)
    sum = mix(sum, spans[k + 2] - at)
    sum = mix(sum, spans[k + 3] - at)
    sum = mix(sum, byteAt(head, at))
    sum = mix(sum, byteAt(head, spans[k + 2]))
  }
  return mix(sum, contentLength)
}

/**
 * The target `head[start, end)` percent-decoded into `out`, folded into `sum0`
 * as its decoded length and last byte; `sum0` itself when `out` is empty,
 * which is every head but the escaped GET.
 */
const targetSum = (sum0: u32, head: u8[], start: i32, end: i32, out: u8[]): u32 => {
  if (out.length === 0) {
    return sum0
  }
  const n: i32 = percentDecode(head, start, end - start, out, 0, 0)
  return mix(mix(sum0, n), byteAt(out, n - 1))
}

const runNew = (request: u8[], out: u8[], iterations: i32): i32 => {
  const p = new Http1Parser(MAX_TARGET, MAX_HEADER_BYTES, MAX_HEADERS, MAX_BODY)
  p.keepText = false
  const n: i32 = toI32(request.length)
  let sum: u32 = 2166136261
  const started: i64 = now()
  for (let i: i32 = 0; i < iterations; i++) {
    p.feed(request, 0, n)
    let event: i32 = p.next()
    while (event !== HTTP1_END) {
      if (event === HTTP1_HEAD) {
        sum = headSum(
          sum,
          p.head,
          p.methodStart,
          p.methodEnd,
          p.targetStart,
          p.targetEnd,
          p.headerCount,
          p.spans,
          p.contentLength
        )
        sum = targetSum(sum, p.head, p.targetStart, p.targetEnd, out)
      } else if (event === HTTP1_BODY) {
        sum = mix(sum, p.bodyLen)
      } else if (event === HTTP1_NEED_MORE || p.status !== 0) {
        writeError(`new: request ${i} stopped at event ${event}, status ${p.status}\n`)
        return 1
      }
      event = p.next()
    }
  }
  report(sum, started)
  return 0
}

const runOld = (request: u8[], out: u8[], iterations: i32): i32 => {
  const p = new H1aParser(MAX_TARGET, MAX_HEADER_BYTES, MAX_HEADERS, MAX_BODY)
  p.keepText = false
  const n: i32 = toI32(request.length)
  let sum: u32 = 2166136261
  const started: i64 = now()
  for (let i: i32 = 0; i < iterations; i++) {
    p.feed(request, 0, n)
    let event: i32 = p.next()
    while (event !== H1A_END) {
      if (event === H1A_HEAD) {
        sum = headSum(
          sum,
          p.head,
          p.methodStart,
          p.methodEnd,
          p.targetStart,
          p.targetEnd,
          p.headerCount,
          p.spans,
          p.contentLength
        )
        sum = targetSum(sum, p.head, p.targetStart, p.targetEnd, out)
      } else if (event === H1A_BODY) {
        sum = mix(sum, p.bodyLen)
      } else if (event === H1A_NEED_MORE || p.status !== 0) {
        writeError(`old: request ${i} stopped at event ${event}, status ${p.status}\n`)
        return 1
      }
      event = p.next()
    }
  }
  report(sum, started)
  return 0
}

const runOldCopy = (request: u8[], out: u8[], iterations: i32): i32 => {
  const p = new H1bParser(MAX_TARGET, MAX_HEADER_BYTES, MAX_HEADERS, MAX_BODY)
  p.keepText = false
  const n: i32 = toI32(request.length)
  let sum: u32 = 2166136261
  const started: i64 = now()
  for (let i: i32 = 0; i < iterations; i++) {
    p.feed(request, 0, n)
    let event: i32 = p.next()
    while (event !== H1B_END) {
      if (event === H1B_HEAD) {
        sum = headSum(
          sum,
          p.head,
          p.methodStart,
          p.methodEnd,
          p.targetStart,
          p.targetEnd,
          p.headerCount,
          p.spans,
          p.contentLength
        )
        sum = targetSum(sum, p.head, p.targetStart, p.targetEnd, out)
      } else if (event === H1B_BODY) {
        sum = mix(sum, p.bodyLen)
      } else if (event === H1B_NEED_MORE || p.status !== 0) {
        writeError(`old-copy: request ${i} stopped at event ${event}, status ${p.status}\n`)
        return 1
      }
      event = p.next()
    }
  }
  report(sum, started)
  return 0
}

export const main = (): i32 => {
  const a = parseArgs("http1-parse")
  if (a === null) {
    return 2
  }
  if (a.size > 4) {
    writeError("http1-parse: the head is 0 to 4\n")
    return 2
  }
  const request: u8[] = requestOf(a.size)
  const out: u8[] = new Array<u8>(a.size === 4 ? toI32(request.length) : 0)
  if (a.iterations === 1) {
    // One iteration is the checking run: the head's length, for the table.
    writeError(`bytes ${toI32(request.length)}\n`)
  }
  if (a.kernel === "new") {
    return runNew(request, out, a.iterations)
  }
  if (a.kernel === "old") {
    return runOld(request, out, a.iterations)
  }
  if (a.kernel === "old-copy") {
    return runOldCopy(request, out, a.iterations)
  }
  writeError(`http1-parse: no parser named ${a.kernel}\n`)
  return 2
}
