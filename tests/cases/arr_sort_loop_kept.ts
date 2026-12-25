// A loop that sorts an array and keeps the answer, or an element, past the
// pass. Each run keeps what an early pass made, and reads it after later passes
// have made their own: a pass that gave its memory back would have its array
// written over by the next one. `arr_sort_loop.ts` has the loops that keep
// nothing.
class Row {
  key: i32
  constructor(key: i32) {
    this.key = key
  }
}

class Shelf {
  kept: Row[] = []
  last: i32[] = [0]
}

/** Passes that find no `want` make rows of their own over what was released. */
const search = (want: i32): Row[] => {
  for (let i = 0; i < 4; i++) {
    const rows = [new Row(i + 2), new Row(i)]
    if (i === want) return rows.sort((a, b) => a.key - b.key)
  }
  return [new Row(-1)]
}
const returned = (): i32 => {
  const first = search(1)
  const second = search(2)
  return first[0].key * 1000 + first[1].key * 100 + second[0].key * 10 + second[1].key
}

/** The answer goes into a field, by an assignment. */
const stored = (shelf: Shelf): i32 => {
  let sum = 0
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    if (i === 1) shelf.last = xs.sort((a, b) => a - b)
    sum += xs[0]
  }
  return shelf.last[0] * 1000 + shelf.last[1] * 100 + sum
}

/** The answer goes to a function that keeps it. */
const keep = (all: i32[][], xs: i32[]): void => {
  all.push(xs)
}
const passedOn = (): i32 => {
  const all: i32[][] = []
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    keep(all, xs.sort((a, b) => a - b))
  }
  return all[0][0] * 1000 + all[0][1] * 100 + all[1][0] * 10 + all[1][1]
}

/** The answer goes to a variable that outlives the pass, itself and through a name. */
const carried = (): i32 => {
  let first = [0, 0]
  let second = [0, 0]
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    const ys = [i + 7, i]
    if (i === 0) first = xs.sort((a, b) => a - b)
    const named = ys.sort((a, b) => a - b)
    if (i === 1) second = named
  }
  return first[0] * 1000 + first[1] * 100 + second[0] * 10 + second[1]
}

/** The answer is dropped, and the comparator keeps an element. */
const compared = (shelf: Shelf): i32 => {
  for (let i = 0; i < 4; i++) {
    const rows = [new Row(i + 5), new Row(i)]
    rows.sort((a, b) => {
      shelf.kept.push(a.key < b.key ? a : b)
      return a.key - b.key
    })
  }
  return shelf.kept[0].key * 100 + shelf.kept[1].key * 10 + shelf.kept[2].key
}

/**
 * `noted` returns its parameter and stores it as well, so what the caller does
 * with the answer does not say how long the array lasts. A field is assigned,
 * not an array pushed to: a callee that grows older memory settles it alone.
 */
const noted = (shelf: Shelf, xs: i32[], keeps: boolean): i32[] => {
  if (keeps) shelf.last = xs
  return xs
}
const storedAndReturned = (shelf: Shelf): i32 => {
  let sum = 0
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    sum += noted(shelf, xs, i === 1)[0]
  }
  return shelf.last[0] * 1000 + shelf.last[1] * 100 + sum
}

/** The same, one call further from the store. */
const relayed = (shelf: Shelf, xs: i32[], keeps: boolean): i32[] => {
  return noted(shelf, xs, keeps)
}
const storedFurther = (shelf: Shelf): i32 => {
  let sum = 0
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    sum += relayed(shelf, xs, i === 1)[0]
  }
  return shelf.last[0] * 1000 + shelf.last[1] * 100 + sum
}

/** `either` returns its parameter, and stores what a call answered with it. */
const same = (xs: i32[]): i32[] => {
  return xs
}
const either = (shelf: Shelf, xs: i32[], keeps: boolean): i32[] => {
  const held = same(xs)
  if (keeps) shelf.last = held
  return xs
}
const storedByName = (shelf: Shelf): i32 => {
  let sum = 0
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    sum += either(shelf, xs, i === 1)[0]
  }
  return shelf.last[0] * 1000 + shelf.last[1] * 100 + sum
}

/**
 * `same` keeps nothing, and the caller stores its answer. It is read once the
 * storing function has returned and `total` has made arrays of its own.
 */
const storeAnswer = (shelf: Shelf): void => {
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    const held = same(xs)
    if (i === 0) shelf.last = held
  }
}
const total = (count: i32): i32 => {
  let sum = 0
  for (let i = 0; i < count; i++) {
    const xs = [i + 20, i + 30]
    sum += same(xs)[1]
  }
  return sum
}
const answerStored = (shelf: Shelf): i32 => {
  storeAnswer(shelf)
  const sum = total(4)
  return shelf.last[0] * 1000 + shelf.last[1] * 100 + sum
}

/** `same` keeps nothing, and the caller returns its answer. */
const pick = (want: i32): i32[] => {
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    if (i === want) return same(xs)
  }
  return [0, 0]
}
const answerReturned = (): i32 => {
  const first = pick(1)
  const second = pick(2)
  return first[0] * 1000 + first[1] * 100 + second[0] * 10 + second[1]
}

/** The answer is read, and an element read out of it, or looped over, is kept. */
const elementKept = (shelf: Shelf): i32 => {
  for (let i = 0; i < 4; i++) {
    const rows = [new Row(i + 5), new Row(i)]
    const named = rows.sort((a, b) => a.key - b.key)
    shelf.kept.push(named[1])
    for (const row of rows.sort((a, b) => b.key - a.key)) {
      shelf.kept.push(row)
    }
  }
  return shelf.kept[0].key * 1000 + shelf.kept[1].key * 100 + shelf.kept[3].key * 10 + shelf.kept[5].key
}

export const main = (): i32 => {
  console.log(returned())
  console.log(stored(new Shelf()))
  console.log(passedOn())
  console.log(carried())
  console.log(compared(new Shelf()))
  console.log(storedAndReturned(new Shelf()))
  console.log(storedFurther(new Shelf()))
  console.log(storedByName(new Shelf()))
  console.log(answerStored(new Shelf()))
  console.log(answerReturned())
  console.log(elementKept(new Shelf()))
  return 0
}
