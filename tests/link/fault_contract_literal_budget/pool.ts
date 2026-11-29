export interface Limits {
  readonly slots: i32
  readonly name: string
}

export const slotsFault = (slots: i32): string => {
  if (slots < 1) {
    return `Pool: slots ${slots} needs at least 1`
  }
  return ""
}

export const checkSlots = (slots: i32): void => {
  const fault: string = slotsFault(slots)
  if (fault.length > 0) {
    panic(fault)
  }
}

export const nameFault = (name: string): string => {
  if (name.length === 0) {
    return "Pool: the name is empty"
  }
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

export const flagFault = (on: boolean): string => (on ? "" : "Pool: the flag is off")

export const checkFlag = (on: boolean): void => {
  const fault: string = flagFault(on)
  if (fault.length > 0) {
    panic(fault)
  }
}

export const limitsFault = (limits: Limits): string => {
  if (limits.slots < 1 || limits.slots > 64) {
    return `Pool: slots ${limits.slots} is not in 1..64`
  }
  return limits.name.length > 0 ? "" : "Pool: the name is empty"
}

export const checkLimits = (limits: Limits): void => {
  const fault: string = limitsFault(limits)
  if (fault.length > 0) {
    panic(fault)
  }
}

export const spinFault = (rounds: i32): string => {
  let sum: i32 = 0
  for (let i: i32 = 0; i < rounds; i++) {
    sum = (sum + i) % 1000
  }
  return sum >= 0 ? "" : "spin: a negative sum"
}

export const checkSpin = (rounds: i32): void => {
  const fault: string = spinFault(rounds)
  if (fault.length > 0) {
    panic(fault)
  }
}
