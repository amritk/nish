/**
 * `nish/net/dispatch` — one HTTP/1.1 request answered with no socket: bytes
 * in, bytes out.
 *
 *     import { dispatch } from "nish/net/dispatch"
 *     import { Request, Response, ServeLimits, refuse } from "nish/net/serve"
 *     import { Router, RouterLimits } from "nish/net/router"
 *
 *     const handle = async (req: Request): Promise<Response> =>
 *       req.route === 0 ? new Response(200).text("hello\n") : refuse(req)
 *
 *     export const answer = async (input: u8[]): Promise<u8[]> => {
 *       const router = new Router(new RouterLimits())
 *       router.add("GET", "/")
 *       return await dispatch(router, new ServeLimits(), handle, input, toI32(input.length))
 *     }
 *
 * It is for a program that is called with a request rather than connected to:
 * a Node addon under a web framework, a function host, a test. The handler,
 * the router and the limits are `nish/net/serve`'s own, so one handler runs
 * behind a socket and behind `dispatch` unchanged.
 *
 * **The answer is `serve`'s answer**, status, fields and body, with these
 * differences:
 *
 * - It has no `connection` and no `date` field. The host owns the connection,
 *   and adds both.
 * - It has no `server` field: `ServeLimits.server` is not read.
 * - Input that ends before its request does is answered 400, where a server
 *   would wait for the rest.
 * - Bytes after the request are answered 400, where a server would read them
 *   as the next request. Nothing is done with the first request either: two
 *   readers that disagree about where a request ends are how one request is
 *   smuggled inside another.
 * - There is no 503: the host decides how many calls run at once.
 * - Content types are not counted. A server keeps the ones it has sent and
 *   answers a 65th distinct one 500, while a call keeps nothing for the next.
 *
 * **Every request gets an answer, as bytes.** A malformed or over-limit
 * request, a handler's response that cannot be sent and a limit that cannot
 * be worked with are all answers, never a panic and never an empty array.
 *
 * **A call holds memory of its own.** The input is read and not kept, and not
 * written. A body with a `Content-Length` is copied once, into the request.
 */
import { tryCopyBytes } from "nish/bytes"
import { HttpRequest } from "nish/net/handler"
import {
  HTTP1_BODY,
  HTTP1_END,
  HTTP1_ERROR,
  HTTP1_HEAD,
  HTTP1_NEED_MORE,
  HTTP1_NO_BODY,
  Http1Parser,
  http1WriteResponseHead,
} from "nish/net/http1-codec"
import { Http1Config, http1ServerConfigFault } from "nish/net/http1-server"
import { ROUTER_METHOD_NOT_ALLOWED, Router } from "nish/net/router"
import {
  Request,
  Response,
  SERVE_REFUSE,
  SERVE_TYPE_BYTES,
  ServeLimits,
  serveAllowMask,
  serveAllowValue,
  serveBytes,
  serveI32s,
  serveParamSlots,
  serveProblem,
  serveRoute,
  serveTypeIsText,
  serveU8s,
} from "nish/net/serve"
import { raceAll, sleep } from "nish:async"

/** The most input given to the parser at a time, so that a head past its limit is refused before the rest of it is copied. */
const DISPATCH_STEP: i32 = 16384

/** The most bytes any cap of the parser's may be: 2^30. */
const DISPATCH_MOST: i32 = 1073741824

/** Room for a status line, its reason and the two fields after the caller's: more than the longest of them need. */
const DISPATCH_HEAD_ROOM: i32 = 128

/**
 * The reason phrase of a status: the ones `nish/net/http1-server` writes,
 * which `tests/link/net_dispatch` compares one by one.
 */
const reasonOf = (status: i32): string => {
  switch (status) {
    case 200:
      return "OK"
    case 201:
      return "Created"
    case 204:
      return "No Content"
    case 206:
      return "Partial Content"
    case 301:
      return "Moved Permanently"
    case 302:
      return "Found"
    case 304:
      return "Not Modified"
    case 400:
      return "Bad Request"
    case 403:
      return "Forbidden"
    case 404:
      return "Not Found"
    case 405:
      return "Method Not Allowed"
    case 408:
      return "Request Timeout"
    case 413:
      return "Content Too Large"
    case 414:
      return "URI Too Long"
    case 426:
      return "Upgrade Required"
    case 431:
      return "Request Header Fields Too Large"
    case 500:
      return "Internal Server Error"
    case 501:
      return "Not Implemented"
    case 503:
      return "Service Unavailable"
    case 505:
      return "HTTP Version Not Supported"
    default:
      return "Status"
  }
}

