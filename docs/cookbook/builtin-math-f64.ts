const hypot = (a: f64, b: f64): f64 => Math.sqrt(a * a + b * b)

const roundHalfUp = (x: f64): f64 => Math.round(x)

const clamp01 = (x: f64): f64 => Math.min(Math.max(x, 0), 1)
