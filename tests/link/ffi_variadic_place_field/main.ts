// WP99 S7: `CFormat` on a field, which holds a string no call can read ahead
// of time.
interface Holder {
  format: CFormat<"printf">
}

export const main = (): i32 => 0
