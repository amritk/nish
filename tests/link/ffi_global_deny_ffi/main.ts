// WP99 S8: a read of a C variable reaches `ffi`, though the program calls no C
// function, so `--deny ffi` names the chain to it.
declare const limit: i32;

const read = (): i32 => limit;

export const main = (): i32 => {
  return read();
};
