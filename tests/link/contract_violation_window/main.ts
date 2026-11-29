// A call whose constant window lies outside its buffer (docs/LANGUAGE.md,
// "Contracts a call must meet"). `checkWindow` panics unless `[off, off + len)`
// is inside `buf`; `readPair` asks for 2 bytes at offset 3 of a 4-byte array
// literal, so `len > buf.length - off` holds and the call always panics: the
// compile refuses it with that comparison, not with `--deny-panics`'s (`args`)
// unproven-window error. `readPast` starts at offset 5 of the same 4 bytes, so
// `off > buf.length` holds. A buffer in a variable has no length the check reads.
// `window_contract_proven` is a window every call proves.
const checkWindow = (buf: readonly u8[], off: i32, len: i32): void => {
  const size: i32 = toI32(buf.length)
  if (off < 0 || len < 0 || off > size || len > size - off) {
    panic("checkWindow: the window is outside the buffer")
  }
}

const readPair = (): i32 => {
  checkWindow([1, 2, 3, 4], 3, 2)
  return 0
}

const readPast = (): i32 => {
  checkWindow([1, 2, 3, 4], 5, 0)
  return 0
}

export const main = (): i32 => readPair() + readPast()
