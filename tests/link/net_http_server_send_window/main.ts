// The bytes a program names in `sendFields` and `consume` are checked before
// anything is sent, and a refusal leaves the request the program's to answer.
// The window of `sendFields` counts only when a body goes: a 204, a HEAD
// and an empty body take any offset. Once answered, a request is no longer the
// program's to `consume` or add a `field` to.
import { netRead, pollAdd, pollCreate, pollWait } from "nish:net"
import { HANDLER_REFUSED, HANDLER_SENT } from "nish/net/handler"
import { Taken } from "../net_http_server/taken"
import { ascii, ZERO } from "../net_tls_record_common/bytes"

const names = (): u8[][] => [ascii("x-a")]
const values = (): u8[][] => [ascii("1")]

/** Whether `sendFields` refuses `body[off .. off + len)` with nothing sent. */
const refuses = (t: Taken, off: i32, len: i32): void => {
  const got: i32 = t.h.sendFields(t.req, 200, names(), values(), ascii("abc"), off, len)
  console.log(`refused ${got === HANDLER_REFUSED}: ${t.h.whyRefused()}`)
}

/** Answers a request with `status` and the window, and prints what its client reads. */
const answers = (method: string, status: i32, off: i32, len: i32): void => {
  const t = new Taken("/", method)
  const got: i32 = t.h.sendFields(t.req, status, names(), values(), ascii("abc"), off, len)
  t.h.wait(0)
  const loop: i32 = pollCreate()
  const ready: i32[] = new Array<i32>(2)
  pollAdd(loop, t.client, 1, ZERO)
  pollWait(loop, ready, 5000)
  const buf: u8[] = new Array<u8>(2048)
  const text: string = String.fromBytes(buf, 0, netRead(t.client, buf, 0, 2048))
  console.log(`${method} ${status} of ${off} + ${len}: sent ${got === HANDLER_SENT}, ${text.slice(0, 12)}, body [${text.slice(text.indexOf("\r\n\r\n") + 4)}]`)
}

export const main = (): i32 => {
  const t = new Taken("/")
  refuses(t, -1, 2)
  refuses(t, 2, 2)
  refuses(t, 0, -1)
  console.log(`consume ${t.h.consume(t.req, -1)}: ${t.h.whyRefused()}`)
  console.log(`consume ${t.h.consume(t.req, 1)}: ${t.h.whyRefused()}`)
  console.log(`consume of nothing ${t.h.consume(t.req, 0)}, field ${t.h.field(t.req, ascii("x-b"), ascii("2"))}`)
  console.log(`then answered ${t.h.sendFields(t.req, 200, names(), values(), ascii("abc"), 1, 2) === HANDLER_SENT}`)
  console.log(`consume ${t.h.consume(t.req, 0)}: ${t.h.whyRefused()}`)
  console.log(`field ${t.h.field(t.req, ascii("x-b"), ascii("2"))}: ${t.h.whyRefused()}`)
  answers("GET", 200, 1, 2)
  answers("GET", 200, 99, 0)
  answers("GET", 204, 99, 2)
  answers("GET", 304, 99, 2)
  answers("HEAD", 200, 99, 2)
  return 0
}
