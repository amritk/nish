// What refused/child-fill.ts wants: state remade more often than the tree it reads, in a region of its own, filled
// while the tree's region is entered. It keeps numbers from the tree, never pointers.
import { Region, enterWith, free, region } from "nish:region"

class Tree {
  names: string[] = []
}

class Links {
  refs: i32[] = []
}

const resolve = (links: Links, tree: Tree): i32 => {
  links.refs.push(tree.names.length)
  return links.refs.length
}

const fill = (tree: Tree, links: Region<Links>): i32 => enterWith(links, tree, resolve)

export const main = (): i32 => {
  const tree = region(() => new Tree())
  let sum: i32 = 0
  for (let edit: i32 = 0; edit < 3; edit++) {
    const links = region(() => new Links())
    sum = sum + enterWith(tree, links, fill)
    free(links)
  }
  free(tree)
  return sum - 3
}
