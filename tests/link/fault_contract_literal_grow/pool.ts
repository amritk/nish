export const growFault = (rounds: i32): string => {
  let text: string = "ab"
  for (let i: i32 = 0; i < rounds; i++) {
    text = text + text
  }
  return text.length > 0 ? "" : "Pool: the text is empty"
}

export const checkGrow = (rounds: i32): void => {
  const fault: string = growFault(rounds)
  if (fault.length > 0) {
    panic(fault)
  }
}
