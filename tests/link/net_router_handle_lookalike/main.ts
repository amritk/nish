// A class of the program's own with the seal's name and method cannot stand in
// for the one std/net/router.ts keeps to itself. The pair is legal since WP57
// S3d (each `RouteSeal` is its own type), so the refusal is the constructor's
// argument, and the message says whose `RouteSeal` it expected.
// `net_router_handle_shaped` declares the same class under another name;
// `net_router_handle_sealed` refuses an object literal and
// `net_router_handle_forged` the two-argument form.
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
