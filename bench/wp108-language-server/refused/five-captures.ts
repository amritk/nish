// expect: NL2886
type Handler = (n: i32) => i32

class Route {
  run: Handler
  constructor(run: Handler) {
    this.run = run
  }
}

export const main = (): i32 => {
  const a: i32 = process.argv.length
  const b: i32 = a + 1
  const c: i32 = a + 2
  const d: i32 = a + 3
  const e: i32 = a + 4
  const route = new Route((n) => a + b + c + d + e + n)
  return route.run(-15)
}
