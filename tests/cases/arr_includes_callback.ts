// `includes` in the callback of an inlined `find` or `filter` writes nothing,
// so the array it searches may be the one walked, records stored inline or not.
interface P {
  x: i32
}

export const main = (): void => {
  const xs: i32[] = [3, 1, 2]
  const ys: i32[] = [5, 2, 1]
  console.log(`${ys.find((y) => xs.includes(y)) ?? 0}`)
  console.log(`${xs.find((x) => xs.includes(x + 2)) ?? 0}`)
  console.log(`${ys.filter((y) => xs.includes(y)).length}`)
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const own = ps.find((p) => p.x === 2 && ps.includes(p))
  console.log(own === undefined ? "none" : `${own.x}`)
}
