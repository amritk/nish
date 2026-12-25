// WP99 S8: a C variable is assigned by its bare name, as any variable is.
declare const limit: i32;

export const main = (): i32 => {
  (limit) = 3;
  return limit;
};
