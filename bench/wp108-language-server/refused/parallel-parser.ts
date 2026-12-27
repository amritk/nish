// expect: NL2345
// A parser handed the tree it fills, run on a worker that answers only a number. The tree is the worker's own.
import { parallelMap } from "nish/threads"

class Tree {
  names: i32 = 0
}

class Parser {
  tree: Tree
  constructor(tree: Tree) {
    this.tree = tree
  }

  file(n: i32): void {
    this.tree.names = n
  }
}

const check = (n: i32): i32 => {
  const tree = new Tree()
  new Parser(tree).file(n)
  return tree.names
}

export const main = (): i32 => {
  const files: i32[] = [1, 2, 3]
  return parallelMap(files, check).length - 3
}
