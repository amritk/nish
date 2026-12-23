const squares = (n: i32): i32[] => {
  const a = new Array<i32>(n)
  for (let i = 0; i < n; i++) {
    a[i] = i * i
  }
  return a
}

const firstRead = (n: i32): i32[] => {
  const a = new Array<i32>(n)
  const first = a.length > 0 ? a[0] : 0
  for (let i = 0; i < n; i++) {
    a[i] = first + i
  }
  return a
}
