// The seal `RouteHandle`'s constructor takes cannot be stood in for either:
// `RouteSeal` has a method, so an object literal shaped like it is refused at
// build time, and the class is not exported, so `new RouteSeal()` cannot be
// written outside std/net/router.ts. This fails if the seal loses its method
// and a literal could forge a handle (`net_router_handle_forged` refuses the
// two-argument form).
import { RouteHandle, Router, RouterLimits, routerChecked } from "nish/net/router"

export const main = (): i32 => {
  const made: Result<Router, string> = routerChecked(new RouterLimits())
  if (!made.ok) {
    return 1
  }
  const router: Router = made.value
  const forged: RouteHandle = new RouteHandle({ sealed: (): i32 => 0 }, router, 5)
  console.log(`${router.paramCount(forged)}`)
  return 0
}
