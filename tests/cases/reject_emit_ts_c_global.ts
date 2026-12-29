// WP99 S8: a module that declares only a C variable links C as surely as one
// that declares a C function, so `--emit-ts` refuses it the same way.
declare const limit: i32;

export const main = (): i32 => {
  return limit;
};
