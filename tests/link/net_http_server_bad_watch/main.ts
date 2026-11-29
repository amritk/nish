// A watched id outside 0 to 15 panics: `fired` could never report it.
import { bare } from "../net_http_server/taken"
import { HttpServerLimits } from "nish/net/http-server"

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet"): it panics when run.
  const hidden: i32[] = [16]
  const h = bare(new HttpServerLimits())
  h.watch(0, hidden[0])
  console.log("FAIL  the call returned")
  return 0
}
