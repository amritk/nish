// The calls and reads the callback of `find` keeps over records stored inline:
// none of them can reach a write of the array.
interface P {
  x: i32
}

enum Kind {
  Dot,
  Bar
}

interface Dot {
  readonly kind: Kind.Dot
  r: i32
}

interface Bar {
  readonly kind: Kind.Bar
  w: i32
}

type Shape = Dot | Bar

interface Note {
  text: string
  marks: i32[]
}

const size = (s: Shape): i32 => (s.kind === Kind.Dot ? s.r : s.w)

const barOf = (w: i32): Shape => {
  const bar: Bar = { kind: Kind.Bar, w }
  return bar
}

const noteOf = (text: string): Note | null => (text === "" ? null : { text, marks: [7, 8] })

const weigh = (n: Note | null): i32 => (n === null ? 0 : n.marks.length)

const isTwo = (p: P): boolean => p.x === 2

const count = (ps: readonly P[]): i32 => ps.length

const same = <T>(a: T, b: T): boolean => a === b

export const main = (): number => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const seen: i32[] = []
  const byName = new Map<string, i32>()
  byName.set("two", 2)
  const wanted: i32[] = [5, 2]
  const byPredicate = ps.find((p) => isTwo(p))
  console.log(byPredicate === undefined ? "none" : `${byPredicate.x}`)
  const byLength = ps.find((p) => count(ps) === p.x)
  console.log(byLength === undefined ? "none" : `${byLength.x}`)
  const byGeneric = ps.find((p) => same(p.x, 2))
  console.log(byGeneric === undefined ? "none" : `${byGeneric.x}`)
  const byIndex = ps.find((p) => ps.indexOf(p) === 1)
  console.log(byIndex === undefined ? "none" : `${byIndex.x}`)
  const bySome = ps.find((p) => p.x === 2 && ps.some((q) => q.x === 1))
  console.log(bySome === undefined ? "none" : `${bySome.x}`)
  const byMap = ps.find((p) => (byName.get("two") ?? 0) === p.x && "abc".startsWith("a"))
  console.log(byMap === undefined ? "none" : `${byMap.x}`)
  const byOwnArray = ps.find((p) => {
    seen.push(p.x)
    return seen.length === 2
  })
  console.log(byOwnArray === undefined ? "none" : `${byOwnArray.x}`)
  const byOtherLoop = ps.find((p) => {
    for (const w of wanted) {
      if (w === p.x) {
        return true
      }
    }
    return false
  })
  console.log(byOtherLoop === undefined ? "none" : `${byOtherLoop.x}`)
  const byLoop = ps.find((p) => {
    for (const q of ps) {
      if (q.x > p.x) {
        return false
      }
    }
    return true
  })
  console.log(byLoop === undefined ? "none" : `${byLoop.x}`)
  // A union or a nullable record leads only where its fields do.
  const shape = barOf(2)
  const byUnion = ps.find((p) => size(shape) === p.x)
  console.log(byUnion === undefined ? "none" : `${byUnion.x}`)
  const note = noteOf("a")
  const byNullable = ps.find((p) => weigh(note) === p.x)
  console.log(byNullable === undefined ? "none" : `${byNullable.x}`)
  return 0
}
