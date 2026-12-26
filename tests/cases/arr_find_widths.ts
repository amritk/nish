// `find` over every width a scalar element has: 32 bits and under travel in
// one register, a wider one in a second.
export const main = (): number => {
  const bytes: u8[] = [1, 250]
  console.log(`${bytes.find((x) => x > 200) ?? 0}`)
  const shorts: i16[] = [5, -300]
  console.log(`${shorts.find((x) => x < 0) ?? 0}`)
  const words: u32[] = [1, 4000000000]
  console.log(`${words.find((x) => x > 5) ?? 0}`)
  const wide: i64[] = [1, -9000000000]
  const w = wide.find((x) => x < 0)
  console.log(w === undefined ? "none" : `${w}`)
  const huge: u64[] = [1, 9000000000000]
  const h = huge.find((x) => x > 5)
  console.log(h === undefined ? "none" : `${h}`)
  const singles: f32[] = [0.5, -2.25]
  const s = singles.find((x) => x < 0)
  console.log(s === undefined ? "none" : `${s}`)
  const doubles: f64[] = [0.5, 0.1]
  const d = doubles.find((x) => x < 0.5)
  console.log(d === undefined ? "none" : `${d}`)
  const none = doubles.find((x) => x > 1)
  console.log(none === undefined ? "none" : `${none}`)
  const packed = new Float64Array(3)
  packed[2] = 1.5
  const p: f64 | undefined = packed.find((x) => x > 1)
  console.log(p === undefined ? "none" : `${p}`)
  return 0
}
