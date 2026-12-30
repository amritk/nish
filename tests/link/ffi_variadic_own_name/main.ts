// WP99 S7: `CVarArg` and `CFormat` are ordinary names where a program declares
// its own, and `...args: CVarArg[]` is then no C `...`.
interface CVarArg {
  n: i32
}

type CFormat = i32

declare function note(level: i32, ...args: CVarArg[]): i32

const total = (args: CVarArg[], width: CFormat): i32 => args.length + width

export const main = (): i32 => total([{ n: 1 }], 2)
