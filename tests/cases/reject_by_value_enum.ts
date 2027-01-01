// An enum named `ByValue` takes the global's place, so with a type argument it
// is refused as any enum is, and the message says nothing of a struct by value.
enum ByValue {
  Off = 3,
  On = 4,
}

declare function set_mode(mode: ByValue<i32>): i32

export const main = (): i32 => set_mode(ByValue.On)
