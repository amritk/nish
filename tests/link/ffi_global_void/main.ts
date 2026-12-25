// WP99 S8: `void` is a function's result and no variable's type.
declare let nothing: void;

export const main = (): i32 => {
  nothing;
  return 0;
};
