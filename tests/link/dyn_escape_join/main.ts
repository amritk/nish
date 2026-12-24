// One class of the set keeps `p` and the other does not: NL2926.
import { Dyn } from "nish:dyn"

class Point {
  x: i32
  constructor(x: i32) {
    this.x = x
  }
}

interface Reader {
  read(p: Point): i32
}

class Reads implements Reader {
  read(p: Point): i32 {
    return p.x
  }
}

class Keeps implements Reader {
  last: Point | null
  constructor() {
    this.last = null
  }
  read(p: Point): i32 {
    this.last = p
    return p.x
  }
}

export const main = (): i32 => {
  let r: Dyn<Reader> = new Reads()
  if (Date.now() > 0) {
    r = new Keeps()
  }
  return r.read(new Point(1))
}
