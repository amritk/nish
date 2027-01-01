// `nish/net/dispatch` from a Nish host: what the comparison with `serve` in
// drive.mjs cannot show. The handler prints a line each time it runs, so a
// request that must not reach it is seen not to:
//
//   1. an answer, whole, with no `connection`, `date` or `server` field, out
//      of a buffer that is longer than the request and is not written;
//   2. a request cut at every byte, in both framings, and one that bytes
//      follow: the 400 of a malformed request, and no handler;
//   3. a handler past the deadline, the caller able to wait after it, and no
//      deadline at 0 or below;
//   4. limits that cannot be worked with, and a length outside the buffer.
import { sleep } from "nish:async"
import { dispatch } from "nish/net/dispatch"
import { Router, RouterLimits } from "nish/net/router"
import { Request, Response, ServeLimits, refuse } from "nish/net/serve"

const POST: string = "POST /echo HTTP/1.1\r\nhost: t\r\ncontent-length: 5\r\n\r\nhello"
const CHUNKED: string =
  "POST /echo HTTP/1.1\r\nhost: t\r\ntransfer-encoding: chunked\r\n\r\n2\r\nhe\r\n3\r\nllo\r\n0\r\n\r\n"
const GET: string = "GET /late HTTP/1.1\r\nhost: t\r\n\r\n"
const NAP: string = "GET /nap HTTP/1.1\r\nhost: t\r\n\r\n"

const handle = async (req: Request): Promise<Response> => {
  console.log(`  handler: ${req.method()} ${req.path()}`)
  if (req.route === 0) {
    return new Response(200).text(req.text())
  }
  if (req.route === 1) {
    const whole: boolean = await sleep(60000)
    return new Response(200).text(whole ? "waited" : "cut short")
  }
  if (req.route === 2) {
    const whole: boolean = await sleep(30)
    return new Response(200).text(whole ? "waited" : "cut short")
  }
  return refuse(req)
}

const bytesOf = (s: string): u8[] => {
  const bytes: u8[] = new Array<u8>(s.length)
  for (let i: i32 = 0; i < bytes.length && i < s.length; i++) {
    bytes[i] = toU8(s.charCodeAt(i))
  }
  return bytes
}

/** The answer as one line: each CR LF reads `|`. */
const shown = (answer: u8[]): string => {
  const out: string[] = []
  for (let i: i32 = 0; i < answer.length; i++) {
    const c: i32 = toI32(answer[i])
    if (c !== 13) {
      out.push(c === 10 ? "|" : String.fromCharCode(c))
    }
  }
  return out.join("")
}

const ask = async (limits: ServeLimits, input: u8[], length: i32): Promise<string> => {
  const router: Router = new Router(new RouterLimits())
  router.add("POST", "/echo")
  router.add("GET", "/late")
  router.add("GET", "/nap")
  const answer: u8[] = await dispatch(router, limits, handle, input, length)
  return shown(answer)
}

/** How many of the cuts of `whole` shorter than it are answered as `refused`. */
const cuts = async (whole: string, refused: string): Promise<i32> => {
  const input: u8[] = bytesOf(whole)
  let same: i32 = 0
  for (let n: i32 = 0; n < toI32(input.length); n++) {
    const got: string = await ask(new ServeLimits(), input, n)
    same += got === refused ? 1 : 0
  }
  return same
}

const say = async (label: string, limits: ServeLimits, text: string): Promise<void> => {
  const input: u8[] = bytesOf(text)
  const got: string = await ask(limits, input, toI32(input.length))
  console.log(`${label}: ${got}`)
}

export const main = async (): Promise<i32> => {
  const limits: ServeLimits = new ServeLimits()
  limits.server = "never sent"
  const input: u8[] = bytesOf(`${POST}GET / HTTP/1.1\r\n\r\n`)
  const before: string = shown(input)
  const first: string = await ask(limits, input, toI32(POST.length))
  console.log(`length: ${first}`)
  console.log(`input untouched: ${shown(input) === before}`)
  await say("chunked", limits, CHUNKED)
  await say("no route", limits, "GET /nowhere HTTP/1.1\r\nhost: t\r\n\r\n")
  await say("no method", limits, "PUT /echo HTTP/1.1\r\nhost: t\r\n\r\n")

  const bad: u8[] = bytesOf("nonsense\r\n\r\n")
  const refused: string = await ask(limits, bad, toI32(bad.length))
  console.log(`malformed: ${refused}`)
  const cutLength: i32 = await cuts(POST, refused)
  console.log(`cut short: ${cutLength} of ${POST.length}`)
  const cutChunked: i32 = await cuts(CHUNKED, refused)
  console.log(`cut short, chunked: ${cutChunked} of ${CHUNKED.length}`)
  await say("one byte after", limits, `${POST}!`)
  await say("a request after", limits, `${POST}${POST}`)
  await say("a request after a chunked one", limits, `${CHUNKED}${POST}`)
  await say("a request after one with no body", limits, `${GET}${GET}`)

  limits.deadline = 20
  await say("past the deadline", limits, GET)
  const rested: boolean = await sleep(1)
  console.log(`the caller still waits: ${rested}`)
  limits.deadline = 0
  await say("a deadline of 0", limits, NAP)
  limits.deadline = -1
  await say("a deadline below 0", limits, NAP)

  const noHead: ServeLimits = new ServeLimits()
  noHead.headerBytes = 0
  await say("no head allowed", noHead, POST)
  const noBody: ServeLimits = new ServeLimits()
  noBody.bodyBytes = -1
  await say("a negative body cap", noBody, POST)
  const noAnswer: ServeLimits = new ServeLimits()
  noAnswer.responseBytes = -1
  await say("a negative response cap", noAnswer, POST)
  const long: string = await ask(new ServeLimits(), input, toI32(input.length) + 1)
  console.log(`a length past the buffer: ${long}`)
  const negative: string = await ask(new ServeLimits(), input, -1)
  console.log(`a negative length: ${negative}`)
  return 0
}
