// A signature a host is offered names a class of a file the command does not
// name, and the class holds a `declare class` of that file: `c/probe.c` reads
// both structs by their fields.
import { Box, Private } from "./box"
import { probe } from "./sys"

export const make = (n: i32): Box => new Box(n)

export const main = (): i32 => {
  const own = new Private()
  console.log(`${own.t.sec}`)
  console.log(probe())
  return 0
}
