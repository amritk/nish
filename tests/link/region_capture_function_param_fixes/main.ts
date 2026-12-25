// The fix NL2335 names for a function parameter called in a region arrow
// (`tests/link/region_capture_function_param`): the call is made outside the
// arrow, and its answer handed in as `regionWith`'s or `enterWith`'s argument.
// Each answer the message covers, a number, a `boolean` and an `enum`, is kept
// in the region, which is what refuses any other type.
import { enter, enterWith, free, region, regionWith } from "nish:region"
import { write } from "nish:io"
import { Color, isBig, paint, twice } from "./answers"

class Item {
  size: i32
  big: boolean = false
  color: Color = Color.Red
  constructor(size: i32) {
    this.size = size
  }
}

class Shade {
  color: Color
  constructor(color: Color) {
    this.color = color
  }
}

class Flag {
  on: boolean
  constructor(on: boolean) {
    this.on = on
  }
}

/** What `together` hands in: a value the arrow took already, and the answer. */
class Both {
  name: string
  size: i32
  constructor(name: string, size: i32) {
    this.name = name
    this.size = size
  }
}

/** Hands each answer in as `regionWith`'s argument, and the region keeps it. */
const throughRegion = (n: i32, size: (n: i32) => i32, test: (n: i32) => boolean, pick: (n: i32) => Color): void => {
  const item = regionWith(size(n), (s: i32): Item => new Item(s))
  const flag = regionWith(test(n), (on: boolean): Flag => new Flag(on))
  const shade = regionWith(pick(n), (c: Color): Shade => new Shade(c))
  const kept: i32 = enter(item, (root: Item): i32 => root.size)
  const on: boolean = enter(flag, (root: Flag): boolean => root.on)
  const green: boolean = enter(shade, (root: Shade): boolean => root.color === Color.Green)
  write(`regionWith ${kept} ${on} ${green}\n`)
  free(item)
  free(flag)
  free(shade)
}

/** Hands each answer in as `enterWith`'s argument, and the root keeps it. */
const throughEnter = (n: i32, size: (n: i32) => i32, test: (n: i32) => boolean, pick: (n: i32) => Color): void => {
  const item = regionWith(0, (s: i32): Item => new Item(s))
  const kept: i32 = enterWith(item, size(n), (root: Item, s: i32): i32 => {
    root.size = s
    return root.size
  })
  const big: boolean = enterWith(item, test(n), (root: Item, on: boolean): boolean => {
    root.big = on
    return root.big
  })
  const green: boolean = enterWith(item, pick(n), (root: Item, color: Color): boolean => {
    root.color = color
    return root.color === Color.Green
  })
  write(`enterWith ${kept} ${big} ${green}\n`)
  free(item)
}

/** The one argument is taken by `name`, so the answer goes in with it. */
const together = (name: string, size: (n: i32) => i32): void => {
  const item = regionWith(new Both(name, size(name.length)), (both: Both): Item => new Item(both.size + both.name.length))
  write(`together ${enter(item, (root: Item): i32 => root.size)}\n`)
  free(item)
}

/** A local of the arrow's own that has a function parameter's name is assigned as any local is. */
const shadowed = (size: (n: i32) => i32): void => {
  const item = region((): Item => {
    let size = 0
    size++
    size = size + 1
    return new Item(size)
  })
  write(`shadowed ${enter(item, (root: Item): i32 => root.size)} ${size(1)}\n`)
  free(item)
}

export const main = (): i32 => {
  throughRegion(21, twice, isBig, paint)
  throughRegion(3, twice, isBig, paint)
  throughEnter(21, twice, isBig, paint)
  throughEnter(3, twice, isBig, paint)
  together("four", twice)
  shadowed(twice)
  return 0
}
