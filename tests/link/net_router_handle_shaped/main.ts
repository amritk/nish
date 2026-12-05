// A class of the program's own shaped like the seal, with its method but
// another name, does not stand in for it: classes are nominal, so
// `new RouteHandle(new Seal(), ...)` is refused at build time. This fails if
// the checker ever compares the seal by shape (`net_router_handle_lookalike`
// takes the seal's own name, which the program-wide class names refuse).
import { RouteHandle, Router, RouterLimits, routerChecked } from "nish/net/router"

class Seal {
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
  const forged: RouteHandle = new RouteHandle(new Seal(), router, 5)
  console.log(`${router.paramCount(forged)}`)
  return 0
}
