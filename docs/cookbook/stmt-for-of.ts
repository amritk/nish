const total = (xs: i32[]): i32 => {
  let sum = 0
  for (const x of xs) {
    sum += x
  }
  return sum
}
