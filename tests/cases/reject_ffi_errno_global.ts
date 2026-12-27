// WP27 S5: errno is not reachable as a foreign global. glibc and musl spell it
// as a macro over `__errno_location()`, Darwin over `__error()`, so there is no
// `errno` symbol to link against. Nish has no `declare var` to name one, and a
// `declare let` of it is refused by name (`reject_ffi_errno_let`).
// `cErrno()` from `nish:unsafe` is how a program reads it.
declare var errno: i32;

export const main = (): i32 => {
  return errno;
};
