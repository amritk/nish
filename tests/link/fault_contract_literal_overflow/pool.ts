export const guardFault = (a: i32): string => {
  const x: i32 = a + 1
  return x < 0 ? "" : "Pool: no wrap"
}

export const checkGuard = (a: i32): void => {
  const fault: string = guardFault(a)
  if (fault.length > 0) {
    panic(fault)
  }
}
