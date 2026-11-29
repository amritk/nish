export const nameFault = (name: string): string => {
  for (let i = 0; i < name.length; i++) {
    if (name.charCodeAt(i) === 32) {
      return "Pool: the name has a space"
    }
  }
  return ""
}

export const checkName = (name: string): void => {
  const fault: string = nameFault(name)
  if (fault.length > 0) {
    panic(fault)
  }
}

export const pairFault = (name: string): string => (name.length / 2 === 1 ? "" : "Pool: the name is not two bytes")

export const checkPair = (name: string): void => {
  const fault: string = pairFault(name)
  if (fault.length > 0) {
    panic(fault)
  }
}
