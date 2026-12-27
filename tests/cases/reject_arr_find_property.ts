// A callback method is called, never read.
export const main = (): i32 => {
  const xs: i32[] = [1]
  const f = xs.find
  return 0
}
