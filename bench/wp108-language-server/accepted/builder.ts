// An empty root, filled by an `enter`: the helper object of refused/builder.ts then works, and so does growing.
import { enterWith, region } from "nish:region"

class Tree {
  names: string[] = []
}

class Parser {
  tree: Tree
  constructor(tree: Tree) {
    this.tree = tree
  }

  file(n: i32): void {
    for (let k: i32 = 0; k < n; k++) {
      this.tree.names.push("f")
    }
  }
}

const fill = (tree: Tree, n: i32): i32 => {
  new Parser(tree).file(n)
  return tree.names.length
}

export const main = (): i32 => {
  const r = region(() => new Tree())
  return enterWith(r, 3, fill) - 3
}
