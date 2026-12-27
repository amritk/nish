// A program over `nish/host/device` for tests/host-device/check.mjs, which
// plays the page: thin exports over each call of the module, and the text the
// page writes for them. It sits beside this link case so that every Nish
// source over the module is under tests/link.
import {
  DEVICE_CANCELLED,
  DEVICE_IDLE,
  DEVICE_SHARED,
  DEVICE_UNSUPPORTED,
  DEVICE_WAITING,
  deviceShare,
  deviceShareState,
  deviceVibrate,
} from "nish/host/device"

/** A title, then a text. */
export const TEXT = new Array<u8>(4096)

/** `TEXT`'s bytes from `from` to before `end`. */
const text = (from: i32, end: i32): string => {
  const bytes: u8[] = []
  for (let i: i32 = 0; i < TEXT.length; i++) {
    if (i >= from && i < end) {
      bytes.push(TEXT[i])
    }
  }
  return String.fromBytes(bytes, 0, toI32(bytes.length))
}

export const vibrate = (ms: i32): boolean => deviceVibrate(ms)

/** Shares `TEXT`: the title up to `titleEnd`, then the text up to `textEnd`. */
export const share = (titleEnd: i32, textEnd: i32): boolean => deviceShare(text(0, titleEnd), text(titleEnd, textEnd))

export const state = (): i32 => deviceShareState()

/** The five states as this module names them, a decimal digit each: `DEVICE_IDLE` is the last. */
export const states = (): i32 =>
  DEVICE_IDLE + 10 * DEVICE_WAITING + 100 * DEVICE_SHARED + 1000 * DEVICE_CANCELLED + 10000 * DEVICE_UNSUPPORTED

export const main = (): void => {}