/**
 * A whole response as an array of its own, exactly as long as it is.
 * @param status the status, from 200 to 599
 * @param names the field names
 * @param values the field values, one per name
 * @param body the body, `body[0 .. length)`
 * @param length how many of `body`'s bytes are the body, within it
 * @param head whether the request was a HEAD: its answer states the length and carries no body
 * @returns the bytes, or an empty array when the head could not be written
 */
const writeAnswer = (
  status: i32,
  names: u8[][],
  values: u8[][],
  body: u8[],
  length: i32,
  head: boolean
): u8[] => {
  const bodiless: boolean = status === 204 || status === 304
  let room: i32 = DISPATCH_HEAD_ROOM
  for (let i: i32 = 0; i < toI32(names.length) && i < toI32(values.length); i++) {
    const field: i64 = toI64(toI32(names[i].length)) + toI64(toI32(values[i].length)) + toI64(4)
    // A caller's fields are a content type of at most `SERVE_TYPE_BYTES` and an
    // `allow` of the router's method names, so this is never near the limit.
    if (room < 0 || room > DISPATCH_MOST || field < toI64(0) || field > toI64(DISPATCH_MOST)) {
      return []
    }
    room = toI32(toI64(room) + field)
  }
  const start: u8[] = serveU8s(room)
  const noDate: u8[] = []
  const at: i32 = http1WriteResponseHead(
    start,
    0,
    status,
    reasonOf(status),
    names,
    values,
    bodiless ? HTTP1_NO_BODY : length,
    "",
    noDate
  )
  if (at < 0) {
    return []
  }
  const sent: i32 = bodiless || head ? 0 : length
  const total: i64 = toI64(at) + toI64(sent)
  if (total > toI64(2147483647)) {
    return []
  }
  const out: u8[] = serveU8s(toI32(total))
  const whole: boolean = tryCopyBytes(out, 0, start, 0, at) && tryCopyBytes(out, at, body, 0, sent)
  return whole ? out : []
}

/** The answer to a request the parser refused: `serve`'s, which has no body. */
const refusedAnswer = (status: i32): u8[] => writeAnswer(status, [], [], [], 0, false)

/** A problem answer with the same type and body as `serve`'s for `status`. */
const problemAnswer = (status: i32, title: string, head: boolean): u8[] => {
  const body: u8[] = serveProblem(status, title)
  const names: u8[][] = [serveBytes("content-type")]
  const values: u8[][] = [serveBytes("application/problem+json")]
  return writeAnswer(status, names, values, body, toI32(body.length), head)
}

/** The answer to a `refuse` response: 405 with the methods the path has, or 404. */
const noRouteAnswer = (router: Router, r: HttpRequest, head: boolean): u8[] => {
  if (r.route !== ROUTER_METHOD_NOT_ALLOWED) {
    return problemAnswer(404, "Not Found", head)
  }
  const probe: i32[] = serveI32s(serveParamSlots(router.maxParams))
  const mask: i64 = serveAllowMask(router, r.head, r.targetStart, r.targetEnd, probe)
  const body: u8[] = serveProblem(405, "Method Not Allowed")
  const names: u8[][] = [serveBytes("content-type"), serveBytes("allow")]
  const values: u8[][] = [serveBytes("application/problem+json"), serveAllowValue(router, mask)]
  return writeAnswer(405, names, values, body, toI32(body.length), head)
}

