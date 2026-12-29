// The HTTP/2 client connection (std/net/http2-client.ts) under an instruction
// count: `n` rounds that each open one Http2ClientConnection and carry 32
// exchanges on it, GETs and POSTs in turn, a POST with a body and trailers.
// The server's side is a script built once from the frame writers and one
// HpackEncoder: SETTINGS and an acknowledgement, then for each stream a
// response head whose fields the dynamic table comes to hold, two DATA frames
// and, for a POST, trailers, with a PING before them and a GOAWAY after. So
// what a round costs is the client's own: its checks and encoding of a request
// head, the writing of a body as a DATA frame, the reading and decoding of what
// comes back, and the WINDOW_UPDATEs it owes for it. It prints a sum over what
// it was answered and what it sent, and answers 1 when that is not the sum
// `ROUND_SUM` gives.
import { HPACK_INDEX_INCREMENTAL, HpackEncoder } from "nish/net/hpack"
import { httpFieldBytes } from "nish/net/http-fields"
import {
  H2_CLIENT_DATA,
  H2_CLIENT_ERROR,
  H2_CLIENT_GOAWAY,
  H2_CLIENT_NEED_MORE,
  H2_CLIENT_RESET,
  H2_CLIENT_RESPONSE,
  H2_CLIENT_TRAILERS,
  Http2ClientConfig,
  Http2ClientConnection,
} from "nish/net/http2-client"
import {
  H2_FLAG_END_HEADERS,
  H2_FLAG_END_STREAM,
  H2_NO_ERROR,
  http2WriteData,
  http2WriteGoaway,
  http2WriteHeaders,
  http2WritePing,
  http2WriteSettings,
  http2WriteSettingsAck,
} from "nish/net/http2-frame"

/** The exchanges of one connection. */
const EXCHANGES: i32 = 32

/** What one round adds to `Tally.sum`: 23,363 bytes sent, 6,400 of statuses, and 2,080 bytes of field values. */
const ROUND_SUM: i32 = 31843

/** What the client answered over every round. */
class Tally {
  responses: i32 = 0
  trailers: i32 = 0
  goaways: i32 = 0
  /** Resets and connection errors, of which the script asks for none. */
  failures: i32 = 0
  bodyBytes: i64 = 0
  sum: i64 = 0
}

/** Writes one header block of the script at `at`, and answers the offset after it. */
const writeHead = (
  out: u8[],
  at: i32,
  encoder: HpackEncoder,
  stream: i32,
  names: u8[][],
  values: u8[][],
  flags: i32
): i32 => {
  const block: u8[] = []
  for (let k: i32 = 0; k < names.length && k < values.length; k++) {
    encoder.encodeField(block, names[k], values[k], HPACK_INDEX_INCREMENTAL, true)
  }
  return http2WriteHeaders(out, at, stream, block, 0, toI32(block.length), flags | H2_FLAG_END_HEADERS, -1)
}

/** Drops what the client has to send, counted. */
const drain = (client: Http2ClientConnection, tally: Tally): void => {
  const pending: i32 = client.outputEnd - client.outputStart
  tally.sum += toI64(pending)
  client.consume(pending)
}

/** Hands the client `script[0, end)`, taking its events as it goes; false when it stops reading. */
const answer = (client: Http2ClientConnection, script: u8[], end: i32, tally: Tally): boolean => {
  let at: i32 = 0
  while (at < end) {
    const taken: i32 = client.feed(script, at, end - at)
    if (taken <= 0) {
      return false
    }
    at += taken
    let event: i32 = client.next()
    while (event !== H2_CLIENT_NEED_MORE) {
      if (event === H2_CLIENT_ERROR) {
        tally.failures += 1
        return false
      }
      if (event === H2_CLIENT_RESPONSE) {
        tally.responses += 1
        tally.sum += toI64(client.status)
      } else if (event === H2_CLIENT_DATA) {
        tally.bodyBytes += toI64(client.dataLength)
      } else if (event === H2_CLIENT_TRAILERS) {
        tally.trailers += 1
      } else if (event === H2_CLIENT_GOAWAY) {
        tally.goaways += 1
      } else if (event === H2_CLIENT_RESET) {
        tally.failures += 1
      }
      if (event === H2_CLIENT_RESPONSE || event === H2_CLIENT_TRAILERS) {
        for (const value of client.fields.values) {
          tally.sum += toI64(value.length)
        }
      }
      event = client.next()
    }
    drain(client, tally)
  }
  return true
}

