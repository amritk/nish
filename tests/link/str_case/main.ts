// `s.toUpperCase()` and `s.toLowerCase()`: a call of `nish/case`, which the
// checker adds to the program. What the mapping answers for every character is
// the "case mapping" section's to check; this holds what the call site may be.
interface Named {
  name: string
}

// Its own method of the name keeps its own meaning.
class Label {
  readonly width: i32
  constructor(width: i32) {
    this.width = width
  }
  toUpperCase(): i32 {
    return this.width
  }
}

const loud = (s: string): string => s.toUpperCase()

const quiet = (s: string): string => s.toLowerCase()

// Optional chains: the string itself, and a member on the way to it.
const loudOrNone = (s: string | null): string => s?.toUpperCase() ?? "none"

const loudName = (h: Named | null): string => h?.name.toUpperCase() ?? "nobody"

// A generic body is checked once per instantiation, so its call is rewritten,
// put back and rewritten again.
const tag = <T>(value: T, name: string | null): string => {
  const loudest = name?.toUpperCase() ?? "none"
  return `${loudest}:${"É".toLowerCase()}`
}

const pick = (named: Named): Named => named

export const main = (): void => {
  const plain = "ABC 123"
  const before = Arena.used()
  const same = loud(plain)
  const none = quiet("")
  console.log(`${Arena.used() - before}`)
  console.log(`${same} [${none}]`)

  console.log(loud("straße, café"))
  console.log(quiet("ΟΔΟΣ ΣΑΣ Σ"))
  console.log(`${loudOrNone("aé")} ${loudOrNone(null)}`)
  console.log(`${loudName({ name: "zoë" })} ${loudName(null)}`)
  const count: i32 = 3
  const nobody: string | null = null
  console.log(`${tag(count, "x")} ${tag("y", nobody)}`)
  console.log(`${new Label(7).toUpperCase()}`)

  // Receivers that are calls, templates, joins and elements.
  const words: string[] = ["ab", "cd"]
  console.log(pick({ name: "qw" }).name.toUpperCase().toLowerCase())
  console.log(`${count}x`.toUpperCase())
  console.log((`${count}x` + "yz").toUpperCase())
  console.log(words.map((word: string): string => word.toUpperCase()).join("-"))
  console.log(words.join("Σ").toLowerCase())
}
