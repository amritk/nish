import { misuse } from "nish:panic"

export const viaPanic = (mode: i32): i32 => {
  if (mode === 0) {
    return 10
  }
  panic("mode is 0")
}

export const viaMisuse = (mode: i32): i32 => {
  if (mode === 0) {
    return 10
  }
  misuse("mode is 0")
}