export const main = (): i32 => {
  const n: i32 = 100 // bench:n
  const body: u8[] = new Array<u8>(1200)
  body.fill(120)
  const size: i32 = toI32(body.length)

  const opening: u8[] = new Array<u8>(64)
  let openingEnd: i32 = http2WriteSettings(opening, 0, [3, 4], [100, 1048576])
  openingEnd = http2WriteSettingsAck(opening, openingEnd)

  const headNames: u8[][] = [
    httpFieldBytes(":status"),
    httpFieldBytes("content-type"),
    httpFieldBytes("cache-control"),
    httpFieldBytes("server"),
  ]
  const headValues: u8[][] = [
    httpFieldBytes("200"),
    httpFieldBytes("application/json; charset=utf-8"),
    httpFieldBytes("private, max-age=60"),
    httpFieldBytes("nish"),
  ]
  const trailerNames: u8[][] = [httpFieldBytes("x-checksum")]
  const trailerValues: u8[][] = [httpFieldBytes("9f86d081884c7d65")]
  const encoder = new HpackEncoder(4096)
  const script: u8[] = new Array<u8>(131072)
  let end: i32 = http2WritePing(script, 0, body, 0, false)
  for (let k: i32 = 0; k < EXCHANGES; k++) {
    const stream: i32 = 2 * k + 1
    const posted: boolean = (k & 1) === 1
    end = writeHead(script, end, encoder, stream, headNames, headValues, 0)
    end = http2WriteData(script, end, stream, body, 0, size, 0, -1)
    end = http2WriteData(script, end, stream, body, 0, size, posted ? 0 : H2_FLAG_END_STREAM, -1)
    if (posted) {
      end = writeHead(script, end, encoder, stream, trailerNames, trailerValues, H2_FLAG_END_STREAM)
    }
  }
  end = http2WriteGoaway(script, end, 2 * EXCHANGES - 1, toI64(H2_NO_ERROR), body, 0, 0)
  if (openingEnd < 0 || end < 0) {
    console.log("write failed")
    return 1
  }

  const names: u8[][] = [
    httpFieldBytes(":method"),
    httpFieldBytes(":scheme"),
    httpFieldBytes(":authority"),
    httpFieldBytes(":path"),
    httpFieldBytes("user-agent"),
    httpFieldBytes("accept"),
    httpFieldBytes("authorization"),
  ]
  const getValues: u8[][] = [
    httpFieldBytes("GET"),
    httpFieldBytes("https"),
    httpFieldBytes("www.example.com"),
    httpFieldBytes("/index.html?query=nish&page=2"),
    httpFieldBytes("nish-bench/1.0 (x86_64-linux)"),
    httpFieldBytes("application/json"),
    httpFieldBytes("Bearer 7f3a9c2e41b8d06a"),
  ]
  const postValues: u8[][] = getValues.slice()
  postValues[0] = httpFieldBytes("POST")

  // HTTP/2's first 65,535 and not the client's own 1 MiB, so that the responses make it credit the connection.
  const config = new Http2ClientConfig()
  config.connectionWindowSize = 65535
  const tally = new Tally()
  for (let round: i32 = 0; round < n; round++) {
    const client = new Http2ClientConnection(config)
    client.start()
    drain(client, tally)
    if (!answer(client, opening, openingEnd, tally)) {
      console.log(`round ${round}: the opening failed`)
      return 1
    }
    for (let k: i32 = 0; k < EXCHANGES; k++) {
      const posted: boolean = (k & 1) === 1
      const stream: i32 = client.request(names, posted ? postValues : getValues, !posted)
      if (stream !== 2 * k + 1) {
        console.log(`round ${round}: request ${k} answered ${stream}`)
        return 1
      }
      if (
        posted &&
        (client.writeData(stream, body, 0, size, false) !== size ||
          client.writeTrailers(stream, trailerNames, trailerValues) !== 0)
      ) {
        console.log(`round ${round}: the body of ${stream} was refused`)
        return 1
      }
    }
    drain(client, tally)
    if (!answer(client, script, end, tally)) {
      console.log(`round ${round}: the script failed`)
      return 1
    }
  }
  if (
    tally.failures !== 0 ||
    tally.responses !== n * EXCHANGES ||
    tally.trailers !== (n * EXCHANGES) / 2 ||
    tally.goaways !== n ||
    tally.bodyBytes !== toI64(n) * toI64(EXCHANGES) * toI64(size) * toI64(2) ||
    tally.sum !== toI64(n) * toI64(ROUND_SUM)
  ) {
    console.log(
      `${tally.responses} responses, ${tally.trailers} trailers, ${tally.failures} failures, a sum of ${tally.sum}`
    )
    return 1
  }
  console.log(`${tally.sum + tally.bodyBytes}`)
  return 0
}
