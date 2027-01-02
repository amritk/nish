const relabel = (n: i32): i32 => {
  let s = "none"
  if (n > 2) {
    s = `b${n}`
  }
  return s.length
}
export const main = (): i32 => {
  let t = 0
  for (let i = 0; i < 1000; i++) {
    t += relabel(i)
  }
  console.log(t)
  return 0
}