/** The answer to what the handler returned, or 500 where `serve` would answer 500. */
const responseAnswer = (router: Router, r: HttpRequest, res: Response, most: i32): u8[] => {
  const head: boolean = r.methodIs("HEAD")
  if (res.status === SERVE_REFUSE) {
    return noRouteAnswer(router, r, head)
  }
  const type: u8[] = serveBytes(res.type)
  const typeLength: i32 = toI32(type.length)
  if (
    res.status < 200 ||
    res.status > 599 ||
    res.length < 0 ||
    res.length > most ||
    res.length > toI32(res.body.length) ||
    typeLength > SERVE_TYPE_BYTES ||
    !serveTypeIsText(type, typeLength)
  ) {
    return problemAnswer(500, "Internal Server Error", head)
  }
  const names: u8[][] = []
  const values: u8[][] = []
  if (typeLength > 0) {
    names.push(serveBytes("content-type"))
    values.push(type)
  }
  return writeAnswer(res.status, names, values, res.body, res.length, head)
}

/** How many bytes `at .. end` is, or 0 when it runs backwards. */
const spanLength = (at: i32, end: i32): i32 => (at >= 0 && end > at ? end - at : 0)

/** One past the next piece of the input to feed, of at most `DISPATCH_STEP` bytes. */
const nextStep = (at: i32, length: i32): i32 => {
  const next: i64 = toI64(at) + toI64(DISPATCH_STEP)
  return next < toI64(length) ? toI32(next) : length
}

/**
 * Where the next bytes for the parser's head end: one past the first blank
 * line that ends after `at`, or `to` when there is none before it. Feeding no
 * further keeps the body out of the parser, which would copy it.
 */
const headEnd = (input: u8[], at: i32, to: i32): i32 => {
  // A blank line can have begun in the three bytes fed before these.
  const from: i32 = at > 3 ? at - 3 : 0
  // How many bytes of CR LF CR LF end at `i`.
  let matched: i32 = 0
  for (let i: i32 = from; i >= 0 && i < to && i < toI32(input.length); i++) {
    const byte: u8 = input[i]
    if (byte === 13) {
      matched = matched === 2 ? 3 : 1
    } else if (byte === 10 && matched === 3) {
      return i + 1
    } else {
      matched = byte === 10 && matched === 1 ? 2 : 0
    }
  }
  return to
}

/**
 * Reads the one request in `input[0 .. length)` into `r`, body included, and
 * routes it.
 * @param p a parser that has read nothing
 * @param router the routes
 * @param r the record to fill
 * @param input the buffer holding the request
 * @param length how many of its bytes are the request, within it
 * @returns 0, or the status to refuse the input with
 */
const readRequest = (p: Http1Parser, router: Router, r: HttpRequest, input: u8[], length: i32): i32 => {
  let at: i32 = 0
  let event: i32 = p.next()
  while (event === HTTP1_NEED_MORE) {
    if (at >= length) {
      return 400
    }
    const end: i32 = headEnd(input, at, nextStep(at, length))
    if (!p.tryFeed(input, at, spanLength(at, end))) {
      return 400
    }
    at = end
    event = p.next()
  }
  if (event === HTTP1_ERROR) {
    return p.status
  }
  if (event !== HTTP1_HEAD) {
    return 400
  }
  serveRoute(router, p, r)
  const rest: i32 = spanLength(at, length)
  if (!p.chunked) {
    const due: i32 = p.contentLength > 0 ? p.contentLength : 0
    // The head ended at the blank line the feed stopped at, so the parser holds
    // nothing; were it to, those bytes would be a second message.
    if (rest !== due || p.buffered() > 0) {
      return 400
    }
    r.body = serveU8s(due)
    r.bodyLength = due
    return tryCopyBytes(r.body, 0, input, at, due) ? 0 : 400
  }
  // The chunks hold less than the bytes they came in, and no more than
  // `maxBody` of them are ever given out, so one allocation fits them all.
  const body: u8[] = serveU8s(rest < p.maxBody ? rest : p.maxBody)
  let used: i32 = 0
  event = p.next()
  while (event !== HTTP1_END) {
    if (event === HTTP1_ERROR) {
      return p.status
    }
    if (event === HTTP1_BODY) {
      const n: i32 = p.bodyLen
      if (n < 0 || n >= DISPATCH_MOST || used < 0 || used > DISPATCH_MOST) {
        return 413
      }
      if (!tryCopyBytes(body, used, p.body, p.bodyOff, n)) {
        return 413
      }
      used = used + n
    } else if (event === HTTP1_NEED_MORE && at < length) {
      const end: i32 = nextStep(at, length)
      if (!p.tryFeed(input, at, spanLength(at, end))) {
        return 400
      }
      at = end
    } else {
      return 400
    }
    event = p.next()
  }
  r.body = body
  r.bodyLength = used
  return at < length || p.buffered() > 0 ? 400 : 0
}

