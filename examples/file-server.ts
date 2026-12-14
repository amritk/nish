// An HTTP/1.1 server that answers every request with one file, streamed a
// window at a time (WP44, #710). The file is opened once at start-up; each
// connection keeps only how far into it it has got, an i64, and every
// connection reads through the same 64 KiB window. So memory follows the
// window and not the file: a 4 GiB video costs what a 64 KiB one does.
//
//     build/nish examples/file-server.ts --link build/file-server
//     build/file-server big.mp4 8080 &
//     curl -s http://127.0.0.1:8080/ | cmp - big.mp4
//     kill %1
//
// Port 0 lets the kernel pick one; the first line printed names it. The
// response carries a Content-Length, which `respond` takes as an i32, so a
// file past 2^31 - 1 bytes is refused at start-up. Without a path and a port
// it prints how to run it and exits 2.
// smoke: exit 2
import { fileOpen, fileReadAt, fileSize } from "nish:fs"
import { netLocalPort, pollAdd, pollCreate, pollModify, pollWait, tcpListen } from "nish:net"
import {
  H1_AGAIN,
  H1_DONE,
  H1_END,
  H1_ERROR,
  H1_NEED_MORE,
  H1_POOL_FULL,
  H1_WANT_READ,
  H1_WANT_WRITE,
  H1_WRITE,
  Http1Config,
  Http1Connection,
  Http1Server,
  http1ServerChecked,
} from "nish/net/http1-server"

/** The listener's token; a connection's token is its slot. */
const LISTENER: i32 = -1
/** How much of the file is read at once: the only buffer the body passes through. */
const WINDOW: i32 = 65536
/** A slot's position while it is not answering a request. */
const IDLE: i64 = -1
/** A slot's position while its response head waits for room in the output. */
const HEAD_OWED: i64 = -2
const OK: i32 = 200

const bytesOf = (s: string): u8[] => {
  const out: u8[] = []
  for (let k: i32 = 0; k < toI32(s.length); k++) {
    out.push(toU8(s.charCodeAt(k)))
  }
  return out
}

/** The file every response carries, opened once, and the window it is read through. */
class Served {
  file: i32
  size: i64
  window: u8[]
  names: u8[][]
  values: u8[][]

  constructor(file: i32, size: i64) {
    this.file = file
    this.size = size
    // `WINDOW` written out: `new Array` checks a length unless it is a literal.
    this.window = new Array<u8>(65536)
    this.names = [bytesOf("Content-Type")]
    this.values = [bytesOf("application/octet-stream")]
  }
}

/**
 * Moves one connection's response on from `at` until the output is full or
 * the body is sent, and answers where it got to: `IDLE` once the response is
 * over, else the position to pump from on the connection's next `H1_WRITE`.
 * A read that comes back short of the planned size means the file shrank
 * under the server (or failed); the Content-Length can no longer be met, so
 * the connection is aborted rather than left owing bytes.
 */
const pump = (conn: Http1Connection, served: Served, at: i64): i64 => {
  let pos: i64 = at
  if (pos === HEAD_OWED) {
    const head: i32 = conn.respond(OK, served.names, served.values, toI32(served.size))
    if (head === H1_AGAIN) {
      return HEAD_OWED
    }
    if (head < 0) {
      conn.abort()
      return IDLE
    }
    if (conn.parser.methodIs("HEAD")) {
      conn.end()
      return IDLE
    }
    pos = 0
  }
  // `main` holds the file to 2^31 - 1 bytes, so in this loop 0 <= `pos` <
  // `size` < 2^31 and `pos` fits an `i32`: the guards say so where the prover
  // reads them, and `size - here` and `here + took` are proven to fit.
  const size: i64 = served.size
  if (size < 0 || size > toI64(2147483647)) {
    conn.abort()
    return IDLE
  }
  while (pos < size) {
    const low: i32 = toI32(pos)
    if (pos < 0 || low < 0) {
      conn.abort()
      return IDLE
    }
    const here: integer<0, 2147483647> = low
    const left: i64 = size - toI64(here)
    const want: i32 = left < toI64(WINDOW) ? toI32(left) : WINDOW
    const window: u8[] = served.window
    if (want < 0 || want > toI32(window.length)) {
      conn.abort()
      return IDLE
    }
    const n: i32 = fileReadAt(served.file, window, 0, want, pos).unwrapOr(toI32(-1))
    // `fileReadAt` answers at most `want`; anything else is a failed read.
    if (n <= 0 || n > toI32(window.length)) {
      conn.abort()
      return IDLE
    }
    const took: i32 = conn.write(window, toI32(0), n)
    if (took === H1_AGAIN) {
      return pos
    }
    if (took < 0) {
      conn.abort()
      return IDLE
    }
    pos = toI64(here) + toI64(took)
    if (took < n) {
      // The rest of this window is read again on the next H1_WRITE.
      return pos
    }
  }
  conn.end()
  return IDLE
}

