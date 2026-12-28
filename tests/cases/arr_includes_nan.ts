// `includes` is SameValueZero, so it finds a `NaN` that `indexOf` never does,
// and still tells `NaN` from a number and takes `-0` for `0`.
const holds = (xs: f64[], x: f64): boolean => xs.includes(x)

export const main = (): void => {
  const nan: f64 = 0 / 0
  console.log(`${holds([nan], nan)} ${holds([1], nan)} ${holds([nan], 1)}`)
  console.log(`${holds([1, nan, 2], 2)} ${holds([1, 2, nan], nan)}`)
  console.log(`${holds([-0], 0)} ${holds([0], -0)} ${holds([], nan)}`)
  const xs: f64[] = [nan]
  console.log(`${xs.indexOf(nan)}`)
  const nan32: f32 = toF32(nan)
  const singles: f32[] = [0.5, nan32]
  console.log(`${singles.includes(nan32)} ${singles.includes(0.5)} ${singles.includes(1)}`)
}
