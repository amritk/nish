// A module may hold and call a `Dyn<I>` whose classes it cannot name: the
// class is `type opaque` in its IR, and under `-g` a forward declaration.
import { Dyn } from "nish:dyn"
import { bell, eachShape, eachTone, hexagon, Shape, square, Tone } from "./shapes"

const sidesOf = (s: Dyn<Shape>): i32 => s.sides()
const pitchOf = (t: Dyn<Tone>): i32 => t.pitch()

export const main = (): void => {
  const first: Dyn<Shape> = square()
  console.log(sidesOf(first))
  console.log(hexagon().sides())
  eachShape((s: Dyn<Shape>): void => {
    console.log(s.sides())
  })
  const tone: Dyn<Tone> = bell()
  console.log(pitchOf(tone))
  eachTone((t: Dyn<Tone>): void => {
    console.log(t.pitch())
  })
}
