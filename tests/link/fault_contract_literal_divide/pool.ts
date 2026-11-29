export const guardFault = (a: i32): string => {
  const ten: i32 = 10
  const q: i32 = ten / a
  return q === 0 ? "" : "Pool: a quotient"
}

export const checkGuard = (a: i32): void => {
  const fault: string = guardFault(a)
  if (fault.length > 0) {
    panic(fault)
  }
}
