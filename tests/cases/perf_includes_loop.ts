// NL9033: a search of the whole array on every pass, where a `Set` built once
// answers with one probe. `shared`, `unique`, `repeats`,
// `keptRead` and `keptPush` warn. The rest are quiet:
// an array the loop made, one it takes from or stores into, one it hands to a
// function, an element no `Set` keys on (a record), a string, and a search outside a loop.
const shared = (xs: string[], ys: string[]): i32 => {
  let n = 0
  for (const y of ys) {
    if (xs.includes(y)) {
      n += 1
    }
  }
  return n
}

const unique = (ys: i32[]): i32 => {
  const seen: i32[] = []
  for (const y of ys) {
    if (!seen.includes(y)) {
      seen.push(y)
    }
  }
  return seen.length
}

// `xs[i]` reads an element and lets the array go nowhere.
const repeats = (xs: i32[]): i32 => {
  let n = 0
  for (let i = 0; i < xs.length; i++) {
    n += xs.includes(xs[i]) ? 1 : 0
  }
  return n
}

const ownPass = (rows: i32[][]): i32 => {
  let n = 0
  for (const row of rows) {
    n += row.includes(1) ? 1 : 0
  }
  return n
}

const drained = (xs: i32[]): i32 => {
  let n = 0
  while (xs.length > 0 && xs.includes(1)) {
    xs.pop()
    n += 1
  }
  return n
}

const stored = (xs: i32[]): i32 => {
  let n = 0
  for (let i = 0; i < xs.length; i++) {
    xs[i] = i
    n += xs.includes(2) ? 1 : 0
  }
  return n
}

const touch = (xs: i32[]): void => {
  xs.fill(4)
}

const handed = (xs: i32[]): i32 => {
  let n = 0
  for (let i = 0; i < 3; i++) {
    n += xs.includes(4) ? 1 : 0
    touch(xs)
  }
  return n
}

interface Spot {
  n: i32
}

const inline = (spots: Spot[], s: Spot): i32 => {
  let n = 0
  for (let i = 0; i < 3; i++) {
    n += spots.includes(s) ? 1 : 0
  }
  return n
}

const text = (s: string, parts: string[]): i32 => {
  let n = 0
  for (const part of parts) {
    n += s.includes(part) ? 1 : 0
  }
  return n
}

// The same loops over an array an arrow captured: `keptRead` and `keptPush`
// warn, and the four after them are quiet, as they are without the arrow.
const keptRead = (xs: i32[], ys: i32[]): void => {
  ys.forEach((y) => {
    for (let i = 0; i < xs.length; i++) {
      console.log(xs[i] === y && xs.includes(y))
    }
  })
}

const keptPush = (xs: i32[], ys: i32[]): void => {
  ys.forEach((y) => {
    for (let i = 0; i < 2; i++) {
      if (!xs.includes(y)) {
        xs.push(y)
      }
    }
  })
}

const keptDrained = (xs: i32[], ys: i32[]): void => {
  ys.forEach((y) => {
    for (let i = 0; i < 2; i++) {
      if (xs.length > 0) {
        xs.pop()
      }
      console.log(xs.includes(y))
    }
  })
}

const keptStored = (xs: i32[], ys: i32[]): void => {
  ys.forEach((y) => {
    for (let i = 0; i < xs.length; i++) {
      xs[i] = 9
      console.log(xs.includes(y))
    }
  })
}

const keptHanded = (xs: i32[], ys: i32[]): void => {
  ys.forEach((y) => {
    for (let i = 0; i < 2; i++) {
      console.log(xs.includes(y))
      touch(xs)
    }
  })
}

const keptWalked = (xs: i32[], ys: i32[]): void => {
  ys.forEach((y) => {
    for (let i = 0; i < 2; i++) {
      for (const x of xs) {
        console.log(x)
      }
      console.log(xs.includes(y))
    }
  })
}

export const main = (): void => {
  console.log(shared(["a", "b"], ["b", "c"]))
  console.log(unique([1, 2, 1]))
  console.log(repeats([5, 6, 5]))
  console.log(ownPass([[1], [2]]))
  console.log(drained([1, 2, 3]))
  console.log(stored([0, 0, 0]))
  console.log(handed([1, 2]))
  const spots: Spot[] = [{ n: 1 }]
  console.log(inline(spots, { n: 1 }))
  console.log(text("abc", ["a", "z"]))
  const once: i32[] = [1]
  console.log(once.includes(1))
  keptRead([1, 2], [2])
  const grown: i32[] = [1]
  keptPush(grown, [2, 3])
  console.log(grown.length)
  keptDrained([1, 2, 3], [3, 2])
  keptStored([1, 2], [2])
  keptHanded([1, 2], [2])
  keptWalked([7], [7])
}
