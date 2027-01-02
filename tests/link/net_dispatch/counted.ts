// Answer six requests n times with `dispatch`, for `bench/run.mjs
// --instructions`: the counted program of nish/net/dispatch and
// nish/net/serve, named net-dispatch there. A count has to repeat, so nothing
// here waits: the deadline is armed and cancelled, and never ends.
import { dispatch } from "nish/net/dispatch"
import { Router, RouterLimits } from "nish/net/router"
import { Request, Response, ServeLimits, refuse } from "nish/net/serve"

/** How many bytes each half of a body holds: 200 in hexadecimal. */
const HALF: i32 = 512

const handle = async (req: Request): Promise<Response> => {
  if (req.route === 0) {
    return new Response(200).text(req.text())
  }
  if (req.route === 1) {
    return new Response(200).text("one")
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

/** A request each way: both framings, a parameter, a 404, a 405 and a 400. */
const requests = (): u8[][] => {
  const xs: string[] = []
  for (let i: i32 = 0; i < HALF; i++) {
    xs.push("x")
  }
  const half: string = xs.join("")
  const sized: string = `POST /echo HTTP/1.1\r\nhost: t\r\ncontent-length: ${HALF * 2}\r\n\r\n${half}${half}`
  const chunk: string = `200\r\n${half}\r\n`
  return [
    bytesOf(sized),
    bytesOf(`POST /echo HTTP/1.1\r\nhost: t\r\ntransfer-encoding: chunked\r\n\r\n${chunk}${chunk}0\r\n\r\n`),
    bytesOf("GET /items/42 HTTP/1.1\r\nhost: t\r\naccept: */*\r\n\r\n"),
    bytesOf("GET /nowhere HTTP/1.1\r\nhost: t\r\n\r\n"),
    bytesOf("DELETE /echo HTTP/1.1\r\nhost: t\r\n\r\n"),
    bytesOf("GET /items/42 HTTP/1.1\r\nhost: t\r\n"),
  ]
}

/** Every request answered once: the lengths and last bytes of the answers added up. */
const round = async (router: Router, limits: ServeLimits, inputs: u8[][]): Promise<f64> => {
  let sum: f64 = 0.0
  for (const input of inputs) {
    const answer: u8[] = await dispatch(router, limits, handle, input, toI32(input.length))
    const last: i32 = answer.length > 0 ? toI32(answer[answer.length - 1]) : 0
    sum += toF64(answer.length) + toF64(last)
  }
  return sum
}

export const main = async (): Promise<i32> => {
  let asked: i32 = 1
  const words = process.argv
  if (words.length > 1) {
    asked = parseInt(words[1])
  }
  const router: Router = new Router(new RouterLimits())
  router.add("POST", "/echo")
  router.add("GET", "/items/:id")
  const untimed: ServeLimits = new ServeLimits()
  untimed.deadline = 0
  const timed: ServeLimits = new ServeLimits()
  timed.deadline = 3600000
  const inputs: u8[][] = requests()
  let sum: f64 = 0.0
  for (let k: i32 = 0; k < asked; k++) {
    const plain: f64 = await round(router, untimed, inputs)
    const raced: f64 = await round(router, timed, inputs)
    sum += plain + raced
  }
  console.log(sum)
  return 0
}
