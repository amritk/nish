const half = (n: i32): Result<i32, string> => {
  if (n % 2 !== 0) {
    return Err("odd")
  }
  return Ok(n / 2)
}

const quarter = (n: i32): Result<i32, string> => {
  const h = half(n).orReturn()
  return half(h)
}

const describe = (n: i32): string => {
  const outcome = quarter(n)
  if (outcome.isErr()) {
    return outcome.error
  }
  return `${outcome.value}`
}
