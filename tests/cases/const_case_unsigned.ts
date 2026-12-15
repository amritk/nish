// A module constant of any integer type is a `case` label; a u64 past 2^63
// keeps its bits, so it matches the value it spells.
const SMALL: u32 = 5
const BIG: u32 = 0xffffffff
const BYTE: u8 = 200
const HALF: u16 = 0x8000
const TOP: u64 = 0x8000000000000001
const LOW: u64 = 7

const word = (x: u32): string => {
  switch (x) {
    case SMALL:
      return "small"
    case BIG:
      return "big"
    default:
      return "other"
  }
}

const wide = (x: u64): string => {
  switch (x) {
    case TOP:
      return "top"
    case LOW:
      return "low"
    default:
      return "other"
  }
}

const narrow = (x: u8): string => {
  switch (x) {
    case BYTE:
      return "byte"
    default:
      return "other"
  }
}

const half = (x: u16): string => {
  switch (x) {
    case HALF:
      return "half"
    default:
      return "other"
  }
}

export const main = (): void => {
  console.log(`${word(5)} ${word(4294967295)} ${word(6)}`)
  console.log(`${wide((toU64(1) << toU64(63)) | toU64(1))} ${wide(toU64(1) << toU64(63))} ${wide(7)} ${wide(1)}`)
  console.log(`${narrow(200)} ${narrow(8)} ${half(32768)} ${half(1)}`)
}
