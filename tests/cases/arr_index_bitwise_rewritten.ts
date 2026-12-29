// `a[i >> 2] = v` reads the index before `v`. A `v` that writes a local, the
// index's own (`shifted`, `offset`) or another (`kept`), is refused, because an
// assignment is a statement (WP110 S2). `arr_index_bitwise_rebound` holds the
// `v` that writes through a call.
const shifted = (xs: i32[], n: i32): i32 => {
  let i = n
  if (xs.length < 1) {
    return 0
  }
  xs[i >> 2] = (i = 0)
  return i
}

const offset = (xs: i32[], n: i32): i32 => {
  let i = n
  if (xs.length < 2) {
    return 0
  }
  xs[i + 1] = (i = 0)
  return i
}

const kept = (xs: i32[], n: i32): i32 => {
  let j = n
  if (xs.length < 4) {
    return 0
  }
  xs[n & 3] = (j = 0)
  return j
}

export const main = (): number => {
  const xs: i32[] = [1, 2, 3, 4]
  console.log(`${shifted(xs, 12)} ${offset(xs, 1)} ${kept(xs, 5)}`)
  console.log(`${xs[0]} ${xs[1]} ${xs[2]} ${xs[3]}`)
  return 0
}
