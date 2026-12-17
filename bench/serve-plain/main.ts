// A plain `serve` and `Router` app, written as the user guide writes one
// (docs/guide/using-nish/async-server.md): `routerChecked` with the default
// `RouterLimits`, `serve` with the default `ServeLimits` (its 30 s deadline
// included, so every request arms a timer), and a handler that switches on
// `req.route`. bench/serve-plain/run.sh drives it.
//
//   GET /hello   hello, answered without suspending
//   GET /wait    waited, answered after one `await sleep(0)`: the task
//                suspends once and the loop resumes it on its next pass
//   anything     404 or 405, from `refuse`
//
// Usage: main <port>. It prints `listening <port>` before it serves, and
// serves until it is killed.
import { Request, Response, ServeLimits, refuse, serve } from "nish/net/serve"
import { RouterLimits, routerChecked } from "nish/net/router"
import { sleep } from "nish:async"

/** The routes, in the order `main` adds them. */
const HELLO: i32 = 0
const WAIT: i32 = 1

const handle = async (req: Request): Promise<Response> => {
  switch (req.route) {
    case HELLO:
      return new Response(200).text("hello\n")
    case WAIT: {
      await sleep(0)
      return new Response(200).text("waited\n")
    }
    default:
      return refuse(req)
  }
}

export const main = async (): Promise<i32> => {
  const port: i32 = toI32(process.argv.length) > 1 ? parseInt(process.argv[1]) : 8080
  const table = routerChecked(new RouterLimits())
  if (table.isErr()) {
    console.error(table.error)
    return 1
  }
  const router = table.value
  router.add("GET", "/hello")
  router.add("GET", "/wait")
  console.log(`listening ${port}`)
  return await serve(port, router, new ServeLimits(), handle)
}
