// WP93 S4, NL2609: a closure that captures a region's string, stored into an
// object outside the region, would read freed memory after `free`.
import { Region, enter, enterWith, free, region, regionWith } from "nish:region"
type Say = () => i32
class Room {
  name: string
  constructor(name: string) {
    this.name = name
  }
}
class Out {
  say: Say
  constructor(say: Say) {
    this.say = say
  }
}
const zero = (): i32 => 0
const make = (): Room => new Room("hall")
const keepName = (room: Room, out: Out): i32 => {
  const name = room.name
  out.say = (): i32 => name.length
  return 0
}
export const main = (): i32 => {
  const out = new Out(zero)
  const r = region(make)
  enterWith(r, out, keepName)
  free(r)
  console.log(`${out.say()}`)
  return 0
}
