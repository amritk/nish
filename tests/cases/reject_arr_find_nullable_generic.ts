// The element type a later instantiation binds is asked too: a hit on a `null`
// element and no hit would be the same answer.
class C {
  x: i32
  constructor(x: i32) {
    this.x = x
  }
}

const first = <T>(xs: T[], none: T): T => {
  const hit = xs.find((x) => true)
  return hit ?? none
}

export const main = (): i32 => {
  const words: string[] = ["a"]
  console.log(first(words, ""))
  const cs: (C | null)[] = []
  cs.push(null)
  const none: C | null = new C(7)
  const c = first(cs, none)
  return c === null ? 0 : c.x
}
