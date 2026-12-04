// `Router.paramCount` takes the `RouteHandle` `Router.addRoute` answered, so
// a code `add` or `match` answers, such as -3, is no route to it and the
// call is refused at build time (std/net/router.ts). An index from `match`
// goes to `tryParamCount` instead. This fails if `paramCount` takes an `i32`
// route again.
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
