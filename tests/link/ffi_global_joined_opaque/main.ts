// WP99 S8: an opaque class is already the address, with no fields for `& CPtr`
// to lay out, so `W` alone is its variable's type.
declare class W {}
declare const w: W & CPtr;

export const main = (): i32 => {
  return 0;
};
