// WP99 S25: `null` crosses only where the declaration says the callback may be
// `| null`. Nothing says `cb_each` tests its pointer before calling it.
declare function cb_each(n: i32, f: (i: i32) => void): void

export const main = (): i32 => {
  cb_each(1, null)
  return 0
}
