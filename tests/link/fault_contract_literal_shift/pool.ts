export const guardFault = (a: i32): string => {
  const eight: i32 = 8
  const x: i32 = eight >> a
  return x === 0 ? "" : "Pool: a shifted bit"
}

export const checkGuard = (a: i32): void => {
  const fault: string = guardFault(a)
  if (fault.length > 0) {
    panic(fault)
  }
}
