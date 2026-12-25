// smoke: args --allow-panics
// A page module whose one export takes and returns a number, over a standard
// module whose own exports take and return strings and arrays: the page calls
// none of those, so they must bring no crossing runtime into the two-memory
// build (the `wasm-size` rows of tests/run.js hold its growth).
import { base64EncodedLength } from "nish/base64"

export const encoded = (n: i32): i32 => base64EncodedLength(n)
