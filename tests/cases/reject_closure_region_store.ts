// WP93 S9, NL2610: a closure that captures memory outside a region, stored
// into an object the region allocated, keeps that memory from the region's
// side: the region would point at it after its owner releases it.
import { Region, enter, enterWith, free, region, regionWith } from "nish:region"
type Say = () => i32
class Room {
  say: Say
  constructor(say: Say) {
    this.say = say
  }
}
class Out {
  name: string
  constructor(name: string) {
    this.name = name
  }
}
const zero = (): i32 => 0
const make = (): Room => new Room(zero)
const keepOuter = (room: Room, out: Out): i32 => {
  const name = out.name
  room.say = (): i32 => name.length
  return room.say()
}
export const main = (): i32 => {
  const out = new Out("hall")
  const r = region(make)
  const n = enterWith(r, out, keepOuter)
  free(r)
  console.log(`${n}`)
  return 0
}
