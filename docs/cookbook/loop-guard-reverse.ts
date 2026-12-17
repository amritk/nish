const double = (out: f64[], a: f64[]): void => {
  const n = toI32(a.length)
  if (toI32(out.length) < n) {
    return
  }
  for (let i: i32 = n - 1; i >= 0; i--) {
    out[i] = a[i] * 2
  }
}
