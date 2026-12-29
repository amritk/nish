// `i8` and `i16` at every place a value is stored: a field, an array element,
// a constant table, a class generic, a `Map` key and value, a `Result` arm, a
// `switch` and a template. A stored `i8` is one byte and an `i16` two.
const STEPS: readonly i8[] = [-128, -1, 0, 127]
const WIDE: readonly i16[] = [-32768, 32767]

interface Sample {
  level: i16
  gain: i8
  muted: boolean
}

class Cell<T> {
  value: T
  constructor(value: T) {
    this.value = value
  }
}

const parse = (n: i32): Result<i8, i16> => (n > 100 ? Err(toI16(n * 100)) : Ok(toI8(-n)))

const named = (n: i8): string => {
  switch (n) {
    case -1:
      return "minus one"
    case 127:
      return "top"
    default:
      return "other"
  }
}

export const main = (): void => {
  const s: Sample = { level: toI16(-30000), gain: toI8(-5), muted: true }
  console.log(`${s.level} ${s.gain} ${s.muted}`)
  let sum: i32 = 0
  for (const v of STEPS) {
    sum += toI32(v)
  }
  for (const v of WIDE) {
    sum += toI32(v)
  }
  console.log(sum)
  const xs: i8[] = [1, -2, 3]
  xs.push(-128)
  xs.sort((a, b) => toI32(a) - toI32(b))
  console.log(`${xs[0]} ${xs[1]} ${xs[3]} ${xs.indexOf(-2)}`)
  const ys: i16[] = new Array<i16>(3)
  ys[1] = -300
  console.log(`${ys[0]} ${ys[1]} ${ys.length}`)
  const cell = new Cell<i16>(-7)
  console.log(cell.value)
  const m = new Map<i8, i16>()
  m.set(-1, -500)
  m.set(1, 500)
  console.log(m.get(-1) ?? 0)
  const a = parse(5)
  const b = parse(101)
  console.log(a.isOk() ? toI32(a.value) : 0)
  console.log(b.isErr() ? toI32(b.error) : 0)
  console.log(`${named(-1)} ${named(127)} ${named(0)}`)
}
