// An index written with a bitwise operator compiles as the same expression
// bound to a local does. The array has four elements, so `& 3`, `(a & 15) >> 2`
// and `>>> 30` prove their range and the access has no bounds check. `|`, `^`,
// `<<` and `~` bound nothing here, so those keep the check.
const masked = (a: i32): i32 => {
  const xs: i32[] = [10, 20, 30, 40]
  return xs[a & 3]
}

const maskedThenShifted = (a: i32): i32 => {
  const xs: i32[] = [10, 20, 30, 40]
  return xs[(a & 15) >> 2]
}

const shiftedUnsigned = (a: i32): i32 => {
  const xs: i32[] = [10, 20, 30, 40]
  return xs[a >>> 30]
}

// The same index through a local, which compiled before the inline form did.
const maskedLocal = (a: i32): i32 => {
  const xs: i32[] = [10, 20, 30, 40]
  const i: i32 = a & 3
  return xs[i]
}

const or = (xs: readonly i32[], a: i32): i32 => xs[a | 1]
const xor = (xs: readonly i32[], a: i32): i32 => xs[a ^ 1]
const shiftedLeft = (xs: readonly i32[], a: i32): i32 => xs[a << 1]
const not = (xs: readonly i32[], a: i32): i32 => xs[~a]

const write = (a: i32): i32 => {
  const xs: i32[] = [0, 0, 0, 0]
  xs[a & 3] = 1
  xs[(a & 15) >> 2] = 2
  xs[a >>> 30] = 3
  return xs[0] * 1000 + xs[1] * 100 + xs[2] * 10 + xs[3]
}

const writeChecked = (xs: i32[], a: i32): void => {
  xs[a | 1] = 5
  xs[a ^ 1] = 6
  xs[a << 1] = 7
  xs[~(-a - 1)] = 8
}

const compound = (a: i32): i32 => {
  const xs: i32[] = [1, 2, 3, 4]
  xs[a & 3] += 10
  xs[(a & 15) >> 2] *= 3
  xs[a >>> 30] -= 1
  return xs[0] * 1000 + xs[1] * 100 + xs[2] * 10 + xs[3]
}

const compoundChecked = (xs: i32[], a: i32): void => {
  xs[a | 1] += 100
  xs[a ^ 1] |= 64
  xs[a << 1] -= 7
  xs[~(-a - 1)] <<= 1
}

const show = (xs: readonly i32[]): void => {
  console.log(`${xs[0]} ${xs[1]} ${xs[2]} ${xs[3]}`)
}

export const main = (): number => {
  // 13 & 3 is 1, (13 & 15) >> 2 is 3 and 13 >>> 30 is 0; -1 >>> 30 is 3.
  console.log(`${masked(13)} ${maskedThenShifted(13)} ${shiftedUnsigned(13)} ${maskedLocal(13)}`)
  console.log(`${masked(-1)} ${maskedThenShifted(-1)} ${shiftedUnsigned(-1)} ${maskedLocal(-1)}`)
  const xs: i32[] = [10, 20, 30, 40]
  console.log(`${or(xs, 2)} ${xor(xs, 3)} ${shiftedLeft(xs, 1)} ${not(xs, -1)}`)
  console.log(write(13))
  console.log(compound(13))
  const ys: i32[] = [0, 0, 0, 0]
  writeChecked(ys, 1)
  show(ys)
  compoundChecked(ys, 1)
  show(ys)
  return 0
}
