// WP57 S3d inside a package: `dep`'s two modules and this one each keep a
// private `Node`. A package's symbols carry its prefix already, so the class's
// members take it once: `@dep.index$.Node.get`, never `@dep.dep.index$...`. The
// class has a constructor, a method and a generic method, because each spells
// its symbol in a place of its own.
import { dep } from "./node_modules/dep/index"

class Node {
  name: string = "root"

  get(): i32 {
    return toI32(this.name.length)
  }
}

export const main = (): i32 => dep() + new Node().get()
