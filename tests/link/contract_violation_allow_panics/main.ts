// A call that breaks a contract is refused under `--allow-panics` too
// (docs/LANGUAGE.md, "Contracts a call must meet"). The flag lets a program
// keep panic sites that may fire; `deflate(12)` is not one that may: on its
// constant argument the caller contract `level > 9` holds, so it always
// panics, and the compile refuses it whatever the no-panic rules allow.
const deflate = (level: i32): i32 => {
  if (level > 9) {
    panic("deflate: the level is above 9")
  }
  return level * 2
}

export const main = (): i32 => (deflate(12) > 0 ? 0 : 1)
