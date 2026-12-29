// expect: NL2615
// A child region's root cannot be filled later by a helper, so state that is remade more often than its parent cannot live in one.
import { Region, childWith, enter, region } from "nish:region"

class Tree {
  names: string[] = []
}

class Links {
  tree: Tree
  refs: i32[] = []
  constructor(tree: Tree) {
    this.tree = tree
  }
}

const resolve = (links: Links): void => {
  links.refs.push(links.tree.names.length)
}

const fill = (links: Links): i32 => {
  resolve(links)
  return links.refs.length
}

const link = (tree: Tree): Region<Links> => childWith(tree, (t) => new Links(t))

export const main = (): i32 => {
  const tree = region(() => new Tree())
  return enter(enter(tree, link), fill)
}
