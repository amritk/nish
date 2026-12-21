// Fastest S4: a counted loop's index checks are decided once, before the loop.
// Each loop here counts up from a start the loop proves non-negative to a
// limit it never writes, so the preheader computes whether any pass could
// index past the array (`first < 0`, a negative step, or the limit reaching
// `length`), and each site branches on it: with `may` clear the pass skips
// the compare, and with it set the site tests the index as before and panics.
// Covers `<=` and a `+=` step held across the loop; a unit-step `<` loop is
// left to LLVM, which counts its plain check itself (fb_s4_counted_kept).
const clear = (flags: boolean[], n: number): void => {
  for (let i = 0; i <= n; i++) {
    flags[i] = false
  }
}

const mark = (flags: boolean[], n: number, from: number, step: number): void => {
  for (let j = from; j <= n; j += step) {
    flags[j] = true
  }
}

const count = (flags: boolean[], n: number): number => {
  let seen = 0
  for (let i = 0; i <= n; i++) {
    if (!flags[i]) {
      seen++
    }
  }
  return seen
}

export const main = (): number => {
  const n = 30
  const flags = new Array<boolean>(n + 1)
  clear(flags, n)
  mark(flags, n, 4, 2)
  mark(flags, n, 9, 3)
  console.log(count(flags, n))
  return 0
}
