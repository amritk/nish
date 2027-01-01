// `HttpOptions.decodeContent` through the async `fetch`: the answers of
// `net_http_fetch/coded.ts`, served by a task of the same process. The body
// is read whole before the promise resolves, so every refusal is the fetch's
// own error.
import { readable, spawn, writable } from "nish:async"
import { netClose, netLocalPort, netRead, netWrite, tcpAccept, tcpListen } from "nish:net"
import { HTTP_E_BODY_TOO_LARGE, HTTP_E_CONTENT_CODING, HTTP_E_PROTOCOL, FetchPool, RequestInit, fetch } from "nish/net/fetch"
import { OutboundPolicy } from "nish/net/outbound"
import { SHORT, codedAnswer, gzipBomb, longBody } from "../net_http_fetch/coded"

const MIB: i64 = 1048576

/** Reads one request head from `fd`, or "" when the peer left first. */
const readHead = async (fd: i32): Promise<string> => {
  const buf: u8[] = new Array<u8>(8192)
  let len: i32 = 0
  while (len < 8192) {
    const n: i32 = netRead(fd, buf, len, 8192 - len)
    if (n === -11) {
      const ok = await readable(fd)
      if (!ok) {
        return ""
      }
      continue
    }
    if (n <= 0) {
      return ""
    }
    len += n
    const head: string = String.fromBytes(buf, 0, len)
    if (head.indexOf("\r\n\r\n") >= 0) {
      return head
    }
  }
  return ""
};

/** Answers one request; false when it asked the server to stop. */
const answer = async (fd: i32, bomb: u8[]): Promise<boolean> => {
  const head = await readHead(fd)
  const out: u8[] = codedAnswer(head, bomb)
  let at: i32 = 0
  while (at < toI32(out.length)) {
    const n: i32 = netWrite(fd, out, at, toI32(out.length) - at)
    if (n === -11) {
      const ok = await writable(fd)
      if (!ok) {
        break
      }
    } else if (n <= 0) {
      break
    } else {
      at += n
    }
  }
  netClose(fd)
  return !head.startsWith("GET /stop ")
};

/** Answers connections one after another until one asks for `/stop`. */
const serveCoded = async (listen: i32): Promise<void> => {
  const bomb: u8[] = gzipBomb()
  const peer: u8[] = new Array<u8>(18)
  while (true) {
    const fd: i32 = tcpAccept(listen, peer)
    if (fd === -11) {
      const ok = await readable(listen)
      if (!ok) {
        return
      }
      continue
    }
    if (fd < 0) {
      return
    }
    const more = await answer(fd, bomb)
    if (!more) {
      return
    }
  }
};

const decoding = (): RequestInit => {
  const init: RequestInit = new RequestInit()
  init.options.useEnvProxy = false
  init.options.decodeContent = true
  return init
}

/** The body `url` answers, or `error N`. */
const body = async (url: string, init: RequestInit): Promise<string> => {
  const res = await fetch(url, init)
  if (res.isErr()) {
    return `error ${res.error.code}`
  }
  return res.value.text()
};

/** The code of a refused fetch, so nothing it allocated outlives this call; 0 when it answered. */
const refusal = async (url: string, init: RequestInit): Promise<i32> => {
  const res = await fetch(url, init)
  if (res.isErr()) {
    return res.error.code
  }
  return 0
};

/** The checks run so far. */
class Tally {
  passed: i32 = 0
  failed: i32 = 0

  /** Reports one check. */
  check(ok: boolean, what: string): void {
    console.log(`${ok ? "PASS" : "FAIL"}  ${what}`)
    if (ok) {
      this.passed += 1
    } else {
      this.failed += 1
    }
  }
}

/** Fetches `path` and compares its body with `want`. */
const gives = async (tally: Tally, base: string, path: string, init: RequestInit, want: string, what: string): Promise<void> => {
  const got = await body(`${base}${path}`, init)
  if (got !== want) {
    console.log(`  ${path}: ${got.substring(0, 60)}`)
  }
  tally.check(got === want, what)
};

