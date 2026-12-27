// WP57 S3e: a module that renames an import keeps its own private declaration of
// the exported name, and each name finds its own type. `P` and `Q` are two names
// for one imported class.
import { Line as Edge, Point as P, Point as Q, Size as S, width } from "./shapes"

class Point {
  tag: string = "own"
  x: i32 = 40
}

class Line {
  start: Point = new Point()
}

interface Size {
  name: string
  w: i32
}

const imported = (p: P): i32 => p.x
const own = (p: Point): string => `${p.tag} ${p.x}`

export const main = (): i32 => {
  const second: Q = new P()
  second.x += 1
  const size: Size = { name: "wide", w: 7 }
  const s: S = { w: 9 }
  console.log(`${imported(new P())} ${imported(second)} ${own(new Point())}`)
  console.log(`${new Edge().length} ${own(new Line().start)}`)
  console.log(`${size.name} ${size.w} ${width(s)}`)
  return 0
}
