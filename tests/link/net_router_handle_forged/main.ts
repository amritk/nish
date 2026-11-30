// Only `Router` makes a `RouteHandle`: its constructor takes a seal that
// std/net/router.ts does not export, so building one in another module, here
// for an index past the table, is refused at build time and a handle a
// program holds always names a route its router answered. This fails if the
// constructor takes a router and an index alone again.
import { RouteHandle, Router, RouterLimits, routerChecked } from "nish/net/router"

export const main = (): i32 => {
  const made: Result<Router, string> = routerChecked(new RouterLimits())
  if (!made.ok) {
    return 1
  }
  const router: Router = made.value
  const forged: RouteHandle = new RouteHandle(router, 5)
  console.log(`${router.paramCount(forged)}`)
  return 0
}
