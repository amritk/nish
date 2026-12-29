// WP99 S8: C's `errno` is a macro over a thread-local's address, so no symbol
// of the name exists for `declare let` to link against.
declare let errno: i32;

export const main = (): i32 => {
  return errno;
};
