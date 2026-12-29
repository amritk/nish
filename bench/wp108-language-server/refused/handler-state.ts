// expect: NL2889 NL2890
// A stored handler that counts.
type Handler = (n: i32) => i32

class Route {
  run: Handler
  constructor(run: Handler) {
    this.run = run
  }
}

export const main = (): i32 => {
  let served: i32 = 0
  const route = new Route((n) => {
    served = served + n
    return served
  })
  return route.run(1) - 1
}