/** More than every fetch of `main` allocates between them. */
const ARENA_ROOM: i32 = 67108864

/**
 * Leaves an empty arena with one chunk of `ARENA_ROOM` bytes, so that no fetch
 * after it starts another. `Arena.used()` counts within the current chunk alone,
 * so across the usual smaller chunks it can stand still while the arena grows.
 */
const reserveArena = (): i32 => toI32(new Array<u8>(ARENA_ROOM).length)

/**
 * Refuses `url` as too large over and over, and checks that no refusal grew the
 * arena by more than `keeps`: what each added on Linux x64, so one that keeps
 * even 8 bytes more goes over it. With 4 KiB receive buffers a refusal adds 6
 * to 14 KiB less, and that much more can go unseen.
 */
const bombed = async (tally: Tally, url: string, init: RequestInit, keeps: i64, what: string): Promise<void> => {
  let refused: i32 = 0
  let most: i64 = 0
  let oneChunk: boolean = true
  for (let i: i32 = 0; i < 8; i += 1) {
    const used: i64 = Arena.used()
    const chunk: i64 = Arena.mark() - used
    const code: i32 = await refusal(url, init)
    if (code === HTTP_E_BODY_TOO_LARGE) {
      refused += 1
    }
    const grew: i64 = Arena.used() - used
    if (grew > most) {
      most = grew
    }
    if (Arena.mark() - Arena.used() !== chunk) {
      oneChunk = false
    }
  }
  if (most > keeps || !oneChunk) {
    console.log(`  a refusal grew the arena by ${most} bytes, ${oneChunk ? "in one chunk" : "past ARENA_ROOM"}`)
  }
  tally.check(refused === 8 && most <= keeps && oneChunk, what)
};

