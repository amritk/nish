// The ways a sort's answer moves inside a pass: out of a function written as one
// expression, back into the variable it came from, and into one name from
// either of two sorts. Each loop drops the array, so each pass gives its memory
// back. `arr_sort_loop_again_kept.ts` has the same forms with an answer that is
// kept.

/** The body is the call itself, bare, in parentheses and as either arm. */
const rising = (xs: i32[]): i32[] => xs.sort((a, b) => a - b)
const wrapped = (xs: i32[]): i32[] => (xs.sort((a, b) => a - b))
const eitherWay = (xs: i32[], up: boolean): i32[] =>
  up ? xs.sort((a, b) => a - b) : xs.sort((a, b) => b - a)
const maybeSorted = (xs: i32[], up: boolean): i32[] =>
  up ? xs.sort((a, b) => a - b) : xs

const concise = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = rising(xs)[0]
  }
  return last
}
const conciseNamed = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    const ys = wrapped(xs)
    last = ys[2]
  }
  return last
}
const conciseEither = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = eitherWay(xs, (i & 1) === 0)[0]
  }
  return last
}
const conciseMaybe = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = maybeSorted(xs, (i & 1) === 0)[0]
  }
  return last
}

/** The answer goes back into the variable: once, by a function, by either sort, and in an inner loop. */
const assignedBack = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    let xs = [i & 7, 3, 1]
    xs = xs.sort((a, b) => a - b)
    last = xs[0]
  }
  return last
}
const assignedBackCalled = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    let xs = [i & 7, 3, 1]
    if (i !== 1) xs = rising(xs)
    last = xs[0]
  }
  return last
}
const assignedBackEither = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    let xs = [i & 7, 3, 1]
    xs = i === 1 ? xs.sort((a, b) => a - b) : xs.sort((a, b) => b - a)
    last = xs[0]
  }
  return last
}
const assignedBackInner = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    let xs = [i & 7, 3, 1]
    for (let j = 0; j < 3; j++) {
      xs = j === 1 ? xs.sort((a, b) => b - a) : rising(xs)
    }
    last = xs[0]
  }
  return last
}

/** Two variables that take each other's array. */
const exchanged = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    let xs = [i & 7, 3, 1]
    let ys = xs.sort((a, b) => a - b)
    xs = ys.sort((a, b) => b - a)
    ys = xs
    last = ys[0]
  }
  return last
}

/** A function that does the same to its parameter's answer, and only reads it. */
const twiceOver = (xs: i32[]): i32 => {
  let ys = xs.sort((a, b) => a - b)
  ys = ys.sort((a, b) => b - a)
  return ys[0]
}
const twoNames = (xs: i32[]): i32 => {
  let ys = xs.sort((a, b) => a - b)
  let zs = ys.sort((a, b) => b - a)
  ys = zs
  zs = ys
  return zs[0]
}
const assignedInside = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = twiceOver(xs)
  }
  return last
}
const exchangedInside = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = twoNames(xs)
  }
  return last
}

/** An assignment that is part of something else: one of a chain, and a `for` header's last part. */
const chained = (xs: i32[]): i32 => {
  let ys: i32[] = []
  let zs: i32[] = []
  ys = zs = xs.sort((a, b) => a - b)
  return ys[0] + zs[2]
}
const inHeader = (xs: i32[]): i32 => {
  let ys = xs.sort((a, b) => b - a)
  for (let i = 0; i < 2; ys = rising(ys)) {
    i++
  }
  return ys[0]
}
const chainedInside = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = chained(xs)
  }
  return last
}
const inHeaderInside = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = inHeader(xs)
  }
  return last
}

/** One name for whichever sort ran: read, returned, and handed to another function. */
const picked = (xs: i32[], up: boolean): i32 => {
  const ys = up ? xs.sort((a, b) => a - b) : xs.sort((a, b) => b - a)
  return ys[0]
}
const pickedReturned = (xs: i32[], up: boolean): i32[] => {
  const ys = up ? xs.sort((a, b) => a - b) : xs.sort((a, b) => b - a)
  return ys
}
const total = (xs: i32[]): i32 => {
  let sum = 0
  for (const x of xs) {
    sum = sum + x
  }
  return sum
}
const pickedTotal = (xs: i32[], up: boolean): i32 => {
  const ys = up ? xs.sort((a, b) => a - b) : rising(xs)
  return total(ys) + total(pickedReturned(ys, up))
}
const pickedRead = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = picked(xs, (i & 1) === 0)
  }
  return last
}
const pickedBack = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = pickedReturned(xs, (i & 1) === 0)[0]
  }
  return last
}
const pickedHandedOn = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1]
    last = pickedTotal(xs, (i & 1) === 0)
  }
  return last
}

/** A function that makes the array it sorts, in each of the forms. */
const makeBack = (i: i32): i32[] => {
  let xs = [i & 7, 3, 1]
  xs = xs.sort((a, b) => a - b)
  return xs
}
const makePicked = (i: i32): i32[] => {
  const xs = [i & 7, 3, 1]
  const ys = (i & 1) === 0 ? xs.sort((a, b) => a - b) : xs.sort((a, b) => b - a)
  return ys
}
const made = (passes: i32): i32 => {
  let last = 0
  for (let i = 0; i < passes; i++) {
    const ys = makePicked(i)
    last = makeBack(i)[0] + ys[0]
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
  flat(concise, "concise")
  flat(conciseNamed, "conciseNamed")
  flat(conciseEither, "conciseEither")
  flat(conciseMaybe, "conciseMaybe")
  flat(assignedBack, "assignedBack")
  flat(assignedBackCalled, "assignedBackCalled")
  flat(assignedBackEither, "assignedBackEither")
  flat(assignedBackInner, "assignedBackInner")
  flat(exchanged, "exchanged")
  flat(assignedInside, "assignedInside")
  flat(exchangedInside, "exchangedInside")
  flat(chainedInside, "chainedInside")
  flat(inHeaderInside, "inHeaderInside")
  flat(pickedRead, "pickedRead")
  flat(pickedBack, "pickedBack")
  flat(pickedHandedOn, "pickedHandedOn")
  flat(made, "made")
  return 0
}