/** Ends after `ms` milliseconds, or as soon as it is cancelled. */
const expiry = async (ms: i32): Promise<boolean> => await sleep(ms)

/** `handle`'s answer to `req`, cancelled when it has not answered in `ms` milliseconds. */
const handleInTime = async (
  handle: (req: Request) => Promise<Response>,
  req: Request,
  ms: i32
): Promise<Response> => {
  // The clock starts first, so that what the handler computes before its first
  // wait counts, as it does under `serve`. If that wait is over at once
  // (`sleep(0)`), the handler is cancelled all the same, but the wait itself
  // answers that it ended whole. The race cancels the handler without
  // cancelling the task that called `dispatch`, which may have a deadline of
  // its own.
  const [_first, _expired, res] = await raceAll(expiry(ms), handle(req))
  return res
}

/**
 * Answers the one HTTP/1.1 request in `input[0 .. length)` with `handle`, as
 * `serve` would, and opens no socket.
 *
 * Of `limits` it reads `headerBytes`, `bodyBytes`, `responseBytes` and
 * `deadline`, and no other field: those are about connections, except
 * `server`, which the host sets. The caps and their statuses are `serve`'s:
 * 413 for a body past `bodyBytes`, 431 for a header section past
 * `headerBytes` or of more than 100 fields, 414 for a target past 8,192
 * bytes, 400 for a request that is malformed, and 500 for a response past
 * `responseBytes`. A `headerBytes`, `bodyBytes` or `responseBytes` that
 * `serve` would refuse to start with answers every request 500, and so does a
 * `length` outside `input`.
 *
 * `input` holds one request and nothing else. One that ends early, or that
 * bytes follow, is answered 400 and `handle` is not called.
 *
 * `handle` may wait. Past `deadline` milliseconds from its start, computing
 * included, it is cancelled, which ends its waits early, and the answer it then
 * returns is the answer: a handler that never waits is not interrupted. A
 * wait that is over at once, such as `sleep(0)`, may answer that it ended whole
 * although the deadline has passed, where under `serve` it answers that it was
 * cut short. A `deadline` of 0 or less sets none.
 *
 * Memory: the answer is the caller's. The request, and what `handle`
 * allocates, live in the memory of the task that calls `dispatch`.
 *
 * @param router the routes; a request's index is `req.route`
 * @param limits the caps and the deadline
 * @param handle answers a request, or `refuse(req)` for the router's 404 or 405
 * @param input the buffer holding the request, which is only read
 * @param length how many of its bytes are the request
 * @returns a whole response: status line, `content-type`, `content-length` and body
 */
export const dispatch = async (
  router: Router,
  limits: ServeLimits,
  handle: (req: Request) => Promise<Response>,
  input: u8[],
  length: i32
): Promise<u8[]> => {
  const config: Http1Config = new Http1Config()
  config.maxHeaderBytes = limits.headerBytes
  config.maxBody = limits.bodyBytes
  const most: i32 = limits.responseBytes
  if (most < 0 || length < 0 || length > toI32(input.length) || http1ServerConfigFault(config).length > 0) {
    return problemAnswer(500, "Internal Server Error", false)
  }
  const p: Http1Parser = new Http1Parser(
    config.maxTarget,
    config.maxHeaderBytes,
    config.maxHeaders,
    config.maxBody
  )
  // The request is read through its spans, so its strings are never built.
  p.keepText = false
  const r: HttpRequest = new HttpRequest(0)
  r.params = serveI32s(serveParamSlots(router.maxParams))
  const refused: i32 = readRequest(p, router, r, input, length)
  if (refused !== 0) {
    return refusedAnswer(refused)
  }
  const ms: i32 = limits.deadline
  if (ms > 0) {
    const timed: Response = await handleInTime(handle, new Request(r), ms)
    return responseAnswer(router, r, timed, most)
  }
  const res: Response = await handle(new Request(r))
  return responseAnswer(router, r, res, most)
}
