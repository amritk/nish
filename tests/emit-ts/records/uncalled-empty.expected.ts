// Generics nothing calls, in a program that holds `P` inline, whose bodies
// make no choice an instance would: `none`'s `new Array<T>(0)` has no slot to
// zero-fill, and each literal `tag` pushes (a string, a template, a boolean,
// `null`) is no record, stored as it is whatever `T` is. Neither is refused
// with NL4014. Each body still asks for a type the checker never gave it
// (`none`'s `0`, a number literal's width, and `tag`'s `names.length`), so
// both are written to throw, with a portability warning.
import type { i32 } from "nish/runtime"
interface P {
  x: i32
}

const none = <T>(like: T[]): T[] => {
    throw new globalThis.Error("--emit-ts: a generic no instance reaches")
  }

const tag = <T>(names: string[], flags: boolean[], held: (string | null)[], x: T): i32 => {
    throw new globalThis.Error("--emit-ts: a generic no instance reaches")
  }

export const main = (): number => {
  const ps: P[] = [{ x: 1 }]
  console.log(`${ps.length}`)
  return 0
}
