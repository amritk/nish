// A call that breaks a contract is refused under `--allow-panics` too
// (docs/LANGUAGE.md, "Contracts a call must meet"). The flag lets a program
// keep panic sites that may fire; `deflate(12)` is not one that may: on its
// constant argument the caller contract `level > 9` holds, so it always
// panics, and the compile refuses it whatever the no-panic rules allow. The
// fault form is refused the same way: `slotsFault(0)` answers a message, so
// `checkSlots(0)` is NL2829 under the flag too.
const deflate = (level: i32): i32 => {
  if (level > 9) {
    panic("deflate: the level is above 9")
  }
  return level * 2
}

const slotsFault = (n: i32): string => (n <= 0 ? "Pool: the slot count is not positive" : "")

const checkSlots = (n: i32): void => {
  const fault: string = slotsFault(n)
  if (fault.length > 0) {
    panic(fault)
  }
}

export const main = (): i32 => {
  checkSlots(0)
  return deflate(12) > 0 ? 0 : 1
}
