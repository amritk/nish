// NL2335 where a region arrow uses a function parameter of the function around
// it (#3902). A function parameter is not a value, so it cannot come in as an
// argument the way a local can. Only a direct call whose answer is copied has a
// fix, which `tests/link/region_capture_function_param_fixes` compiles: every
// other use, and every use in a nested arrow, is told there is none.
import { child, childWith, enter, enterWith, region, regionWith } from "nish:region"
import { Secret, expose, secret, wipe } from "nish:secret"

class Item {
  size: i32
  constructor(size: i32) {
    this.size = size
  }
}

class Box<T> {
  value: T
  constructor(value: T) {
    this.value = value
  }
}

enum Color {
  Red,
  Green,
}

const twice = (n: i32): i32 => n * 2
const even = (n: i32): boolean => n % 2 === 0
const paint = (n: i32): Color => (n === 0 ? Color.Red : Color.Green)
const ignore = (n: i32): void => {}
const item = (n: i32): Item => new Item(n)
const word = (n: i32): string => `${n}`
const apply = (n: i32, g: (n: i32) => i32): i32 => g(n)

// A direct call of a function that answers a number, in each call it has a fix for.
const called = (f: (n: i32) => i32): void => {
  const a = region((): Item => new Item(f(1)))
  const b = regionWith(1, (n: i32): Item => new Item(f(n)))
  const r = region((): Item => new Item(1))
  const c = enter(r, (root: Item): i32 => f(root.size))
  const d = enterWith(r, 1, (root: Item, n: i32): i32 => f(root.size + n))
}

// The same for a function that answers a `boolean` or an `enum`.
const copied = (test: (n: i32) => boolean, pick: (n: i32) => Color): void => {
  const a = region((): Item => new Item(test(1) ? 1 : 0))
  const b = region((): Item => new Item(pick(1) === Color.Red ? 1 : 0))
}

// A nested arrow: the arrow around it cannot call `f` either.
const nested = (f: (n: i32) => i32): void => {
  const r = region((): Item => new Item(1))
  const e = enter(r, (root: Item): i32 => {
    const g = child((): Item => new Item(f(1)))
    const h = childWith(1, (n: i32): Item => new Item(f(n)))
    return 0
  })
}

// Passed on, read as a value and assigned.
const used = (f: (n: i32) => i32): void => {
  const a = region((): Item => new Item(apply(1, f)))
  const b = region((): Item => {
    const g = f
    return new Item(1)
  })
  const c = region((): Item => {
    f = twice
    return new Item(1)
  })
  const d = region((): Item => {
    f++
    return new Item(1)
  })
}

// Functions whose answer is nothing, or is not copied into a region.
const kept = (nothing: (n: i32) => void, object: (n: i32) => Item, text: (n: i32) => string): void => {
  const a = region((): Item => {
    nothing(1)
    return new Item(1)
  })
  const b = region((): Item => new Item(object(1).size))
  const c = region((): Item => new Item(text(1).length))
}

// A generic function: the fix would compile for the first instantiation, which
// answers a number, and not for the second, whose string the box would keep.
const generic = <T>(f: (n: i32) => T): void => {
  const a = region((): Box<T> => new Box<T>(f(1)))
}

// An ordinary parameter, and a local that shadows a function parameter, are
// values and keep the message that says how a value comes in.
const values = (size: i32, f: (n: i32) => i32): void => {
  const a = region((): Item => new Item(size))
  if (size > 0) {
    const f: i32 = size + 1
    const b = region((): Item => new Item(f))
  }
}

// An arrow given to `expose` captures nothing either, and keeps its own message.
const bytes = (): u8[] => [1, 2]
const exposed = (key: Secret<u8[]>, f: (n: i32) => i32): void => {
  const a = expose(key, (b: u8[]): i32 => f(b.length))
  const c = expose(key, (b: u8[]): i32 => {
    f++
    return b.length
  })
}

export const main = (): void => {
  called(twice)
  copied(even, paint)
  nested(twice)
  used(twice)
  kept(ignore, item, word)
  generic(twice)
  generic(word)
  values(1, twice)
  const key = secret(bytes())
  exposed(key, twice)
  wipe(key)
}
