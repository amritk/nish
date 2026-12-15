// What bench/http-steps/handler.ts and server.ts share: their arguments and
// the bytes they answer with (bench/http-steps/run.mjs).

/** `text` as bytes: ASCII only. */
export const bytes = (text: string): u8[] => {
  const out: u8[] = new Array<u8>(toI32(text.length))
  for (let k: i32 = 0; k < toI32(out.length) && k < text.length; k++) {
    out[k] = toU8(text.charCodeAt(k))
  }
  return out
}

/** The decimal digits of a string argument, or -1 when it is empty, longer than 9 or holds a non-digit. */
export const argNumber = (s: string): i32 => {
  if (s.length === 0 || s.length > 9) {
    return -1
  }
  let v: i32 = 0
  for (let i: i32 = 0; i < s.length; i += 1) {
    const d: i32 = toI32(s.charCodeAt(i)) - 48
    if (d < 0 || d > 9) {
      return -1
    }
    v = v * 10 + d
  }
  return v
}

/** The arguments both servers take: `<port> <requests> <steps 0|1>`; `ok` is false when one is not a number or steps is neither. */
export class Args {
  port: i32 = -1
  requests: i32 = -1
  steps: boolean = false
  ok: boolean = false
}

/** Reads `argv` as `<program> <port> <requests> <steps 0|1>`. */
export const readArgs = (argv: string[]): Args => {
  const a: Args = new Args()
  if (argv.length !== 4 || (argv[3] !== "0" && argv[3] !== "1")) {
    return a
  }
  a.port = argNumber(argv[1])
  a.requests = argNumber(argv[2])
  a.steps = argv[3] === "1"
  a.ok = a.port >= 0 && a.requests >= 0
  return a
}

/** Puts `<a[0 .. aLen)> <b[0 .. bLen)>` into `out` from 0, cut at its length; returns how many bytes. */
export const spaced = (out: u8[], a: u8[], aLen: i32, b: u8[], bLen: i32): i32 => {
  let n: i32 = 0
  for (let k: i32 = 0; k < aLen && k < toI32(a.length) && n < toI32(out.length); k++) {
    out[n] = a[k]
    n += 1
  }
  if (n < toI32(out.length)) {
    out[n] = 32
    n += 1
  }
  for (let k: i32 = 0; k < bLen && k < toI32(b.length) && n < toI32(out.length); k++) {
    out[n] = b[k]
    n += 1
  }
  return n
}
