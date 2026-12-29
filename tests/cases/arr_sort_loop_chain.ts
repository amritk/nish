// A long chain of names, each made by handing the one before it twice to a
// function that answers either: where a value goes is asked once for each name,
// so the chain compiles as fast as it reads.
const larger = (a: i32[], b: i32[]): i32[] => {
  if (a[0] > b[0]) {
    return a
  }
  return b.sort((x, y) => x - y)
}

const chained = (b0: i32[]): i32 => {
  const b1 = larger(b0, b0)
  const b2 = larger(b1, b1)
  const b3 = larger(b2, b2)
  const b4 = larger(b3, b3)
  const b5 = larger(b4, b4)
  const b6 = larger(b5, b5)
  const b7 = larger(b6, b6)
  const b8 = larger(b7, b7)
  const b9 = larger(b8, b8)
  const b10 = larger(b9, b9)
  const b11 = larger(b10, b10)
  const b12 = larger(b11, b11)
  const b13 = larger(b12, b12)
  const b14 = larger(b13, b13)
  const b15 = larger(b14, b14)
  const b16 = larger(b15, b15)
  const b17 = larger(b16, b16)
  const b18 = larger(b17, b17)
  const b19 = larger(b18, b18)
  const b20 = larger(b19, b19)
  const b21 = larger(b20, b20)
  const b22 = larger(b21, b21)
  const b23 = larger(b22, b22)
  const b24 = larger(b23, b23)
  const b25 = larger(b24, b24)
  const b26 = larger(b25, b25)
  return b26[0]
}

export const main = (): i32 => {
  let last = 0
  for (let i = 0; i < 100; i++) {
    const xs = [i & 7, 3, 1]
    last = chained(xs)
  }
  console.log(`${last}`)
  return 0
}
