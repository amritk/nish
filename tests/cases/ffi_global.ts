// WP99 S8: C extern variables. `declare const x: T` is a load of `@x` and
// `declare let x: T` a load or a store, each made where it is written: `bump`
// changes `counter` from C between two reads, so a value kept from the first
// would print. `limit` is `const` in C and is still loaded, because its value
// is C's. `origin` is a struct, not a pointer to one, so its name is its
// address and `readStruct` copies it. A parameter may take a variable's name.
import { readStruct } from "nish:unsafe";

declare class Origin {
  x: i32
  y: i64
}

declare class Cell {}

declare let counter: i32
declare let flags: u8
declare let big: i64
declare let ratio: f64
declare let handle: CPtr
declare let held: Cell | null
declare let ready: boolean
declare const limit: i32
declare const none: Cell | null
declare const origin: Origin & CPtr

declare function bump(): void
declare function counterInC(): i32
declare function readyInC(): i32
declare function cellOf(): Cell
declare function cellAt(p: CPtr): i32

const shadow = (limit: i32): i32 => limit + 1

const keep = (): void => {
  const was = handle
  handle = was
}

// Each writes with the one operator it names, so its attributes say whether
// that operator counts as a write. `ratio` is a float, whose `++` has no
// overflow check: the check's panic path would hide the answer.
const tick = (): void => {
  ratio++
}

const untick = (): void => {
  --ratio
}

export const run = (): i32 => {
  const before = counter
  bump()
  console.log(`counter ${before} then ${counter}, limit ${limit}, shadowed ${shadow(1)}`)
  counter = 5
  counter += limit
  const old = counter
  counter++
  --counter
  const now = counter
  counter *= 2
  console.log(`old ${old}, now ${now}, in C ${counterInC()}`)
  flags |= 0x30
  flags &= 0xf3
  big -= 1
  ratio++
  ratio *= 2.0
  console.log(`flags ${flags}, big ${big}, ratio ${ratio}, none ${none === null}`)
  keep()
  tick()
  tick()
  untick()
  console.log(`ticked ${ratio}`)
  console.log(`cell ${cellAt(handle)}`)
  held = cellOf()
  const was = ready
  ready = !was
  console.log(`held ${held !== null}, was ready ${was}, now ${ready}, in C ${readyInC()}`)
  const at: Origin = readStruct(origin)
  bump()
  const later: Origin = readStruct(origin)
  console.log(`origin ${at.x} ${at.y}, later ${later.x}`)
  return 0
};