export const main = async (): Promise<i32> => {
  // First, while the arena is empty: only then does the chunk stay.
  reserveArena()
  const listen: i32 = tcpListen("127.0.0.1", 0, 16)
  if (listen < 0) {
    return 1
  }
  const base: string = `http://127.0.0.1:${netLocalPort(listen)}`
  spawn(serveCoded(listen))
  const tally: Tally = new Tally()
  const on: RequestInit = decoding()
  const off: RequestInit = new RequestInit()
  off.options.useEnvProxy = false
  const own: RequestInit = decoding()
  own.header("Accept-Encoding", "identity")
  await gives(tally, base, "/accept", on, "gzip, deflate", "decodeContent sends Accept-Encoding: gzip, deflate")
  await gives(tally, base, "/accept", own, "identity", "the caller's own Accept-Encoding is sent alone")
  await gives(tally, base, "/accept", off, "none", "without decodeContent no Accept-Encoding is sent")
  await gives(tally, base, "/br", off, SHORT, "without decodeContent no coding is refused")

  await gives(tally, base, "/gzip", on, SHORT, "gzip is decoded")
  await gives(tally, base, "/x-gzip", on, SHORT, "x-gzip is decoded")
  await gives(tally, base, "/zlib", on, SHORT, "deflate in the zlib format is decoded")
  await gives(tally, base, "/raw", on, SHORT, "deflate with no zlib header is decoded")
  await gives(tally, base, "/identity", on, SHORT, "identity is given as it was sent")
  await gives(tally, base, "/plain", on, SHORT, "a body with no Content-Encoding is given as it was sent")
  await gives(tally, base, "/chunked-gzip", on, SHORT, "gzip split into one-byte chunks is decoded")
  await gives(tally, base, "/chunked-zlib", on, SHORT, "deflate split into one-byte chunks is decoded")
  await gives(tally, base, "/chunked-members", on, SHORT + SHORT, "two gzip members split into one-byte chunks are decoded")
  await gives(tally, base, "/named", on, SHORT, "a gzip header with every optional field is read")
  await gives(tally, base, "/full-name", on, SHORT, "a gzip header as long as the decoder's input is read")
  await gives(tally, base, "/until-close", on, SHORT, "gzip that ends with the connection is decoded")
  const long: u8[] = longBody()
  const longText: string = String.fromBytes(long, 0, toI32(long.length))
  await gives(tally, base, "/long-gzip", on, longText, "a gzip body longer than the decoder's window is decoded")
  await gives(tally, base, "/long-zlib", on, longText, "a zlib body longer than the decoder's window is decoded")
  await gives(tally, base, "/long-raw", on, longText, "a raw deflate body longer than the decoder's window is decoded")

  const head: RequestInit = decoding()
  head.method = "HEAD"
  await gives(tally, base, "/br", head, "", "the answer to a HEAD is empty and not refused")
  await gives(tally, base, "/204", on, "", "a 204 labelled gzip is empty")
  await gives(tally, base, "/304", on, "", "a 304 labelled gzip is empty")
  await gives(tally, base, "/empty-gzip", on, "", "a zero-length body labelled gzip is empty")
  await gives(tally, base, "/empty-br", on, "", "a zero-length body labelled br is empty")

  const refused: string = `error ${HTTP_E_CONTENT_CODING}`
  await gives(tally, base, "/br", on, refused, "a coding that was not offered is HTTP_E_CONTENT_CODING")
  await gives(tally, base, "/stacked", on, refused, "two codings are HTTP_E_CONTENT_CODING")
  await gives(tally, base, "/two-fields", on, refused, "two codings in two fields are HTTP_E_CONTENT_CODING")
  const corrupt: string = `error ${HTTP_E_PROTOCOL}`
  await gives(tally, base, "/bad-crc", on, corrupt, "a gzip body with a wrong CRC-32 is HTTP_E_PROTOCOL")
  await gives(tally, base, "/bad-size", on, corrupt, "a gzip body with a wrong length is HTTP_E_PROTOCOL")
  await gives(tally, base, "/bad-adler", on, corrupt, "a zlib body with a wrong Adler-32 is HTTP_E_PROTOCOL")
  await gives(tally, base, "/dictionary", on, corrupt, "a zlib body that needs a dictionary is HTTP_E_PROTOCOL")
  await gives(tally, base, "/trailing-zlib", on, corrupt, "bytes after a zlib stream are HTTP_E_PROTOCOL")
  await gives(tally, base, "/trailing-raw", on, corrupt, "bytes after a raw deflate stream are HTTP_E_PROTOCOL")
  await gives(tally, base, "/cut-gzip", on, corrupt, "a gzip stream cut short is HTTP_E_PROTOCOL")
  await gives(tally, base, "/cut-zlib-trailer", on, corrupt, "a zlib trailer cut short is HTTP_E_PROTOCOL")
  await gives(tally, base, "/trailing-gzip", on, corrupt, "bytes after a gzip member that open no other are HTTP_E_PROTOCOL")
  await gives(tally, base, "/cut-raw", on, corrupt, "a raw deflate stream cut short is HTTP_E_PROTOCOL")
  await gives(tally, base, "/bad-header-crc", on, corrupt, "a gzip header with a wrong checksum is HTTP_E_PROTOCOL")
  await gives(tally, base, "/reserved-flag", on, corrupt, "a gzip header with a reserved flag set is HTTP_E_PROTOCOL")
  await gives(tally, base, "/other-method", on, corrupt, "a gzip header with another method is HTTP_E_PROTOCOL")
  await gives(tally, base, "/other-magic", on, corrupt, "a gzip member with only its first byte wrong is HTTP_E_PROTOCOL")
  await gives(tally, base, "/cut-extra", on, corrupt, "a gzip header cut short in its extra field is HTTP_E_PROTOCOL")
  await gives(tally, base, "/cut-name", on, corrupt, "a gzip header cut short in its file name is HTTP_E_PROTOCOL")
  await gives(tally, base, "/long-name", on, corrupt, "a gzip header longer than the decoder's input is HTTP_E_PROTOCOL")

  const follow: RequestInit = decoding()
  follow.options.followRedirects = true
  await gives(tally, base, "/hop", follow, SHORT, "a redirect in a coding that was not offered is followed")
  await gives(tally, base, "/hop", on, refused, "and a redirect that is answered is decoded like any response")
  const kept: RequestInit = decoding()
  kept.options.followRedirects = true
  const pool: FetchPool = new FetchPool()
  kept.pool = pool
  const gone: i32 = await refusal(`${base}/hop-kept`, kept)
  tally.check(gone !== 0 && pool.idle() === 1, "and its body is discarded undecoded, so its connection goes back to the pool")
  pool.close()

  const exact: RequestInit = decoding()
  exact.options.maxBodyBytes = toI64(long.length)
  await gives(tally, base, "/long-gzip", exact, longText, "a gzip body of exactly maxBodyBytes is decoded")
  await gives(tally, base, "/long-zlib", exact, longText, "a zlib body of exactly maxBodyBytes is decoded")
  const under: RequestInit = decoding()
  under.options.maxBodyBytes = toI64(long.length) - 1
  const tooLarge: string = `error ${HTTP_E_BODY_TOO_LARGE}`
  await gives(tally, base, "/long-gzip", under, tooLarge, "a gzip body one byte past maxBodyBytes is HTTP_E_BODY_TOO_LARGE")
  await gives(tally, base, "/long-zlib", under, tooLarge, "a zlib body one byte past maxBodyBytes is HTTP_E_BODY_TOO_LARGE")
  const sent: RequestInit = decoding()
  sent.options.maxBodyBytes = 4000
  await gives(tally, base, "/empty-members", sent, "", "a run of empty gzip members decodes to an empty body")
  sent.options.maxBodyBytes = 1000
  await gives(tally, base, "/empty-members", sent, tooLarge, "gzip that decodes to nothing but is sent past maxBodyBytes is HTTP_E_BODY_TOO_LARGE")
  const wide: RequestInit = decoding()
  wide.options.maxBodyBytes = 4294967296
  await gives(tally, base, "/gzip", wide, SHORT, "a maxBodyBytes past what one array holds still decodes")
  const negative: RequestInit = decoding()
  negative.options.maxBodyBytes = -1
  await gives(tally, base, "/gzip", negative, tooLarge, "a negative maxBodyBytes refuses a gzip body")
  await gives(tally, base, "/zlib", negative, tooLarge, "and a zlib one")
  await gives(tally, base, "/raw", negative, tooLarge, "and a raw deflate one")
  await gives(tally, base, "/plain", negative, tooLarge, "and one with no Content-Encoding")
  await gives(tally, base, "/empty-gzip", negative, "", "but not a zero-length body labelled gzip")
  const capped: RequestInit = decoding()
  capped.options.maxBodyBytes = MIB
  await bombed(tally, `${base}/bomb`, capped, 1261944, "256 MiB of gzipped zeros past a 1 MiB maxBodyBytes: refused each time, and a refusal grows the arena by no more than was measured")
  await bombed(tally, `${base}/zlib-bomb`, capped, 1237344, "4 MiB of deflated zeros past a 1 MiB maxBodyBytes: refused each time, and a refusal grows the arena by no more than was measured")
  const guarded: RequestInit = decoding()
  guarded.options.maxBodyBytes = 8 * MIB
  const policy: OutboundPolicy = new OutboundPolicy()
  policy.maxBodyBytes = MIB
  policy.permit("127.0.0.1")
  guarded.options.outbound = policy
  await bombed(tally, `${base}/bomb`, guarded, 1261944, "256 MiB of gzipped zeros past an OutboundPolicy's 1 MiB: refused each time, and a refusal grows the arena by no more than was measured")
  // The server's task would keep the program alive.
  const stopped = await refusal(`${base}/stop`, off)
  tally.check(stopped === 0, "the server stops")
  console.log(`content coding, async: ${tally.passed} passed, ${tally.failed} failed`)
  netClose(listen)
  return tally.failed
};
