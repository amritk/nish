// An access reads its array before its index, and a store reads both before the
// value, so a call among them can leave the path naming another array than the
// one the access uses. The access to `swap`'s array proves four elements: that
// says nothing about the array read earlier, which a caller may have left with
// one, so every outer access here keeps its bounds check. `last` is the same
// through a length: the index is taken from the length before `shrink`. Every
// index here is in range, so `.panics` and `.ll` are what fail without a check.
class Holder {
  xs: i32[]
  s: string

  constructor() {
    this.xs = [1, 2, 3, 4]
    this.s = "abcdefgh"
  }

  swap(): i32 {
    this.xs = [10, 20, 30, 40]
    this.s = "ABCDEFGH"
    return 0
  }
}

const read = (h: Holder): i32 => h.xs[(h.swap() + h.xs[3]) & 3]

const store = (h: Holder): void => {
  h.xs[(h.swap() + h.xs[3]) & 3] = 99
}

const compound = (h: Holder): void => {
  h.xs[(h.swap() + h.xs[3]) & 3] += 99
}

const charCode = (h: Holder): i32 => h.s.charCodeAt((h.swap() + h.s.charCodeAt(7)) & 7)

const storedValue = (h: Holder): void => {
  h.xs[2] = h.swap() + h.xs[3]
}

const shrink = (xs: i32[]): i32 => {
  while (xs.length > 4) {
    xs.pop()
  }
  return 0
}

const last = (xs: i32[]): void => {
  xs[xs.length - 1] = shrink(xs) + xs[0]
}

export const main = (): number => {
  console.log(`${read(new Holder())} ${charCode(new Holder())}`)
  const h = new Holder()
  store(h)
  compound(h)
  storedValue(h)
  console.log(`${h.xs[0]} ${h.xs[1]} ${h.xs[2]} ${h.xs[3]}`)
  const xs: i32[] = [5, 6, 7, 8]
  last(xs)
  console.log(`${xs[0]} ${xs[3]}`)
  return 0
}
