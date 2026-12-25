// WP99 S8: `nish_` names the runtime's own symbols, so no C variable has one.
declare const nish_heap: CPtr;

export const main = (): i32 => {
  return nish_heap === null ? 0 : 1;
};
