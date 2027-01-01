const sumDigits = (n: i32): i32 => {
  let sum = 0
  let rest = n
  do {
    sum += rest % 10
    rest = rest / 10
  } while (rest > 0)
  return sum
}
