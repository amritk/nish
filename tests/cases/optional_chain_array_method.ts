// A `?.` chain that ends in, or passes through, an array method taking a
// callback. The checker rewrites such a call to one of a `std/array` template,
// whose receiver is its first argument, so the chain goes on there.
interface Point {
  n: i32
}

interface Holder {
  xs: i32[]
  ps: Point[]
}

const from = (): i32 => {
  console.log("from")
  return 1
}

const indexOfTwo = (h: Holder | null): i32 => h?.xs.findIndex((x) => x === 2) ?? -1

const total = (h: Holder | null): i32 => h?.xs.reduce((sum, x) => sum + x, 0) ?? -1

const anyTwo = (h: Holder | null): boolean => h?.xs.some((x) => x === 2) ?? false

const rest = (h: Holder | null): i32 => h?.xs.slice(from()).length ?? -1

// The answer holds copies of the records, so a store into one leaves `h` alone.
const tail = (h: Holder | null): Point[] => h?.ps.slice(1) ?? []

const big = (h: Holder | null): Point[] => h?.ps.filter((p) => p.n > 1) ?? []

const twice = (h: Holder | null): i32 => h?.ps.map((p) => p).slice(0, 1).length ?? -1

const texts = (h: Holder | null): string[] => h?.xs.map((x) => `${x * 2}`) ?? ["none"]

export const main = (): i32 => {
  const one: Point = { n: 1 }
  const two: Point = { n: 2 }
  const h: Holder = { xs: [1, 2, 4], ps: [one, two] }
  console.log(`${indexOfTwo(h)} ${indexOfTwo(null)}`)
  console.log(`${total(h)} ${total(null)}`)
  console.log(`${anyTwo(h)} ${anyTwo(null)}`)
  console.log(`${rest(h)} ${rest(null)}`)
  console.log(`${texts(h).join(",")} ${texts(null).join(",")}`)
  const cut = tail(h)
  cut[0].n = 9
  const kept = big(h)
  kept[0].n = 8
  console.log(`${h.ps[1].n} ${cut[0].n} ${kept[0].n}`)
  console.log(`${tail(null).length} ${big(null).length} ${twice(h)} ${twice(null)}`)
  return 0
}
