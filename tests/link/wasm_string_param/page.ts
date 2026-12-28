// WP97 S10: exports that take a string in a module with exported storage, so
// the page's loader is the guarded one: a panic is a `NishPanic` and the module
// is dead. No root storage, which a `--threads` link refuses.

export const COUNT = new Array<i32>(1)

export const echo = (s: string): string => s

/** Panics once both arguments have crossed. */
export const fail = (what: string, why: string): i32 => {
  if (why.length > 0) {
    panic(`${what}: ${why}`)
  }
  return 0
}
