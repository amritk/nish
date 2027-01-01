// `StaticFiles.serve` on a request whose answer the program has begun: it is
// declined with `HANDLER_REFUSED`, the file closed and the request left the
// program's, so the answer it began goes out whole and once.
import { mkdirSync, writeFileSync } from "nish:fs"
import { netRead, pollAdd, pollCreate, pollWait } from "nish:net"
import { HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { StaticFiles, StaticLimits } from "nish/net/static"
import { Taken } from "../net_http_server/taken"
import { ascii, ZERO } from "../net_tls_record_common/bytes"

const WWW: string = "build/link/net_static_started/www"

/** Has `files` serve the file the request's path names. */
const file = (files: StaticFiles, t: Taken): i32 => {
  const start: Result<i32, string> = t.req.tryParamStart(0)
  const end: Result<i32, string> = t.req.tryParamEnd(0)
  return start.isErr() || end.isErr() ? 1 : files.serve(t.h, t.req, start.value, end.value)
}

export const main = (): i32 => {
  mkdirSync("build").isOk()
  mkdirSync("build/link").isOk()
  mkdirSync("build/link/net_static_started").isOk()
  mkdirSync(WWW).isOk()
  if (writeFileSync(`${WWW}/a.txt`, "from the file\n").isErr()) {
    return 1
  }
  const files = new StaticFiles(WWW, new StaticLimits())
  const t = new Taken("/users/a.txt")
  const names: u8[][] = [ascii("content-type")]
  const values: u8[][] = [ascii("text/plain")]
  console.log(`the program starts its own answer: ${t.h.start(t.req, 200, names, values, 5) === HANDLER_SENT}`)
  const text: u8[] = ascii("whole")
  console.log(`and writes its body: ${t.h.write(t.req, text, 0, 5) >= 0}`)
  // The body is whole, so an `end` here would be taken: only `serve` leaving
  // the answer alone keeps it the program's to end.
  console.log(`serve declined: ${file(files, t) === HANDLER_REFUSED}`)
  console.log(`then its own end goes: ${t.h.end(t.req) === HANDLER_SENT}`)
  t.h.wait(0)
  const loop: i32 = pollCreate()
  const ready: i32[] = new Array<i32>(2)
  pollAdd(loop, t.client, 1, ZERO)
  pollWait(loop, ready, 5000)
  const buf: u8[] = new Array<u8>(2048)
  const n: i32 = netRead(t.client, buf, 0, 2048)
  const got: string = String.fromBytes(buf, 0, n)
  console.log(`the client reads ${got.slice(0, 15)} and the body ${got.slice(got.indexOf("\r\n\r\n") + 4)}`)
  const u = new Taken("/users/a.txt")
  console.log(`a request not begun is served: ${file(files, u) === HANDLER_SENT}`)
  return 0
}
