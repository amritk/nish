// WP99 S8: a wasm32 module links no C variable, so one is refused where it is
// declared.
declare const limit: i32;

export const main = (): i32 => {
  return limit;
};
