// The fix NL2335 names for a function parameter called in a region arrow
// (`tests/link/region_capture_function_param`): the call is made outside the
// arrow, and its answer handed in as `regionWith`'s or `enterWith`'s argument.
// Each answer the message covers, a number, a `boolean` and an `enum`, is kept
// in the region, which is what refuses any other type.
import { enter, enterWith, free, regionWith } from "nish:region"
import { writeOut } from "nish:io"

enum Color {
  Red,
  Green,
}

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

const twice = (n: i32): i32 => n * 2
const isBig = (n: i32): boolean => n > 10
const paint = (n: i32): Color => (n > 10 ? Color.Green : Color.Red)

/** Hands each answer in as `regionWith`'s argument, and the region keeps it. */
const throughRegion = (n: i32, size: (n: i32) => i32, test: (n: i32) => boolean, pick: (n: i32) => Color): void => {
  const item = regionWith(size(n), (s: i32): Item => new Item(s))
  const flag = regionWith(test(n), (on: boolean): Flag => new Flag(on))
  const shade = regionWith(pick(n), (c: Color): Shade => new Shade(c))
  const kept: i32 = enter(item, (root: Item): i32 => root.size)
  const on: boolean = enter(flag, (root: Flag): boolean => root.on)
  const green: boolean = enter(shade, (root: Shade): boolean => root.color === Color.Green)
  writeOut(`regionWith ${kept} ${on} ${green}\n`)
  free(item)
  free(flag)
  free(shade)
}

/** Hands each answer in as `enterWith`'s argument, and the root keeps it. */
const throughEnter = (n: i32, size: (n: i32) => i32, test: (n: i32) => boolean, pick: (n: i32) => Color): void => {
  const item = regionWith(0, (s: i32): Item => new Item(s))
  const a: i32 = enterWith(item, size(n), (root: Item, s: i32): i32 => {
    root.size = s
    return 0
  })
  const b: i32 = enterWith(item, test(n), (root: Item, big: boolean): i32 => {
    root.big = big
    return 0
  })
  const c: i32 = enterWith(item, pick(n), (root: Item, color: Color): i32 => {
    root.color = color
    return 0
  })
  const kept: i32 = enter(item, (root: Item): i32 => root.size)
  const big: boolean = enter(item, (root: Item): boolean => root.big)
  const green: boolean = enter(item, (root: Item): boolean => root.color === Color.Green)
  writeOut(`enterWith ${kept} ${big} ${green}\n`)
  free(item)
}

export const main = (): i32 => {
  throughRegion(21, twice, isBig, paint)
  throughRegion(3, twice, isBig, paint)
  throughEnter(21, twice, isBig, paint)
  throughEnter(3, twice, isBig, paint)
  return 0
}
