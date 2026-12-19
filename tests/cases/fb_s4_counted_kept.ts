// Fastest S4, the negative: loops the early index test must not reach. Each
// keeps its plain per-site check and no preheader test, because the counter
// or the limit can change while the loop runs:
// - `skip` writes its counter in the body;
// - `field` reads its limit from an object the body could reach;
// - `shrink` writes its limit in the body;
// - `down` counts with a step that is not held across the loop.
class Box {
  n: number = 4
}

const skip = (xs: number[], n: number): number => {
  let total = 0
  for (let i = 0; i < n; i++) {
    total += xs[i]
    i += 1
  }
  return total
}

const field = (xs: number[], box: Box): number => {
  let total = 0
  for (let i = 0; i < box.n; i++) {
    total += xs[i]
  }
  return total
}

const shrink = (xs: number[], n: number): number => {
  let total = 0
  let m = n
  for (let i = 0; i < m; i++) {
    total += xs[i]
    m = m - 1
  }
  return total
}

const down = (xs: number[], n: number): number => {
  let total = 0
  let step = 1
  for (let i = 0; i < n; i += step) {
    total += xs[i]
    step = 2
  }
  return total
}

export const main = (): number => {
  const xs = [1, 2, 3, 4, 5, 6]
  console.log(skip(xs, 6))
  console.log(field(xs, new Box()))
  console.log(shrink(xs, 6))
  console.log(down(xs, 6))
  return 0
}
