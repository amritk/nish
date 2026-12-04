// The fault guard and the check that panics with its answer.
export const slotsFault = (n: i32): string => (n <= 0 ? "bad" : "")

export const checkSlots = (n: i32): void => {
  const fault: string = slotsFault(n)
  if (fault.length > 0) {
    panic(fault)
  }
}
