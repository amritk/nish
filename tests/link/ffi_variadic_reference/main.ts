// WP99 S7: a function parameter's type lists every argument, and the call of a
// variadic function has to say where C's `...` begins, so one is not passed.
declare function note(level: i32, ...args: CVarArg[]): i32

const apply = (f: (level: i32) => i32): i32 => f(1)

export const main = (): i32 => {
  const kept = note
  return apply(note)
}
