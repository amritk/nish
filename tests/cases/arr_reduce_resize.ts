// A callback of `reduce` that grows or shrinks the array it walks. The length
// is read once, so a pushed element is not visited, and re-read before each
// step, so a popped one is not either: what Node answers for both.
const grow = (xs: i32[]): i32 =>
  xs.reduce((sum, x) => {
    xs.push(x)
    return sum + x
  }, 0)

const shrink = (xs: i32[]): i32 =>
  xs.reduce((sum, x) => {
    xs.pop()
    return sum + x
  }, 0)

export const main = (): number => {
  const xs: i32[] = [1, 2, 3, 4]
  console.log(`${grow(xs)} ${xs.length}`)
  const ys: i32[] = [1, 2, 3, 4]
  console.log(`${shrink(ys)} ${ys.length}`)
  return 0
}
