// A handler that counts: the state in an object the handler captures. Five captures become one the same way.
class Stats {
  served: i32 = 0
}

type Handler = (n: i32) => i32

class Route {
  run: Handler
  constructor(run: Handler) {
    this.run = run
  }
}

export const main = (): i32 => {
  const stats = new Stats()
  const route = new Route((n) => {
    stats.served = stats.served + n
    return stats.served
  })
  route.run(1)
  return route.run(1) - 2
}
