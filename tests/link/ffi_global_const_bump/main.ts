// WP99 S8: `++` writes, so it is held to the assignment's rule.
declare const limit: i32;

export const main = (): i32 => {
  limit++;
  return limit;
};
