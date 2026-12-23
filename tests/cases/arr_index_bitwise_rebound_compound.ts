// The compound form of `arr_index_bitwise_rebound`: `a[i] += v` reads the array
// before the index too, so a call in the index that replaces the array keeps
// the bounds check. It is a program of its own because `--emit-ts` refuses a
// compound assignment whose index would run twice.
class Holder {
  xs: i32[] = [1, 2, 3, 4]

  swap(): i32 {
    this.xs = [10, 20, 30, 40]
    return 0
  }
}

const compound = (h: Holder): void => {
  h.xs[(h.swap() + h.xs[3]) & 3] += 99
}

export const main = (): number => {
  const h = new Holder()
  const before = h.xs
  compound(h)
  console.log(`${before[0]} ${h.xs[0]}`)
  return 0
}
