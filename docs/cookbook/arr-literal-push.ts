const squares = (n: i32): i32[] => {
  const xs: i32[] = []
  for (let i = 0; i < n; i++) {
    xs.push(i * i)
  }
  return xs
}

const pair = (): i32[] => [1, 2]
