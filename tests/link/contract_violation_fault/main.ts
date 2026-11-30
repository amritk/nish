// A call whose fault guard refuses its literal argument (docs/LANGUAGE.md,
// "Contracts a call must meet"). `checkSlots` panics with what `slotsFault`
// answers, and `slotsFault(0)` answers a message, so `checkSlots(0)` always
// panics: the compile runs the fault function on the literal and quotes its
// answer in the error. `fault_contract_literal_proven` is a literal the fault
// function accepts.
const slotsFault = (n: i32): string => (n <= 0 ? "Pool: the slot count is not positive" : "")

const checkSlots = (n: i32): void => {
  const fault: string = slotsFault(n)
  if (fault.length > 0) {
    panic(fault)
  }
}

export const main = (): i32 => {
  checkSlots(0)
  return 0
}
