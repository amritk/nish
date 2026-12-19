// WP93 S4: a closure never reaches the host. An exported function that
// answers a function type hands the host a tag and its slots, and a host
// could hand back a tag no dispatcher knows (NL2733).
type F = (x: i32) => i32

const make = (k: i32): F => (x: i32): i32 => (x > k ? x : k)

/** A closure the host must never see. */
export const pick = (k: i32): F => make(k)

export const main = (): i32 => 0
