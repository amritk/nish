const half = (n: i32): Result<i32, i32> => {
  if (n % 2 !== 0) {
    return Err(n)
  }
  return Ok(n / 2)
}

const quarter = (n: i32): Result<i32, i32> => {
  const h = half(n).orReturn()
  return half(h)
}

const describe = (n: i32): i32 => {
  const outcome = quarter(n)
  if (outcome.isErr()) {
    return -outcome.error
  }
  return outcome.value
}
