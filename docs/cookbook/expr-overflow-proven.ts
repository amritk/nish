const total = (xs: i32[]): i32 => {
  let s = 0
  for (let i = 0; i < xs.length; i++) {
    s = s + i
  }
  return s
}
