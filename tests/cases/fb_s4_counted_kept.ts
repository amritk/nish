// Fastest S4, the negative: loops the early index test must not reach. Each
// keeps its plain per-site check and no preheader test, because the counter
// or the limit can change while the loop runs:
// - `skip` writes its counter in the body;
// - `field` reads its limit from an object the body could reach;
// - `shrink` writes its limit in the body;
// - `down` counts with a step that is not held across the loop;
// - `plain` is a unit-step `<` loop, whose plain check LLVM already counts
//   into the trip count, so a guard would only hide it from the vectoriser.
// The other four use `<=`, which the early test does reach, so each is kept
// out by its own reason alone.
class Box {
  n: number = 3
}

export const skip = (xs: number[], n: number): number => {
  let total = 0
  for (let i = 0; i <= n; i++) {
    total += xs[i]
    i += 1
  }
  return total
}

export const field = (xs: number[], box: Box): number => {
  let total = 0
  for (let i = 0; i <= box.n; i++) {
    total += xs[i]
  }
  return total
}

export const shrink = (xs: number[], n: number): number => {
  let total = 0
  let m = n
  for (let i = 0; i <= m; i++) {
    total += xs[i]
    m = m - 1
  }
  return total
}

export const down = (xs: number[], n: number): number => {
  let total = 0
  let step = 1
  for (let i = 0; i <= n; i += step) {
    total += xs[i]
    step = 2
  }
  return total
}

export const plain = (xs: number[], n: number): number => {
  let total = 0
  for (let i = 0; i < n; i++) {
    total += xs[i]
  }
  return total
}

export const main = (): number => {
  const xs = [1, 2, 3, 4, 5, 6]
  console.log(skip(xs, 5))
  console.log(field(xs, new Box()))
  console.log(shrink(xs, 5))
  console.log(down(xs, 5))
  console.log(plain(xs, 6))
  return 0
}
