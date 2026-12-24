// The forms of `arr_sort_loop_again.ts` with an answer that outlives its pass:
// what an early pass made is read after later passes have made their own, so a
// pass that gave its memory back shows as another pass's numbers.
const rising = (xs: i32[]): i32[] => xs.sort((a, b) => a - b)
const maybeSorted = (xs: i32[], up: boolean): i32[] =>
  up ? xs.sort((a, b) => a - b) : xs
const same = (xs: i32[]): i32[] => xs

class Shelf {
  xs: i32[]
  constructor(xs: i32[]) {
    this.xs = xs
  }
}
const put = (shelf: Shelf, xs: i32[]): void => {
  shelf.xs = xs
}

/** A function written as one expression, whose answer an outer variable takes. */
const conciseKept = (): void => {
  let one = [0, 0]
  let two = [0, 0]
  let three = [0, 0]
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    const ys = [i + 6, i]
    const zs = [i + 7, i]
    if (i === 0) one = rising(xs)
    if (i === 1) two = maybeSorted(ys, false)
    if (i === 1) three = same(zs)
  }
  console.log(`${one[0]} ${one[1]} ${two[0]} ${two[1]} ${three[0]} ${three[1]}`)
}

/** Sorted back into its own variable, then taken by an outer one, by a list and by an object. */
const assignedBackKept = (): void => {
  let last = [0, 0]
  const all: i32[][] = []
  const shelf = new Shelf([0, 0])
  for (let i = 0; i < 4; i++) {
    let xs = [i + 5, i]
    xs = xs.sort((a, b) => a - b)
    if (i === 1) last = xs
    let ys = [i + 6, i]
    ys = rising(ys)
    all.push(ys)
    let zs = [i + 7, i]
    zs = zs.sort((a, b) => a - b)
    if (i === 0) put(shelf, zs)
  }
  console.log(`${last[0]} ${last[1]} ${all[0][0]} ${all[0][1]} ${shelf.xs[0]} ${shelf.xs[1]}`)
}

/** An outer variable that is sorted back into itself, beside one a pass makes. */
const outerKept = (): void => {
  let held = [9, 8]
  let best = [0, 0]
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    held = i === 1 ? xs.sort((a, b) => a - b) : held.sort((a, b) => b - a)
    const got = same(held)
    if (i === 2) best = got
  }
  console.log(`${held[0]} ${held[1]} ${best[0]} ${best[1]}`)
}

/** Two variables that take each other's array, one of which is outside. */
const exchangedKept = (): void => {
  let out = [0, 0]
  for (let i = 0; i < 4; i++) {
    let xs = [i + 5, i]
    let ys = xs.sort((a, b) => a - b)
    xs = ys
    ys = xs
    if (i === 1) out = ys
  }
  console.log(`${out[0]} ${out[1]}`)
}

/** A function that carries the answer through a variable: returned, and stored. */
const back = (xs: i32[]): i32[] => {
  let ys = xs.sort((a, b) => a - b)
  ys = ys.sort((a, b) => b - a)
  return ys
}
const shelveBack = (shelf: Shelf, xs: i32[]): i32 => {
  let ys = xs.sort((a, b) => a - b)
  let zs = ys
  ys = zs.sort((a, b) => b - a)
  zs = ys
  put(shelf, zs)
  return zs[0]
}
const insideKept = (): void => {
  let last = [0, 0]
  const one = new Shelf([0, 0])
  const rest = new Shelf([0, 0])
  for (let i = 0; i < 4; i++) {
    const xs = [i, i + 5]
    const ys = [i, i + 6]
    const got = back(xs)
    if (i === 1) last = got
    shelveBack(i === 0 ? one : rest, ys)
  }
  console.log(`${last[0]} ${last[1]} ${one.xs[0]} ${one.xs[1]}`)
}

