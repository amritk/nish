// The one handler, route table and limits that `server.ts` puts behind `serve`
// and `addon.ts` behind `dispatch`, so that drive.mjs can hold the two answers
// to each other byte for byte.
import { sleep } from "nish:async"
import { monotonicNanos } from "nish:process"
import { Router, RouterLimits } from "nish/net/router"
import { Request, Response, ServeLimits, refuse } from "nish/net/serve"

const HOME: i32 = 0
const ECHO: i32 = 1
const STATUS: i32 = 2
const ABOUT: i32 = 3
const WAITS: i32 = 4
const LATE: i32 = 5
const BYTES: i32 = 6
const WRONG: i32 = 7
const BUSY: i32 = 8
const TYPE: i32 = 9

/** The body cap, and the response cap: 1 MiB, so that a whole megabyte goes each way. */
const MEBIBYTE: i32 = 1048576

/** The route table: each index is the constant above it is added for. */
export const routes = (): Router => {
  const router: Router = new Router(new RouterLimits())
  router.add("GET", "/")
  router.add("POST", "/echo")
  router.add("GET", "/status/:code")
  router.add("GET", "/about/:word")
  router.add("GET", "/waits/:ms")
  router.add("GET", "/late")
  router.add("GET", "/bytes/:count")
  router.add("GET", "/wrong/:how")
  router.add("GET", "/busy/:ms")
  router.add("GET", "/type/:n")
  return router
}

/** The limits both hosts use: a head small enough to go past, and a deadline short enough to wait for. */
export const caps = (): ServeLimits => {
  const limits: ServeLimits = new ServeLimits()
  limits.headerBytes = 12288
  limits.bodyBytes = MEBIBYTE
  limits.responseBytes = MEBIBYTE
  limits.deadline = 1000
  return limits
}

/** A media type of `n` bytes. */
const long = (n: i32): string => {
  const pieces: string[] = ["t/"]
  for (let i: i32 = 2; i < n; i++) {
    pieces.push("x")
  }
  return pieces.join("")
}

/** A response with one thing wrong for each `how`, or for 6 with no type, which is allowed. */
const wrong = (how: i32): Response => {
  const res: Response = new Response(200).text("short")
  switch (how) {
    case 0:
      res.length = -1
      break
    case 1:
      res.length = 6
      break
    case 2:
      res.status = 199
      break
    case 3:
      res.status = 600
      break
    case 4:
      res.type = "text/plain\r\nx-injected: 1"
      break
    case 5:
      res.type = long(129)
      break
    default:
      res.type = ""
  }
  return res
}

export const handle = async (req: Request): Promise<Response> => {
  switch (req.route) {
    case HOME:
      return new Response(200).text("hello\n")
    case ECHO: {
      // A copy: the request's own bytes are the server's again once this returns.
      const body: u8[] = new Array<u8>(req.raw.bodyLength)
      for (let i: i32 = 0; i < body.length; i++) {
        body[i] = req.raw.body[i]
      }
      return new Response(200).bytes("application/octet-stream", body, 0, req.raw.bodyLength)
    }
    case STATUS:
      return new Response(req.paramNumber(0)).text("the body")
    case ABOUT:
      return new Response(200).text(
        `${req.method()} ${req.path()} ${req.param(0)} q=${req.query("q")} x=${req.header("x-note")} body=${req.text()}`
      )
    case WAITS: {
      const whole: boolean = await sleep(req.paramNumber(0))
      return new Response(200).text(`${whole ? "waited" : "cut short"} ${req.param(0)}`)
    }
    case LATE: {
      // Ends at the deadline, a minute before its time.
      const whole: boolean = await sleep(60000)
      return new Response(200).text(whole ? "waited" : "cut short")
    }
    case BYTES: {
      const body: u8[] = new Array<u8>(req.paramNumber(0))
      for (let i: i32 = 0; i < body.length; i++) {
        body[i] = 120
      }
      const res: Response = new Response(200)
      res.body = body
      res.length = toI32(body.length)
      return res
    }
    case WRONG:
      return wrong(req.paramNumber(0))
    case BUSY: {
      // Computes for so long, and only then waits.
      const nanos: i64 = toI64(req.paramNumber(0)) * 1000000
      const began: i64 = monotonicNanos()
      while (monotonicNanos() - began < nanos) {}
      const whole: boolean = await sleep(10)
      return new Response(200).text(whole ? "waited" : "cut short")
    }
    case TYPE: {
      const res: Response = new Response(200).text("typed")
      res.type = `t/${req.param(0)}`
      return res
    }
    default:
      return refuse(req)
  }
}
