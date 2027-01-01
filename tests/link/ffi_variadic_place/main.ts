// WP99 S7: `CVarArg` and `CFormat` are parts of a variadic C function's
// signature, and no type of their own.
type Arg = CVarArg
declare function first(arg: CVarArg): i32
declare function some(level: i32, args: CVarArg[]): i32
declare function fixed(format: CFormat<"printf">, value: i32): i32
declare function answers(): CVarArg

interface Holder {
  arg: CVarArg
}

const pass = (...args: CVarArg[]): i32 => args.length

const say = (format: CFormat<"printf">): i32 => format.length

export const main = (): i32 => 0
