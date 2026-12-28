const step = (): number => {
  let x = 10
  x += 5
  x *= 2
  x++
  const a = x
  --x
  return a + x
}
