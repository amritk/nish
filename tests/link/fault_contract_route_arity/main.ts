// A route's arity checked at compile time (docs/LANGUAGE.md, "Panic sites").
// `route1` hands its `pattern` to the guard `checkArity` first, so a call of
// `route1` is a `fault` site of its caller, as a constructor that forwards to
// a guard is (`fault_contract_proven`). The pattern here is a literal: the
// compiler runs `arityFault` on `"/users/:id"`, counts one `:` segment by
// `charCodeAt`, gets the empty answer and lists the site as proven
// (`expected.panics`). `route1`'s own call into the guard stays unproven, since
// a host can hand it any pattern.
import { route1 } from "./pool"

export const main = (): i32 => {
  const route = route1("GET", "/users/:id")
  console.log(`${route.method} ${route.pattern}`)
  return 0
}
