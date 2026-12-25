// The functions of `arr_sort_loop_answer.ts` and the loops of
// `arr_sort_loop_stack.ts`, with an answer, an object or an element that does
// reach the array: what an early pass made is read after later passes have made
// their own, so a pass that gave its memory back, or a stack slot used again,
// shows as another pass's numbers.
class Row {
  key: i32
  constructor(key: i32) {
    this.key = key
  }
}

/** The constructor stores the array, itself and through the sort's answer. */
class Holds {
  xs: i32[]
  constructor(xs: i32[]) {
    xs.sort((a, b) => a - b)
    this.xs = xs
  }
}
class HoldsAnswer {
  xs: i32[]
  constructor(xs: i32[]) {
    const ys = xs.sort((a, b) => a - b)
    this.xs = ys
  }
}
const constructed = (): i32 => {
  let held = new Holds([0, 0])
  let answer = new HoldsAnswer([0, 0])
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    const ys = [i + 7, i]
    const one = new Holds(xs)
    const two = new HoldsAnswer(ys)
    if (i === 0) held = one
    if (i === 1) answer = two
  }
  return held.xs[0] * 1000 + held.xs[1] * 100 + answer.xs[0] * 10 + answer.xs[1]
}

/** The answer is the array on one path, and another array on the other. */
const either = (kept: i32[], xs: i32[], own: boolean): i32[] => {
  const ys = xs.sort((a, b) => a - b)
  return own ? ys : kept
}
const eitherKept = (): i32 => {
  const kept = [1, 2]
  let last = kept
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    const got = either(kept, xs, i === 1)
    if (i === 1) last = got
  }
  return last[0] * 10 + last[1]
}

/** The function names the sort's answer, and the name is carried on by another. */
const twiceNamed = (xs: i32[]): i32[] => {
  const ys = xs.sort((a, b) => a - b)
  const zs = ys
  return zs
}
const renamed = (xs: i32[]): i32[] => {
  const ys = xs.sort((a, b) => a - b)
  let zs = [0, 0]
  zs = ys
  return zs
}
const namedKept = (): i32 => {
  let one = [0, 0]
  let two = [0, 0]
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    const ys = [i + 7, i]
    const a = twiceNamed(xs)
    const b = renamed(ys)
    if (i === 0) one = a
    if (i === 1) two = b
  }
  return one[0] * 1000 + one[1] * 100 + two[0] * 10 + two[1]
}

/** The answer is captured by an object that holds it. */
class Box {
  xs: i32[]
  constructor(xs: i32[]) {
    this.xs = xs
  }
}
const boxed = (xs: i32[]): Box => {
  const ys = xs.sort((a, b) => a - b)
  return new Box(ys)
}
const literal = (xs: i32[]): i32[][] => {
  return [xs.sort((a, b) => a - b)]
}
const boxKept = (): i32 => {
  let box = new Box([0, 0])
  let rows = [[0, 0]]
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    const ys = [i + 7, i]
    const a = boxed(xs)
    const b = literal(ys)
    if (i === 0) box = a
    if (i === 1) rows = b
  }
  return box.xs[0] * 1000 + box.xs[1] * 100 + rows[0][0] * 10 + rows[0][1]
}

/** The answer is an element: an object, a string and an array inside the array. */
const least = (rows: Row[]): Row => {
  return rows.sort((a, b) => a.key - b.key)[0]
}
const leastNamed = (rows: Row[]): Row => {
  const ys = rows.sort((a, b) => a.key - b.key)
  const row = ys[0]
  return row
}
const longest = (words: string[]): string => {
  return words.sort((a, b) => b.length - a.length)[0]
}
const shortest = (lists: i32[][]): i32[] => {
  const ys = lists.sort((a, b) => a.length - b.length)
  return ys[0]
}
const elementKept = (): void => {
  let row = new Row(-1)
  let named = new Row(-1)
  let word = ""
  let list = [0]
  for (let i = 0; i < 4; i++) {
    const rows = [new Row(i + 5), new Row(i)]
    const others = [new Row(i + 7), new Row(i + 1)]
    const words = [`${i}`, `word ${i}`]
    const lists = [[i, i, i], [i + 4, i + 3]]
    const a = least(rows)
    const b = leastNamed(others)
    const c = longest(words)
    const d = shortest(lists)
    if (i === 0) row = a
    if (i === 1) named = b
    if (i === 1) word = c
    if (i === 1) list = d
  }
  console.log(`${row.key} ${named.key} ${word} ${list[0]} ${list[1]}`)
}

