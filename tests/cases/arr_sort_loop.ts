// A loop whose pass sorts an array it made and drops the answer gives the pass
// its memory back, in the loop itself and in a function the loop calls, and so
// does one that hands the array to a function returning its parameter. What
// decides is where the call's own answer goes: in `arr_sort_loop_kept.ts` it,
// or an element, is kept, and the array stays.
class Row {
  key: i32
  constructor(key: i32) {
    this.key = key
  }
}

const sortedHere = (passes: i32): i32 => {
  let sum = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    xs.sort((a, b) => a - b)
    sum = (sum + xs[0]) & 1023
  }
  return sum
}

const least = (i: i32): i32 => {
  const xs = [i & 7, 3, 1]
  xs.sort((a, b) => a - b)
  return xs[0]
}
const sortedInCall = (passes: i32): i32 => {
  let sum = 0
  for (let i = 0; i < passes; i++) {
    sum = (sum + least(i)) & 1023
  }
  return sum
}

/** The answer has a name, and the name is only read. */
const sortedNamed = (passes: i32): i32 => {
  let sum = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    const ys = xs.sort((a, b) => a - b)
    sum = (sum + ys[0] + xs[1]) & 1023
  }
  return sum
}

/** `same` keeps `xs` only by returning it, and `through` by returning what `same` does. */
const same = (xs: i32[]): i32[] => {
  return xs
}
const through = (xs: i32[]): i32[] => {
  return same(xs)
}
const handedBack = (passes: i32): i32 => {
  let sum = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    sum = (sum + through(xs)[0]) & 1023
  }
  return sum
}

const itself = (r: Row): Row => {
  return r
}
const handedBackRow = (passes: i32): i32 => {
  let sum = 0
  for (let i = 0; i < passes; i++) {
    sum = (sum + itself(new Row(i & 7)).key) & 1023
  }
  return sum
}

class Tally {
  size: i32
  constructor(size: i32) {
    this.size = size
  }
}
/**
 * A function that sorts its parameter and answers a number or a boolean: the
 * answer is kept past the pass, and it cannot be the array.
 */
const sortedSize = (xs: i32[]): i32 => {
  xs.sort((a, b) => a - b)
  return xs.length + xs[0]
}
const sizeKept = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    const size = sortedSize(xs)
    last = size
  }
  return last
}
const sizeAssigned = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = sortedSize(xs)
  }
  return last
}
const sizeStored = (passes: i32): i32 => {
  const tally = new Tally(0)
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    tally.size = sortedSize(xs)
  }
  return tally.size
}

const startsLow = (xs: i32[]): boolean => {
  xs.sort((a, b) => a - b)
  return xs[0] === 0
}
const booleanKept = (passes: i32): i32 => {
  let low = false
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    low = startsLow(xs)
  }
  return low ? 1 : 0
}

const smallest = (xs: i32[]): i32 => {
  return xs.sort((a, b) => a - b)[0]
}
const smallestKept = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = smallest(xs)
  }
  return last
}

/** The function names the number another one answers, so the array is not kept there either. */
const twiceSize = (xs: i32[]): i32 => {
  const size = sortedSize(xs)
  return size * 2
}
const sizeThrough = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = twiceSize(xs)
  }
  return last
}

/** Whether 2000 passes left the arena where it was; the first call warms it. */
const flat = (run: (passes: i32) => i32, name: string): void => {
  const first = run(2)
  const before = Arena.used()
  const sum = run(2000)
  const grew = Arena.used() - before
  console.log(`${name}: flat ${grew === 0} ${first} ${sum}`)
}

export const main = (): i32 => {
  flat(sortedHere, "sortedHere")
  flat(sortedInCall, "sortedInCall")
  flat(sortedNamed, "sortedNamed")
  flat(handedBack, "handedBack")
  flat(handedBackRow, "handedBackRow")
  flat(sizeKept, "sizeKept")
  flat(sizeAssigned, "sizeAssigned")
  flat(sizeStored, "sizeStored")
  flat(booleanKept, "booleanKept")
  flat(smallestKept, "smallestKept")
  flat(sizeThrough, "sizeThrough")
  return 0
}
