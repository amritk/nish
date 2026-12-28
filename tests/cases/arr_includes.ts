// `xs.includes(x)` over every kind of element: one loop that compares, no
// allocation (the arena stands where it stood), and `false` on an empty array.
const holds = (xs: i32[], x: i32): boolean => xs.includes(x)

enum Suit {
  Club,
  Heart
}

enum Unit {
  Metre = "m",
  Foot = "ft"
}

class Point {
  x: i32
  constructor(x: i32) {
    this.x = x
  }
}

export const main = (): void => {
  const xs: i32[] = [3, 1, 2]
  console.log(`${holds(xs, 3)} ${holds(xs, 2)} ${holds(xs, 4)} ${holds([], 0)}`)
  const words: string[] = ["one", "two"]
  const two = "tw" + "o"
  const three = two + "!"
  const before = Arena.used()
  const found = words.includes(two)
  const missing = words.includes(three)
  console.log(`${Arena.used() - before}`)
  console.log(`${found} ${missing} ${words.includes("")}`)
  const flags: boolean[] = [false]
  console.log(`${flags.includes(false)} ${flags.includes(true)}`)
  const maybe: (string | null)[] = [null]
  maybe.push("a")
  console.log(`${maybe.includes("a")} ${maybe.includes(null)} ${maybe.includes("b")}`)
  const some: (string | null)[] = []
  some.push("a")
  console.log(`${some.includes(null)}`)
  const bytes: u8[] = [1, 200]
  console.log(`${bytes.includes(200)} ${bytes.includes(7)}`)
  const wide: i64[] = [9000000000]
  console.log(`${wide.includes(9000000000)} ${wide.includes(1)}`)
  const suits: Suit[] = [Suit.Heart]
  console.log(`${suits.includes(Suit.Heart)} ${suits.includes(Suit.Club)}`)
  const units: Unit[] = [Unit.Foot]
  console.log(`${units.includes(Unit.Foot)} ${units.includes(Unit.Metre)}`)
  // An object is found by identity: another with the same fields is not it.
  const p = new Point(1)
  const ps: Point[] = [new Point(1), p]
  console.log(`${ps.includes(ps[0])} ${ps.includes(new Point(1))}`)
}
