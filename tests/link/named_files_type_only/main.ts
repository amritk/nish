// The signatures a host is offered name a struct and a handle of a file the
// command does not name: the header must still define the one and declare the
// other's `_free`, both of which `c/probe.c` uses.
import { Point, Token, shift } from "./types"
import { probe } from "./sys"

export const swap = (p: Point): Point => ({ x: p.y, y: p.x })

export const openToken = (n: i32): Token => new Token(n)

export const value = (t: Token): i32 => t.depth()

export const main = (): i32 => {
  console.log(shift({ x: 5, y: 2 }))
  console.log(probe())
  return 0
}
