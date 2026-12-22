// expect: NL2614
// A region's root made with a helper object that keeps it: the usual shape of a parser.
import { free, regionWith } from "nish:region"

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

const make = (n: i32): Tree => {
  const tree = new Tree()
  new Parser(tree).file(n)
  return tree
}

export const main = (): i32 => {
  const r = regionWith(process.argv.length, make)
  free(r)
  return 0
}
