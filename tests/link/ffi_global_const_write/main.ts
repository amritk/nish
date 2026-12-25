// WP99 S8: `declare const` is only read, whatever C may do with the variable.
declare const limit: i32;

export const main = (): i32 => {
  limit = 3;
  return limit;
};
