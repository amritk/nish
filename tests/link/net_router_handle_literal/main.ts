// An object literal shaped like a `RouteHandle` does not stand in for one:
// the class has a method, `added`, so a literal where a handle is expected is
// refused at build time, and a program cannot name a route it never added by
// writing `{ router, id }` itself. This fails if `RouteHandle` loses its
// method (`net_router_handle_forged`, `sealed`, `shaped` and `lookalike`
// refuse `new RouteHandle(...)` without the seal).
import { RouteHandle, Router, RouterLimits, routerChecked } from "nish/net/router"

export const main = (): i32 => {
  const made: Result<Router, string> = routerChecked(new RouterLimits())
  if (!made.ok) {
    return 1
  }
  const router: Router = made.value
  router.addRoute("GET", "/a/:x/:y")
  const forged: RouteHandle = { router: router, id: 0 }
  console.log(`${router.paramCount(forged)}`)
  return 0
}
