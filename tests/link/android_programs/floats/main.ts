// Floats printed, parsed, rounded and passed through the C library's
// functions: the number of digits and the last one both have to agree.
export const main = (): i32 => {
  const xs: f64[] = [0.1 + 0.2, 1.0 / 3.0, 1e21, 5e-324, 123456789.125, -0.0]
  for (const x of xs) {
    console.log(`${x} ${Math.sqrt(Math.abs(x))} ${Math.floor(x)}`)
  }
  console.log(`${parseFloat("2.5e3")} ${toI32(-2.9)} ${toF32(0.1)}`)
  console.log(`${Math.sqrt(2.0)} ${Math.trunc(-7.5)} ${Math.max(0.5, -3.0)}`)
  return 0
}
