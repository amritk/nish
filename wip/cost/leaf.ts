// The worst case for a new scope: a tiny function that allocates and answers a
// number, called from a loop that already releases its passes.
const width = (n: i32): i32 => `${n}`.length

const labels = (n: i32): i32 => {
  const a: string[] = []
  for (let k: i32 = 0; k < 8; k++) {
    a.push(`k${n}`)
  }
  return a.length
}

// Allocates on a path the run takes once in 65,536 calls, so nearly every call
// pays for the scope and gets nothing for it. Too big to be inlined everywhere.
const check = (n: i32, lo: i32, hi: i32): i32 => {
  if (n % 65536 === 7) {
    const seen: string[] = []
    for (let k: i32 = 0; k < hi; k++) {
      seen.push(`k${n}`)
    }
    return seen.length
  }
  let h: i32 = n % 1009
  for (let k: i32 = 0; k < 3; k++) {
    h = (h * 31 + lo) % 1009
  }
  return h > lo ? 1 : 0
}

export const main = (): i32 => {
  const which: string[] = process.argv
  let sum: i32 = 0
  if (which.length > 1 && which[1] === "labels") {
    for (let i: i32 = 0; i < 2000000; i++) {
      sum = (sum + labels(i)) % 1000003
    }
  } else if (which.length > 1 && which[1] === "rare") {
    for (let i: i32 = 0; i < 20000000; i++) {
      sum = (sum + check(i, i % 7, 9) + check(i + 1, 3, 8)) % 1000003
    }
  } else {
    for (let i: i32 = 0; i < 20000000; i++) {
      sum = (sum + width(i)) % 1000003
    }
  }
  console.log(`${sum}`)
  return 0
}
