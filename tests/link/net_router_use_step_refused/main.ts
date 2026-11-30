// `Router.use` with a constant step outside 0 to `ROUTER_MAX_STEPS - 1`
// (std/net/router.ts) breaks its caller contract, so the call is refused at
// build time with NL2828 rather than reached. This fails if the contract's
// `step >= ROUTER_MAX_STEPS` test is dropped.
import { RouteHandle, Router, RouterLimits, routerChecked } from "nish/net/router"

export const main = (): i32 => {
  const made: Result<Router, string> = routerChecked(new RouterLimits())
  if (!made.ok) {
    return 1
  }
  const router: Router = made.value
  const home: RouteHandle = router.addRoute("GET", "/")
  console.log(`${router.use(home, 40)}`)
  return 0
}
