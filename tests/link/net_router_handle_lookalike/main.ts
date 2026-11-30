// A class of the program's own with the seal's name and members does not
// stand in for it: classes are nominal, so this `RouteSeal` is not the one
// std/net/router.ts keeps to itself and `new RouteHandle(...)` is refused at
// build time. This fails if the checker ever compares the seal by shape
// (`net_router_handle_sealed` refuses an object literal, and
// `net_router_handle_forged` the two-argument form).
import { RouteHandle, Router, RouterLimits, routerChecked } from "nish/net/router"

class RouteSeal {
  sealed(): i32 {
    return 0
  }
}

export const main = (): i32 => {
  const made: Result<Router, string> = routerChecked(new RouterLimits())
  if (!made.ok) {
    return 1
  }
  const router: Router = made.value
  const forged: RouteHandle = new RouteHandle(new RouteSeal(), router, 5)
  console.log(`${router.paramCount(forged)}`)
  return 0
}
