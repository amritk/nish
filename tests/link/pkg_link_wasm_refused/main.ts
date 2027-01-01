// WP99 S11: a wasm link takes no native code, so it refuses each `nish.link` entry
// (NL3060) rather than leaving it out.
export const main = (): i32 => 0
