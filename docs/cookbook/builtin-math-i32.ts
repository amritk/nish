const clamp = (x: i32, lo: i32, hi: i32): i32 => Math.min(Math.max(x, lo), hi)

const magnitude = (x: i32): i32 => Math.abs(x)

const tau = (): f64 => Math.PI * 2
