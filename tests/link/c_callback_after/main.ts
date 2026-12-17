// WP66 S6: C may never call a callback after the call that registered it
// returned. Here C keeps `visit` from `cb_keep` and calls it from
// `cb_fire_kept`, a call that registers nothing, and the callback's entry
// refuses it with a panic (exit 1).
declare function cb_keep(f: (i: i32) => void): void
declare function cb_fire_kept(): void

function visit(i: i32): void {
  console.log(`visited ${i}`)
}

export const main = (): i32 => {
  cb_keep(visit)
  console.log("kept")
  cb_fire_kept()
  console.log("unreachable: the kept callback ran")
  return 0
}
