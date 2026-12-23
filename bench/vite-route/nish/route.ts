/**
 * The spike's Nish route: one exported function taking a whole HTTP/1.1
 * request as bytes and answering a whole HTTP/1.1 response as bytes, the ABI
 * `docs/wp97-web-frameworks.md` fixes. `nish/net/dispatch` (WP97 S2) does not
 * exist yet, so the parse, the routing and the answer are written out here
 * over the codec and the router `serve` uses.
 */
import { copyBytes } from "nish/bytes"
import { httpFieldBytes } from "nish/net/http-fields"
import {
  HTTP1_BODY,
  HTTP1_END,
  HTTP1_ERROR,
  HTTP1_HEAD,
  Http1Parser,
  http1ResponseHead,
} from "nish/net/http1-codec"
import { ROUTER_METHOD_NOT_ALLOWED, Router, RouterLimits } from "nish/net/router"

/** `serve`'s defaults for the two caps a request is read under. */
const HEADER_BYTES: i32 = 16384
const BODY_BYTES: i32 = 1048576

/** `Router.add`'s answers, in the order `routes` adds them. */
const HELLO: i32 = 0
const UPLOAD: i32 = 1
const ECHO: i32 = 2

/** A response of `body[from .. from + count)`, head and body in one array. */
const answer = (status: i32, reason: string, type: string, body: u8[], from: i32, count: i32): u8[] => {
  const head: u8[] | null = http1ResponseHead(status, reason, ["Content-Type"], [type], count)
  if (head === null) {
    return []
  }
  const out: u8[] = new Array<u8>(head.length + count)
  copyBytes(out, 0, head, 0, toI32(head.length))
  copyBytes(out, toI32(head.length), body, from, count)
  return out
}

/** A short text answer. */
const text = (status: i32, reason: string, type: string, body: string): u8[] => {
  const bytes: u8[] = httpFieldBytes(body)
  return answer(status, reason, type, bytes, 0, toI32(bytes.length))
}

/**
 * The three routes, built on each call: a program with a Node-API shim can keep
 * no object graph between calls (NL2769), as the design note's section 3 says.
 */
const routes = (): Router => {
  const router: Router = new Router(new RouterLimits())
  router.add("GET", "/api/hello")
  router.add("POST", "/api/upload")
  router.add("POST", "/api/echo")
  return router
}

/**
 * Builds the route table `times` times and drops it, so that `--stages` can
 * price what each `dispatch` pays for having no table to keep.
 * @returns how many tables were built
 */
export const buildRoutes = (times: i32): i32 => {
  let built: i32 = 0
  for (let i: i32 = 0; i < times; i += 1) {
    if (routes().match([47], 0, 1, [47], 0, 1, [0, 0]) < 0) {
      built += 1
    }
  }
  return built
}

/**
 * Answers the one request `input` holds.
 * @param input a whole HTTP/1.1 request, borrowed for the call
 * @returns a whole HTTP/1.1 response
 */
export const dispatch = (input: u8[]): u8[] => {
  const p: Http1Parser = new Http1Parser(HEADER_BYTES, HEADER_BYTES, 128, BODY_BYTES)
  p.feed(input, 0, toI32(input.length))
  let bodyFrom: i32 = 0
  let bodyLength: i32 = 0
  let event: i32 = p.next()
  while (event === HTTP1_HEAD || event === HTTP1_BODY) {
    if (event === HTTP1_BODY) {
      // The whole request was fed at once, so its Content-Length body is one event.
      bodyFrom = p.bodyOff
      bodyLength = p.bodyLen
    }
    event = p.next()
  }
  if (event === HTTP1_ERROR) {
    return text(p.status, "Refused", "text/plain", "refused\n")
  }
  if (event !== HTTP1_END) {
    return text(400, "Bad Request", "text/plain", "incomplete\n")
  }
  const router: Router = routes()
  const method: u8[] = httpFieldBytes(p.method)
  const target: u8[] = httpFieldBytes(p.target)
  const params: i32[] = [0, 0]
  const route: i32 = router.match(method, 0, toI32(method.length), target, 0, toI32(target.length), params)
  if (route === HELLO) {
    return text(200, "OK", "application/json", '{"message":"hello"}')
  }
  if (route === UPLOAD) {
    return text(200, "OK", "application/json", `{"bytes":${bodyLength}}`)
  }
  if (route === ECHO) {
    return answer(200, "OK", "application/octet-stream", p.body, bodyFrom, bodyLength)
  }
  if (route === ROUTER_METHOD_NOT_ALLOWED) {
    return text(405, "Method Not Allowed", "text/plain", "method not allowed\n")
  }
  return text(404, "Not Found", "text/plain", "not found\n")
}
