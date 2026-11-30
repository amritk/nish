// `Router.use` with a step the table never handed out binds nothing and
// answers false: the bit it names is no step a program can run.
import { Router, RouterLimits } from "nish/net/router"

export const main = (): i32 => {
  const router = new Router(new RouterLimits())
  const home: i32 = router.add("GET", "/")
  const id: i32 = router.step()
  console.log(`step ${id} bound: ${router.use(home, id)}`)
  console.log(`step ${id + 1} bound: ${router.use(home, id + 1)}`)
  return 0
}
