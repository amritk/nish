const sum = (xs: readonly i32[]): i32 => {
  let total = 0
  for (const x of xs) {
    total = total + x
  }
  return total
}

const sumMutable = (xs: i32[]): i32 => {
  let total = 0
  for (const x of xs) {
    total = total + x
  }
  return total
}
