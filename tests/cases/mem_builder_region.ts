// A builder in a region's root lives as long as the region: each `enterWith`
// appends to it, the scopes a callback opens free only what they made, and
// `free` takes it with the rest of the region. This is the guide's shape for a
// file whose text is written by many calls.
import { enter, enterWith, free, regionWith } from "nish:region"
import { Builder, builder } from "nish:string"

class Target {
  name: i32
  out: Builder
  constructor(name: i32) {
    this.name = name
    this.out = builder()
  }
}

const open = (name: i32): Target => new Target(name)

const file = (root: Target, i: i32): i32 => {
  const line = builder()
  line.append(`target ${root.name} file ${i}\n`)
  root.out.appendBuilder(line)
  return line.length
}

const show = (root: Target): i32 => {
  console.log(root.out.toString())
  return root.out.length
}

export const main = (): i32 => {
  const own = builder()
  own.append("own")
  for (let t = 0; t < 3; t++) {
    const target = regionWith(t, open)
    for (let i = 0; i < 4; i++) {
      enterWith(target, i, file)
    }
    own.append(` ${enter(target, show)}`)
    free(target)
  }
  console.log(own.toString())
  return 0
}
