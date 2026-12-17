// Generics nothing calls, in a program that holds `P` inline, whose bodies
// make no choice an instance would: `none`'s `new Array<T>(0)` has no slot to
// zero-fill, and `tag`'s `"seen"` is a string, stored as it is whatever `T`
// is. Neither is refused with NL4014. `none`'s `0` still asks for a type, a
// number literal's width, so its body is written to throw; `tag`'s is written
// as it is.
interface P {
  x: i32
}

const none = <T>(like: T[]): T[] => {
  const out = new Array<T>(0)
  return out
}

const tag = <T>(names: string[], x: T): i32 => {
  names.push("seen")
  return names.length
}

export const main = (): number => {
  const ps: P[] = [{ x: 1 }]
  console.log(`${ps.length}`)
  return 0
}
