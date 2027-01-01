// WP99 S7: what C's `...` does not read. Each argument is refused by its type,
// because C has no declaration to convert it by.
declare function note(level: i32, ...args: CVarArg[]): i32
declare function find(): CPtr | null

declare class Pair {
  a: i32
  b: i32
}

enum Level {
  Low,
  High,
}

const each = (narrow: f32, bytes: u8[], pair: Pair, maybe: string | null, level: Level): void => {
  note(1, narrow)
  note(1, bytes)
  note(1, pair)
  note(1, maybe)
  note(1, level)
  note(1, find())
  note(1, null)
  note(1, 2, (x: i32): i32 => x)
}

export const main = (): i32 => note()
