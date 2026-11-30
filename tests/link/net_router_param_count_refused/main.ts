// `Router.paramCount` with a constant negative route, a code `add` or
// `match` answers rather than a route, breaks its caller contract
// (std/net/router.ts), so the call is refused at build time with NL2828.
// This fails if the contract's `route < 0` test is dropped.
import { Router, RouterLimits, routerChecked } from "nish/net/router"

export const main = (): i32 => {
  const made: Result<Router, string> = routerChecked(new RouterLimits())
  if (!made.ok) {
    return 1
  }
  const router: Router = made.value
  router.add("GET", "/")
  console.log(`${router.paramCount(-3)}`)
  return 0
}
