/**
 * `nish/host/device` on a native target, where no page runs the program and so
 * nothing can vibrate or share for it: the same exports as the `wasm32`
 * module, which is the one the reference describes. `deviceVibrate` and
 * `deviceShare` answer `false`, and the state is `DEVICE_UNSUPPORTED`. A
 * program written for both targets compiles on both and finds out when it
 * runs.
 *
 * The storage is here, at its full size, because the two files of a pair
 * export the same names with the same declarations. Nothing reads or writes
 * it, so it costs a native program zeroed memory it never touches.
 */

/** State: nothing has been shared yet. */
export const DEVICE_IDLE: i32 = 0

/** State: the page has the request: it waits for a tap, or the share sheet is open. */
export const DEVICE_WAITING: i32 = 1

/** State: the player picked somewhere to share to, and the browser handed the text over. */
export const DEVICE_SHARED: i32 = 2

/** State: nothing was shared: the player closed the sheet, no tap came in time, or the browser refused. */
export const DEVICE_CANCELLED: i32 = 3

/** State: there is no share sheet here, in this browser or on this target, so `deviceShare` answers false. */
export const DEVICE_UNSUPPORTED: i32 = 4

/** The control words on `wasm32`; never written natively. */
export const DEVICE_CTRL = new Int32Array(8)

/** The title's storage on `wasm32`; never written natively. */
export const DEVICE_TITLE = new Array<u8>(1024)

/** The text's storage on `wasm32`; never written natively. */
export const DEVICE_TEXT = new Array<u8>(1024)

/** Takes an argument a native build has no use for: both twins keep one signature (NL3063). */
const unused = <T>(_value: T): void => {
  // Nothing to do: the argument is only named.
}

/**
 * Refuses: a native build has no page to ask.
 *
 * @param ms - how long a `wasm32` build would vibrate the phone; not read
 * @returns false
 */
export const deviceVibrate = (ms: i32): boolean => {
  unused(ms)
  return false
}

/**
 * Refuses: a native build has no page to ask.
 *
 * @param title - the title a `wasm32` build would share; not read
 * @param text - the text a `wasm32` build would share; not read
 * @returns false
 */
export const deviceShare = (title: string, text: string): boolean => {
  unused(title)
  unused(text)
  return false
}

/**
 * How the last share went; natively there is never one.
 *
 * @returns `DEVICE_UNSUPPORTED`
 */
export const deviceShareState = (): i32 => DEVICE_UNSUPPORTED
