const polynomial = (x: i32, k: i32): i32 => {
  let acc: i32 = x * x * 3
  acc = acc + k * 2
  const bias = 7
  return acc - bias
}
