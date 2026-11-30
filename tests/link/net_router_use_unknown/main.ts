// `Router.use` takes the `RouteHandle` `Router.addRoute` answered, not a bare
// index, so binding a step to a route the program never named is refused at
// build time rather than answering false at run time. This fails if `use`
// takes an `i32` route again.
import { Router, RouterLimits } from "nish/net/router"

export const main = (): i32 => {
  const router = new Router(new RouterLimits())
  router.add("GET", "/")
  const id: i32 = router.step()
  console.log(`step ${id} bound: ${router.use(1, id)}`)
  return 0
}
