// expect: NL2615
// One table of names shared by every file cannot gain a name while a file's region is entered.
import { free, regionWith } from "nish:region"

class Doc {
  name: i32
  constructor(name: i32) {
    this.name = name
  }
}

const intern = (names: Map<string, i32>, name: string): i32 => {
  const seen = names.get(name)
  if (seen !== undefined) {
    return seen
  }
  names.set(name, names.size)
  return names.size - 1
}

export const main = (): i32 => {
  const names = new Map<string, i32>()
  const r = regionWith(names, (table) => new Doc(intern(table, "x")))
  free(r)
  return 0
}
