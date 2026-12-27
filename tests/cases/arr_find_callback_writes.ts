// `find` answers the element as it was before the callback ran, and never
// reads it again: a callback that overwrites the slot, or shortens the array,
// changes neither the answer nor what is in bounds.
export const main = (): number => {
  const xs: i32[] = [1, 3, 5]
  const overwritten = xs.find((x, i) => {
    xs[i] = 9
    return x === 3
  })
  console.log(`${overwritten ?? -1} ${xs[0]} ${xs[1]} ${xs[2]}`)

  const ys: i32[] = [1, 3, 5]
  const popped = ys.find((y) => {
    ys.pop()
    return y === 3
  })
  console.log(`${popped ?? -1} ${ys.length}`)

  const names = ["a", "b"]
  const name = names.find((n, i) => {
    names[i] = "gone"
    return n === "b"
  })
  console.log(`${name ?? "none"} ${names[1]}`)
  return 0
}
