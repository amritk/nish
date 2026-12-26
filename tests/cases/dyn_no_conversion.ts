// WP60 §2.4: no class is converted to `Dyn<Shape>`, so a call on one cannot run and its dispatcher traps.
import { Dyn } from "nish:dyn"

interface Shape {
  id(k: i32): i32
  touch(): void
  name(): string
}

const use = (s: Dyn<Shape>): string => {
  s.touch()
  return `${s.name()} ${s.id(1)}`
}

export const main = (): i32 => {
  console.log("no shapes")
  return 0
}
