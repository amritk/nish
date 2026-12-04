// An object literal shaped like a `RouteHandle` does not stand in for one:
// the class has a method, `added`, so a literal is refused at build time in
// every position a handle is expected — an annotation, an assignment, a call
// argument, a return value, an arrow body, an array element, a field of
// another object, a generic's type argument, a nullable, a spread copy and a
// conditional branch — and a program cannot name a route it never added by
// writing `{ router, id }` itself. expected.json pins each site. This fails if
// `RouteHandle` loses its method (`net_router_handle_forged`, `sealed`,
// `shaped` and `lookalike` refuse `new RouteHandle(...)` without the seal).
import { RouteHandle, Router, RouterLimits, routerChecked } from "nish/net/router"

interface Slot<T> {
  value: T
}

interface Holder {
  handle: RouteHandle
}

const returned = (router: Router): RouteHandle => {
  return { router: router, id: 0 }
}

const arrow = (router: Router): RouteHandle => ({ router: router, id: 0 })

export const main = (): i32 => {
  const made: Result<Router, string> = routerChecked(new RouterLimits())
  if (!made.ok) {
    return 1
  }
  const router: Router = made.value
  const real: RouteHandle = router.addRoute("GET", "/a/:x/:y")
  const annotated: RouteHandle = { router: router, id: 0 }
  let assigned: RouteHandle = real
  assigned = { router: router, id: 0 }
  const argument: i32 = router.paramCount({ router: router, id: 0 })
  const listed: RouteHandle[] = [{ router: router, id: 0 }]
  listed.push({ router: router, id: 0 })
  const held: Holder = { handle: { router: router, id: 0 } }
  const slot: Slot<RouteHandle> = { value: { router: router, id: 0 } }
  const maybe: RouteHandle | null = { router: router, id: 0 }
  const copied: RouteHandle = { ...real, id: 0 }
  const picked: RouteHandle = real.id > 0 ? real : { router: router, id: 0 }
  const handles: RouteHandle[] = [annotated, assigned, returned(router), arrow(router), held.handle, slot.value]
  handles.push(copied)
  handles.push(picked)
  if (maybe !== null) {
    handles.push(maybe)
  }
  for (const handle of listed) {
    handles.push(handle)
  }
  console.log(`${argument}`)
  for (const handle of handles) {
    console.log(`${router.paramCount(handle)}`)
  }
  return 0
}
