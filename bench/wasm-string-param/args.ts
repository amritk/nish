// The exports bench/wasm-string-param/run.mjs times: one body, a path and a
// source file, taken as strings, as bytes, and as bytes the module makes
// strings of. Each reads one byte its caller moves, so no argument is dropped.

export const takeStrings = (path: string, source: string, at: i32): i32 =>
  at >= 0 && at < source.length && path.length > 0 ? toI32(source.charCodeAt(at)) : -1

export const takeBytes = (path: u8[], source: u8[], at: i32): i32 =>
  at >= 0 && at < source.length && path.length > 0 ? toI32(source[at]) : -1

export const takeBytesAsStrings = (path: u8[], source: u8[], at: i32): i32 =>
  takeStrings(
    String.fromBytes(path, 0, toI32(path.length)),
    String.fromBytes(source, 0, toI32(source.length)),
    at
  )