/** An assignment that is part of something else: each end of a chain, one that is an argument, and a `for` header's last part. */
const chainedFirst = (xs: i32[]): i32[] => {
  let ys: i32[] = []
  let zs: i32[] = []
  ys = zs = xs.sort((a, b) => a - b)
  return zs[0] > 99 ? [] : ys
}
const chainedLast = (xs: i32[]): i32[] => {
  let ys: i32[] = []
  let zs: i32[] = []
  ys = zs = xs.sort((a, b) => a - b)
  return ys[0] > 99 ? [] : zs
}
const chainedPut = (shelf: Shelf, xs: i32[]): i32 => {
  let ys: i32[] = []
  put(shelf, (ys = xs.sort((a, b) => a - b)))
  return ys[0]
}
const inHeader = (xs: i32[]): i32[] => {
  let ys: i32[] = []
  for (let i = 0; i < 2; ys = rising(xs)) {
    i++
  }
  return ys
}
const chainedKept = (): void => {
  let first = [0, 0]
  let last = [0, 0]
  let header = [0, 0]
  const one = new Shelf([0, 0])
  const rest = new Shelf([0, 0])
  for (let i = 0; i < 4; i++) {
    const ws = [i + 5, i]
    const xs = [i + 6, i]
    const ys = [i + 7, i]
    const zs = [i + 8, i]
    const a = chainedFirst(ws)
    const b = chainedLast(xs)
    const c = inHeader(ys)
    if (i === 1) {
      first = a
      last = b
      header = c
    }
    chainedPut(i === 1 ? one : rest, zs)
  }
  console.log(`${first[0]} ${first[1]} ${last[0]} ${last[1]}`)
  console.log(`${header[0]} ${header[1]} ${one.xs[0]} ${one.xs[1]}`)
}

/** One name for whichever sort ran: returned, and stored. */
const picked = (xs: i32[], up: boolean): i32[] => {
  const ys = up ? xs.sort((a, b) => a - b) : xs.sort((a, b) => b - a)
  return ys
}
const shelvePicked = (shelf: Shelf, xs: i32[], up: boolean): i32 => {
  const ys = up ? xs.sort((a, b) => a - b) : xs.sort((a, b) => b - a)
  put(shelf, ys)
  return ys[0]
}
const pickedKept = (): void => {
  let last = [0, 0]
  const up = new Shelf([0, 0])
  const down = new Shelf([0, 0])
  const rest = new Shelf([0, 0])
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    const ys = [i + 6, i]
    const got = picked(xs, i === 1)
    if (i === 1) last = got
    shelvePicked(i === 0 ? up : i === 1 ? down : rest, ys, i === 0)
  }
  console.log(`${last[0]} ${last[1]} ${up.xs[0]} ${up.xs[1]} ${down.xs[0]} ${down.xs[1]}`)
}

/** A function that makes the array and answers it through each form. */
const makeBack = (i: i32): i32[] => {
  let xs = [i + 5, i]
  xs = xs.sort((a, b) => a - b)
  return xs
}
const makePicked = (i: i32): i32[] => {
  const xs = [i + 6, i]
  const ys = i === 1 ? xs.sort((a, b) => a - b) : xs.sort((a, b) => b - a)
  return ys
}
const madeKept = (): void => {
  const all: i32[][] = []
  for (let i = 0; i < 3; i++) {
    all.push(makeBack(i))
    all.push(makePicked(i))
  }
  for (const xs of all) {
    console.log(`${xs[0]} ${xs[1]}`)
  }
}

/** A method that answers the object it is called on. */
class Tally {
  low: i32
  high: i32
  constructor(low: i32, high: i32) {
    this.low = low
    this.high = high
  }
  self(): Tally {
    return this
  }
}
const receiverKept = (): void => {
  let last = new Tally(0, 0)
  for (let i = 0; i < 4; i++) {
    const one = new Tally(i, i + 5)
    if (i === 1) last = one.self()
  }
  console.log(`${last.low} ${last.high}`)
}

export const main = (): i32 => {
  conciseKept()
  assignedBackKept()
  outerKept()
  exchangedKept()
  insideKept()
  chainedKept()
  pickedKept()
  madeKept()
  receiverKept()
  return 0
}
