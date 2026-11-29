export const guardFault = (a: i64): string => {
  const x: i64 = a * a
  return x === toI64(0) ? "" : "Pool: no wrap"
}

export const checkGuard = (a: i64): void => {
  const fault: string = guardFault(a)
  if (fault.length > 0) {
    panic(fault)
  }
}