const serve = (served: Served, listener: i32): i32 => {
  const made = http1ServerChecked(new Http1Config(), listener, 64)
  if (!made.ok) {
    console.error(`file-server: ${made.error}`)
    return 1
  }
  const server: Http1Server = made.value
  const at: i64[] = []
  for (let k: i32 = 0; k < server.size(); k++) {
    at.push(IDLE)
  }
  const loop: i32 = pollCreate()
  const ready: i32[] = new Array<i32>(128)
  pollAdd(loop, listener, H1_WANT_READ, LISTENER)
  while (true) {
    // No timeout and no idle close: a client that stops reading keeps its
    // slot, one of 64, until it goes away. A real server would time it out.
    const n: i32 = pollWait(loop, ready, -1)
    // `pollWait` fills at most `ready.length / 2` pairs; the tests on `k`
    // and `word` say so, and never cut the loop short.
    for (let k: i32 = 0; k < n && k < 64; k++) {
      const word: i32 = 2 * k
      if (word + 1 >= toI32(ready.length)) {
        break
      }
      const slot: i32 = ready[word]
      if (slot === LISTENER) {
        let next: i32 = server.accept()
        while (next >= 0 || next === H1_POOL_FULL) {
          if (next >= 0 && next < toI32(at.length)) {
            at[next] = IDLE
            pollAdd(loop, server.fd(next), H1_WANT_READ, next)
          }
          next = server.accept()
        }
      } else if (server.holds(slot)) {
        // Only the I/O matters here; `flush` below answers what to wait for next.
        if ((ready[word + 1] & 5) !== 0) {
          server.readable(slot)
        } else {
          server.writable(slot)
        }
        let pos: i64 = IDLE
        if (slot >= 0 && slot < toI32(at.length)) {
          pos = at[slot]
        }
        let event: i32 = server.next(slot)
        while (event !== H1_NEED_MORE && event !== H1_ERROR) {
          // A checked server always has a connection to give; null is no work.
          const conn: Http1Connection | null = server.tryConnection(slot)
          if (conn !== null && event === H1_END) {
            pos = pump(conn, served, HEAD_OWED)
          } else if (conn !== null && event === H1_WRITE && pos !== IDLE) {
            pos = pump(conn, served, pos)
          }
          event = server.next(slot)
        }
        if (slot >= 0 && slot < toI32(at.length)) {
          at[slot] = pos
        }
        const wants: i32 = server.flush(slot)
        if ((wants & H1_DONE) !== 0) {
          server.close(slot)
        } else if (server.rearm(slot, wants)) {
          pollModify(loop, server.fd(slot), wants & (H1_WANT_READ | H1_WANT_WRITE), slot)
        }
      }
    }
  }
}

export const main = (): i32 => {
  const args: string[] = process.argv
  if (args.length < 3) {
    console.log("usage: file-server <path> <port>   (port 0 picks a free one)")
    return 2
  }
  const path: string = args[1]
  const port: string = args[2]
  const opened = fileOpen(path)
  if (opened.isErr()) {
    console.error(`file-server: cannot open ${path}: errno ${opened.error}`)
    return 1
  }
  const file: i32 = opened.value
  const size: i64 = fileSize(file).unwrapOr(toI64(-1))
  if (size < 0 || size > toI64(2147483647)) {
    console.error(`file-server: ${path} is ${size} bytes; a Content-Length here holds at most 2^31 - 1`)
    return 1
  }
  const listener: i32 = tcpListen("127.0.0.1", parseInt(port), 1024)
  if (listener < 0) {
    console.error(`file-server: listen failed ${listener}`)
    return 1
  }
  console.log(`serving ${size} bytes on http://127.0.0.1:${netLocalPort(listener)}/`)
  return serve(new Served(file, size), listener)
}
