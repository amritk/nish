// Each signed operation at `i8` and `i16` panics where its answer leaves the
// type, with `i32`'s words, and never wraps as `u8` and `u16` do. `sum` is a
// recursive return `x + self(...)`, which stays recursion for the two: the
// accumulator loop is written for `i32` and `i64`. tests/run.js runs each of
// 0 to 9 and wants the panic; with no argument every operation is in range.
const sum = (n: i8): i8 => {
  if (n === 0) {
    return 0
  }
  return n + sum(n - 1)
}

const byte = (pick: i32, x: i8): i8 => {
  switch (pick) {
    case 0:
      return x + 1
    case 1:
      return -x - 2
    case 2:
      return x * 2
    case 3:
      return -(-x - 1)
    default: {
      let y: i8 = x
      y++
      return y
    }
  }
}

const short = (pick: i32, x: i16): i16 => {
  switch (pick) {
    case 5:
      return x + 1
    case 6:
      return -x - 2
    case 7:
      return x * 2
    default: {
      let y: i16 = -x
      y -= 2
      return y
    }
  }
}

export const main = (): i32 => {
  const pick: i32 = process.argv.length > 1 ? parseInt(process.argv[1]) : -1
  if (pick === 9) {
    console.log(sum(16))
  } else if (pick >= 5) {
    console.log(short(pick, 32767))
  } else if (pick >= 0) {
    console.log(byte(pick, 127))
  }
  console.log(`${byte(0, 126)} ${byte(1, 126)} ${byte(2, -64)} ${byte(3, 126)} ${byte(4, 126)}`)
  console.log(`${short(5, 32766)} ${short(6, 32766)} ${short(7, -16384)} ${short(8, 32766)} ${sum(15)}`)
  return 0
}
