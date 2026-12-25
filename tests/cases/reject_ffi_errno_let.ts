// WP99 S8: `declare let` names a C variable, and `errno` is still not one: it
// is a macro over a thread-local's address, so it is refused by name with the
// reader to use instead (`reject_ffi_errno_global` is the spelling that does
// not parse).
declare let errno: i32;

export const main = (): i32 => {
  return errno;
};
