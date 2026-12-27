// `find`: the element itself, or `undefined`. Tested, defaulted, or bound and
// tested again; with the index parameter, a named callback, a capture, an
// empty array, and a source read once.
interface Item {
  id: i32
  name: string
}

class Account {
  owner: string
  constructor(owner: string) {
    this.owner = owner
  }
}

enum Level {
  Low = 1,
  High = 7,
}

const isBig = (x: i32): boolean => x > 3

const firstOver = (xs: readonly i32[], limit: i32): i32 => xs.find((x) => x > limit) ?? -1

const named = (items: Item[], name: string): i32 => {
  const hit = items.find((item) => item.name === name)
  if (hit === undefined) {
    return -1
  }
  return hit.id
}

const make = (): i32[] => {
  console.log("made")
  return [5, 6]
}

export const main = (): number => {
  const xs: i32[] = [3, 1, 4, 1, 5]
  console.log(`${firstOver(xs, 3)} ${firstOver(xs, 9)}`)
  console.log(`${xs.find(isBig) ?? 0}`)
  console.log(`${xs.find((x, i) => i > 1 && x < 4) ?? 0}`)
  const empty: i32[] = []
  console.log(`${empty.find((x) => x === 0) ?? -2}`)
  console.log(`${make().find((x) => x > 5) ?? 0}`)
  // A found 0 is not "none".
  const zeros: i32[] = [2, 0]
  console.log(zeros.find((x) => x < 1) === undefined ? "none" : "zero")

  const items: Item[] = [
    { id: 1, name: "a" },
    { id: 2, name: "b" },
  ]
  console.log(`${named(items, "b")} ${named(items, "z")}`)
  // The answer is the element, so a write through it is a write to the array.
  const b = items.find((item) => item.id === 2)
  if (b !== undefined) {
    b.name = "changed"
  }
  console.log(items[1].name)

  const accounts = [new Account("x"), new Account("y")]
  const y = accounts.find((account) => account.owner === "y")
  if (y !== undefined) {
    y.owner = "z"
  }
  console.log(accounts[1].owner)

  const words = ["one", "", "three"]
  console.log(`[${words.find((w) => w.length === 0) ?? "none"}] ${words.find((w) => w.length > 9) ?? "none"}`)
  const rows: i32[][] = [[1], [2, 3]]
  const row = rows.find((r) => r.length === 2)
  console.log(row === undefined ? "none" : `${row[1]}`)

  const levels = [Level.Low, Level.High]
  const level = levels.find((l) => l !== Level.Low)
  console.log(level !== undefined && level === Level.High ? "high" : "low")
  const flags = [true, false]
  const off = flags.find((f) => !f)
  console.log(off === undefined ? "none" : `${off}`)
  return 0
}
