export const orderFault = (start: i32): string => {
  let n: i32 = start
  n += n++
  return n === 2 ? "Pool: n is two" : ""
}

export const checkOrder = (start: i32): void => {
  const fault: string = orderFault(start)
  if (fault.length > 0) {
    panic(fault)
  }
}
