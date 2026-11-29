export const guardFault = (a: i64): string => {
  const x = toI32(a)
  return x > 0 ? "" : "Pool: in range"
}

export const checkGuard = (a: i64): void => {
  const fault: string = guardFault(a)
  if (fault.length > 0) {
    panic(fault)
  }
}
