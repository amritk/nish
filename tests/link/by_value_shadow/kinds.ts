enum ByValue {
  Off = 3,
  On = 4,
}

const other = (kind: ByValue): ByValue => (kind === ByValue.On ? ByValue.Off : ByValue.On)

export const turnedOff = (on: boolean): boolean => other(on ? ByValue.On : ByValue.Off) === ByValue.Off
