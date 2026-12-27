// A function that sorts its parameter and answers something the array cannot be
// reached through: the answer is kept past the pass, and the pass still gives
// its memory back. What decides is whether the answer can be the array the
// sort handed back, not the type of the answer. `arr_sort_loop_answer_kept.ts`
// has the functions whose answer, or object, does hold the array.
type Digit = integer<0, 9>
enum Side { Low = 0, High = 1 }
enum Word { Low = "low", High = "high" }

class Row {
  key: i32
  constructor(key: i32) {
    this.key = key
  }
}

class Table {
  row: Row
  constructor(row: Row) {
    this.row = row
  }
}

const low = (xs: i32[]): Digit => {
  xs.sort((a, b) => a - b)
  if (xs[0] === 0) {
    return 0
  }
  return 3
}
const rangedKept = (passes: i32): i32 => {
  let last: Digit = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = low(xs)
  }
  return last
}

const startsLow = (xs: i32[]): boolean => {
  xs.sort((a, b) => a - b)
  return xs[0] === 0
}
const booleanKept = (passes: i32): i32 => {
  let last = false
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = startsLow(xs)
  }
  return last ? 1 : 0
}

const side = (xs: i32[]): Side => {
  xs.sort((a, b) => a - b)
  return xs[0] === 0 ? Side.Low : Side.High
}
const enumKept = (passes: i32): i32 => {
  let last: Side = Side.Low
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = side(xs)
  }
  return last === Side.Low ? 0 : 1
}

const word = (xs: i32[]): Word => {
  xs.sort((a, b) => a - b)
  return xs[0] === 0 ? Word.Low : Word.High
}
const textEnumKept = (passes: i32): i32 => {
  let last: Word = Word.Low
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = word(xs)
  }
  return last === Word.Low ? 0 : 1
}

/** The constructor reads its parameter and stores a number. */
class Sorted {
  n: i32
  constructor(xs: i32[]) {
    xs.sort((a, b) => a - b)
    this.n = xs.length + xs[0]
  }
}
const constructed = (passes: i32): i32 => {
  let sum = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    sum = (sum + new Sorted(xs).n) & 1023
  }
  return sum
}

/** The answer is another parameter's field, a string, or another parameter. */
const rowOf = (t: Table, xs: i32[]): Row => {
  xs.sort((a, b) => a - b)
  return t.row
}
const fieldKept = (passes: i32): i32 => {
  const table = new Table(new Row(5))
  let last = table.row
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = rowOf(table, xs)
  }
  return last.key
}

const label = (xs: i32[]): string => {
  xs.sort((a, b) => a - b)
  return "x"
}
const literalKept = (passes: i32): i32 => {
  let last = ""
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = label(xs)
  }
  return last.length
}

const first = (kept: i32[], xs: i32[]): i32[] => {
  xs.sort((a, b) => a - b)
  return kept
}
const otherKept = (passes: i32): i32 => {
  const kept = [4, 5]
  let last = kept
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = first(kept, xs)
  }
  return last[1]
}

/** The function names the sort's answer and only reads it, twice over. */
const spread = (xs: i32[]): i32 => {
  const ys = xs.sort((a, b) => a - b)
  const zs = ys
  return zs[2] - ys[0]
}
const namedInside = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = spread(xs)
  }
  return last
}

/** The answer is a parameter by name, and the loop only reads it. */
const ordered = (xs: i32[]): i32[] => {
  const ys = xs.sort((a, b) => a - b)
  return ys
}
const namedReturned = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = ordered(xs)[0]
  }
  return last
}

/** The answer is an argument: of another function, under a name, and of a second sort. */
const total = (xs: i32[]): i32 => {
  let sum = 0
  for (const x of xs) {
    sum = sum + x
  }
  return sum
}
const totalOf = (xs: i32[]): i32 => {
  return total(xs.sort((a, b) => a - b))
}
const totalNamed = (xs: i32[]): i32 => {
  const ys = xs.sort((a, b) => a - b)
  return total(ys)
}
const largest = (xs: i32[]): i32 => {
  return xs.sort((a, b) => a - b).sort((a, b) => b - a)[0]
}
const handedOn = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = totalOf(xs)
  }
  return last
}
const namedHandedOn = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = totalNamed(xs)
  }
  return last
}
const sortedTwice = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = largest(xs)
  }
  return last
}

/** Whether 2000 passes keep what 2 do: the loop's own table, or nothing. The first call warms the arena. */
const flat = (run: (passes: i32) => i32, name: string): void => {
  const first = run(2)
  const before = Arena.used()
  run(2)
  const few = Arena.used()
  const sum = run(2000)
  const grew = Arena.used() - few
  console.log(`${name}: flat ${grew === few - before} ${first} ${sum}`)
}

export const main = (): i32 => {
  flat(rangedKept, "rangedKept")
  flat(booleanKept, "booleanKept")
  flat(enumKept, "enumKept")
  flat(textEnumKept, "textEnumKept")
  flat(constructed, "constructed")
  flat(fieldKept, "fieldKept")
  flat(literalKept, "literalKept")
  flat(otherKept, "otherKept")
  flat(namedInside, "namedInside")
  flat(namedReturned, "namedReturned")
  flat(handedOn, "handedOn")
  flat(namedHandedOn, "namedHandedOn")
  flat(sortedTwice, "sortedTwice")
  return 0
}
