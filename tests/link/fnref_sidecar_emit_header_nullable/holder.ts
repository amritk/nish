// WP93 S3: `Holder` keeps a nullable function-typed field; no exported signature hands it to C.
type F = (x: f64) => f64

const twice = (x: f64): f64 => x * 2

class Holder {
  n: f64 = 1
  h: F | null = null
}

export const run = (): f64 => {
  const c = new Holder()
  c.h = twice
  const h = c.h
  if (h !== null) {
    return h(c.n)
  }
  return 0
}
