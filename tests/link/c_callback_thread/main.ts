// WP66 S6: C may call a callback only on the thread that registered it. Here
// C calls `visit` from a thread of its own while `cb_on_thread` runs, and the
// callback's entry refuses it with a panic (exit 1).
declare function cb_on_thread(f: (i: i32) => void): void

function visit(i: i32): void {
  console.log(`visited ${i}`)
}

export const main = (): i32 => {
  cb_on_thread(visit)
  console.log("unreachable: the call returned")
  return 0
}
