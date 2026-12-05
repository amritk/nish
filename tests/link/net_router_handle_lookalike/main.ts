// A class of the program's own with the seal's name and method cannot be
// declared at all: a class name is program-wide, so this `RouteSeal` clashes
// with the one std/net/router.ts keeps to itself and the build is refused.
// `net_router_handle_shaped` declares the same class under another name, which
// the checker refuses nominally; `net_router_handle_sealed` refuses an object
// literal and `net_router_handle_forged` the two-argument form.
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