/** A loop with no scope of its own keeps the answer: under a name, and in a list. */
const outside = (): i32 => {
  const out: i32[] = []
  const all: i32[][] = []
  let last = [0, 0]
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    const ys = xs.sort((a, b) => a - b)
    out.push(ys[0])
    if (i === 1) last = ys
    const zs = [i + 7, i]
    all.push(zs.sort((a, b) => a - b))
  }
  return last[0] * 1000 + last[1] * 100 + all[0][0] * 10 + all[0][1] + out.length
}

/** The answer is under a name that is assigned again, so each name holds another array. */
const reassigned = (): i32 => {
  const out: i32[] = []
  let sum = 0
  let before = [0, 0]
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    let ys = xs.sort((a, b) => a - b)
    sum = sum * 10 + before[0] + ys[0]
    before = ys
    ys = [9, 9]
    out.push(ys[0])
  }
  return sum
}

/** The answer is an argument of a function that stores it, one that returns it, and a second sort. */
class Shelf {
  xs: i32[]
  constructor(xs: i32[]) {
    this.xs = xs
  }
}
const put = (shelf: Shelf, xs: i32[]): void => {
  shelf.xs = xs
}
const same = (xs: i32[]): i32[] => {
  return xs
}
const shelve = (shelf: Shelf, xs: i32[]): i32 => {
  put(shelf, xs.sort((a, b) => a - b))
  return xs[0]
}
const shelveNamed = (shelf: Shelf, xs: i32[]): i32 => {
  const ys = same(xs.sort((a, b) => a - b))
  put(shelf, ys)
  return ys[0]
}
const passedBack = (xs: i32[]): i32[] => {
  return same(xs.sort((a, b) => a - b))
}
const falling = (xs: i32[]): i32[] => {
  return xs.sort((a, b) => a - b).sort((a, b) => b - a)
}
const handedOnKept = (): i32 => {
  const one = new Shelf([0, 0])
  const two = new Shelf([0, 0])
  let back = [0, 0]
  let down = [0, 0]
  let sum = 0
  for (let i = 0; i < 4; i++) {
    const ws = [i + 5, i]
    const xs = [i + 6, i]
    const ys = [i + 7, i]
    const zs = [i + 8, i]
    if (i === 0) sum = sum + shelve(one, ws)
    if (i === 1) sum = sum + shelveNamed(two, xs)
    const got = passedBack(ys)
    if (i === 1) back = got
    const low = falling(zs)
    if (i === 0) down = low
  }
  console.log(`${one.xs[0]} ${one.xs[1]} ${two.xs[0]} ${two.xs[1]}`)
  console.log(`${back[0]} ${back[1]} ${down[0]} ${down[1]}`)
  return sum
}

/**
 * One name for a fresh copy on one path and the sort's answer on the other,
 * whichever comes first, handed to a function that stores it.
 */
const copyOf = (xs: i32[]): i32[] => {
  const out: i32[] = []
  for (const x of xs) {
    out.push(x)
  }
  return out
}
const shelveCopyFirst = (shelf: Shelf, xs: i32[], copy: boolean): i32 => {
  const ys = copy ? copyOf(xs) : xs.sort((a, b) => a - b)
  put(shelf, ys)
  return ys[0]
}
const shelveSortFirst = (shelf: Shelf, xs: i32[], copy: boolean): i32 => {
  const ys = !copy ? xs.sort((a, b) => a - b) : copyOf(xs)
  put(shelf, ys)
  return ys[0]
}
const copiedOrKept = (): i32 => {
  const one = new Shelf([0, 0])
  const two = new Shelf([0, 0])
  const rest = new Shelf([0, 0])
  let sum = 0
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    const ys = [i + 6, i]
    sum = sum + shelveCopyFirst(i === 0 ? one : rest, xs, i === 2)
    sum = sum + shelveSortFirst(i === 1 ? two : rest, ys, i === 2)
  }
  console.log(`${one.xs[0]} ${one.xs[1]} ${two.xs[0]} ${two.xs[1]}`)
  return sum
}

export const main = (): i32 => {
  console.log(constructed())
  console.log(eitherKept())
  console.log(namedKept())
  console.log(boxKept())
  elementKept()
  console.log(outside())
  console.log(reassigned())
  console.log(handedOnKept())
  console.log(copiedOrKept())
  return 0
}
