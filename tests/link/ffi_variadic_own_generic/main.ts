// WP99 S7: a program's own generic `CFormat` is its own type on a C function
// too, and a string it marks is held to no format.
interface CFormat<T> {
  kind: T
}

declare function note(format: CFormat<i32>, ...args: CVarArg[]): i32

const kindOf = (format: CFormat<i32>): i32 => format.kind

export const main = (): i32 => kindOf({ kind: 2 })
